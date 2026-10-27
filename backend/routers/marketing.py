# Marketing admin API (contacts DB, Excel import/export, campaigns) + public tracking/unsubscribe
import base64
import csv
import io
import re
import unicodedata
import uuid
from html import escape
from typing import List, Optional

from fastapi import APIRouter, BackgroundTasks, File, Form, Header, HTTPException, UploadFile
from fastapi.responses import HTMLResponse, RedirectResponse, Response, StreamingResponse
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill
from pydantic import BaseModel, EmailStr, Field

from config import db
from routers.auth import require_admin
from email_service import email_service, RESEND_API_KEY
from marketing_service import (
    now_iso, norm_tags, valid_email, upsert_contact, audience_query, render_campaign, clean_html,
    extract_links, unsubscribe_url, run_campaign,
)

admin_router = APIRouter(prefix="/api/admin/marketing", tags=["admin-marketing"])
router = APIRouter(prefix="/api/marketing", tags=["marketing"])

XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
PIXEL_GIF = base64.b64decode("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7")
COLUMNS = ["email", "nombre", "empresa", "telefono", "etiquetas"]
HEADER_ALIASES = {
    "email": "email", "correo": "email", "e-mail": "email", "correo electronico": "email", "mail": "email",
    "nombre": "nombre", "name": "nombre", "nombre completo": "nombre",
    "empresa": "empresa", "company": "empresa", "compania": "empresa",
    "telefono": "telefono", "phone": "telefono", "movil": "telefono", "whatsapp": "telefono",
    "etiquetas": "etiquetas", "tags": "etiquetas", "grupo": "etiquetas", "grupos": "etiquetas", "etiqueta": "etiquetas",
}
SAMPLE_NAME = "María"


# ---------- Models ----------
class ContactInput(BaseModel):
    email: EmailStr
    nombre: str = ""
    empresa: str = ""
    telefono: str = ""
    tags: List[str] = []
    subscribed: bool = True


