# Admin management of B2B client projects/orders
from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel, Field, EmailStr
from datetime import datetime, timezone
from typing import Optional
import uuid

from config import db
from routers.auth import verify_admin_token

admin_router = APIRouter(prefix="/api/admin", tags=["admin-projects"])

VALID_PRODUCTS = {"custom_website", "online_store", "custom"}


class ProjectInput(BaseModel):
    client_id: str
    name: str
    description: str = ""
    product_key: str = "custom"
    currency: str = "eur"
    total_amount: float = Field(0, ge=0)
    deposit_amount: float = Field(0, ge=0)


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    product_key: Optional[str] = None
    currency: Optional[str] = None
    total_amount: Optional[float] = Field(None, ge=0)
    deposit_amount: Optional[float] = Field(None, ge=0)
    payment_status: Optional[str] = None
    amount_paid: Optional[float] = Field(None, ge=0)
    subscription_status: Optional[str] = None


def _serialize(doc: dict) -> dict:
    doc.pop("_id", None)
    return doc


@admin_router.get("/clients")
async def admin_list_clients(authorization: str = Header(None)):
    verify_admin_token(authorization)
    clients = await db.clients.find({}, {"_id": 0, "password_hash": 0}).sort("created_at", -1).to_list(1000)
    for c in clients:
        c["project_count"] = await db.projects.count_documents({"client_id": c["id"]})
        c.setdefault("account_type", "business")
        c.setdefault("maintenance_status", "none")
        paid = await db.payment_transactions.find(
            {"client_id": c["id"], "payment_status": "paid"}, {"_id": 0, "amount": 1, "currency": 1, "type": 1}
        ).to_list(500)
        c["payments_count"] = len(paid)
        c["total_paid"] = round(sum(float(p.get("amount") or 0) for p in paid), 2)
        c["currency"] = (paid[0].get("currency") if paid else "eur") or "eur"
    return clients


@admin_router.get("/clients/{client_id}/payments")
async def admin_client_payments(client_id: str, authorization: str = Header(None)):
    """Payment/invoice history for a specific client (admin view)."""
    verify_admin_token(authorization)
    client = await db.clients.find_one({"id": client_id})
    if not client:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    txns = await db.payment_transactions.find(
        {"client_id": client_id, "payment_status": "paid"}, {"_id": 0}
    ).sort("updated_at", -1).to_list(500)
    proj_cache = {}
    result = []
    for t in txns:
        pid = t.get("project_id")
        if pid and pid not in proj_cache:
            p = await db.projects.find_one({"id": pid}, {"_id": 0, "name": 1})
            proj_cache[pid] = p.get("name") if p else "Proyecto"
        result.append({
            "session_id": t.get("session_id"),
            "type": t.get("type"),
            "project_name": proj_cache.get(pid) if pid else "Mantenimiento y Soporte",
            "amount": t.get("amount"),
            "currency": t.get("currency", "eur"),
            "percentage": t.get("percentage"),
            "date": t.get("updated_at") or t.get("created_at"),
            "invoice_pdf": t.get("invoice_pdf"),
            "hosted_invoice_url": t.get("hosted_invoice_url"),
            "receipt_url": t.get("receipt_url"),
        })
    return result


class ClientAdminUpdate(BaseModel):
    email: Optional[EmailStr] = None
    contact_name: Optional[str] = None
    name: Optional[str] = None
    razon_social: Optional[str] = None
    tax_id: Optional[str] = None
    phone: Optional[str] = None


