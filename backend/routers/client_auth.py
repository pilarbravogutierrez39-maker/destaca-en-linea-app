# B2B Client Portal authentication (separate from admin auth)
from fastapi import APIRouter, HTTPException, Header, Request
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime, timezone, timedelta
from typing import Optional
import os
import uuid
import logging
import bcrypt
import jwt

from config import db
from email_service import email_service, get_client_welcome_template

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/portal", tags=["portal-auth"])

JWT_SECRET = os.environ.get("JWT_SECRET") or "change-me"
JWT_ALGORITHM = "HS256"
TOKEN_EXPIRY_HOURS = 72


# ============================================
# MODELS
# ============================================

class FiscalAddress(BaseModel):
    street: str
    city: str
    postal_code: str
    country: str


class ClientRegisterInput(BaseModel):
    razon_social: str = Field(min_length=2)
    tax_id: str = Field(min_length=3)
    address: FiscalAddress
    contact_name: str = Field(min_length=2)
    email: EmailStr
    password: str = Field(min_length=6)


class ClientLoginInput(BaseModel):
    email: EmailStr
    password: str


class ClientTokenResponse(BaseModel):
    success: bool
    token: str
    client: dict


# ============================================
# HELPERS
# ============================================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except (ValueError, TypeError):
        return False


def generate_client_token(client_id: str, email: str, razon_social: str) -> str:
    payload = {
        "sub": client_id,
        "email": email,
        "razon_social": razon_social,
        "scope": "client",
        "iat": datetime.now(timezone.utc),
        "exp": datetime.now(timezone.utc) + timedelta(hours=TOKEN_EXPIRY_HOURS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def verify_client_token(authorization: str = None) -> dict:
    """Verify a B2B client JWT. Returns payload with client id in 'sub'."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Acceso no autorizado. Inicia sesión.")
    token = authorization.replace("Bearer ", "")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Sesión expirada. Inicia sesión de nuevo.")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token inválido")
    if payload.get("scope") != "client":
        raise HTTPException(status_code=403, detail="Token no válido para el portal de clientes")
    return payload


def _client_public(doc: dict) -> dict:
    return {
        "id": doc["id"],
        "razon_social": doc["razon_social"],
        "tax_id": doc["tax_id"],
        "address": doc["address"],
        "contact_name": doc["contact_name"],
        "email": doc["email"],
        "created_at": doc.get("created_at"),
    }


async def _seed_demo_projects(client_id: str):
    """Create demo projects so the client dashboard has something to manage."""
    demo = [
        {
            "id": str(uuid.uuid4()),
            "client_id": client_id,
            "name": "Desarrollo E-commerce B2B",
            "description": "Tienda online a medida con catálogo mayorista, pagos y panel de gestión.",
            "product_key": "online_store",
            "currency": "eur",
            "total_amount": 4800.0,
            "deposit_amount": 1440.0,
            "payment_status": "pending",
            "subscription_status": "none",
            "created_at": datetime.now(timezone.utc).isoformat(),
        },
        {
            "id": str(uuid.uuid4()),
            "client_id": client_id,
            "name": "Sitio Web Corporativo a Medida",
            "description": "Web corporativa multi-idioma optimizada para captación de leads y SEO.",
            "product_key": "custom_website",
            "currency": "eur",
            "total_amount": 2600.0,
            "deposit_amount": 780.0,
            "payment_status": "pending",
            "subscription_status": "none",
            "created_at": datetime.now(timezone.utc).isoformat(),
        },
    ]
    await db.projects.insert_many(demo)


# ============================================
# ENDPOINTS
# ============================================

@router.post("/register", response_model=ClientTokenResponse)
async def register_client(input: ClientRegisterInput):
    email = input.email.strip().lower()
    existing = await db.clients.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=409, detail="Ya existe una cuenta con este correo corporativo.")

    client_id = str(uuid.uuid4())
    doc = {
        "id": client_id,
        "razon_social": input.razon_social.strip(),
        "tax_id": input.tax_id.strip(),
        "address": input.address.model_dump(),
        "contact_name": input.contact_name.strip(),
        "email": email,
        "password_hash": hash_password(input.password),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.clients.insert_one(doc)
    await _seed_demo_projects(client_id)
    logger.info(f"New B2B client registered: {input.razon_social} ({email})")

    # Welcome email (non-blocking / best effort)
    try:
        await email_service.send_email(
            to=email,
            subject=f"Bienvenido a Destaca en Línea, {input.razon_social}",
            html_content=get_client_welcome_template(input.contact_name, input.razon_social),
        )
    except Exception as e:
        logger.error(f"Welcome email failed: {e}")

    token = generate_client_token(client_id, email, doc["razon_social"])
    return ClientTokenResponse(success=True, token=token, client=_client_public(doc))


@router.post("/login", response_model=ClientTokenResponse)
async def login_client(input: ClientLoginInput):
    email = input.email.strip().lower()
    client = await db.clients.find_one({"email": email})
    if not client or not verify_password(input.password, client.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Correo o contraseña incorrectos.")
    token = generate_client_token(client["id"], email, client["razon_social"])
    return ClientTokenResponse(success=True, token=token, client=_client_public(client))


@router.get("/me")
async def get_client_me(authorization: str = Header(None)):
    payload = verify_client_token(authorization)
    client = await db.clients.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
    if not client:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return client
