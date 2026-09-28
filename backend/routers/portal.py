# B2B Client Portal: projects/orders + Stripe checkout (Flow B / BYOK raw SDK)
from fastapi import APIRouter, HTTPException, Header, Request
from pydantic import BaseModel
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional
import os
import logging
import stripe
from dotenv import dotenv_values

from config import db
from routers.client_auth import verify_client_token
from email_service import email_service, get_order_confirmation_template

logger = logging.getLogger(__name__)

# Read Stripe config directly from the .env file so the user's own (BYOK) key
# always wins over any pre-injected shared test key in the process environment.
ROOT_DIR = Path(__file__).parent.parent
_env = dotenv_values(ROOT_DIR / ".env")
STRIPE_API_KEY = _env.get("STRIPE_API_KEY") or os.environ.get("STRIPE_API_KEY") or ""
STRIPE_PRICE_MAINTENANCE = _env.get("STRIPE_PRICE_MAINTENANCE") or os.environ.get("STRIPE_PRICE_MAINTENANCE") or ""
STRIPE_WEBHOOK_SECRET = _env.get("STRIPE_WEBHOOK_SECRET") or os.environ.get("STRIPE_WEBHOOK_SECRET") or ""

stripe.api_key = STRIPE_API_KEY

ALLOWED_PERCENTAGES = {30, 50, 100}

router = APIRouter(prefix="/api/portal", tags=["portal"])
webhook_router = APIRouter(prefix="/api", tags=["stripe-webhook"])


class CheckoutRequest(BaseModel):
    project_id: str
    origin_url: str


class DepositCheckoutRequest(CheckoutRequest):
    percentage: int = 100  # 30 / 50 / 100 of the project total (capped at remaining)


class MaintenanceCheckoutRequest(BaseModel):
    origin_url: str


def _sget(obj, key):
    if obj is None:
        return None
    return obj.get(key) if isinstance(obj, dict) else getattr(obj, key, None)


def _project_public(doc: dict) -> dict:
    total = float(doc.get("total_amount", 0) or 0)
    paid = float(doc.get("amount_paid", 0) or 0)
    return {
        "id": doc["id"],
        "name": doc["name"],
        "description": doc.get("description", ""),
        "product_key": doc.get("product_key", "custom"),
        "currency": doc.get("currency", "eur"),
        "total_amount": total,
        "deposit_amount": float(doc.get("deposit_amount", 0) or 0),
        "amount_paid": paid,
        "amount_remaining": round(max(total - paid, 0), 2),
        "payment_status": doc.get("payment_status", "pending"),
        "subscription_status": doc.get("subscription_status", "none"),
        "created_at": doc.get("created_at"),
    }


async def _get_client(authorization: str):
    payload = verify_client_token(authorization)
    client = await db.clients.find_one({"id": payload["sub"]})
    if not client:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return client


@router.get("/projects")
async def list_projects(authorization: str = Header(None)):
    client = await _get_client(authorization)
    docs = await db.projects.find({"client_id": client["id"]}, {"_id": 0}).sort("created_at", 1).to_list(200)
    return [_project_public(d) for d in docs]


