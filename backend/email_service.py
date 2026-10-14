"""
Módulo de Email - Destaca en Línea
==================================
Envío de correos transaccionales vía Resend (cuenta propia del cliente),
con SMTP de Hostinger como respaldo. Plantillas de marca con logo y firma.
"""

import os
import ssl
import asyncio
import logging
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional
from html import escape
import smtplib
import aiosmtplib
from pathlib import Path
from dotenv import load_dotenv

import resend

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

SMTP_HOST = os.environ.get('SMTP_HOST', 'smtp.hostinger.com')
SMTP_PORT = int(os.environ.get('SMTP_PORT', 465))
SMTP_USER = os.environ.get('SMTP_USER', '')
SMTP_PASS = os.environ.get('SMTP_PASS', '')
RESEND_API_KEY = os.environ.get('RESEND_API_KEY', '')
EMAIL_SENDER = os.environ.get('EMAIL_SENDER', 'info@destacaenlinea.com')
# Resend requires sending from a verified domain (notificaciones.destacaenlinea.com).
# SMTP (Hostinger) still sends from the real mailbox (EMAIL_SENDER).
RESEND_FROM_EMAIL = os.environ.get('RESEND_FROM_EMAIL', EMAIL_SENDER)
NOTIFICATION_EMAIL = os.environ.get('NOTIFICATION_EMAIL', 'info@destacaenlinea.com')

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

if RESEND_API_KEY:
    resend.api_key = RESEND_API_KEY


class EmailService:
    """Servicio de email: Resend (primario) con respaldo SMTP Hostinger."""

    def __init__(self):
        self.from_name = "Destaca en Línea"
        self.from_email = EMAIL_SENDER
        self.resend_from = RESEND_FROM_EMAIL

    def _resend_send(self, to: str, subject: str, html_content: str) -> dict:
        params = {
            "from": f"{self.from_name} <{self.resend_from}>",
            "to": [to],
            "subject": subject,
            "html": html_content,
            "reply_to": self.from_email,
        }
        result = resend.Emails.send(params)
        return {"success": True, "message": f"Email enviado a {to}", "id": getattr(result, "get", lambda k, d=None: None)("id") if isinstance(result, dict) else str(result)}

    def _smtp_message(self, to: str, subject: str, html_content: str) -> MIMEMultipart:
        msg = MIMEMultipart('alternative')
        msg['Subject'] = subject
        msg['From'] = f"{self.from_name} <{self.from_email}>"
        msg['To'] = to
        msg['Reply-To'] = self.from_email
        msg.attach(MIMEText(html_content, 'html', 'utf-8'))
        return msg

    async def send_email(self, to: str, subject: str, html_content: str, **kwargs) -> dict:
        # Primary: Resend
        if RESEND_API_KEY:
            try:
                res = await asyncio.to_thread(self._resend_send, to, subject, html_content)
                logger.info(f"Email (Resend) enviado a: {to}")
                return res
            except Exception as e:
                logger.error(f"Resend falló ({e}); intentando SMTP")

        # Fallback: SMTP
        if not SMTP_USER or not SMTP_PASS:
            return {"success": False, "message": "Ningún proveedor de email configurado"}
        try:
            msg = self._smtp_message(to, subject, html_content)
            context = ssl.create_default_context()
            await aiosmtplib.send(
                msg, hostname=SMTP_HOST, port=SMTP_PORT,
                username=SMTP_USER, password=SMTP_PASS,
                use_tls=True, tls_context=context,
            )
            logger.info(f"Email (SMTP) enviado a: {to}")
            return {"success": True, "message": f"Email enviado a {to}"}
        except Exception as e:
            logger.error(f"Error al enviar email SMTP: {e}")
            return {"success": False, "message": str(e)}

    def send_email_sync(self, to: str, subject: str, html_content: str, **kwargs) -> dict:
        if RESEND_API_KEY:
            try:
                return self._resend_send(to, subject, html_content)
            except Exception as e:
                logger.error(f"Resend sync falló: {e}")
        if not SMTP_USER or not SMTP_PASS:
            return {"success": False, "message": "Ningún proveedor de email configurado"}
        try:
            msg = self._smtp_message(to, subject, html_content)
            context = ssl.create_default_context()
            with smtplib.SMTP_SSL(SMTP_HOST, SMTP_PORT, context=context) as server:
                server.login(SMTP_USER, SMTP_PASS)
                server.send_message(msg)
            return {"success": True, "message": f"Email enviado a {to}"}
        except Exception as e:
            logger.error(f"Error al enviar email SMTP: {e}")
            return {"success": False, "message": str(e)}