class CampaignInput(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    subject: str = Field(min_length=1, max_length=200)
    preheader: str = Field("", max_length=200)
    title: str = Field("", max_length=200)
    body_html: str = Field("", max_length=100_000)
    image_url: str = ""
    button_text: str = Field("", max_length=60)
    button_url: str = ""
    audience_tags: List[str] = []


class TestSendInput(BaseModel):
    email: EmailStr
    base_url: str


class SendInput(BaseModel):
    base_url: str


def _base(url: str) -> str:
    url = (url or "").strip().rstrip("/")
    if not re.match(r"^https?://[^/\s]+$", url):
        raise HTTPException(status_code=400, detail="URL base no válida")
    return url


# ---------- Contacts ----------
@admin_router.get("/contacts")
async def list_contacts(search: str = "", tag: str = "", status: str = "all", page: int = 1, limit: int = 50,
                        authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    q = {}
    if search.strip():
        rx = {"$regex": re.escape(search.strip()), "$options": "i"}
        q["$or"] = [{"email": rx}, {"nombre": rx}, {"empresa": rx}]
    if tag:
        q["tags"] = tag
    if status in ("subscribed", "unsubscribed"):
        q["subscribed"] = status == "subscribed"
    limit, page = max(1, min(limit, 200)), max(1, page)
    total = await db.marketing_contacts.count_documents(q)
    items = await db.marketing_contacts.find(q, {"_id": 0, "unsub_token": 0}).sort("created_at", -1) \
        .skip((page - 1) * limit).limit(limit).to_list(limit)
    all_total = await db.marketing_contacts.count_documents({})
    subscribed = await db.marketing_contacts.count_documents({"subscribed": True})
    tags = sorted(t for t in await db.marketing_contacts.distinct("tags") if t)
    return {"items": items, "total": total, "page": page, "limit": limit, "tags": tags,
            "summary": {"total": all_total, "subscribed": subscribed, "unsubscribed": all_total - subscribed}}


@admin_router.post("/contacts")
async def create_contact(body: ContactInput, authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    email = body.email.strip().lower()
    if await db.marketing_contacts.find_one({"email": email}):
        raise HTTPException(status_code=409, detail="Ya existe un contacto con ese email")
    await upsert_contact(email, body.nombre, body.empresa, body.telefono, body.tags, source="manual")
    if not body.subscribed:
        await db.marketing_contacts.update_one({"email": email}, {"$set": {"subscribed": False, "unsubscribed_at": now_iso()}})
    return await db.marketing_contacts.find_one({"email": email}, {"_id": 0, "unsub_token": 0})


@admin_router.put("/contacts/{contact_id}")
async def update_contact(contact_id: str, body: ContactInput, authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    current = await db.marketing_contacts.find_one({"id": contact_id}, {"_id": 0})
    if not current:
        raise HTTPException(status_code=404, detail="Contacto no encontrado")
    email = body.email.strip().lower()
    if email != current["email"] and await db.marketing_contacts.find_one({"email": email}):
        raise HTTPException(status_code=409, detail="Ya existe un contacto con ese email")
    update = {"email": email, "nombre": body.nombre.strip(), "empresa": body.empresa.strip(),
              "telefono": body.telefono.strip(), "tags": norm_tags(body.tags), "subscribed": body.subscribed,
              "updated_at": now_iso()}
    if current.get("subscribed") != body.subscribed:
        update["unsubscribed_at"] = None if body.subscribed else now_iso()
    await db.marketing_contacts.update_one({"id": contact_id}, {"$set": update})
    return await db.marketing_contacts.find_one({"id": contact_id}, {"_id": 0, "unsub_token": 0})


@admin_router.delete("/contacts/{contact_id}")
async def delete_contact(contact_id: str, authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    res = await db.marketing_contacts.delete_one({"id": contact_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Contacto no encontrado")
    return {"success": True}


@admin_router.post("/contacts/sync")
async def sync_contacts(authorization: Optional[str] = Header(None)):
    """Pull existing form leads, chatbot leads and portal clients into the marketing DB."""
    require_admin(authorization)
    counts = {"created": 0, "updated": 0}

    async def add(*args, **kwargs):
        res = await upsert_contact(*args, **kwargs)
        if res:
            counts[res] += 1

    async for lead in db.leads.find({}, {"_id": 0}):
        tags = ["lead"] + ([f"interes-{lead['interes_principal']}"] if lead.get("interes_principal") else [])
        await add(lead.get("email", ""), lead.get("nombre", ""), lead.get("empresa", ""), lead.get("telefono", ""), tags, "lead")
    async for lead in db.chat_leads.find({}, {"_id": 0}):
        await add(lead.get("email", ""), tags=["chatbot"], source="chatbot")
    async for cl in db.clients.find({}, {"_id": 0, "password_hash": 0}):
        kind = "particular" if cl.get("account_type") == "individual" else "b2b"
        await add(cl.get("email", ""), cl.get("contact_name") or cl.get("name", ""), cl.get("razon_social", ""),
                  cl.get("phone", ""), ["cliente", kind], "cliente")
    return counts


def _norm_header(h) -> str:
    h = unicodedata.normalize("NFKD", str(h or "")).encode("ascii", "ignore").decode().strip().lower()
    return HEADER_ALIASES.get(h, h)


def _parse_rows(raw: bytes, filename: str) -> list:
    if filename.endswith(".xlsx"):
        ws = load_workbook(io.BytesIO(raw), read_only=True, data_only=True).worksheets[0]
        rows = list(ws.iter_rows(values_only=True))
    elif filename.endswith(".csv"):
        try:
            text = raw.decode("utf-8-sig")
        except UnicodeDecodeError:
            text = raw.decode("latin-1")
        delimiter = ";" if text.split("\n", 1)[0].count(";") > text.split("\n", 1)[0].count(",") else ","
        rows = list(csv.reader(io.StringIO(text), delimiter=delimiter))
    else:
        raise HTTPException(status_code=400, detail="Formato no admitido. Guarda el archivo como .xlsx o .csv")
    if not rows:
        return []
    headers = [_norm_header(h) for h in rows[0]]
    if "email" not in headers:
        raise HTTPException(status_code=400, detail="La primera fila debe tener una columna 'email'. Descarga la plantilla de ejemplo.")
    return [dict(zip(headers, r)) for r in rows[1:]]


@admin_router.post("/contacts/import")
async def import_contacts(file: UploadFile = File(...), tags: str = Form(""), authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    raw = await file.read()
    if len(raw) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="El archivo supera los 10 MB")
    rows = _parse_rows(raw, (file.filename or "").lower())
    extra = norm_tags(tags)
    result = {"created": 0, "updated": 0, "invalid": 0, "errors": [], "total_rows": 0}
    for i, row in enumerate(rows, start=2):
        email = str(row.get("email") or "").strip().lower()
        if not email:
            continue
        result["total_rows"] += 1
        if not valid_email(email):
            result["invalid"] += 1
            if len(result["errors"]) < 50:
                result["errors"].append({"row": i, "email": email, "error": "Email no válido"})
            continue
        res = await upsert_contact(email, str(row.get("nombre") or ""), str(row.get("empresa") or ""),
                                   str(row.get("telefono") or ""), norm_tags(str(row.get("etiquetas") or "")) + extra,
                                   source="import", overwrite=True)
        result[res] += 1
    return result


def _xlsx_response(wb: Workbook, filename: str) -> StreamingResponse:
    buf = io.BytesIO()
    wb.save(buf)
    buf.seek(0)
    return StreamingResponse(buf, media_type=XLSX_MIME, headers={"Content-Disposition": f'attachment; filename="{filename}"'})


def _sheet_header(ws, headers: list):
    ws.append(headers)
    for cell in ws[1]:
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = PatternFill("solid", fgColor="7C3AED")
    for col, width in zip("ABCDEFGH", [34, 24, 26, 18, 32, 14, 14, 22]):
        ws.column_dimensions[col].width = width


@admin_router.get("/contacts/template")
async def contacts_template(authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    wb = Workbook()
    ws = wb.active
    ws.title = "Contactos"
    _sheet_header(ws, COLUMNS)
    ws.append(["maria.garcia@ejemplo.com", "María García", "Restaurante La Plaza", "+34 600 123 456", "restaurantes, madrid"])
    ws.append(["juan.perez@ejemplo.com", "Juan Pérez", "Clínica Dental Sonrisa", "+34 611 222 333", "clinicas"])
    ws.append(["ana@tiendaejemplo.es", "Ana López", "", "", "ecommerce, newsletter"])
    info = wb.create_sheet("Instrucciones")
    for line in [
        ["Cómo rellenar la plantilla de contactos"],
        [""],
        ["email", "OBLIGATORIO. Un correo por fila. Si ya existe, se actualizan sus datos."],
        ["nombre", "Opcional. Se usa para personalizar con {{nombre}} en los correos."],
        ["empresa", "Opcional."],
        ["telefono", "Opcional. Formato recomendado: +34 600 000 000"],
        ["etiquetas", "Opcional. Grupos separados por comas (p. ej. restaurantes, madrid) para enviar solo a una parte."],
        [""],
        ["No cambies los nombres de las columnas de la primera fila. Guarda como .xlsx o .csv."],
        ["Importa solo contactos que hayan aceptado recibir comunicaciones (RGPD). Todos los correos incluyen enlace de baja."],
    ]:
        info.append(line)
    info["A1"].font = Font(bold=True, size=13)
    info.column_dimensions["A"].width = 16
    info.column_dimensions["B"].width = 100
    return _xlsx_response(wb, "plantilla_contactos_destaca.xlsx")


@admin_router.get("/contacts/export")
async def contacts_export(authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    wb = Workbook()
    ws = wb.active
    ws.title = "Contactos"
    _sheet_header(ws, COLUMNS + ["estado", "origen", "fecha_alta"])
    async for c in db.marketing_contacts.find({}, {"_id": 0}).sort("created_at", -1):
        ws.append([c["email"], c.get("nombre", ""), c.get("empresa", ""), c.get("telefono", ""), ", ".join(c.get("tags", [])),
                   "suscrito" if c.get("subscribed") else "baja", c.get("source", ""), (c.get("created_at") or "")[:10]])
    return _xlsx_response(wb, "contactos_destaca.xlsx")


# ---------- Campaigns ----------
async def _campaign_stats(cid: str) -> dict:
    pipeline = [
        {"$match": {"campaign_id": cid}},
        {"$group": {
            "_id": None, "total": {"$sum": 1},
            "queued": {"$sum": {"$cond": [{"$eq": ["$status", "queued"]}, 1, 0]}},
            "sent": {"$sum": {"$cond": [{"$eq": ["$status", "sent"]}, 1, 0]}},
            "failed": {"$sum": {"$cond": [{"$eq": ["$status", "failed"]}, 1, 0]}},
            "skipped": {"$sum": {"$cond": [{"$eq": ["$status", "skipped"]}, 1, 0]}},
            "opened": {"$sum": {"$cond": [{"$ifNull": ["$opened_at", False]}, 1, 0]}},
            "clicked": {"$sum": {"$cond": [{"$ifNull": ["$clicked_at", False]}, 1, 0]}},
            "unsubscribed": {"$sum": {"$cond": [{"$ifNull": ["$unsubscribed_at", False]}, 1, 0]}},
        }},
    ]
    res = await db.marketing_sends.aggregate(pipeline).to_list(1)
    stats = res[0] if res else {"total": 0, "queued": 0, "sent": 0, "failed": 0, "skipped": 0, "opened": 0, "clicked": 0, "unsubscribed": 0}
    stats.pop("_id", None)
    return stats


async def _get_campaign(cid: str) -> dict:
    c = await db.marketing_campaigns.find_one({"id": cid}, {"_id": 0})
    if not c:
        raise HTTPException(status_code=404, detail="Campaña no encontrada")
    return c


@admin_router.get("/campaigns")
async def list_campaigns(authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    items = await db.marketing_campaigns.find({}, {"_id": 0, "body_html": 0}).sort("created_at", -1).to_list(500)
    for c in items:
        c["stats"] = await _campaign_stats(c["id"])
    return items


@admin_router.get("/campaigns/audience-count")
async def audience_count(tags: str = "", authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    return {"count": await db.marketing_contacts.count_documents(audience_query(norm_tags(tags)))}


@admin_router.post("/campaigns/preview")
async def preview_campaign(body: CampaignInput, base_url: str = "", authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    return {"html": render_campaign(body.model_dump(), base_url.rstrip("/"), SAMPLE_NAME)}


@admin_router.post("/campaigns")
async def create_campaign(body: CampaignInput, authorization: Optional[str] = Header(None)):
    admin = require_admin(authorization)
    doc = {**body.model_dump(), "body_html": clean_html(body.body_html), "audience_tags": norm_tags(body.audience_tags), "id": str(uuid.uuid4()),
           "status": "draft", "links": [], "base_url": "", "last_error": None, "created_by": admin.get("email", ""),
           "created_at": now_iso(), "updated_at": now_iso(), "started_at": None, "finished_at": None}
    await db.marketing_campaigns.insert_one(doc)
    doc.pop("_id", None)
    return doc


@admin_router.get("/campaigns/{cid}")
async def get_campaign(cid: str, authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    c = await _get_campaign(cid)
    c["stats"] = await _campaign_stats(cid)
    clicks = await db.marketing_sends.aggregate([
        {"$match": {"campaign_id": cid, "clicked_links": {"$exists": True}}},
        {"$unwind": "$clicked_links"}, {"$group": {"_id": "$clicked_links", "count": {"$sum": 1}}},
    ]).to_list(100)
    by_idx = {r["_id"]: r["count"] for r in clicks}
    c["link_clicks"] = [{"url": url, "clicks": by_idx.get(i, 0)} for i, url in enumerate(c.get("links", []))]
    return c


@admin_router.put("/campaigns/{cid}")
async def update_campaign(cid: str, body: CampaignInput, authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    c = await _get_campaign(cid)
    if c["status"] != "draft":
        raise HTTPException(status_code=409, detail="Solo se pueden editar campañas en borrador")
    update = {**body.model_dump(), "body_html": clean_html(body.body_html), "audience_tags": norm_tags(body.audience_tags), "updated_at": now_iso()}
    await db.marketing_campaigns.update_one({"id": cid}, {"$set": update})
    return await _get_campaign(cid)


@admin_router.post("/campaigns/{cid}/duplicate")
async def duplicate_campaign(cid: str, authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    c = await _get_campaign(cid)
    data = CampaignInput(**{k: c.get(k) for k in CampaignInput.model_fields if c.get(k) is not None})
    data.name = f"{c['name']} (copia)"[:120]
    return await create_campaign(data, authorization)


@admin_router.delete("/campaigns/{cid}")
async def delete_campaign(cid: str, authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    c = await _get_campaign(cid)
    if c["status"] in ("sending", "preparing"):
        raise HTTPException(status_code=409, detail="Pausa la campaña antes de eliminarla")
    await db.marketing_sends.delete_many({"campaign_id": cid})
    await db.marketing_campaigns.delete_one({"id": cid})
    return {"success": True}


@admin_router.post("/campaigns/{cid}/test")
async def test_campaign(cid: str, body: TestSendInput, authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    c = await _get_campaign(cid)
    base = _base(body.base_url)
    contact = await db.marketing_contacts.find_one({"email": body.email.lower()}, {"_id": 0})
    name = (contact or {}).get("nombre") or SAMPLE_NAME
    unsub = unsubscribe_url(base, contact["unsub_token"]) if contact else "#"
    html = render_campaign(c, base, name, unsub)
    res = await email_service.send_email(body.email, f"[PRUEBA] {c['subject'].replace('{{nombre}}', name)}", html)
    if not res.get("success"):
        raise HTTPException(status_code=502, detail=f"No se pudo enviar la prueba: {res.get('message')}")
    return {"success": True}


async def _queue_recipients(c: dict, base: str) -> int:
    seq, chunk = 0, []
    async for contact in db.marketing_contacts.find(audience_query(c.get("audience_tags", [])), {"_id": 0, "email": 1}):
        seq += 1
        chunk.append({"id": uuid.uuid4().hex, "campaign_id": c["id"], "seq": seq, "email": contact["email"],
                      "status": "queued", "opened_at": None, "open_count": 0, "clicked_at": None, "click_count": 0,
                      "unsubscribed_at": None, "created_at": now_iso()})
        if len(chunk) >= 1000:
            await db.marketing_sends.insert_many(chunk)
            chunk = []
    if chunk:
        await db.marketing_sends.insert_many(chunk)
    return seq


@admin_router.post("/campaigns/{cid}/send")
async def send_campaign(cid: str, body: SendInput, background_tasks: BackgroundTasks, authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    if not RESEND_API_KEY:
        raise HTTPException(status_code=400, detail="El envío masivo requiere Resend configurado")
    c = await _get_campaign(cid)
    if c["status"] == "paused":
        await db.marketing_campaigns.update_one({"id": cid, "status": "paused"}, {"$set": {"status": "sending", "last_error": None}})
    elif c["status"] == "draft":
        base = _base(body.base_url)
        claimed = await db.marketing_campaigns.update_one({"id": cid, "status": "draft"}, {"$set": {"status": "preparing"}})
        if claimed.modified_count == 0:
            raise HTTPException(status_code=409, detail="La campaña ya se está enviando")
        total = await _queue_recipients(c, base)
        if total == 0:
            await db.marketing_campaigns.update_one({"id": cid}, {"$set": {"status": "draft"}})
            raise HTTPException(status_code=400, detail="No hay contactos suscritos para esta audiencia")
        await db.marketing_campaigns.update_one({"id": cid}, {"$set": {
            "status": "sending", "base_url": base, "links": extract_links(c, base), "started_at": now_iso(),
            "last_error": None, "updated_at": now_iso()}})
    else:
        raise HTTPException(status_code=409, detail="Esta campaña ya se envió o se está enviando")
    background_tasks.add_task(run_campaign, cid)
    return {"success": True, "stats": await _campaign_stats(cid)}


@admin_router.post("/campaigns/{cid}/pause")
async def pause_campaign(cid: str, authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    res = await db.marketing_campaigns.update_one({"id": cid, "status": "sending"}, {"$set": {"status": "paused", "last_error": "Pausada manualmente"}})
    if res.modified_count == 0:
        raise HTTPException(status_code=409, detail="La campaña no se está enviando")
    return {"success": True}


@admin_router.get("/campaigns/{cid}/recipients")
async def campaign_recipients(cid: str, filter: str = "all", page: int = 1, authorization: Optional[str] = Header(None)):
    require_admin(authorization)
    q = {"campaign_id": cid}
    if filter == "opened":
        q["opened_at"] = {"$ne": None}
    elif filter == "clicked":
        q["clicked_at"] = {"$ne": None}
    elif filter in ("failed", "queued", "sent", "skipped"):
        q["status"] = filter
    page = max(1, page)
    total = await db.marketing_sends.count_documents(q)
    items = await db.marketing_sends.find(q, {"_id": 0, "campaign_id": 0}).sort("seq", 1).skip((page - 1) * 50).limit(50).to_list(50)
    return {"items": items, "total": total, "page": page, "limit": 50}


# ---------- Public tracking & unsubscribe ----------
@router.get("/o/{send_id}.gif")
async def track_open(send_id: str):
    await db.marketing_sends.update_one({"id": send_id, "opened_at": None}, {"$set": {"opened_at": now_iso()}})
    await db.marketing_sends.update_one({"id": send_id}, {"$inc": {"open_count": 1}})
    return Response(PIXEL_GIF, media_type="image/gif", headers={"Cache-Control": "no-store, max-age=0"})


@router.get("/c/{send_id}/{idx}")
async def track_click(send_id: str, idx: int):
    send = await db.marketing_sends.find_one({"id": send_id}, {"_id": 0, "campaign_id": 1})
    c = await db.marketing_campaigns.find_one({"id": send["campaign_id"]}, {"_id": 0, "links": 1}) if send else None
    links = (c or {}).get("links", [])
    if not (0 <= idx < len(links)):
        return RedirectResponse("https://destacaenlinea.com", status_code=302)
    now = now_iso()
    await db.marketing_sends.update_one({"id": send_id, "clicked_at": None}, {"$set": {"clicked_at": now}})
    await db.marketing_sends.update_one({"id": send_id, "opened_at": None}, {"$set": {"opened_at": now}})
    await db.marketing_sends.update_one({"id": send_id}, {"$inc": {"click_count": 1}, "$addToSet": {"clicked_links": idx}})
    return RedirectResponse(links[idx], status_code=302)


def _page(title: str, message: str, form: str = "") -> HTMLResponse:
    return HTMLResponse(f"""<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>{title} | Destaca en Línea</title></head>
<body style="margin:0;background:#0b1120;font-family:Arial,sans-serif;color:#e2e8f0;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;">
<div style="max-width:460px;width:100%;background:#111827;border:1px solid rgba(255,255,255,.08);border-radius:18px;padding:32px;text-align:center;">
<h1 style="font-size:22px;color:#fff;margin:0 0 12px;">{title}</h1><p style="color:#94a3b8;line-height:1.6;margin:0 0 20px;">{message}</p>{form}
<a href="https://destacaenlinea.com" style="color:#a78bfa;font-size:14px;">Ir a destacaenlinea.com</a></div></body></html>""")


def _clean_id(value: str) -> str:
    return re.sub(r"[^a-f0-9]", "", (value or "").lower())[:64]


@router.get("/unsubscribe", response_class=HTMLResponse)
async def unsubscribe_page(t: str = "", s: str = ""):
    t, s = _clean_id(t), _clean_id(s)
    contact = await db.marketing_contacts.find_one({"unsub_token": t}, {"_id": 0, "email": 1, "subscribed": 1}) if t else None
    if not contact:
        return _page("Enlace no válido", "Este enlace de baja no es válido o ha caducado.")
    if not contact.get("subscribed"):
        return _page("Ya estás dado de baja", f"{escape(contact['email'])} no recibirá más comunicaciones comerciales.")
    form = (f'<form method="post" action="/api/marketing/unsubscribe?t={t}&s={s}" style="margin:0 0 20px;">'
            '<button type="submit" style="background:#7c3aed;color:#fff;border:0;border-radius:999px;padding:12px 28px;font-size:15px;font-weight:bold;cursor:pointer;">Confirmar baja</button></form>')
    return _page("¿Darte de baja?", f"Dejarás de recibir nuestros correos informativos en {escape(contact['email'])}.", form)


@router.post("/unsubscribe", response_class=HTMLResponse)
async def unsubscribe(t: str = "", s: str = ""):
    t, s = _clean_id(t), _clean_id(s)
    if not t:
        return _page("Enlace no válido", "Este enlace de baja no es válido o ha caducado.")
    res = await db.marketing_contacts.update_one({"unsub_token": t, "subscribed": True},
                                                 {"$set": {"subscribed": False, "unsubscribed_at": now_iso()}})
    if res.modified_count and s:
        await db.marketing_sends.update_one({"id": s}, {"$set": {"unsubscribed_at": now_iso()}})
    return _page("Baja confirmada", "No recibirás más correos informativos. Puedes volver a suscribirte escribiéndonos a info@destacaenlinea.com.")