@router.post("/checkout/deposit")
async def checkout_deposit(req: DepositCheckoutRequest, authorization: str = Header(None)):
    """One-time payment (mode=payment) for the project deposit using dynamic price_data.
    Supports flexible fractional payments (30/50/100% of the total, capped at the remaining balance)."""
    client = await _get_client(authorization)
    project = await db.projects.find_one({"id": req.project_id, "client_id": client["id"]})
    if not project:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    if req.percentage not in ALLOWED_PERCENTAGES:
        raise HTTPException(status_code=400, detail="Porcentaje no válido. Elige 30, 50 o 100.")

    currency = project.get("currency", "eur")
    total = float(project.get("total_amount", 0) or 0)
    paid = float(project.get("amount_paid", 0) or 0)
    remaining = round(total - paid, 2)
    if remaining <= 0:
        raise HTTPException(status_code=400, detail="Este proyecto ya está totalmente pagado.")

    charge = min(round(total * req.percentage / 100.0, 2), remaining)
    amount_cents = int(round(charge * 100))
    if amount_cents <= 0:
        raise HTTPException(status_code=400, detail="Importe de pago no válido.")

    try:
        session = stripe.checkout.Session.create(
            mode="payment",
            line_items=[{
                "price_data": {
                    "currency": currency,
                    "product_data": {
                        "name": f"Anticipo ({req.percentage}%) del proyecto: {project['name']}",
                        "description": "Pago fraccionado del proyecto (DESTACA EN LINEA LLC)",
                    },
                    "unit_amount": amount_cents,
                },
                "quantity": 1,
            }],
            customer_email=client["email"],
            customer_creation="always",
            billing_address_collection="required",
            tax_id_collection={"enabled": True},
            invoice_creation={"enabled": True},
            success_url=f"{req.origin_url}/portal/pago/exito?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{req.origin_url}/portal/pago/cancelado",
            metadata={
                "type": "deposit",
                "project_id": project["id"],
                "client_id": client["id"],
                "percentage": str(req.percentage),
                "razon_social": client.get("razon_social", ""),
            },
        )
    except stripe.error.StripeError as e:
        logger.error(f"Stripe deposit session error: {e}")
        raise HTTPException(status_code=502, detail=f"No se pudo iniciar el pago: {getattr(e, 'user_message', None) or str(e)}")

    await db.payment_transactions.insert_one({
        "session_id": session.id,
        "type": "deposit",
        "project_id": project["id"],
        "client_id": client["id"],
        "percentage": req.percentage,
        "amount": charge,
        "currency": currency,
        "status": "initiated",
        "payment_status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return {"checkout_url": session.url, "session_id": session.id}


@router.post("/checkout/subscription")
async def checkout_subscription(req: CheckoutRequest, authorization: str = Header(None)):
    """Recurring subscription (mode=subscription) using the maintenance price_id from env."""
    client = await _get_client(authorization)
    project = await db.projects.find_one({"id": req.project_id, "client_id": client["id"]})
    if not project:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    if not STRIPE_PRICE_MAINTENANCE:
        raise HTTPException(status_code=500, detail="No hay un plan de mantenimiento configurado.")
    if project.get("subscription_status") == "active":
        raise HTTPException(status_code=400, detail="Ya tienes una suscripción de mantenimiento activa para este proyecto.")

    try:
        session = stripe.checkout.Session.create(
            mode="subscription",
            line_items=[{"price": STRIPE_PRICE_MAINTENANCE, "quantity": 1}],
            customer_email=client["email"],
            billing_address_collection="required",
            tax_id_collection={"enabled": True},
            success_url=f"{req.origin_url}/portal/pago/exito?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{req.origin_url}/portal/pago/cancelado",
            metadata={
                "type": "subscription",
                "project_id": project["id"],
                "client_id": client["id"],
                "razon_social": client.get("razon_social", ""),
            },
        )
    except stripe.error.StripeError as e:
        logger.error(f"Stripe subscription session error: {e}")
        raise HTTPException(status_code=502, detail=f"No se pudo iniciar la suscripción: {getattr(e, 'user_message', None) or str(e)}")

    await db.payment_transactions.insert_one({
        "session_id": session.id,
        "type": "subscription",
        "project_id": project["id"],
        "client_id": client["id"],
        "currency": "eur",
        "status": "initiated",
        "payment_status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return {"checkout_url": session.url, "session_id": session.id}


@router.get("/maintenance")
async def maintenance_status(authorization: str = Header(None)):
    client = await _get_client(authorization)
    return {
        "status": client.get("maintenance_status", "none"),
        "subscription_id": client.get("maintenance_subscription_id"),
    }


@router.post("/checkout/maintenance")
async def checkout_maintenance(req: MaintenanceCheckoutRequest, authorization: str = Header(None)):
    """Monthly maintenance subscription. For individuals only a receipt is issued (no tax_id collection)."""
    client = await _get_client(authorization)
    if not STRIPE_PRICE_MAINTENANCE:
        raise HTTPException(status_code=500, detail="No hay un plan de mantenimiento configurado.")
    if client.get("maintenance_status") == "active":
        raise HTTPException(status_code=400, detail="Ya tienes el mantenimiento activo.")

    is_individual = client.get("account_type") == "individual"
    kwargs = dict(
        mode="subscription",
        line_items=[{"price": STRIPE_PRICE_MAINTENANCE, "quantity": 1}],
        customer_email=client["email"],
        success_url=f"{req.origin_url}/portal/pago/exito?session_id={{CHECKOUT_SESSION_ID}}",
        cancel_url=f"{req.origin_url}/portal/pago/cancelado",
        metadata={"type": "maintenance", "client_id": client["id"]},
    )
    if not is_individual:
        kwargs["billing_address_collection"] = "required"
        kwargs["tax_id_collection"] = {"enabled": True}

    try:
        session = stripe.checkout.Session.create(**kwargs)
    except stripe.error.StripeError as e:
        logger.error(f"Stripe maintenance session error: {e}")
        raise HTTPException(status_code=502, detail=f"No se pudo iniciar la suscripción: {getattr(e, 'user_message', None) or str(e)}")

    await db.payment_transactions.insert_one({
        "session_id": session.id,
        "type": "maintenance",
        "client_id": client["id"],
        "currency": "eur",
        "status": "initiated",
        "payment_status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return {"checkout_url": session.url, "session_id": session.id}


async def _billing_links(session_obj):
    """Best-effort retrieval of invoice PDF / hosted invoice / receipt from a session."""
    invoice_pdf = hosted = receipt = None
    try:
        invoice = _sget(session_obj, "invoice")
        invoice_id = invoice if isinstance(invoice, str) else _sget(invoice, "id")
        if invoice_id:
            inv = stripe.Invoice.retrieve(invoice_id)
            invoice_pdf = _sget(inv, "invoice_pdf")
            hosted = _sget(inv, "hosted_invoice_url")
        if not invoice_pdf:
            pi = _sget(session_obj, "payment_intent")
            pi_id = pi if isinstance(pi, str) else _sget(pi, "id")
            if pi_id:
                pi_obj = stripe.PaymentIntent.retrieve(pi_id, expand=["latest_charge"])
                charge = _sget(pi_obj, "latest_charge")
                receipt = _sget(charge, "receipt_url")
    except stripe.error.StripeError as e:
        logger.error(f"Billing links retrieval error: {e}")
    return invoice_pdf, hosted, receipt


async def _apply_paid(session_obj, txn):
    """Mark project/maintenance as paid and send confirmation/receipt email (called once per txn)."""
    kind = txn.get("type")
    invoice_pdf, hosted, receipt = await _billing_links(session_obj)
    await db.payment_transactions.update_one(
        {"session_id": txn["session_id"]},
        {"$set": {"invoice_pdf": invoice_pdf, "hosted_invoice_url": hosted, "receipt_url": receipt, "applied": True}},
    )

    project = await db.projects.find_one({"id": txn.get("project_id")}) if txn.get("project_id") else None
    if project:
        if kind == "deposit":
            total = float(project.get("total_amount", 0) or 0)
            new_paid = round(float(project.get("amount_paid", 0) or 0) + float(txn.get("amount", 0) or 0), 2)
            status = "paid" if new_paid >= total - 0.01 else "partial"
            await db.projects.update_one({"id": project["id"]}, {"$set": {"amount_paid": new_paid, "payment_status": status}})
        elif kind == "subscription":
            await db.projects.update_one(
                {"id": project["id"]},
                {"$set": {"subscription_status": "active", "stripe_subscription_id": _sget(session_obj, "subscription")}},
            )

    if kind == "maintenance":
        await db.clients.update_one(
            {"id": txn.get("client_id")},
            {"$set": {"maintenance_status": "active", "maintenance_subscription_id": _sget(session_obj, "subscription")}},
        )

    client = await db.clients.find_one({"id": txn.get("client_id")})
    if client:
        try:
            if kind == "maintenance":
                subject = "Recibo - Mantenimiento y Soporte Web Mensual"
                html = get_order_confirmation_template(
                    client.get("name") or client.get("contact_name", ""),
                    "Mantenimiento y Soporte Web Mensual",
                    txn.get("amount"), txn.get("currency", "eur"), "maintenance",
                )
            elif project:
                subject = f"Confirmación de pago - {project['name']}"
                html = get_order_confirmation_template(
                    client.get("contact_name", ""), project["name"],
                    txn.get("amount"), txn.get("currency", "eur"), kind,
                )
            else:
                html = None
            if html:
                await email_service.send_email(to=client["email"], subject=subject, html_content=html)
        except Exception as e:
            logger.error(f"Confirmation email failed: {e}")


@router.get("/payments/status/{session_id}")
async def payment_status(session_id: str, authorization: str = Header(None)):
    client = await _get_client(authorization)
    txn = await db.payment_transactions.find_one({"session_id": session_id, "client_id": client["id"]}, {"_id": 0})
    if not txn:
        raise HTTPException(status_code=404, detail="Transacción no encontrada")

    if txn.get("payment_status") != "paid":
        try:
            s = stripe.checkout.Session.retrieve(session_id, expand=["invoice", "payment_intent"])
            if s.payment_status == "paid" or s.status == "complete":
                res = await db.payment_transactions.update_one(
                    {"session_id": session_id, "payment_status": {"$ne": "paid"}},
                    {"$set": {"status": "completed", "payment_status": "paid",
                              "updated_at": datetime.now(timezone.utc).isoformat()}},
                )
                if res.modified_count == 1:
                    await _apply_paid(s, txn)
                txn = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
        except stripe.error.StripeError as e:
            logger.error(f"Stripe status retrieve error: {e}")

    return {
        "session_id": txn["session_id"],
        "type": txn.get("type"),
        "status": txn.get("status"),
        "payment_status": txn.get("payment_status"),
    }


@router.get("/invoices")
async def list_invoices(authorization: str = Header(None)):
    """Payment history / invoices for the authenticated client."""
    client = await _get_client(authorization)
    txns = await db.payment_transactions.find(
        {"client_id": client["id"], "payment_status": "paid"}, {"_id": 0}
    ).sort("updated_at", -1).to_list(300)

    proj_cache = {}
    result = []
    for t in txns:
        pid = t.get("project_id")
        if pid not in proj_cache:
            p = await db.projects.find_one({"id": pid}, {"_id": 0, "name": 1})
            proj_cache[pid] = p.get("name") if p else "Proyecto"
        result.append({
            "session_id": t.get("session_id"),
            "type": t.get("type"),
            "project_name": proj_cache[pid],
            "amount": t.get("amount"),
            "currency": t.get("currency", "eur"),
            "percentage": t.get("percentage"),
            "date": t.get("updated_at") or t.get("created_at"),
            "invoice_pdf": t.get("invoice_pdf"),
            "hosted_invoice_url": t.get("hosted_invoice_url"),
            "receipt_url": t.get("receipt_url"),
        })
    return result


@webhook_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    payload = await request.body()
    sig = request.headers.get("stripe-signature", "")
    if STRIPE_WEBHOOK_SECRET:
        try:
            event = stripe.Webhook.construct_event(payload, sig, STRIPE_WEBHOOK_SECRET)
        except (stripe.error.SignatureVerificationError, ValueError):
            raise HTTPException(status_code=400, detail="Firma inválida")
    else:
        import json
        try:
            event = json.loads(payload)
        except Exception:
            raise HTTPException(status_code=400, detail="Payload inválido")

    etype = event["type"] if isinstance(event, dict) else event.type
    obj = (event["data"]["object"] if isinstance(event, dict) else event.data.object)

    if etype == "checkout.session.completed":
        session_id = _sget(obj, "id")
        txn = await db.payment_transactions.find_one({"session_id": session_id})
        if txn and txn.get("payment_status") != "paid":
            res = await db.payment_transactions.update_one(
                {"session_id": session_id, "payment_status": {"$ne": "paid"}},
                {"$set": {"status": "completed", "payment_status": "paid",
                          "updated_at": datetime.now(timezone.utc).isoformat()}},
            )
            if res.modified_count == 1:
                await _apply_paid(obj, txn)
    return {"status": "ok"}
