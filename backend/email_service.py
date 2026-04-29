"""
Módulo de Email - Destaca en Línea
==================================
Este módulo gestiona el envío de correos electrónicos usando SMTP de Hostinger.

Configuración requerida en .env:
- SMTP_HOST: smtp.hostinger.com
- SMTP_PORT: 465 (SSL/TLS)
- SMTP_USER: info@destacaenlinea.com
- SMTP_PASS: Tu contraseña

Uso:
    from email_service import EmailService
    
    email_service = EmailService()
    await email_service.send_email(
        to="destinatario@ejemplo.com",
        subject="Asunto del correo",
        html_content="<h1>Contenido HTML</h1>"
    )
"""

import os
import ssl
import asyncio
import logging
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.base import MIMEBase
from email import encoders
from typing import Optional, List
import smtplib
import aiosmtplib
from pathlib import Path
from dotenv import load_dotenv

# Cargar variables de entorno
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Configuración desde variables de entorno
SMTP_HOST = os.environ.get('SMTP_HOST', 'smtp.hostinger.com')
SMTP_PORT = int(os.environ.get('SMTP_PORT', 465))
SMTP_USER = os.environ.get('SMTP_USER', '')
SMTP_PASS = os.environ.get('SMTP_PASS', '')
NOTIFICATION_EMAIL = os.environ.get('NOTIFICATION_EMAIL', 'info@destacaenlinea.com')

# Configurar logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class EmailService:
    """
    Servicio de email usando SMTP de Hostinger con SSL/TLS
    """
    
    def __init__(self):
        self.host = SMTP_HOST
        self.port = SMTP_PORT
        self.user = SMTP_USER
        self.password = SMTP_PASS
        # ============================================
        # CONFIGURACIÓN DEL REMITENTE (FROM)
        # Modifica este valor para cambiar el nombre 
        # que aparece como remitente
        # ============================================
        self.from_name = "Destaca en Línea"
        self.from_email = SMTP_USER  # info@destacaenlinea.com
        
    def _create_message(
        self,
        to: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
        attachments: Optional[List[dict]] = None
    ) -> MIMEMultipart:
        """
        Crea el mensaje de email con formato MIME
        
        Args:
            to: Email del destinatario
            subject: Asunto del correo
            html_content: Contenido HTML del correo
            text_content: Contenido de texto plano (opcional)
            attachments: Lista de archivos adjuntos [{"filename": "...", "content": bytes}]
        """
        msg = MIMEMultipart('alternative')
        
        # ============================================
        # CONFIGURACIÓN DE CABECERAS
        # ============================================
        msg['Subject'] = subject
        msg['From'] = f"{self.from_name} <{self.from_email}>"
        msg['To'] = to
        msg['Reply-To'] = self.from_email
        
        # Agregar contenido de texto plano (fallback)
        if text_content:
            part_text = MIMEText(text_content, 'plain', 'utf-8')
            msg.attach(part_text)
        
        # Agregar contenido HTML
        part_html = MIMEText(html_content, 'html', 'utf-8')
        msg.attach(part_html)
        
        # Agregar archivos adjuntos si los hay
        if attachments:
            for attachment in attachments:
                part = MIMEBase('application', 'octet-stream')
                part.set_payload(attachment['content'])
                encoders.encode_base64(part)
                part.add_header(
                    'Content-Disposition',
                    f"attachment; filename={attachment['filename']}"
                )
                msg.attach(part)
        
        return msg
    
    async def send_email(
        self,
        to: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
        attachments: Optional[List[dict]] = None
    ) -> dict:
        """
        Envía un correo electrónico de forma asíncrona
        
        Args:
            to: Email del destinatario (PARA/TO)
            subject: Asunto del correo
            html_content: Contenido HTML del correo
            text_content: Contenido de texto plano (opcional)
            attachments: Lista de archivos adjuntos
            
        Returns:
            dict: {"success": bool, "message": str}
        """
        if not self.user or not self.password:
            logger.error("SMTP credentials not configured")
            return {"success": False, "message": "Credenciales SMTP no configuradas"}
        
        try:
            msg = self._create_message(to, subject, html_content, text_content, attachments)
            
            # Crear contexto SSL
            context = ssl.create_default_context()
            
            # Enviar usando aiosmtplib (asíncrono)
            await aiosmtplib.send(
                msg,
                hostname=self.host,
                port=self.port,
                username=self.user,
                password=self.password,
                use_tls=True,
                tls_context=context
            )
            
            logger.info(f"Email enviado exitosamente a: {to}")
            return {"success": True, "message": f"Email enviado a {to}"}
            
        except aiosmtplib.SMTPAuthenticationError as e:
            logger.error(f"Error de autenticación SMTP: {e}")
            return {"success": False, "message": "Error de autenticación con el servidor de correo"}
        except aiosmtplib.SMTPConnectError as e:
            logger.error(f"Error de conexión SMTP: {e}")
            return {"success": False, "message": "No se pudo conectar al servidor de correo"}
        except Exception as e:
            logger.error(f"Error al enviar email: {e}")
            return {"success": False, "message": str(e)}
    
    def send_email_sync(
        self,
        to: str,
        subject: str,
        html_content: str,
        text_content: Optional[str] = None,
        attachments: Optional[List[dict]] = None
    ) -> dict:
        """
        Envía un correo electrónico de forma síncrona (para uso en scripts)
        
        Args:
            to: Email del destinatario
            subject: Asunto del correo
            html_content: Contenido HTML
            text_content: Contenido texto plano (opcional)
            attachments: Archivos adjuntos (opcional)
            
        Returns:
            dict: {"success": bool, "message": str}
        """
        if not self.user or not self.password:
            logger.error("SMTP credentials not configured")
            return {"success": False, "message": "Credenciales SMTP no configuradas"}
        
        try:
            msg = self._create_message(to, subject, html_content, text_content, attachments)
            
            # Conexión SSL directa al puerto 465
            context = ssl.create_default_context()
            with smtplib.SMTP_SSL(self.host, self.port, context=context) as server:
                server.login(self.user, self.password)
                server.send_message(msg)
            
            logger.info(f"Email enviado exitosamente a: {to}")
            return {"success": True, "message": f"Email enviado a {to}"}
            
        except smtplib.SMTPAuthenticationError as e:
            logger.error(f"Error de autenticación SMTP: {e}")
            return {"success": False, "message": "Error de autenticación con el servidor de correo"}
        except smtplib.SMTPConnectError as e:
            logger.error(f"Error de conexión SMTP: {e}")
            return {"success": False, "message": "No se pudo conectar al servidor de correo"}
        except Exception as e:
            logger.error(f"Error al enviar email: {e}")
            return {"success": False, "message": str(e)}


