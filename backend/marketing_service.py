# Marketing: contact upserts, campaign rendering and Resend batch sending engine
import asyncio
import logging
import re
import uuid
from datetime import datetime, timezone
from html import escape
from typing import Callable, Iterable, Optional

import resend

from config import db
from email_service import (
    email_service, RESEND_API_KEY, LOGO_URL, BRAND_DARK, BRAND_VIOLET, BRAND_PINK, get_email_signature,
    FALLBACK_RESEND_FROM, resend_with_sender_fallback,
)

logger = logging.getLogger(__name__)

EMAIL_RE = re.compile(r"^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]{2,}$")
BATCH_SIZE = 100
BATCH_PAUSE_SECONDS = 0.6
_running: set = set()
_tasks: set = set()


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def norm_tags(value) -> list:
    if isinstance(value, str):
        value = value.split(",")
    return sorted({str(t).strip().lower() for t in (value or []) if t is not None and str(t).strip()})


def valid_email(email: str) -> bool:
    return bool(EMAIL_RE.match(email or ""))


async def upsert_contact(email: str, nombre: str = "", empresa: str = "", telefono: str = "",
                         tags: Iterable = (), source: str = "manual", overwrite: bool = False) -> Optional[str]:
    """Create or enrich a marketing contact. Never re-subscribes someone who unsubscribed."""
    email = (email or "").strip().lower()
    if not valid_email(email):
        return None
    tags = norm_tags(list(tags))
    fields = {"nombre": (nombre or "").strip(), "empresa": (empresa or "").strip(), "telefono": str(telefono or "").strip()}
    existing = await db.marketing_contacts.find_one({"email": email}, {"_id": 0})
    if existing:
        update = {"updated_at": now_iso(), "tags": sorted(set(existing.get("tags", [])) | set(tags))}
        for k, v in fields.items():
            if v and (overwrite or not existing.get(k)):
                update[k] = v
        await db.marketing_contacts.update_one({"email": email}, {"$set": update})
        return "updated"
    await db.marketing_contacts.insert_one({
        "id": str(uuid.uuid4()), "email": email, **fields, "tags": tags, "source": source,
        "subscribed": True, "unsubscribed_at": None, "unsub_token": uuid.uuid4().hex,
        "created_at": now_iso(), "updated_at": now_iso(),
    })
    return "created"


async def safe_upsert_contact(*args, **kwargs):
    try:
        await upsert_contact(*args, **kwargs)
    except Exception as e:
        logger.error(f"Marketing contact upsert failed: {e}")


def clean_html(html: str) -> str:
    """Strip active content from admin-authored email HTML."""
    html = re.sub(r"(?is)<(script|style|iframe|object|embed|form)[^>]*>.*?</\1>", "", html or "")
    html = re.sub(r"(?is)<(script|iframe|object|embed|form|input|meta|link)[^>]*/?>", "", html)
    html = re.sub(r"(?i)\s+on[a-z]+\s*=\s*(\"[^\"]*\"|'[^']*'|[^\s>]+)", "", html)
    return re.sub(r"(?i)(href|src)\s*=\s*([\"'])\s*javascript:[^\"']*\2", r'\1="#"', html)


def audience_query(tags: list) -> dict:
    q = {"subscribed": True}
    if tags:
        q["tags"] = {"$in": tags}
    return q


def _abs(url: str, base_url: str) -> str:
    return f"{base_url}{url}" if url and url.startswith("/") else (url or "")


def _personalize(text: str, nombre: str) -> str:
    return re.sub(r"\s*\{\{\s*nombre\s*\}\}", f" {escape(nombre)}" if nombre else "", text or "")


