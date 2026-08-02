# Media library router (local storage in /uploads)
from fastapi import APIRouter, HTTPException, Header, UploadFile, File
from datetime import datetime, timezone
import uuid
import logging

from config import db, UPLOADS_DIR
from routers.auth import verify_admin_token

admin_router = APIRouter(prefix="/api/admin", tags=["admin-media"])

ALLOWED_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".ico", ".pdf", ".mp4", ".webm"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB


@admin_router.post("/media/upload")
async def upload_media(file: UploadFile = File(...), authorization: str = Header(None)):
    verify_admin_token(authorization)
    original_name = file.filename or "archivo"
    ext = ("." + original_name.rsplit(".", 1)[-1].lower()) if "." in original_name else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Formato no permitido ({ext}). Usa: {', '.join(sorted(ALLOWED_EXTENSIONS))}")

    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="El archivo supera el límite de 10MB")

    stored_name = f"{uuid.uuid4().hex}{ext}"
    (UPLOADS_DIR / stored_name).write_bytes(contents)

    doc = {
        "id": str(uuid.uuid4()),
        "filename": stored_name,
        "original_name": original_name,
        "url": f"/api/uploads/{stored_name}",
        "size": len(contents),
        "content_type": file.content_type or "",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.media.insert_one({**doc})
    logging.info(f"Media uploaded: {original_name} -> {stored_name}")
    return doc


@admin_router.get("/media")
async def list_media(authorization: str = Header(None)):
    verify_admin_token(authorization)
    return await db.media.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)


@admin_router.delete("/media/{media_id}")
async def delete_media(media_id: str, authorization: str = Header(None)):
    verify_admin_token(authorization)
    doc = await db.media.find_one({"id": media_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Archivo no encontrado")
    file_path = UPLOADS_DIR / doc["filename"]
    if file_path.exists():
        file_path.unlink()
    await db.media.delete_one({"id": media_id})
    return {"success": True, "message": "Archivo eliminado"}