# ============================================
# PLANTILLAS DE MARCA
# ============================================

LOGO_URL = "https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/q28vbdrh_logo_blanco_2000x800.png"
BRAND_DARK = "#0b1120"
BRAND_VIOLET = "#7c3aed"
BRAND_PINK = "#db2777"


def get_email_signature() -> str:
    """Firma de pie de correo con logo a la izquierda (fondo oscuro de marca)."""
    return f"""
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:{BRAND_DARK};border-radius:14px;margin-top:8px;">
      <tr>
        <td style="padding:22px 24px;">
          <table role="presentation" cellpadding="0" cellspacing="0">
            <tr>
              <td valign="middle" style="padding-right:20px;border-right:2px solid {BRAND_VIOLET};">
                <img src="{LOGO_URL}" alt="Destaca en Línea" width="130" style="display:block;width:130px;height:auto;">
              </td>
              <td valign="middle" style="padding-left:20px;font-family:Arial,Helvetica,sans-serif;color:#ffffff;">
                <div style="font-size:15px;font-weight:bold;letter-spacing:.5px;color:#ffffff;">IVAN FLORES BEJARANO</div>
                <div style="font-size:12px;color:#a78bfa;margin-top:2px;">DIRECTOR DE PROYECTOS</div>
                <div style="font-size:12px;color:#e2e8f0;margin-top:2px;font-weight:bold;">DESTACA EN LINEA LLC</div>
                <div style="font-size:11px;color:#94a3b8;margin-top:6px;line-height:1.5;">
                  C. de Boston 4, Bajo 4 Salamanca, 28028 Madrid<br>
                  <a href="https://www.destacaenlinea.com" style="color:#a78bfa;text-decoration:none;">www.destacaenlinea.com</a>
                  &nbsp;·&nbsp;
                  <a href="mailto:info@destacaenlinea.com" style="color:#a78bfa;text-decoration:none;">info@destacaenlinea.com</a>
                </div>
                <div style="font-size:11px;color:#64748b;margin-top:8px;font-style:italic;">Impulsando negocios con desarrollo web a medida</div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
    """


def render_branded_email(heading: str, body_html: str, cta_text: str = "", cta_link: str = "") -> str:
    """Envuelve el contenido en la plantilla de marca (cabecera + cuerpo + firma)."""
    cta_block = ""
    if cta_text and cta_link:
        cta_block = f"""
        <div style="text-align:center;margin:28px 0 8px 0;">
          <a href="{cta_link}" style="display:inline-block;background:linear-gradient(135deg,{BRAND_VIOLET} 0%,{BRAND_PINK} 100%);color:#ffffff;text-decoration:none;font-family:Arial,sans-serif;font-weight:bold;font-size:15px;padding:14px 34px;border-radius:999px;">{escape(cta_text)}</a>
        </div>
        """
    return f"""
    <div style="background-color:#eef1f6;padding:28px 12px;font-family:Arial,Helvetica,sans-serif;">
      <table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px rgba(15,23,42,.08);">
        <tr>
          <td style="background:linear-gradient(135deg,{BRAND_DARK} 0%,#1e1b4b 100%);padding:30px 24px;text-align:center;">
            <img src="{LOGO_URL}" alt="Destaca en Línea" width="200" style="display:inline-block;width:200px;height:auto;">
          </td>
        </tr>
        <tr>
          <td style="padding:34px 34px 10px 34px;">
            <h1 style="margin:0 0 16px 0;font-size:23px;line-height:1.3;color:{BRAND_DARK};">{heading}</h1>
            <div style="font-size:15px;line-height:1.7;color:#334155;">{body_html}</div>
            {cta_block}
          </td>
        </tr>
        <tr>
          <td style="padding:14px 24px 26px 24px;">
            {get_email_signature()}
            <p style="text-align:center;color:#94a3b8;font-size:11px;margin:16px 0 0 0;">
              © 2026 DESTACA EN LINEA LLC · Este es un correo transaccional relacionado con tu cuenta.
            </p>
          </td>
        </tr>
      </table>
    </div>
    """