@admin_router.put("/clients/{client_id}")
async def admin_update_client(client_id: str, input: ClientAdminUpdate, authorization: str = Header(None)):
    verify_admin_token(authorization)
    client = await db.clients.find_one({"id": client_id})
    if not client:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")

    updates = {}
    data = input.model_dump(exclude_none=True)
    if "email" in data:
        new_email = data["email"].strip().lower()
        dup = await db.clients.find_one({"email": new_email, "id": {"$ne": client_id}})
        if dup:
            raise HTTPException(status_code=409, detail="Ya existe otro cliente con ese correo.")
        updates["email"] = new_email
    for key in ("contact_name", "name", "razon_social", "tax_id", "phone"):
        if key in data:
            updates[key] = (data[key] or "").strip()
    if not updates:
        raise HTTPException(status_code=400, detail="Nada que actualizar")

    await db.clients.update_one({"id": client_id}, {"$set": updates})
    doc = await db.clients.find_one({"id": client_id}, {"_id": 0, "password_hash": 0})
    doc.setdefault("account_type", "business")
    doc["project_count"] = await db.projects.count_documents({"client_id": client_id})
    return doc


@admin_router.delete("/clients/{client_id}")
async def admin_delete_client(client_id: str, authorization: str = Header(None)):
    verify_admin_token(authorization)
    client = await db.clients.find_one({"id": client_id})
    if not client:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    await db.projects.delete_many({"client_id": client_id})
    await db.payment_transactions.delete_many({"client_id": client_id})
    await db.clients.delete_one({"id": client_id})
    return {"success": True, "message": "Cliente y sus datos asociados eliminados"}


@admin_router.get("/projects")
async def admin_list_projects(authorization: str = Header(None)):
    verify_admin_token(authorization)
    projects = await db.projects.find({}, {"_id": 0}).sort("created_at", -1).to_list(2000)
    # attach client label
    cache = {}
    for p in projects:
        cid = p.get("client_id")
        if cid not in cache:
            c = await db.clients.find_one({"id": cid}, {"_id": 0, "razon_social": 1, "email": 1})
            cache[cid] = c or {}
        p["client_razon_social"] = cache[cid].get("razon_social", "—")
        p["client_email"] = cache[cid].get("email", "")
        p.setdefault("amount_paid", 0)
        p.setdefault("payment_status", "pending")
        p.setdefault("subscription_status", "none")
    return projects


@admin_router.post("/projects")
async def admin_create_project(input: ProjectInput, authorization: str = Header(None)):
    verify_admin_token(authorization)
    client = await db.clients.find_one({"id": input.client_id})
    if not client:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    if input.product_key not in VALID_PRODUCTS:
        raise HTTPException(status_code=400, detail="Tipo de producto no válido")
    doc = {
        "id": str(uuid.uuid4()),
        "client_id": input.client_id,
        "name": input.name.strip(),
        "description": input.description.strip(),
        "product_key": input.product_key,
        "currency": input.currency,
        "total_amount": float(input.total_amount),
        "deposit_amount": float(input.deposit_amount),
        "amount_paid": 0.0,
        "payment_status": "pending",
        "subscription_status": "none",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.projects.insert_one(doc)
    return _serialize(doc)


@admin_router.put("/projects/{project_id}")
async def admin_update_project(project_id: str, input: ProjectUpdate, authorization: str = Header(None)):
    verify_admin_token(authorization)
    updates = {k: v for k, v in input.model_dump().items() if v is not None}
    if "product_key" in updates and updates["product_key"] not in VALID_PRODUCTS:
        raise HTTPException(status_code=400, detail="Tipo de producto no válido")
    if "payment_status" in updates and updates["payment_status"] not in {"pending", "partial", "paid"}:
        raise HTTPException(status_code=400, detail="Estado de pago no válido")
    if not updates:
        raise HTTPException(status_code=400, detail="Nada que actualizar")
    result = await db.projects.update_one({"id": project_id}, {"$set": updates})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    doc = await db.projects.find_one({"id": project_id}, {"_id": 0})
    return doc


@admin_router.delete("/projects/{project_id}")
async def admin_delete_project(project_id: str, authorization: str = Header(None)):
    verify_admin_token(authorization)
    result = await db.projects.delete_one({"id": project_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    return {"success": True, "message": "Proyecto eliminado"}