def render_campaign(c: dict, base_url: str, nombre: str = "", unsubscribe_url: str = "#",
                    pixel_url: str = "", wrap_link: Optional[Callable[[str], str]] = None) -> str:
    """Branded marketing email: optional image, title, rich body, button, legal footer with unsubscribe."""
    body = _personalize(c.get("body_html", ""), nombre)
    title = _personalize(escape(c.get("title", "")), nombre)
    image_url = _abs(c.get("image_url", ""), base_url)
    button_url = _abs(c.get("button_url", ""), base_url)
    image = (f'<tr><td><img src="{escape(image_url)}" alt="" width="600" '
             f'style="display:block;width:100%;max-width:600px;height:auto;border:0;"></td></tr>') if image_url else ""
    button = ""
    if c.get("button_text") and button_url:
        button = (f'<div style="text-align:center;margin:28px 0 6px 0;"><a href="{escape(button_url)}" '
                  f'style="display:inline-block;background-color:{BRAND_VIOLET};background:linear-gradient(135deg,{BRAND_VIOLET} 0%,{BRAND_PINK} 100%);'
                  f'color:#ffffff;text-decoration:none;font-family:Arial,sans-serif;font-weight:bold;font-size:15px;padding:14px 34px;border-radius:999px;">'
                  f'{escape(c["button_text"])}</a></div>')
    content = f"""
        {f'<h1 style="margin:0 0 16px 0;font-size:24px;line-height:1.3;color:{BRAND_DARK};">{title}</h1>' if title else ''}
        <div style="font-size:15px;line-height:1.7;color:#334155;">{body}</div>
        {button}"""
    if wrap_link:
        content = re.sub(r'href="(https?://[^"]+)"', lambda m: f'href="{wrap_link(m.group(1))}"', content)
    preheader = escape(c.get("preheader", ""))
    pixel = f'<img src="{pixel_url}" width="1" height="1" alt="" style="display:block;border:0;width:1px;height:1px;">' if pixel_url else ""
    return f"""<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#eef1f6;">
  <span style="display:none!important;visibility:hidden;opacity:0;color:transparent;height:0;width:0;overflow:hidden;">{preheader}</span>
  <div style="background-color:#eef1f6;padding:24px 10px;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;margin:0 auto;background-color:#ffffff;border-radius:16px;overflow:hidden;">
      <tr><td style="background-color:{BRAND_DARK};padding:26px 24px;text-align:center;">
        <img src="{LOGO_URL}" alt="Destaca en Línea" width="180" style="display:inline-block;width:180px;height:auto;">
      </td></tr>
      {image}
      <tr><td style="padding:32px 30px 12px 30px;">{content}</td></tr>
      <tr><td style="padding:14px 22px 24px 22px;">
        {get_email_signature()}
        <p style="text-align:center;color:#94a3b8;font-size:11px;line-height:1.6;margin:16px 0 0 0;">
          Recibes este correo porque formas parte de los contactos de DESTACA EN LINEA LLC.<br>
          Si no deseas recibir más comunicaciones, <a href="{unsubscribe_url}" style="color:#7c3aed;">date de baja aquí</a>.
        </p>
      </td></tr>
    </table>
  </div>
  {pixel}
</body></html>"""


def extract_links(c: dict, base_url: str) -> list:
    links = []

    def record(url: str) -> str:
        if url not in links:
            links.append(url)
        return url

    render_campaign(c, base_url, wrap_link=record)
    return links


def unsubscribe_url(base_url: str, token: str, send_id: str = "") -> str:
    return f"{base_url}/api/marketing/unsubscribe?t={token}" + (f"&s={send_id}" if send_id else "")


def _build_payload(c: dict, send: dict, contact: dict) -> dict:
    base = c["base_url"]
    links = c.get("links", [])
    sid = send["id"]

    def wrap(url: str) -> str:
        return f"{base}/api/marketing/c/{sid}/{links.index(url)}" if url in links else url

    unsub = unsubscribe_url(base, contact["unsub_token"], sid)
    html = render_campaign(c, base, contact.get("nombre", ""), unsub, f"{base}/api/marketing/o/{sid}.gif", wrap)
    return {
        "from": f"{email_service.from_name} <{email_service.resend_from}>",
        "to": [send["email"]],
        "reply_to": email_service.from_email,
        "subject": _personalize(c["subject"], contact.get("nombre", "")).strip(),
        "html": html,
        "headers": {"List-Unsubscribe": f"<{unsub}>", "List-Unsubscribe-Post": "List-Unsubscribe=One-Click"},
        "tags": [{"name": "campaign", "value": c["id"].replace("-", "")[:32]}],
    }


def _batch_send(payload: list, key: str):
    def send(p):
        k = f"{key}-fb" if FALLBACK_RESEND_FROM in p[0]["from"] else key
        return resend.Batch.send(p, {"idempotency_key": k, "batch_validation": "permissive"})
    return resend_with_sender_fallback(send, payload)


