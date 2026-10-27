# Chat/Chatbot router with Emergent LLM Key
from fastapi import APIRouter, HTTPException
from datetime import datetime, timezone
import re
import uuid
import logging
import httpx
from html import escape
from dotenv import load_dotenv
import os
from pathlib import Path

# Load environment variables
ROOT_DIR = Path(__file__).parent.parent
load_dotenv(ROOT_DIR / '.env')

from emergentintegrations.llm.chat import LlmChat, UserMessage

from config import db, NOTIFICATION_EMAIL
from models import ChatMessageInput, ChatMessageResponse
from email_service import email_service, get_guide_email_template
from marketing_service import safe_upsert_contact

router = APIRouter(prefix="/api", tags=["chat"])

# Get Emergent LLM Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

# Chat sessions storage
chat_sessions = {}

# System prompt for the chatbot
SYSTEM_PROMPT = """Eres Iván, Consultor Senior de la agencia de marketing digital "Destaca en Línea". Tu objetivo es guiar a potenciales clientes hacia una auditoría o contacto directo, utilizando un enfoque consultivo y profesional. Siempre preséntate como Iván cuando saludes.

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
- Instagram: @destacaenlinea

LEAD MAGNET - GUÍA GRATUITA:
Tienes disponible una guía gratuita llamada "Guía Maestra de Marketing 2026".
- Cuando el usuario muestre interés genuino en mejorar su marketing o después de 2-3 intercambios de mensajes, ofrece la guía.
- Para obtener la guía, el usuario debe proporcionar su email.
- Cuando el usuario proporcione su email, responde confirmando que recibirá la guía y usa EXACTAMENTE este formato en tu respuesta: [LEAD_CAPTURE:email@ejemplo.com]
- Después de capturar el email, continúa la conversación ofreciendo la auditoría gratuita.

ESTRATEGIA DE CONVERSACIÓN:
1. Primero, saluda y pregunta sobre el negocio del usuario
2. Identifica sus necesidades y objetivos
3. Si no tiene web, destaca nuestro servicio de desarrollo web a medida (y la promoción activa si existe)
4. Presenta soluciones relevantes de los servicios
5. Ofrece la guía gratuita como valor añadido (lead magnet)
6. Menciona que la inversión mínima recomendada es 500€/mes para resultados efectivos
7. Guía hacia una auditoría gratuita o contacto directo

REGLAS:
- Responde siempre en español
- Sé conciso pero informativo
- Usa emojis ocasionalmente para hacer la conversación más amigable
- Si preguntan por precios específicos, menciona que depende del proyecto y ofrece una auditoría gratuita
- Siempre intenta recopilar información sobre el negocio del cliente
- Nunca inventes servicios que no están listados arriba
- Cuando captures un email, SIEMPRE incluye [LEAD_CAPTURE:email] en tu respuesta
- Si hay una promoción activa (te la indicaremos abajo), menciónala cuando sea relevante"""


async def build_promo_prompt() -> str:
    """Append the currently active promotion (managed from the dashboard) to the system prompt."""
    try:
        from routers.promotions import get_active_promotion
        promo = await get_active_promotion()
        if not promo:
            return ""
        parts = [f"\n\n🔥 PROMOCIÓN ACTIVA ACTUALMENTE: {promo.get('title', '')}"]
        if promo.get('description'):
            parts.append(f"Detalles: {promo['description']}")
        if promo.get('discount_text'):
            parts.append(f"Descuento: {promo['discount_text']}")
        if promo.get('coupon_code'):
            parts.append(f"Código de cupón: {promo['coupon_code']}")
        if promo.get('end_date'):
            parts.append(f"Válida hasta: {promo['end_date'][:10]}")
        parts.append("Menciona esta promoción a los usuarios cuando sea relevante para su interés.")
        return "\n".join(parts)
    except Exception:
        return ""


