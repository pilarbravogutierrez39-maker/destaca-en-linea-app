"""
Módulo de Email - Destaca en Línea
==================================
Envío de correos transaccionales vía Resend (cuenta propia del cliente),
con SMTP de Hostinger como respaldo. Plantillas de marca con logo y firma.
"""

import os
import ssl
import base64
import asyncio
import logging
from email.mime.application import MIMEApplication
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.utils import formatdate, make_msgid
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
# Resend requires sending from a verified domain; SMTP (Hostinger) sends from EMAIL_SENDER.
FALLBACK_RESEND_FROM = 'notificaciones@notificaciones.destacaenlinea.com'
RESEND_FROM_EMAIL = os.environ.get('RESEND_FROM_EMAIL', FALLBACK_RESEND_FROM)
NOTIFICATION_EMAIL = os.environ.get('NOTIFICATION_EMAIL', 'info@destacaenlinea.com')

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

if RESEND_API_KEY:
    resend.api_key = RESEND_API_KEY


def resend_with_sender_fallback(send, payload):
    """Retry with the legacy verified sender if Resend rejects the configured one (403)."""
    try:
        return send(payload)
    except resend.exceptions.ResendError as e:
        if str(getattr(e, "code", "")) != "403" or RESEND_FROM_EMAIL == FALLBACK_RESEND_FROM:
            raise
        logger.warning(f"Resend rechazó el remitente {RESEND_FROM_EMAIL} ({e}); usando {FALLBACK_RESEND_FROM}")
        for p in payload if isinstance(payload, list) else [payload]:
            p["from"] = p["from"].replace(RESEND_FROM_EMAIL, FALLBACK_RESEND_FROM)
        return send(payload)


class EmailService:
    """Servicio de email: Resend (primario) con respaldo SMTP Hostinger."""

    def __init__(self):
        self.from_name = "Destaca en Línea"
        self.from_email = EMAIL_SENDER
        self.resend_from = RESEND_FROM_EMAIL

    def _resend_send(self, to: str, subject: str, html_content: str, attachments: Optional[list] = None) -> dict:
        params = {
            "from": f"{self.from_name} <{self.resend_from}>",
            "to": [to],
            "subject": subject,
            "html": html_content,
            "reply_to": self.from_email,
        }
        if attachments:
            params["attachments"] = [
                {"filename": a["filename"], "content": base64.b64encode(a["content"]).decode()}
                for a in attachments
            ]
        result = resend_with_sender_fallback(resend.Emails.send, params)
        return {"success": True, "message": f"Email enviado a {to}", "id": result.get("id") if isinstance(result, dict) else str(result)}

    def _smtp_message(self, to: str, subject: str, html_content: str, attachments: Optional[list] = None) -> MIMEMultipart:
        msg = MIMEMultipart('mixed' if attachments else 'alternative')
        msg['Subject'] = subject
        msg['From'] = f"{self.from_name} <{self.from_email}>"
        msg['To'] = to
        msg['Reply-To'] = self.from_email
        msg['Date'] = formatdate(localtime=False)
        msg['Message-ID'] = make_msgid(domain=self.from_email.split('@')[-1])
        msg.attach(MIMEText(html_content, 'html', 'utf-8'))
        for a in attachments or []:
            part = MIMEApplication(a["content"], Name=a["filename"])
            part['Content-Disposition'] = f'attachment; filename="{a["filename"]}"'
            msg.attach(part)
        return msg

    async def send_email(self, to: str, subject: str, html_content: str, attachments: Optional[list] = None) -> dict:
        # Primary: Resend (one retry on rate limit)
        if RESEND_API_KEY:
            for attempt in range(2):
                try:
                    res = await asyncio.to_thread(self._resend_send, to, subject, html_content, attachments)
                    logger.info(f"Email (Resend) enviado a: {to} [{subject}] id={res.get('id')}")
                    return res
                except resend.exceptions.RateLimitError:
                    if attempt == 0:
                        await asyncio.sleep(1.2)
                        continue
                    logger.error("Resend rate limit; intentando SMTP")
                except Exception as e:
                    logger.error(f"Resend falló ({e}); intentando SMTP")
                    break

        # Fallback: SMTP
        if not SMTP_USER or not SMTP_PASS:
            return {"success": False, "message": "Ningún proveedor de email configurado"}
        try:
            msg = self._smtp_message(to, subject, html_content, attachments)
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


CONTACT_PHONE_DISPLAY = "+34 611 436 663"
CONTACT_PHONE_TEL = "tel:+34611436663"
WHATSAPP_URL = "https://wa.me/34611436663?text=Hola,%20quiero%20saber%20m%C3%A1s%20sobre%20mi%20proyecto"