# ============================================
# PLANTILLAS DE EMAIL PREDEFINIDAS
# ============================================

def get_lead_notification_template(lead_data: dict) -> str:
    """Plantilla HTML para notificación de nuevo lead"""
    return f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #0f172a; color: #ffffff;">
        <div style="text-align: center; margin-bottom: 20px;">
            <h1 style="color: #a78bfa; margin: 0;">🎯 Nuevo Lead Recibido</h1>
        </div>
        
        <div style="background-color: #1e293b; border-radius: 12px; padding: 20px; margin-bottom: 20px;">
            <h2 style="color: #ffffff; margin-top: 0;">Datos del contacto:</h2>
            <p style="margin: 8px 0;"><strong style="color: #a78bfa;">Nombre:</strong> {lead_data.get('nombre', 'N/A')}</p>
            <p style="margin: 8px 0;"><strong style="color: #a78bfa;">Empresa:</strong> {lead_data.get('empresa', 'N/A')}</p>
            <p style="margin: 8px 0;"><strong style="color: #a78bfa;">Email:</strong> {lead_data.get('email', 'N/A')}</p>
            <p style="margin: 8px 0;"><strong style="color: #a78bfa;">Teléfono:</strong> {lead_data.get('telefono', 'N/A')}</p>
            <p style="margin: 8px 0;"><strong style="color: #a78bfa;">Interés:</strong> {lead_data.get('interes_principal', 'N/A')}</p>
            <p style="margin: 8px 0;"><strong style="color: #a78bfa;">Presupuesto:</strong> {lead_data.get('presupuesto_mensual', 'N/A')}</p>
        </div>
        
        <div style="background-color: #1e293b; border-radius: 12px; padding: 20px;">
            <h3 style="color: #ffffff; margin-top: 0;">Mensaje:</h3>
            <p style="color: #94a3b8; line-height: 1.6;">{lead_data.get('mensaje', 'Sin mensaje')}</p>
        </div>
        
        <div style="text-align: center; margin-top: 20px; padding-top: 20px; border-top: 1px solid #334155;">
            <p style="color: #64748b; font-size: 12px;">
                Destaca en Línea - Sistema de Notificaciones
            </p>
        </div>
    </div>
    """


def get_user_confirmation_template(user_name: str) -> str:
    """Plantilla HTML para confirmación al usuario"""
    return f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background-color: #0f172a;">
        <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #ffffff; font-size: 28px; margin: 0;">¡Hola {user_name}!</h1>
            <p style="color: #94a3b8; font-size: 16px; margin-top: 10px;">Hemos recibido tu mensaje</p>
        </div>
        
        <div style="background: linear-gradient(135deg, #7c3aed 0%, #db2777 100%); border-radius: 16px; padding: 30px; margin-bottom: 30px;">
            <h2 style="color: #ffffff; font-size: 22px; margin: 0 0 15px 0;">Gracias por contactarnos</h2>
            <p style="color: #e2e8f0; font-size: 16px; line-height: 1.6; margin: 0;">
                Tu solicitud ha sido recibida correctamente. Nuestro equipo de expertos en marketing digital 
                revisará tu información y se pondrá en contacto contigo en las próximas <strong>24-48 horas</strong>.
            </p>
        </div>
        
        <div style="background-color: #1e293b; border-radius: 12px; padding: 25px; margin-bottom: 30px;">
            <h3 style="color: #ffffff; font-size: 18px; margin: 0 0 15px 0;">Mientras tanto...</h3>
            <p style="color: #94a3b8; font-size: 14px; line-height: 1.6; margin: 0 0 15px 0;">
                Si tienes alguna consulta urgente, no dudes en contactarnos directamente:
            </p>
            <p style="color: #a78bfa; font-size: 14px; margin: 0;">
                📞 +34 611 436 663<br>
                ✉️ info@destacaenlinea.com<br>
                🌐 destacaenlinea.com
            </p>
        </div>
        
        <div style="text-align: center; padding-top: 20px; border-top: 1px solid #334155;">
            <p style="color: #64748b; font-size: 12px; margin: 0;">
                © 2026 Destaca en Línea - Agencia de Marketing Digital en Madrid
            </p>
        </div>
    </div>
    """