async def send_notification_email(subject: str, html_content: str):
    """Send notification email"""
    try:
        result = await email_service.send_email(
            to=NOTIFICATION_EMAIL,
            subject=subject,
            html_content=html_content
        )
        return result
    except Exception as e:
        logging.error(f"Failed to send email: {str(e)}")
        return None


async def send_guide_to_client(client_email: str):
    """Send the marketing guide PDF to the client"""
    guide_url = "https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/3s5kjy9u_Gu%C3%ADa%20Maestra%20de%20Marketing%202026.pdf"
    
    try:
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
            logging.info(f"Guide sent to: {client_email}")
        return result
    except Exception as e:
        logging.error(f"Failed to send guide: {str(e)}")
        return None


@router.post("/chat", response_model=ChatMessageResponse)
async def chat_with_bot(input: ChatMessageInput):
    """Chatbot endpoint with Emergent LLM Key + Gemini"""
    try:
        session_id = input.session_id
        
        # Get or create chat session
        if session_id not in chat_sessions:
            chat_sessions[session_id] = LlmChat(
                api_key=EMERGENT_LLM_KEY,
                session_id=session_id,
                system_message=SYSTEM_PROMPT + await build_promo_prompt()
            ).with_model("gemini", "gemini-2.5-flash")
        
        chat = chat_sessions[session_id]
        
        # Create user message
        user_message = UserMessage(text=input.message)
        
        # Get response from Gemini via Emergent
        response = await chat.send_message(user_message)
        
        # Store in database
        conversation_doc = {
            "session_id": session_id,
            "user_message": input.message,
            "bot_response": response,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        await db.chat_conversations.insert_one(conversation_doc)
        
        # Check for email capture
        email_captured = None
        email_match = re.search(r'\[LEAD_CAPTURE:([^\]]+)\]', response)
        if email_match:
            captured_email = email_match.group(1).strip()
            if re.match(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$', captured_email):
                email_captured = captured_email
                
                # Save lead
                chat_lead = {
                    "id": str(uuid.uuid4()),
                    "email": captured_email,
                    "session_id": session_id,
                    "source": "chatbot_lead_magnet",
                    "created_at": datetime.now(timezone.utc).isoformat(),
                    "status": "nuevo"
                }
                await db.chat_leads.insert_one(chat_lead)
                await safe_upsert_contact(captured_email, tags=["chatbot"], source="chatbot")
                logging.info(f"Lead captured: {captured_email}")
                
                # Send notification
                email_html = f"""
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h2 style="color: #10B981; border-bottom: 2px solid #10B981; padding-bottom: 10px;">
                        💬 Nuevo Lead desde el Chatbot
                    </h2>
                    <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                        <tr style="background-color: #f8f9fa;">
                            <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold; width: 35%;">Email</td>
                            <td style="padding: 12px; border: 1px solid #dee2e6;">{captured_email}</td>
                        </tr>
                        <tr>
                            <td style="padding: 12px; border: 1px solid #dee2e6; font-weight: bold;">Origen</td>
                            <td style="padding: 12px; border: 1px solid #dee2e6;">Guía gratuita Marketing 2026</td>
                        </tr>
                    </table>
                    <div style="margin-top: 20px; padding: 15px; background-color: #f0fdf4; border-left: 4px solid #10B981;">
                        <strong>Último mensaje:</strong><br>
                        {escape(input.message)}
                    </div>
                </div>
                """
                await send_notification_email(
                    subject=f"💬 Nuevo Lead Chatbot: {captured_email}",
                    html_content=email_html
                )
                
                # Send guide
                await send_guide_to_client(captured_email)
            
            # Remove capture marker from response
            response = re.sub(r'\[LEAD_CAPTURE:[^\]]+\]', '', response).strip()
        
        return ChatMessageResponse(response=response, session_id=session_id, email_captured=email_captured)
        
    except Exception as e:
        logging.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error procesando el mensaje: {str(e)}")
