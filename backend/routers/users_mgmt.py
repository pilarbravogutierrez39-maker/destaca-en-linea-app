# User management router (admin only) - roles: admin / editor
from fastapi import APIRouter, HTTPException, Header
from datetime import datetime, timezone
import uuid
import logging

from config import db, ADMIN_EMAIL
from models import UserCreate, UserUpdate
from routers.auth import require_admin, hash_password

admin_router = APIRouter(prefix="/api/admin", tags=["admin-users"])

VALID_ROLES = {"admin", "editor"}


@admin_router.get("/users")
async def list_users(authorization: str = Header(None)):
    require_admin(authorization)
    return await db.users.find({}, {"_id": 0, "password_hash": 0}).sort("created_at", 1).to_list(200)


@admin_router.post("/users")
async def create_user(input: UserCreate, authorization: str = Header(None)):
    require_admin(authorization)
    if input.role not in VALID_ROLES:
        raise HTTPException(status_code=400, detail="Rol inválido. Usa 'admin' o 'editor'")
    if len(input.password) < 8:
        raise HTTPException(status_code=400, detail="La contraseña debe tener al menos 8 caracteres")
    email = input.email.strip().lower()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Ya existe un usuario con ese email")
    doc = {
        "id": str(uuid.uuid4()),
        "email": email,
        "name": input.name,
        "role": input.role,
        "password_hash": hash_password(input.password),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one({**doc})
    doc.pop("password_hash")
    logging.info(f"User created: {email} ({input.role})")
    return doc


@admin_router.put("/users/{user_id}")
async def update_user(user_id: str, input: UserUpdate, authorization: str = Header(None)):
    require_admin(authorization)
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    updates = {}
    if input.name is not None:
        updates["name"] = input.name
    if input.role is not None:
        if input.role not in VALID_ROLES:
            raise HTTPException(status_code=400, detail="Rol inválido")
        if user["email"] == ADMIN_EMAIL and input.role != "admin":
            raise HTTPException(status_code=400, detail="No se puede cambiar el rol del administrador principal")
        updates["role"] = input.role
    if input.password:
        if len(input.password) < 8:
            raise HTTPException(status_code=400, detail="La contraseña debe tener al menos 8 caracteres")
        updates["password_hash"] = hash_password(input.password)
    if updates:
        await db.users.update_one({"id": user_id}, {"$set": updates})
    return await db.users.find_one({"id": user_id}, {"_id": 0, "password_hash": 0})


@admin_router.delete("/users/{user_id}")
async def delete_user(user_id: str, authorization: str = Header(None)):
    payload = require_admin(authorization)
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    if user["email"] == ADMIN_EMAIL:
        raise HTTPException(status_code=400, detail="No se puede eliminar el administrador principal")
    if user["email"] == payload["sub"]:
        raise HTTPException(status_code=400, detail="No puedes eliminar tu propia cuenta")
    await db.users.delete_one({"id": user_id})
    return {"success": True, "message": "Usuario eliminado"}