def get_guide_email_template() -> str:
    """Plantilla HTML para envío de la guía de marketing"""
    return """
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background-color: #0f172a;">
        <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #ffffff; font-size: 28px; margin: 0;">¡Gracias por tu interés!</h1>
        </div>
        
        <div style="background: linear-gradient(135deg, #7c3aed 0%, #db2777 100%); border-radius: 16px; padding: 30px; margin-bottom: 30px;">
            <h2 style="color: #ffffff; font-size: 22px; margin: 0 0 15px 0;">Tu Guía Maestra de Marketing 2026</h2>
            <p style="color: #e2e8f0; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Hemos preparado esta guía especialmente para ayudarte a impulsar tu negocio con las estrategias de marketing más efectivas para este año.
            </p>
            <p style="color: #ffffff; font-size: 16px; line-height: 1.6; margin: 0;">
                📎 <strong>Encontrarás la guía adjunta a este email.</strong>
            </p>
        </div>
        
        <div style="background-color: #1e293b; border-radius: 12px; padding: 25px; margin-bottom: 30px;">
            <h3 style="color: #ffffff; font-size: 18px; margin: 0 0 15px 0;">¿Quieres ir más allá?</h3>
            <p style="color: #94a3b8; font-size: 14px; line-height: 1.6; margin: 0 0 15px 0;">
                Agenda una auditoría gratuita con nuestro equipo y descubre cómo podemos ayudarte a escalar tu negocio.
            </p>
            <p style="color: #a78bfa; font-size: 14px; margin: 0;">
                📞 +34 611 436 663<br>
                ✉️ info@destacaenlinea.com<br>
                🌐 destacaenlinea.com
            </p>
        </div>
        
        <div style="text-align: center; padding-top: 20px; border-top: 1px solid #334155;">
            <p style="color: #64748b; font-size: 12px; margin: 0;">
                © 2026 Destaca en Línea - Agencia de Marketing Digital en Madrid
            </p>
        </div>
    </div>
    """


# Instancia global del servicio
email_service = EmailService()