def get_client_welcome_template(contact_name: str, razon_social: str) -> str:
    body = f"""
      <p>Hola <strong>{escape(contact_name)}</strong>,</p>
      <p>¡Bienvenido al portal de clientes de <strong>Destaca en Línea</strong>! Hemos creado la cuenta corporativa para <strong>{escape(razon_social)}</strong> correctamente.</p>
      <p>Desde tu panel privado podrás consultar el estado de tus proyectos, pagar el anticipo de forma segura y activar tu plan de mantenimiento web mensual cuando lo necesites.</p>
      <p>Si tienes cualquier duda, responde directamente a este correo y nuestro equipo te atenderá.</p>
    """
    return render_branded_email(
        f"Bienvenido, {escape(razon_social)}",
        body,
        cta_text="Acceder a mi panel",
        cta_link="https://www.destacaenlinea.com/portal/login",
    )


def get_individual_welcome_template(name: str) -> str:
    body = f"""
      <p>Hola <strong>{escape(name)}</strong>,</p>
      <p>¡Bienvenido a <strong>Destaca en Línea</strong>! Tu cuenta ya está lista.</p>
      <p>Desde tu panel privado podrás contratar nuestro servicio de <strong>Mantenimiento y Soporte Web Mensual</strong>: un soporte manual que incluye solución de bugs, actualizaciones, mejoras de posicionamiento (SEO) y ajustes de tu sitio web, gestionados directamente por nuestro equipo.</p>
      <p>Si tienes cualquier duda, responde directamente a este correo y te atenderemos.</p>
    """
    return render_branded_email(
        f"Bienvenido, {escape(name)}",
        body,
        cta_text="Acceder a mi panel",
        cta_link="https://www.destacaenlinea.com/portal/login",
    )


def get_order_confirmation_template(contact_name: str, project_name: str, amount, currency: str, kind: str) -> str:
    is_maintenance = kind == "maintenance"
    is_sub = kind in ("subscription", "maintenance")
    if is_maintenance:
        kind_label = "Mantenimiento y Soporte Web Mensual"
    elif kind == "subscription":
        kind_label = "Suscripción de Mantenimiento Web Mensual"
    else:
        kind_label = "Anticipo del Proyecto"
    amount_html = ""
    if not is_sub and amount:
        amount_html = f"<p style='margin:6px 0;'><strong>Importe abonado:</strong> {amount:.2f} {currency.upper()}</p>"
    if is_maintenance:
        intro = "hemos activado tu servicio de Mantenimiento y Soporte Web Mensual"
    elif kind == "subscription":
        intro = "tu suscripción de mantenimiento ha quedado activada"
    else:
        intro = "hemos recibido correctamente el pago de tu anticipo"
    closing = (
        "Adjuntamos el recibo de tu suscripción, que también podrás consultar desde tu panel de cliente. Nuestro equipo dará soporte a tu sitio de forma manual."
        if is_maintenance else
        "Encontrarás la factura y todos los detalles fiscales asociados a tu empresa en tu cuenta de facturación. Nuestro equipo continuará con los siguientes pasos del proyecto."
    )
    heading = "Recibo de pago ✓" if is_maintenance else "Pago confirmado ✓"
    label_line = "Concepto" if is_maintenance else "Proyecto"
    body = f"""
      <p>Hola <strong>{escape(contact_name)}</strong>,</p>
      <p>Te confirmamos que {intro}. ¡Gracias por confiar en Destaca en Línea!</p>
      <div style="background-color:#f5f3ff;border-left:4px solid {BRAND_VIOLET};border-radius:10px;padding:16px 18px;margin:18px 0;">
        <p style="margin:6px 0;"><strong>{label_line}:</strong> {escape(project_name)}</p>
        <p style="margin:6px 0;"><strong>Servicio:</strong> {kind_label}</p>
        {amount_html}
      </div>
      <p>{closing}</p>
    """
    return render_branded_email(
        heading,
        body,
        cta_text="Ir a mi panel",
        cta_link="https://www.destacaenlinea.com/portal/dashboard",
    )


