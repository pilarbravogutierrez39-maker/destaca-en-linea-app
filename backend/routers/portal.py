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

router = APIRouter(prefix="/api/portal", tags=["portal"])
webhook_router = APIRouter(prefix="/api", tags=["stripe-webhook"])


class CheckoutRequest(BaseModel):
    project_id: str
    origin_url: str


def _project_public(doc: dict) -> dict:
    return {
        "id": doc["id"],
        "name": doc["name"],
        "description": doc.get("description", ""),
        "product_key": doc.get("product_key", "custom"),
        "currency": doc.get("currency", "eur"),
        "total_amount": doc.get("total_amount", 0),
        "deposit_amount": doc.get("deposit_amount", 0),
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
async def checkout_deposit(req: CheckoutRequest, authorization: str = Header(None)):
    """One-time payment (mode=payment) for the project deposit using dynamic price_data."""
    client = await _get_client(authorization)
    project = await db.projects.find_one({"id": req.project_id, "client_id": client["id"]})
    if not project:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    if project.get("payment_status") == "paid":
        raise HTTPException(status_code=400, detail="El anticipo de este proyecto ya está pagado.")

    currency = project.get("currency", "eur")
    amount_cents = int(round(float(project.get("deposit_amount", 0)) * 100))
    if amount_cents <= 0:
        raise HTTPException(status_code=400, detail="Importe de anticipo no válido.")

    try:
        session = stripe.checkout.Session.create(
            mode="payment",
            line_items=[{
                "price_data": {
                    "currency": currency,
                    "product_data": {
                        "name": f"Anticipo del proyecto: {project['name']}",
                        "description": "Pago fraccionado del anticipo del proyecto (DESTACA EN LINEA LLC)",
                    },
                    "unit_amount": amount_cents,
                },
                "quantity": 1,
            }],
            customer_email=client["email"],
            customer_creation="always",
            billing_address_collection="required",
            tax_id_collection={"enabled": True},
            success_url=f"{req.origin_url}/portal/pago/exito?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{req.origin_url}/portal/pago/cancelado",
            metadata={
                "type": "deposit",
                "project_id": project["id"],
                "client_id": client["id"],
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
        "amount": amount_cents / 100,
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


async def _apply_paid(session_obj, txn):
    """Mark project as paid / subscribed and send confirmation email (idempotent)."""
    kind = txn.get("type")
    project = await db.projects.find_one({"id": txn.get("project_id")})
    if not project:
        return
    if kind == "deposit" and project.get("payment_status") != "paid":
        await db.projects.update_one({"id": project["id"]}, {"$set": {"payment_status": "paid"}})
    elif kind == "subscription" and project.get("subscription_status") != "active":
        await db.projects.update_one(
            {"id": project["id"]},
            {"$set": {"subscription_status": "active",
                      "stripe_subscription_id": session_obj.get("subscription") if isinstance(session_obj, dict) else getattr(session_obj, "subscription", None)}},
        )
    else:
        return  # already applied

    client = await db.clients.find_one({"id": txn.get("client_id")})
    if client:
        try:
            await email_service.send_email(
                to=client["email"],
                subject=f"Confirmación de pago - {project['name']}",
                html_content=get_order_confirmation_template(
                    client.get("contact_name", ""),
                    project["name"],
                    txn.get("amount"),
                    txn.get("currency", "eur"),
                    kind,
                ),
            )
        except Exception as e:
            logger.error(f"Order confirmation email failed: {e}")


@router.get("/payments/status/{session_id}")
async def payment_status(session_id: str, authorization: str = Header(None)):
    client = await _get_client(authorization)
    txn = await db.payment_transactions.find_one({"session_id": session_id, "client_id": client["id"]}, {"_id": 0})
    if not txn:
        raise HTTPException(status_code=404, detail="Transacción no encontrada")

    if txn.get("payment_status") != "paid":
        try:
            s = stripe.checkout.Session.retrieve(session_id)
            if s.payment_status == "paid" or s.status == "complete":
                await db.payment_transactions.update_one(
                    {"session_id": session_id, "payment_status": {"$ne": "paid"}},
                    {"$set": {"status": "completed", "payment_status": "paid",
                              "updated_at": datetime.now(timezone.utc).isoformat()}},
                )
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
        session_id = obj.get("id")
        txn = await db.payment_transactions.find_one({"session_id": session_id})
        if txn and txn.get("payment_status") != "paid":
            await db.payment_transactions.update_one(
                {"session_id": session_id, "payment_status": {"$ne": "paid"}},
                {"$set": {"status": "completed", "payment_status": "paid",
                          "updated_at": datetime.now(timezone.utc).isoformat()}},
            )
            await _apply_paid(obj, txn)
    return {"status": "ok"}
