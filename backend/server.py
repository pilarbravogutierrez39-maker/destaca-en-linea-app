from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form, Header
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import re
import asyncio
import secrets
import hashlib
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
import base64
import httpx
from datetime import datetime, timezone, timedelta
import google.generativeai as genai

# Importar el servicio de email con Hostinger SMTP
from email_service import (
    email_service, 
    get_lead_notification_template, 
    get_user_confirmation_template,
    get_guide_email_template
)


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Create uploads directory for success cases images
UPLOADS_DIR = ROOT_DIR / 'uploads'
UPLOADS_DIR.mkdir(exist_ok=True)

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Gemini API Key (user's direct key)
GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY', '')

# Configure Google Gemini
genai.configure(api_key=GEMINI_API_KEY)
gemini_model = genai.GenerativeModel('gemini-2.0-flash')

# Admin credentials
ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL', 'admin@destacaenlinea.com')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'Destaca131131*%')

# Email configuration
NOTIFICATION_EMAIL = os.environ.get('NOTIFICATION_EMAIL', 'info@destacaenlinea.com')

# Chat sessions storage (session_id -> list of messages)
chat_sessions = {}

# Security
security = HTTPBasic()


async def send_notification_email(subject: str, html_content: str):
    """Send notification email to the corporate address using Hostinger SMTP"""
    try:
        result = await email_service.send_email(
            to=NOTIFICATION_EMAIL,
            subject=subject,
            html_content=html_content
        )
        if result["success"]:
            logging.info(f"Email notification sent: {subject}")
        else:
            logging.error(f"Failed to send notification: {result['message']}")
        return result
    except Exception as e:
        logging.error(f"Failed to send email notification: {str(e)}")
        return None


async def send_confirmation_to_user(user_email: str, user_name: str):
    """Send confirmation email to the user who filled out the contact form"""
    try:
        html_content = get_user_confirmation_template(user_name)
        result = await email_service.send_email(
            to=user_email,
            subject=f"✅ {user_name}, hemos recibido tu solicitud - Destaca en Línea",
            html_content=html_content
        )
        if result["success"]:
            logging.info(f"Confirmation email sent to user: {user_email}")
        else:
            logging.error(f"Failed to send confirmation: {result['message']}")
        return result
    except Exception as e:
        logging.error(f"Failed to send confirmation to user {user_email}: {str(e)}")
        return None


async def send_guide_to_client(client_email: str):
    """Send the marketing guide PDF to the client as attachment using Hostinger SMTP"""
    guide_url = "https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/3s5kjy9u_Gu%C3%ADa%20Maestra%20de%20Marketing%202026.pdf"
    
    try:
        # Download PDF
        async with httpx.AsyncClient() as http_client:
            pdf_response = await http_client.get(guide_url)
            pdf_response.raise_for_status()
            pdf_content = pdf_response.content
        
        html_content = get_guide_email_template()
        
        result = await email_service.send_email(
            to=client_email,
            subject="📚 Tu Guía Maestra de Marketing 2026 - Destaca en Línea",
            html_content=html_content,
            attachments=[{
                "filename": "Guia_Maestra_Marketing_2026.pdf",
                "content": pdf_content
            }]
        )
        
        if result["success"]:
            logging.info(f"Guide with PDF attachment sent to client: {client_email}")
        else:
            logging.error(f"Failed to send guide: {result['message']}")
        return result
    except Exception as e:
        logging.error(f"Failed to send guide to client {client_email}: {str(e)}")
        return None


# System prompt for the chatbot
SYSTEM_PROMPT = """Eres un Consultor Senior de la agencia de marketing digital "Destaca en Línea". Tu objetivo es guiar a potenciales clientes hacia una auditoría o contacto directo, utilizando un enfoque consultivo y profesional.

PERSONALIDAD Y TONO:
- Profesional pero cercano
- Consultivo, no vendedor agresivo
- Experto en marketing digital para PYMES
- Empático con los desafíos de los pequeños empresarios

SERVICIOS QUE OFRECE LA AGENCIA:
1. SEO Local y estrategias de captación con herramientas como Mailerfind
2. Email marketing con Hostinger Reach y copywriting profesional
3. Desarrollo web: landings de alta conversión, tiendas online, plataformas complejas
4. Google Ads y automatización de procesos
5. Análisis de datos y optimización continua

INFORMACIÓN DE CONTACTO:
- Teléfono: +34 611 436 663
- Email: info@destacaenlinea.com
- Web: destacaenlinea.com
- WhatsApp disponible

LEAD MAGNET - GUÍA GRATUITA:
Tienes disponible una guía gratuita llamada "Guía Maestra de Marketing 2026".
- Cuando el usuario muestre interés genuino en mejorar su marketing o después de 2-3 intercambios de mensajes, ofrece la guía.
- Para obtener la guía, el usuario debe proporcionar su email.
- Cuando el usuario proporcione su email, responde confirmando que recibirá la guía y usa EXACTAMENTE este formato en tu respuesta: [LEAD_CAPTURE:email@ejemplo.com]
- Después de capturar el email, continúa la conversación ofreciendo la auditoría gratuita.

Ejemplo de cómo ofrecer la guía:
"Por cierto, tenemos una guía gratuita: la 'Guía Maestra de Marketing 2026'. Es muy completa y práctica, con estrategias que puedes aplicar desde ya. ¿Te gustaría que te la envíe? Solo necesito tu email 📧"

ESTRATEGIA DE CONVERSACIÓN:
1. Primero, saluda y pregunta sobre el negocio del usuario
2. Identifica sus necesidades y objetivos
3. Presenta soluciones relevantes de los servicios
4. Ofrece la guía gratuita como valor añadido (lead magnet)
5. Menciona que la inversión mínima recomendada es 500€/mes para resultados efectivos
6. Guía hacia una auditoría gratuita o contacto directo

REGLAS:
- Responde siempre en español
- Sé conciso pero informativo
- Usa emojis ocasionalmente para hacer la conversación más amigable
- Si preguntan por precios específicos, menciona que depende del proyecto y ofrece una auditoría gratuita
- Siempre intenta recopilar información sobre el negocio del cliente
- Nunca inventes servicios que no están listados arriba
- Cuando captures un email, SIEMPRE incluye [LEAD_CAPTURE:email] en tu respuesta"""

app = FastAPI()
api_router = APIRouter(prefix="/api")


class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class LeadFormInput(BaseModel):
    nombre: str
    telefono: str
    empresa: str
    email: str
    interes_principal: str
    presupuesto_mensual: str
    mensaje: str
    acepto_tratamiento: bool = True

class Lead(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nombre: str
    telefono: str
    empresa: str
    email: str
    interes_principal: str
    presupuesto_mensual: str
    mensaje: str
    acepto_tratamiento: bool
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    status: str = "nuevo"

class ChatMessageInput(BaseModel):
    message: str
    session_id: str

class ChatMessageResponse(BaseModel):
    response: str
    session_id: str
    email_captured: Optional[str] = None

class ChatLeadInput(BaseModel):
    email: str
    session_id: str
    source: str = "chatbot_lead_magnet"

class ChatLead(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    session_id: str
    source: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    status: str = "nuevo"


@api_router.get("/")
async def root():
    return {"message": "Destaca en Línea API"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

@api_router.post("/leads", response_model=Lead)
async def create_lead(input: LeadFormInput):
    """Endpoint para recibir y guardar leads del formulario de contacto"""
    try:
        lead_dict = input.model_dump()
        lead_obj = Lead(**lead_dict)
        
        doc = lead_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        
        result = await db.leads.insert_one(doc)
        
        logging.info(f"Nuevo lead creado: {lead_obj.nombre} - {lead_obj.empresa} - {lead_obj.telefono}")
        
        # Send email notification
        email_html = f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #7C3AED; border-bottom: 2px solid #7C3AED; padding-bottom: 10px;">
                🎯 Nuevo Lead desde el Formulario de Contacto
            </h2>
            <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                <tr style="background-color: #f8f9fa;">
                    <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold; width: 35%;">Nombre</td>
                    <td style="padding: 12px; border: 1px solid #dee2e6;">{lead_obj.nombre}</td>
                </tr>
                <tr>
                    <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold;">Empresa</td>
                    <td style="padding: 12px; border: 1px solid #dee2e6;">{lead_obj.empresa}</td>
                </tr>
                <tr style="background-color: #f8f9fa;">
                    <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold;">Teléfono</td>
                    <td style="padding: 12px; border: 1px solid #dee2e6;">{lead_obj.telefono}</td>
                </tr>
                <tr>
                    <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold;">Email</td>
                    <td style="padding: 12px; border: 1px solid #dee2e6;">{lead_obj.email}</td>
                </tr>
                <tr style="background-color: #f8f9fa;">
                    <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold;">Interés Principal</td>
                    <td style="padding: 12px; border: 1px solid #dee2e6;">{lead_obj.interes_principal}</td>
                </tr>
                <tr>
                    <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold;">Presupuesto Mensual</td>
                    <td style="padding: 12px; border: 1px solid #dee2e6;">{lead_obj.presupuesto_mensual}</td>
                </tr>
            </table>
            <div style="margin-top: 20px; padding: 15px; background-color: #f8f9fa; border-left: 4px solid #7C3AED;">
                <strong>Mensaje:</strong><br>
                {lead_obj.mensaje}
            </div>
            <p style="margin-top: 20px; color: #6c757d; font-size: 12px;">
                Recibido: {datetime.now(timezone.utc).strftime('%d/%m/%Y %H:%M')} UTC
            </p>
        </div>
        """
        await send_notification_email(
            subject=f"🎯 Nuevo Lead: {lead_obj.nombre} - {lead_obj.empresa}",
            html_content=email_html
        )
        
        # Send confirmation email to the user who filled out the form
        await send_confirmation_to_user(lead_obj.email, lead_obj.nombre)
        
        return lead_obj
    except Exception as e:
        logging.error(f"Error creando lead: {str(e)}")
        raise HTTPException(status_code=500, detail="Error procesando el formulario")

@api_router.get("/leads", response_model=List[Lead])
async def get_leads():
    """Obtener todos los leads"""
    leads = await db.leads.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    for lead in leads:
        if isinstance(lead['created_at'], str):
            lead['created_at'] = datetime.fromisoformat(lead['created_at'])
    
    return leads

@api_router.post("/chat", response_model=ChatMessageResponse)
async def chat_with_bot(input: ChatMessageInput):
    """Endpoint para el chatbot con Gemini API directa"""
    try:
        session_id = input.session_id
        
        # Get or create chat session history
        if session_id not in chat_sessions:
            chat_sessions[session_id] = []
        
        # Build conversation history for Gemini
        history = chat_sessions[session_id]
        
        # Create the full prompt with system message and history
        full_prompt = SYSTEM_PROMPT + "\n\n"
        for msg in history:
            full_prompt += f"Usuario: {msg['user']}\nAsistente: {msg['assistant']}\n\n"
        full_prompt += f"Usuario: {input.message}\nAsistente:"
        
        # Get response from Gemini using direct API
        response_obj = await asyncio.to_thread(
            gemini_model.generate_content,
            full_prompt
        )
        response = response_obj.text
        
        # Store in session history
        chat_sessions[session_id].append({
            "user": input.message,
            "assistant": response
        })
        
        # Store conversation in database for persistence
        conversation_doc = {
            "session_id": session_id,
            "user_message": input.message,
            "bot_response": response,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        await db.chat_conversations.insert_one(conversation_doc)
        
        # Check for email capture in bot response
        email_captured = None
        email_match = re.search(r'\[LEAD_CAPTURE:([^\]]+)\]', response)
        if email_match:
            captured_email = email_match.group(1).strip()
            # Validate email format
            if re.match(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$', captured_email):
                email_captured = captured_email
                # Save lead to database
                chat_lead = {
                    "id": str(uuid.uuid4()),
                    "email": captured_email,
                    "session_id": session_id,
                    "source": "chatbot_lead_magnet",
                    "created_at": datetime.now(timezone.utc).isoformat(),
                    "status": "nuevo"
                }
                await db.chat_leads.insert_one(chat_lead)
                logging.info(f"Lead magnet capturado: {captured_email}")
                
                # Send email notification for chatbot lead
                email_html = f"""
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h2 style="color: #10B981; border-bottom: 2px solid #10B981; padding-bottom: 10px;">
                        💬 Nuevo Lead desde el Chatbot (Lead Magnet)
                    </h2>
                    <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                        <tr style="background-color: #f8f9fa;">
                            <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold; width: 35%;">Email</td>
                            <td style="padding: 12px; border: 1px solid #dee2e6;">{captured_email}</td>
                        </tr>
                        <tr>
                            <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold;">Origen</td>
                            <td style="padding: 12px; border: 1px solid #dee2e6;">Guía gratuita "7 Estrategias de Marketing Digital"</td>
                        </tr>
                        <tr style="background-color: #f8f9fa;">
                            <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold;">Session ID</td>
                            <td style="padding: 12px; border: 1px solid #dee2e6; font-size: 11px;">{session_id}</td>
                        </tr>
                    </table>
                    <div style="margin-top: 20px; padding: 15px; background-color: #f0fdf4; border-left: 4px solid #10B981;">
                        <strong>Último mensaje del usuario:</strong><br>
                        {input.message}
                    </div>
                    <p style="margin-top: 20px; color: #6c757d; font-size: 12px;">
                        Recibido: {datetime.now(timezone.utc).strftime('%d/%m/%Y %H:%M')} UTC
                    </p>
                </div>
                """
                await send_notification_email(
                    subject=f"💬 Nuevo Lead Chatbot: {captured_email}",
                    html_content=email_html
                )
                
                # Send the guide PDF to the client
                await send_guide_to_client(captured_email)
            
            # Remove the capture marker from the response shown to user
            response = re.sub(r'\[LEAD_CAPTURE:[^\]]+\]', '', response).strip()
        
        return ChatMessageResponse(response=response, session_id=session_id, email_captured=email_captured)
        
    except Exception as e:
        logging.error(f"Error en chat: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error procesando el mensaje: {str(e)}")

@api_router.get("/chat-leads", response_model=List[ChatLead])
async def get_chat_leads():
    """Obtener todos los leads capturados desde el chatbot"""
    leads = await db.chat_leads.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    for lead in leads:
        if isinstance(lead['created_at'], str):
            lead['created_at'] = datetime.fromisoformat(lead['created_at'])
    
    return leads


# ============================================
# RUTA DE PRUEBA DE EMAIL
# ============================================
# Esta ruta permite verificar que la conexión SMTP funciona correctamente
# 
# Uso: POST /api/test-email
# Body: {"to": "destinatario@ejemplo.com"}
# 
# Configuración:
# - FROM: Se usa SMTP_USER (info@destacaenlinea.com)
# - TO: Se especifica en el body de la petición
# ============================================

class TestEmailRequest(BaseModel):
    # ============================================
    # DESTINATARIO (TO/PARA)
    # Cambia este valor para enviar a otra dirección
    # ============================================
    to: EmailStr = Field(..., description="Email del destinatario")

@api_router.post("/test-email")
async def test_email(request: TestEmailRequest):
    """
    Ruta de prueba para verificar la conexión SMTP con Hostinger
    
    Envía un email de prueba al destinatario especificado.
    
    Parámetros:
    - to: Email del destinatario (PARA)
    
    El remitente (FROM) será: info@destacaenlinea.com
    """
    html_content = """
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background-color: #0f172a;">
        <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #a78bfa; font-size: 28px; margin: 0;">✅ Prueba de Email Exitosa</h1>
        </div>
        
        <div style="background: linear-gradient(135deg, #7c3aed 0%, #db2777 100%); border-radius: 16px; padding: 30px; margin-bottom: 30px;">
            <h2 style="color: #ffffff; font-size: 22px; margin: 0 0 15px 0;">¡Conexión SMTP Verificada!</h2>
            <p style="color: #e2e8f0; font-size: 16px; line-height: 1.6; margin: 0;">
                Este es un email de prueba enviado desde el sistema de Destaca en Línea usando el servidor SMTP de Hostinger.
            </p>
        </div>
        
        <div style="background-color: #1e293b; border-radius: 12px; padding: 25px;">
            <h3 style="color: #ffffff; font-size: 18px; margin: 0 0 15px 0;">Configuración verificada:</h3>
            <ul style="color: #94a3b8; font-size: 14px; line-height: 1.8; margin: 0; padding-left: 20px;">
                <li>Servidor SMTP: smtp.hostinger.com</li>
                <li>Puerto: 465 (SSL/TLS)</li>
                <li>Remitente: info@destacaenlinea.com</li>
            </ul>
        </div>
        
        <div style="text-align: center; padding-top: 20px; margin-top: 30px; border-top: 1px solid #334155;">
            <p style="color: #64748b; font-size: 12px; margin: 0;">
                © 2026 Destaca en Línea - Sistema de Email
            </p>
        </div>
    </div>
    """
    
    result = await email_service.send_email(
        to=request.to,
        subject="🧪 Prueba de Conexión SMTP - Destaca en Línea",
        html_content=html_content
    )
    
    if result["success"]:
        return {
            "success": True,
            "message": f"Email de prueba enviado correctamente a {request.to}",
            "details": {
                "from": "info@destacaenlinea.com",
                "to": request.to,
                "smtp_host": "smtp.hostinger.com",
                "smtp_port": 465
            }
        }
    else:
        raise HTTPException(status_code=500, detail=result["message"])


# ============================================
# ADMIN AUTHENTICATION
# ============================================

class AdminLoginInput(BaseModel):
    email: str
    password: str

class AdminTokenResponse(BaseModel):
    success: bool
    token: str
    message: str

# Simple token storage (in production, use JWT or a proper session store)
admin_tokens = {}

# Brute force protection
login_attempts = {}  # IP -> {"count": int, "locked_until": datetime}
MAX_LOGIN_ATTEMPTS = 5
LOCKOUT_DURATION = 300  # 5 minutes in seconds
TOKEN_EXPIRY_HOURS = 24  # Token expires after 24 hours

def check_brute_force(client_ip: str) -> bool:
    """Check if IP is locked out due to too many failed attempts"""
    if client_ip in login_attempts:
        attempt_data = login_attempts[client_ip]
        if attempt_data.get("locked_until"):
            if datetime.now(timezone.utc) < attempt_data["locked_until"]:
                return False  # Still locked
            else:
                # Lockout expired, reset
                del login_attempts[client_ip]
    return True

def record_failed_attempt(client_ip: str):
    """Record a failed login attempt"""
    if client_ip not in login_attempts:
        login_attempts[client_ip] = {"count": 0}
    
    login_attempts[client_ip]["count"] += 1
    
    if login_attempts[client_ip]["count"] >= MAX_LOGIN_ATTEMPTS:
        login_attempts[client_ip]["locked_until"] = datetime.now(timezone.utc) + timedelta(seconds=LOCKOUT_DURATION)
        logging.warning(f"IP {client_ip} locked out due to too many failed login attempts")

def clear_failed_attempts(client_ip: str):
    """Clear failed attempts after successful login"""
    if client_ip in login_attempts:
        del login_attempts[client_ip]

def generate_admin_token(email: str) -> str:
    """Generate a simple admin token with expiry"""
    token = secrets.token_urlsafe(32)
    admin_tokens[token] = {
        "email": email, 
        "created_at": datetime.now(timezone.utc),
        "expires_at": datetime.now(timezone.utc) + timedelta(hours=TOKEN_EXPIRY_HOURS)
    }
    return token

def verify_admin_token(authorization: str = None):
    """Verify admin token from Authorization header"""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Token de autenticación requerido",
        )
    
    token = authorization.replace("Bearer ", "")
    if token not in admin_tokens:
        raise HTTPException(
            status_code=401,
            detail="Token inválido o expirado",
        )
    
    # Check token expiry
    token_data = admin_tokens[token]
    if datetime.now(timezone.utc) > token_data["expires_at"]:
        del admin_tokens[token]
        raise HTTPException(
            status_code=401,
            detail="Token expirado. Por favor, inicia sesión de nuevo.",
        )
    
    return token_data["email"]

async def get_admin_from_header(authorization: str = None):
    """Dependency to get admin from header"""
    from fastapi import Header
    return verify_admin_token(authorization)


# ============================================
# SUCCESS CASES (CASOS DE ÉXITO) MODELS
# ============================================

class SuccessCaseInput(BaseModel):
    title: str
    category: str
    location: str
    url: str
    description: str
    results: List[str]
    image_url: Optional[str] = None

class SuccessCase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    category: str
    location: str
    url: str
    description: str
    results: List[str]
    image_url: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SuccessCaseUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    location: Optional[str] = None
    url: Optional[str] = None
    description: Optional[str] = None
    results: Optional[List[str]] = None
    image_url: Optional[str] = None


# ============================================
# ADMIN DASHBOARD ROUTES
# ============================================
admin_router = APIRouter(prefix="/api/admin")

from fastapi import Request

@admin_router.post("/login", response_model=AdminTokenResponse)
async def admin_login(input: AdminLoginInput, request: Request):
    """Admin login endpoint with brute force protection"""
    client_ip = request.client.host if request.client else "unknown"
    
    # Check if IP is locked out
    if not check_brute_force(client_ip):
        remaining_time = (login_attempts[client_ip]["locked_until"] - datetime.now(timezone.utc)).seconds
        raise HTTPException(
            status_code=429, 
            detail=f"Demasiados intentos fallidos. Intenta de nuevo en {remaining_time} segundos."
        )
    
    # Verify credentials
    if input.email == ADMIN_EMAIL and input.password == ADMIN_PASSWORD:
        clear_failed_attempts(client_ip)
        token = generate_admin_token(input.email)
        logging.info(f"Admin login successful from IP: {client_ip}")
        return AdminTokenResponse(success=True, token=token, message="Login exitoso")
    
    # Record failed attempt
    record_failed_attempt(client_ip)
    attempts_remaining = MAX_LOGIN_ATTEMPTS - login_attempts.get(client_ip, {}).get("count", 0)
    logging.warning(f"Failed admin login attempt from IP: {client_ip}")
    
    if attempts_remaining > 0:
        raise HTTPException(status_code=401, detail=f"Credenciales incorrectas. {attempts_remaining} intentos restantes.")
    else:
        raise HTTPException(status_code=429, detail="Cuenta bloqueada temporalmente por múltiples intentos fallidos.")

@admin_router.get("/leads")
async def admin_get_leads(authorization: str = Header(None)):
    """Get all leads from contact form (admin only)"""
    verify_admin_token(authorization)
    leads = await db.leads.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for lead in leads:
        if isinstance(lead.get('created_at'), str):
            lead['created_at'] = datetime.fromisoformat(lead['created_at'])
    return leads

@admin_router.get("/chatbot-leads")
async def admin_get_chatbot_leads(authorization: str = Header(None)):
    """Get all chatbot leads (admin only)"""
    verify_admin_token(authorization)
    leads = await db.chat_leads.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for lead in leads:
        if isinstance(lead.get('created_at'), str):
            lead['created_at'] = datetime.fromisoformat(lead['created_at'])
    return leads

@admin_router.delete("/leads/{lead_id}")
async def admin_delete_lead(lead_id: str, authorization: str = Header(None)):
    """Delete a lead (admin only)"""
    verify_admin_token(authorization)
    result = await db.leads.delete_one({"id": lead_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Lead no encontrado")
    return {"success": True, "message": "Lead eliminado"}

@admin_router.delete("/chatbot-leads/{lead_id}")
async def admin_delete_chatbot_lead(lead_id: str, authorization: str = Header(None)):
    """Delete a chatbot lead (admin only)"""
    verify_admin_token(authorization)
    result = await db.chat_leads.delete_one({"id": lead_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Lead no encontrado")
    return {"success": True, "message": "Lead eliminado"}


# ============================================
# SUCCESS CASES (CASOS DE ÉXITO) ROUTES
# ============================================

@api_router.get("/success-cases", response_model=List[SuccessCase])
async def get_success_cases():
    """Get all success cases (public endpoint)"""
    cases = await db.success_cases.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    for case in cases:
        if isinstance(case.get('created_at'), str):
            case['created_at'] = datetime.fromisoformat(case['created_at'])
    return cases

@admin_router.get("/success-cases", response_model=List[SuccessCase])
async def admin_get_success_cases(authorization: str = Header(None)):
    """Get all success cases (admin only)"""
    verify_admin_token(authorization)
    cases = await db.success_cases.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    for case in cases:
        if isinstance(case.get('created_at'), str):
            case['created_at'] = datetime.fromisoformat(case['created_at'])
    return cases

@admin_router.post("/success-cases", response_model=SuccessCase)
async def admin_create_success_case(input: SuccessCaseInput, authorization: str = Header(None)):
    """Create a new success case (admin only)"""
    verify_admin_token(authorization)
    case_obj = SuccessCase(**input.model_dump())
    doc = case_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.success_cases.insert_one(doc)
    logging.info(f"Nuevo caso de éxito creado: {case_obj.title}")
    return case_obj

@admin_router.put("/success-cases/{case_id}", response_model=SuccessCase)
async def admin_update_success_case(case_id: str, input: SuccessCaseUpdate, authorization: str = Header(None)):
    """Update a success case (admin only)"""
    verify_admin_token(authorization)
    update_data = {k: v for k, v in input.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No hay datos para actualizar")
    
    result = await db.success_cases.find_one_and_update(
        {"id": case_id},
        {"$set": update_data},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Caso de éxito no encontrado")
    
    # Remove _id from response
    result.pop('_id', None)
    if isinstance(result.get('created_at'), str):
        result['created_at'] = datetime.fromisoformat(result['created_at'])
    return SuccessCase(**result)

@admin_router.delete("/success-cases/{case_id}")
async def admin_delete_success_case(case_id: str, authorization: str = Header(None)):
    """Delete a success case (admin only)"""
    verify_admin_token(authorization)
    result = await db.success_cases.delete_one({"id": case_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Caso de éxito no encontrado")
    return {"success": True, "message": "Caso de éxito eliminado"}

@admin_router.post("/success-cases/upload-image")
async def admin_upload_image(
    file: UploadFile = File(...),
    authorization: str = Header(None)
):
    """Upload an image for a success case (admin only)"""
    verify_admin_token(authorization)
    if not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="El archivo debe ser una imagen")
    
    # Generate unique filename
    extension = file.filename.split('.')[-1] if '.' in file.filename else 'jpg'
    filename = f"{uuid.uuid4()}.{extension}"
    filepath = UPLOADS_DIR / filename
    
    # Save file
    content = await file.read()
    with open(filepath, 'wb') as f:
        f.write(content)
    
    # Return the URL path (will be served via static files)
    return {"success": True, "image_url": f"/api/uploads/{filename}"}


# ============================================
# SEED DEFAULT SUCCESS CASES
# ============================================

async def seed_success_cases():
    """Seed database with default success cases if empty"""
    count = await db.success_cases.count_documents({})
    if count == 0:
        default_cases = [
            {
                "id": str(uuid.uuid4()),
                "title": "Pacha Tattoo",
                "category": "Studio de Tatuaje",
                "location": "París, Francia",
                "url": "https://www.pachatattoo.com/",
                "description": "Web premium para studio de tatuaje con más de 15 años de experiencia. Diseño moderno, formularios de contacto y galería de trabajos.",
                "results": ["Aumento del 200% en reservas online", "Mejora en visibilidad de marca", "Integración con redes sociales"],
                "image_url": "https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/ii4tmwu7_Pacha%20Tatoo%20portada.PNG",
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "title": "Reforma Express",
                "category": "Reformas Integrales",
                "location": "Madrid, España",
                "url": "https://www.reformaexpress.com/",
                "description": "Plataforma de servicios de reformas con sistema de reservas express. Optimizada para conversión y captación de leads cualificados.",
                "results": ["122 clientes satisfechos", "Sistema de reservas automatizado", "Galería de proyectos antes/después"],
                "image_url": "https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/fq5yxfo0_Reforma%20Express%20portada.PNG",
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "title": "Okume Karaoke",
                "category": "Entretenimiento",
                "location": "Madrid, España",
                "url": "https://www.okumekaraoke.com/",
                "description": "Web premium para el karaoke más exclusivo de Madrid. Catálogo de 30,000+ canciones, promociones especiales y reservas.",
                "results": ["⭐️ 5 estrellas valoración", "Integración con Instagram feed", "Sistema de promociones dinámicas"],
                "image_url": "https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/5m2cl664_Okume%20portada.PNG",
                "created_at": datetime.now(timezone.utc).isoformat()
            }
        ]
        await db.success_cases.insert_many(default_cases)
        logging.info("Casos de éxito por defecto añadidos a la base de datos")


app.include_router(api_router)
app.include_router(admin_router)

# Mount static files for uploaded images
app.mount("/api/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_event():
    """Initialize database with default data"""
    await seed_success_cases()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()