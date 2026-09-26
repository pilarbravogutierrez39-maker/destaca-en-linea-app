# Admin management of B2B client projects/orders
from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel, Field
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
    # attach project count
    for c in clients:
        c["project_count"] = await db.projects.count_documents({"client_id": c["id"]})
    return clients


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