LEAD_PRICING = {
    "email-marketing": ("Email Marketing", "90€/mes"),
    "google-ads": ("Google Ads", "500€/mes"),
    "desarrollo-web": ("Desarrollo web con IA", "700€"),
    "ecommerce": ("Tienda Online", "1600€"),
    "automatizacion": ("Automatización", "90€/mes"),
    "escalamiento": ("Escalamiento y Captación", "120€/mes"),
}


def lead_interest_label(interes: str) -> str:
    service = LEAD_PRICING.get(interes)
    return f"{service[0]} — {service[1]}" if service else "Otros (precio a medida)"


def _contact_buttons() -> str:
    btn = "display:inline-block;color:#ffffff;text-decoration:none;font-family:Arial,sans-serif;font-weight:bold;font-size:15px;padding:13px 26px;border-radius:999px;"
    return f"""
      <table role="presentation" align="center" cellpadding="0" cellspacing="0" style="margin:26px auto 6px auto;">
        <tr>
          <td style="padding:0 6px;"><a href="{WHATSAPP_URL}" style="{btn}background-color:#16a34a;">WhatsApp</a></td>
          <td style="padding:0 6px;"><a href="{CONTACT_PHONE_TEL}" style="{btn}background-color:{BRAND_VIOLET};">Llamar ahora</a></td>
        </tr>
      </table>
      <p style="text-align:center;font-size:13px;color:#64748b;margin:6px 0 0 0;">Teléfono y WhatsApp: <strong>{CONTACT_PHONE_DISPLAY}</strong></p>
    """


def get_lead_welcome_template(user_name: str) -> str:
    """Correo de bienvenida al cliente que envía el formulario de contacto."""
    body = f"""
      <p>Hola <strong>{escape(user_name)}</strong>,</p>
      <p>¡Te damos la bienvenida a <strong>Destaca en Línea</strong>! Hemos recibido tus datos correctamente y estamos encantados de ayudarte a hacer crecer tu negocio en internet.</p>
      <p>En unos instantes recibirás un segundo correo con <strong>los precios de tu consulta</strong>. Además, nuestro equipo revisará tu información y se pondrá en contacto contigo en las próximas <strong>24-48 horas</strong>.</p>
      <p>Si tienes una consulta urgente, responde a este correo o escríbenos a <a href="mailto:info@destacaenlinea.com" style="color:{BRAND_VIOLET};">info@destacaenlinea.com</a>.</p>
    """
    return render_branded_email(f"¡Bienvenido/a, {escape(user_name)}!", body)


def get_lead_pricing_email(user_name: str, interes: str) -> tuple:
    """Devuelve (asunto, html) con el precio del servicio consultado."""
    name = escape(user_name)
    service = LEAD_PRICING.get(interes)
    if service:
        label, price = service
        body = f"""
          <p>Hola <strong>{name}</strong>,</p>
          <p>Gracias por tu interés en nuestro servicio de <strong>{label}</strong>. Este es el precio de tu consulta:</p>
          <div style="background-color:#f5f3ff;border:1px solid #ddd6fe;border-radius:14px;padding:22px;margin:20px 0;text-align:center;">
            <div style="font-size:12px;color:#6d28d9;text-transform:uppercase;letter-spacing:1.5px;font-weight:bold;">{label}</div>
            <div style="font-size:36px;line-height:1.2;font-weight:bold;color:{BRAND_DARK};margin-top:8px;">{price}</div>
          </div>
          <p>¿Quieres empezar o tienes alguna duda? Escríbenos por WhatsApp o llámanos y te asesoramos sin compromiso.</p>
          {_contact_buttons()}
        """
        heading = f"Precio de tu consulta: {label}"
        subject = f"💰 Precio de tu consulta: {label} - Destaca en Línea"
    else:
        body = f"""
          <p>Hola <strong>{name}</strong>,</p>
          <p>Gracias por contarnos sobre tu proyecto. Cada proyecto es único y queremos ofrecerte una solución a tu medida.</p>
          <p><strong>Contáctanos por llamada o WhatsApp</strong> para saber más sobre tu proyecto y prepararte una propuesta personalizada.</p>
          {_contact_buttons()}
        """
        heading = "Hablemos de tu proyecto"
        subject = "📞 Hablemos de tu proyecto - Destaca en Línea"
    return subject, render_branded_email(heading, body)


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
        <p style="margin:6px 0;"><strong>Interés:</strong> {escape(lead_interest_label(lead_data.get('interes_principal', '')))}</p>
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
