# Public/admin site configuration (editable hero images, etc.)
from fastapi import APIRouter, Header
from pydantic import BaseModel, Field
from typing import List

from config import db
from routers.auth import verify_admin_token

router = APIRouter(prefix="/api", tags=["site-settings"])
admin_router = APIRouter(prefix="/api/admin", tags=["admin-site-settings"])

DEFAULT_HERO_IMAGES = [
    "https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/1-YBgjQr64eJFLqWok.png",
    "https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/2-Yle4avJyLpsVp7rG.png",
    "https://assets.zyrosite.com/YyvDQR7w2xsGZbE9/3-A85Mvwx420UDKzD9.png",
]


class HeroSettingsInput(BaseModel):
    hero_images: List[str] = Field(default_factory=list)


async def _get_site_settings() -> dict:
    doc = await db.settings.find_one({"key": "site"}, {"_id": 0}) or {}
    images = doc.get("hero_images") or []
    # Always expose exactly 3 slots, falling back to defaults for empty ones.
    resolved = []
    for i in range(3):
        url = (images[i] if i < len(images) else "") or DEFAULT_HERO_IMAGES[i]
        resolved.append(url)
    return {"hero_images": resolved}


@router.get("/site-settings")
async def get_site_settings():
    """Public: site configuration consumed by the landing page."""
    return await _get_site_settings()


@admin_router.put("/site-settings")
async def update_site_settings(input: HeroSettingsInput, authorization: str = Header(None)):
    verify_admin_token(authorization)
    images = [(u or "").strip() for u in input.hero_images][:3]
    await db.settings.update_one(
        {"key": "site"},
        {"$set": {"hero_images": images}},
        upsert=True,
    )
    return await _get_site_settings()