async def _send_batch(payload: list, key: str):
    for attempt in range(5):
        try:
            return await asyncio.to_thread(_batch_send, payload, key)
        except resend.exceptions.RateLimitError:
            if attempt == 4:
                raise
            await asyncio.sleep(min(30, 1.5 * (2 ** attempt)))


async def _pause(cid: str, error: str):
    logger.error(f"Campaign {cid} paused: {error}")
    await db.marketing_campaigns.update_one({"id": cid}, {"$set": {"status": "paused", "last_error": error, "updated_at": now_iso()}})


async def _process_batch(c: dict, rows: list) -> bool:
    """Send one batch. Returns False if the campaign had to be paused."""
    emails = [r["email"] for r in rows]
    contacts = {d["email"]: d for d in await db.marketing_contacts.find({"email": {"$in": emails}}, {"_id": 0}).to_list(None)}
    payload, active, skipped = [], [], []
    for r in rows:
        contact = contacts.get(r["email"])
        if not contact or not contact.get("subscribed"):
            skipped.append(r["id"])
            continue
        payload.append(_build_payload(c, r, contact))
        active.append(r)
    if skipped:
        await db.marketing_sends.update_many({"id": {"$in": skipped}}, {"$set": {"status": "skipped"}})
    if not payload:
        return True
    try:
        res = await _send_batch(payload, f"mkt-{c['id']}-{active[0]['id']}")
    except resend.exceptions.RateLimitError as e:
        await _pause(c["id"], f"Límite de envío de Resend alcanzado: {e}")
        return False
    except Exception as e:
        await _pause(c["id"], f"Resend rechazó el envío: {e}")
        return False
    res = res if isinstance(res, dict) else {"data": getattr(res, "data", []), "errors": getattr(res, "errors", [])}
    data, errors = res.get("data") or [], res.get("errors") or []
    failed = {e.get("index"): e.get("message", "") for e in errors or []}
    ok_rows = [r for i, r in enumerate(active) if i not in failed]
    for i, r in enumerate(active):
        if i in failed:
            await db.marketing_sends.update_one({"id": r["id"]}, {"$set": {"status": "failed", "error": failed[i]}})
    for r, item in zip(ok_rows, data):
        await db.marketing_sends.update_one({"id": r["id"]}, {"$set": {
            "status": "sent", "resend_id": (item or {}).get("id"), "sent_at": now_iso()}})
    return True


async def run_campaign(cid: str):
    if cid in _running:
        return
    _running.add(cid)
    try:
        c = await db.marketing_campaigns.find_one({"id": cid}, {"_id": 0})
        if not c or c.get("status") != "sending":
            return
        if not RESEND_API_KEY:
            await _pause(cid, "Resend no está configurado (RESEND_API_KEY)")
            return
        while True:
            rows = await db.marketing_sends.find({"campaign_id": cid, "status": "queued"}, {"_id": 0}) \
                .sort("seq", 1).limit(BATCH_SIZE).to_list(BATCH_SIZE)
            if not rows:
                break
            current = await db.marketing_campaigns.find_one({"id": cid}, {"_id": 0, "status": 1})
            if not current or current.get("status") != "sending":
                return
            if not await _process_batch(c, rows):
                return
            await asyncio.sleep(BATCH_PAUSE_SECONDS)
        await db.marketing_campaigns.update_one({"id": cid}, {"$set": {
            "status": "sent", "finished_at": now_iso(), "last_error": None, "updated_at": now_iso()}})
        logger.info(f"Campaign {cid} finished")
    except Exception as e:
        await _pause(cid, f"Error interno: {e}")
    finally:
        _running.discard(cid)


async def init_marketing():
    await db.marketing_contacts.create_index("email", unique=True)
    await db.marketing_contacts.create_index("unsub_token")
    await db.marketing_sends.create_index([("campaign_id", 1), ("status", 1), ("seq", 1)])
    await db.marketing_sends.create_index("id", unique=True)
    async for c in db.marketing_campaigns.find({"status": "preparing"}, {"_id": 0, "id": 1}):
        await db.marketing_sends.delete_many({"campaign_id": c["id"]})
        await db.marketing_campaigns.update_one({"id": c["id"]}, {"$set": {"status": "draft"}})
    async for c in db.marketing_campaigns.find({"status": "sending"}, {"_id": 0, "id": 1}):
        task = asyncio.create_task(run_campaign(c["id"]))
        _tasks.add(task)
        task.add_done_callback(_tasks.discard)
