# Admin authentication router with JWT
from fastapi import APIRouter, HTTPException, Header, Request
from datetime import datetime, timezone, timedelta
import secrets
import logging
import jwt

from config import ADMIN_EMAIL, ADMIN_PASSWORD, db
from models import AdminLoginInput, AdminTokenResponse

router = APIRouter(prefix="/api/admin", tags=["admin"])

# JWT Configuration
JWT_SECRET = secrets.token_urlsafe(32)  # In production, use env variable
JWT_ALGORITHM = "HS256"
TOKEN_EXPIRY_HOURS = 24

# Brute force protection
login_attempts = {}
MAX_LOGIN_ATTEMPTS = 5
LOCKOUT_DURATION = 300  # 5 minutes


def check_brute_force(client_ip: str) -> bool:
    """Check if IP is locked out"""
    if client_ip in login_attempts:
        attempt_data = login_attempts[client_ip]
        if attempt_data.get("locked_until"):
            if datetime.now(timezone.utc) < attempt_data["locked_until"]:
                return False
            else:
                del login_attempts[client_ip]
    return True


def record_failed_attempt(client_ip: str):
    """Record a failed login attempt"""
    if client_ip not in login_attempts:
        login_attempts[client_ip] = {"count": 0}
    
    login_attempts[client_ip]["count"] += 1
    
    if login_attempts[client_ip]["count"] >= MAX_LOGIN_ATTEMPTS:
        login_attempts[client_ip]["locked_until"] = datetime.now(timezone.utc) + timedelta(seconds=LOCKOUT_DURATION)
        logging.warning(f"IP {client_ip} locked out")


def clear_failed_attempts(client_ip: str):
    """Clear failed attempts after successful login"""
    if client_ip in login_attempts:
        del login_attempts[client_ip]


def generate_jwt_token(email: str) -> str:
    """Generate JWT token"""
    payload = {
        "sub": email,
        "iat": datetime.now(timezone.utc),
        "exp": datetime.now(timezone.utc) + timedelta(hours=TOKEN_EXPIRY_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def verify_admin_token(authorization: str = None):
    """Verify JWT token from Authorization header"""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Token de autenticación requerido")
    
    token = authorization.replace("Bearer ", "")
    
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload["sub"]
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expirado. Por favor, inicia sesión de nuevo.")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token inválido")


@router.post("/login", response_model=AdminTokenResponse)
async def admin_login(input: AdminLoginInput, request: Request):
    """Admin login with brute force protection and JWT"""
    client_ip = request.client.host if request.client else "unknown"
    
    if not check_brute_force(client_ip):
        remaining_time = (login_attempts[client_ip]["locked_until"] - datetime.now(timezone.utc)).seconds
        raise HTTPException(status_code=429, detail=f"Demasiados intentos fallidos. Intenta de nuevo en {remaining_time} segundos.")
    
    if input.email == ADMIN_EMAIL and input.password == ADMIN_PASSWORD:
        clear_failed_attempts(client_ip)
        token = generate_jwt_token(input.email)
        logging.info(f"Admin login successful from IP: {client_ip}")
        return AdminTokenResponse(success=True, token=token, message="Login exitoso")
    
    record_failed_attempt(client_ip)
    attempts_remaining = MAX_LOGIN_ATTEMPTS - login_attempts.get(client_ip, {}).get("count", 0)
    logging.warning(f"Failed admin login attempt from IP: {client_ip}")
    
    if attempts_remaining > 0:
        raise HTTPException(status_code=401, detail=f"Credenciales incorrectas. {attempts_remaining} intentos restantes.")
    else:
        raise HTTPException(status_code=429, detail="Cuenta bloqueada temporalmente por múltiples intentos fallidos.")
