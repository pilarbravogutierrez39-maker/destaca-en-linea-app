# Client portal: Emergent-managed Google sign-in (find-or-create client, then issue our own portal JWT)
import logging
from datetime import datetime, timezone, timedelta
from typing import Literal, Optional

import httpx
import jwt
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from config import db
from routers.client_auth import (
    JWT_SECRET, JWT_ALGORITHM, FiscalAddress, ClientTokenResponse, generate_client_token, _client_public,
    business_client_doc, individual_client_doc, create_client,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/portal/google", tags=["portal-google-auth"])

EMERGENT_SESSION_URL = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"
SIGNUP_SCOPE = "google_signup"
SIGNUP_MINUTES = 30


class GoogleSessionInput(BaseModel):
    session_id: str = Field(min_length=8, max_length=512)


class GoogleCompleteInput(BaseModel):
    signup_token: str
    account_type: Literal["business", "individual"]
    full_name: str = Field(min_length=2, max_length=120)
    phone: Optional[str] = None
    razon_social: Optional[str] = None
    tax_id: Optional[str] = None
    address: Optional[FiscalAddress] = None


async def _fetch_google_identity(session_id: str) -> dict:
    try:
        async with httpx.AsyncClient(timeout=15) as http:
            res = await http.get(EMERGENT_SESSION_URL, headers={"X-Session-ID": session_id})
    except httpx.HTTPError as e:
        logger.error(f"Emergent auth unreachable: {e}")
        raise HTTPException(status_code=502, detail="No se pudo conectar con Google. Inténtalo de nuevo.")
    if res.status_code != 200:
        raise HTTPException(status_code=401, detail="No se pudo verificar tu cuenta de Google. Inténtalo de nuevo.")
    data = res.json()
    if not data.get("email"):
        raise HTTPException(status_code=401, detail="Tu cuenta de Google no tiene un correo disponible.")
    return data


@router.post("/session")
async def google_session(input: GoogleSessionInput):
    """Exchange the one-time session_id. Existing client → logged in; new email → needs signup details."""
    identity = await _fetch_google_identity(input.session_id)
    email = identity["email"].strip().lower()
    client = await db.clients.find_one({"email": email}, {"_id": 0})
    now = datetime.now(timezone.utc)
    if client:
        await db.clients.update_one({"id": client["id"]}, {"$set": {
            "google_id": identity.get("id"), "picture": identity.get("picture"), "last_login_at": now.isoformat()}})
        display = client.get("razon_social") or client.get("name") or client.get("contact_name") or "Cliente"
        return {"status": "logged_in", "token": generate_client_token(client["id"], email, display),
                "client": _client_public(client)}
    signup_token = jwt.encode({
        "scope": SIGNUP_SCOPE, "email": email, "name": identity.get("name", ""), "google_id": identity.get("id"),
        "picture": identity.get("picture"), "iat": now, "exp": now + timedelta(minutes=SIGNUP_MINUTES),
    }, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return {"status": "needs_signup", "signup_token": signup_token, "email": email, "name": identity.get("name", "")}


def _decode_signup(token: str) -> dict:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="El registro con Google ha caducado. Vuelve a pulsar «Continuar con Google».")
    if payload.get("scope") != SIGNUP_SCOPE:
        raise HTTPException(status_code=401, detail="Token de registro no válido")
    return payload


@router.post("/complete", response_model=ClientTokenResponse)
async def google_complete(input: GoogleCompleteInput):
    p = _decode_signup(input.signup_token)
    email = p["email"]
    if await db.clients.find_one({"email": email}):
        raise HTTPException(status_code=409, detail="Ya existe una cuenta con este correo. Inicia sesión con Google.")
    extra = {"auth_provider": "google", "google_id": p.get("google_id"), "picture": p.get("picture")}
    if input.account_type == "business":
        if not (input.razon_social or "").strip() or len((input.tax_id or "").strip()) < 3 or not input.address:
            raise HTTPException(status_code=422, detail="Completa la razón social, el NIF/CIF y la dirección fiscal.")
        doc = business_client_doc(email, input.razon_social, input.tax_id, input.address.model_dump(),
                                  input.full_name, None, **extra)
    else:
        doc = individual_client_doc(email, input.full_name, input.phone, None, **extra)
    return await create_client(doc)
