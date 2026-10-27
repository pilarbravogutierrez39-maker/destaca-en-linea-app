# B2B Client Portal authentication (separate from admin auth)
from fastapi import APIRouter, HTTPException, Header, Request
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime, timezone, timedelta
from typing import Optional
import os
import uuid
import secrets
import logging
import bcrypt
import jwt

from config import db
from email_service import email_service, get_client_welcome_template, get_individual_welcome_template
from marketing_service import safe_upsert_contact
from routers.auth import check_brute_force, record_failed_attempt, clear_failed_attempts, login_attempts

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/portal", tags=["portal-auth"])

JWT_SECRET = os.environ.get("JWT_SECRET") or secrets.token_urlsafe(32)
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


class IndividualRegisterInput(BaseModel):
    full_name: str = Field(min_length=2)
    email: EmailStr
    password: str = Field(min_length=6)
    phone: Optional[str] = None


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
        "account_type": doc.get("account_type", "business"),
        "razon_social": doc.get("razon_social", ""),
        "name": doc.get("name") or doc.get("contact_name", ""),
        "tax_id": doc.get("tax_id", ""),
        "address": doc.get("address"),
        "contact_name": doc.get("contact_name", ""),
        "phone": doc.get("phone", ""),
        "email": doc["email"],
        "maintenance_status": doc.get("maintenance_status", "none"),
        "created_at": doc.get("created_at"),
    }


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
        "account_type": "business",
        "razon_social": input.razon_social.strip(),
        "tax_id": input.tax_id.strip(),
        "address": input.address.model_dump(),
        "contact_name": input.contact_name.strip(),
        "email": email,
        "password_hash": hash_password(input.password),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.clients.insert_one(doc)
    logger.info(f"New B2B client registered: {input.razon_social} ({email})")
    await safe_upsert_contact(email, doc["contact_name"], doc["razon_social"], "", ["cliente", "b2b"], source="cliente")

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


@router.post("/register/individual", response_model=ClientTokenResponse)
async def register_individual(input: IndividualRegisterInput):
    email = input.email.strip().lower()
    existing = await db.clients.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=409, detail="Ya existe una cuenta con este correo.")

    client_id = str(uuid.uuid4())
    name = input.full_name.strip()
    doc = {
        "id": client_id,
        "account_type": "individual",
        "name": name,
        "contact_name": name,
        "razon_social": "",
        "tax_id": "",
        "address": None,
        "phone": (input.phone or "").strip(),
        "email": email,
        "password_hash": hash_password(input.password),
        "maintenance_status": "none",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.clients.insert_one(doc)
    logger.info(f"New individual client registered: {name} ({email})")
    await safe_upsert_contact(email, name, "", doc["phone"], ["cliente", "particular"], source="cliente")

    try:
        await email_service.send_email(
            to=email,
            subject=f"Bienvenido a Destaca en Línea, {name}",
            html_content=get_individual_welcome_template(name),
        )
    except Exception as e:
        logger.error(f"Welcome email failed: {e}")

    token = generate_client_token(client_id, email, name)
    return ClientTokenResponse(success=True, token=token, client=_client_public(doc))


@router.post("/login", response_model=ClientTokenResponse)
async def login_client(input: ClientLoginInput, request: Request):
    client_ip = request.client.host if request.client else "unknown"
    key = f"portal:{client_ip}"
    if not check_brute_force(key):
        remaining = (login_attempts[key]["locked_until"] - datetime.now(timezone.utc)).seconds
        raise HTTPException(status_code=429, detail=f"Demasiados intentos fallidos. Intenta de nuevo en {remaining} segundos.")

    email = input.email.strip().lower()
    client = await db.clients.find_one({"email": email})
    if not client or not verify_password(input.password, client.get("password_hash", "")):
        record_failed_attempt(key)
        raise HTTPException(status_code=401, detail="Correo o contraseña incorrectos.")
    clear_failed_attempts(key)
    display = client.get("razon_social") or client.get("name") or client.get("contact_name") or "Cliente"
    token = generate_client_token(client["id"], email, display)
    return ClientTokenResponse(success=True, token=token, client=_client_public(client))


@router.get("/me")
async def get_client_me(authorization: str = Header(None)):
    payload = verify_client_token(authorization)
    client = await db.clients.find_one({"id": payload["sub"]})
    if not client:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return _client_public(client)
