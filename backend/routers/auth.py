# Admin authentication router with JWT + DB users (roles: admin/editor)
from fastapi import APIRouter, HTTPException, Header, Request
from datetime import datetime, timezone, timedelta
import os
import secrets
import logging
import bcrypt
import jwt

from config import ADMIN_EMAIL, ADMIN_PASSWORD, db
from models import AdminLoginInput, AdminTokenResponse

router = APIRouter(prefix="/api/admin", tags=["admin"])

JWT_SECRET = os.environ.get("JWT_SECRET") or secrets.token_urlsafe(32)
JWT_ALGORITHM = "HS256"
TOKEN_EXPIRY_HOURS = 24

# Brute force protection
login_attempts = {}
MAX_LOGIN_ATTEMPTS = 5
LOCKOUT_DURATION = 300  # 5 minutes


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except (ValueError, TypeError):
        return False


def check_brute_force(client_ip: str) -> bool:
    if client_ip in login_attempts:
        attempt_data = login_attempts[client_ip]
        if attempt_data.get("locked_until"):
            if datetime.now(timezone.utc) < attempt_data["locked_until"]:
                return False
            else:
                del login_attempts[client_ip]
    return True


def record_failed_attempt(client_ip: str):
    if client_ip not in login_attempts:
        login_attempts[client_ip] = {"count": 0}
    login_attempts[client_ip]["count"] += 1
    if login_attempts[client_ip]["count"] >= MAX_LOGIN_ATTEMPTS:
        login_attempts[client_ip]["locked_until"] = datetime.now(timezone.utc) + timedelta(seconds=LOCKOUT_DURATION)
        logging.warning(f"IP {client_ip} locked out")


def clear_failed_attempts(client_ip: str):
    if client_ip in login_attempts:
        del login_attempts[client_ip]


def generate_jwt_token(email: str, role: str = "admin", name: str = "") -> str:
    payload = {
        "sub": email,
        "role": role,
        "name": name,
        "iat": datetime.now(timezone.utc),
        "exp": datetime.now(timezone.utc) + timedelta(hours=TOKEN_EXPIRY_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def verify_admin_token(authorization: str = None):
    """Verify JWT token from Authorization header. Returns payload dict."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Token de autenticación requerido")

    token = authorization.replace("Bearer ", "")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("scope") not in (None, "admin"):
            raise HTTPException(status_code=403, detail="Token no válido para el panel de administración")
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expirado. Por favor, inicia sesión de nuevo.")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token inválido")


def require_admin(authorization: str = None):
    """Verify token AND admin role."""
    payload = verify_admin_token(authorization)
    if payload.get("role", "admin") != "admin":
        raise HTTPException(status_code=403, detail="Se requieren permisos de administrador")
    return payload


async def seed_admin_user():
    """Ensure the main admin exists in db.users with a bcrypt hash."""
    if not ADMIN_PASSWORD:
        return
    existing = await db.users.find_one({"email": ADMIN_EMAIL})
    if existing is None:
        import uuid
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": ADMIN_EMAIL,
            "name": "Administrador",
            "role": "admin",
            "password_hash": hash_password(ADMIN_PASSWORD),
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        logging.info("Admin user seeded")
    elif not verify_password(ADMIN_PASSWORD, existing.get("password_hash", "")):
        await db.users.update_one(
            {"email": ADMIN_EMAIL},
            {"$set": {"password_hash": hash_password(ADMIN_PASSWORD), "role": "admin"}}
        )
        logging.info("Admin password hash updated")


@router.post("/login", response_model=AdminTokenResponse)
async def admin_login(input: AdminLoginInput, request: Request):
    """Login with brute force protection and JWT (users stored in DB)"""
    client_ip = request.client.host if request.client else "unknown"

    if not check_brute_force(client_ip):
        remaining_time = (login_attempts[client_ip]["locked_until"] - datetime.now(timezone.utc)).seconds
        raise HTTPException(status_code=429, detail=f"Demasiados intentos fallidos. Intenta de nuevo en {remaining_time} segundos.")

    email = input.email.strip().lower()
    user = await db.users.find_one({"email": email})

    if user and verify_password(input.password, user.get("password_hash", "")):
        clear_failed_attempts(client_ip)
        role = user.get("role", "editor")
        name = user.get("name", "")
        token = generate_jwt_token(email, role, name)
        logging.info(f"Login successful ({role}) from IP: {client_ip}")
        return AdminTokenResponse(success=True, token=token, message="Login exitoso", role=role, name=name)

    record_failed_attempt(client_ip)
    attempts_remaining = MAX_LOGIN_ATTEMPTS - login_attempts.get(client_ip, {}).get("count", 0)
    logging.warning(f"Failed login attempt from IP: {client_ip}")

    if attempts_remaining > 0:
        raise HTTPException(status_code=401, detail=f"Credenciales incorrectas. {attempts_remaining} intentos restantes.")
    else:
        raise HTTPException(status_code=429, detail="Cuenta bloqueada temporalmente por múltiples intentos fallidos.")


@router.get("/me")
async def get_me(authorization: str = Header(None)):
    """Return current authenticated user info"""
    payload = verify_admin_token(authorization)
    user = await db.users.find_one({"email": payload["sub"]}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return user