def get_user_confirmation_template(user_name: str) -> str:
    """Confirmación al usuario que envía el formulario de contacto (marca + firma)."""
    body = f"""
      <p>Hola <strong>{escape(user_name)}</strong>,</p>
      <p>Hemos recibido tu mensaje correctamente. Nuestro equipo de expertos revisará tu información y se pondrá en contacto contigo en las próximas <strong>24-48 horas</strong>.</p>
      <p>Si tienes una consulta urgente, puedes escribirnos a <a href="mailto:info@destacaenlinea.com" style="color:{BRAND_VIOLET};">info@destacaenlinea.com</a>.</p>
    """
    return render_branded_email(f"¡Gracias por contactarnos, {escape(user_name)}!", body)


def get_lead_notification_template(lead_data: dict) -> str:
    """Notificación interna de nuevo lead."""
    def g(k):
        return escape(str(lead_data.get(k, 'N/A')))
    body = f"""
      <p>Se ha recibido un nuevo contacto desde la web:</p>
      <div style="background-color:#f5f3ff;border-left:4px solid {BRAND_VIOLET};border-radius:10px;padding:16px 18px;margin:14px 0;">
        <p style="margin:6px 0;"><strong>Nombre:</strong> {g('nombre')}</p>
        <p style="margin:6px 0;"><strong>Empresa:</strong> {g('empresa')}</p>
        <p style="margin:6px 0;"><strong>Email:</strong> {g('email')}</p>
        <p style="margin:6px 0;"><strong>Teléfono:</strong> {g('telefono')}</p>
        <p style="margin:6px 0;"><strong>Interés:</strong> {g('interes_principal')}</p>
        <p style="margin:6px 0;"><strong>Presupuesto:</strong> {g('presupuesto_mensual')}</p>
        <p style="margin:6px 0;"><strong>Mensaje:</strong> {g('mensaje')}</p>
      </div>
    """
    return render_branded_email("🎯 Nuevo Lead Recibido", body)


def get_guide_email_template() -> str:
    """Envío de la guía de marketing (marca + firma)."""
    body = f"""
      <p>¡Gracias por tu interés!</p>
      <p>Hemos preparado esta <strong>Guía Maestra de Marketing 2026</strong> para ayudarte a impulsar tu negocio con las estrategias más efectivas del año.</p>
      <p>📎 <strong>Encontrarás la guía adjunta a este email.</strong></p>
      <p>¿Quieres ir más allá? Agenda una auditoría gratuita con nuestro equipo escribiéndonos a <a href="mailto:info@destacaenlinea.com" style="color:{BRAND_VIOLET};">info@destacaenlinea.com</a>.</p>
    """
    return render_branded_email("Tu Guía Maestra de Marketing 2026", body)


email_service = EmailService()
