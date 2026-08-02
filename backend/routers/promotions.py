# Promotions CMS router
from fastapi import APIRouter, HTTPException, Header
from datetime import datetime, timezone
import logging

from config import db
from models import Promotion, PromotionInput
from routers.auth import verify_admin_token

router = APIRouter(prefix="/api", tags=["promotions"])
admin_router = APIRouter(prefix="/api/admin", tags=["admin-promotions"])


def _parse_dt(value):
    if not value:
        return None
    try:
        dt = datetime.fromisoformat(value)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt
    except (ValueError, TypeError):
        return None


def _in_window(promo, now):
    start = _parse_dt(promo.get("start_date"))
    end = _parse_dt(promo.get("end_date"))
    if start and now < start:
        return False
    if end and now > end:
        return False
    return True


async def get_active_promotion():
    """Return the newest active promotion within its date window, or None."""
    now = datetime.now(timezone.utc)
    promos = await db.promotions.find({"active": True}, {"_id": 0}).to_list(100)
    valid = [p for p in promos if _in_window(p, now)]
    valid.sort(key=lambda p: str(p.get("created_at", "")), reverse=True)
    return valid[0] if valid else None


@router.get("/promotions/active")
async def active_promotion():
    """Public: currently active promotion (or null)"""
    promo = await get_active_promotion()
    return {"promotion": promo}


@admin_router.get("/promotions")
async def list_promotions(authorization: str = Header(None)):
    verify_admin_token(authorization)
    promos = await db.promotions.find({}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return promos


@admin_router.post("/promotions")
async def create_promotion(input: PromotionInput, authorization: str = Header(None)):
    verify_admin_token(authorization)
    promo = Promotion(**input.model_dump())
    doc = promo.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.promotions.insert_one(doc)
    doc.pop("_id", None)
    logging.info(f"Promotion created: {promo.title}")
    return doc


@admin_router.put("/promotions/{promo_id}")
async def update_promotion(promo_id: str, input: PromotionInput, authorization: str = Header(None)):
    verify_admin_token(authorization)
    result = await db.promotions.update_one({"id": promo_id}, {"$set": input.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Promoción no encontrada")
    return await db.promotions.find_one({"id": promo_id}, {"_id": 0})


@admin_router.patch("/promotions/{promo_id}/toggle")
async def toggle_promotion(promo_id: str, authorization: str = Header(None)):
    verify_admin_token(authorization)
    promo = await db.promotions.find_one({"id": promo_id})
    if not promo:
        raise HTTPException(status_code=404, detail="Promoción no encontrada")
    new_state = not promo.get("active", False)
    await db.promotions.update_one({"id": promo_id}, {"$set": {"active": new_state}})
    return {"success": True, "active": new_state}


@admin_router.delete("/promotions/{promo_id}")
async def delete_promotion(promo_id: str, authorization: str = Header(None)):
    verify_admin_token(authorization)
    result = await db.promotions.delete_one({"id": promo_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Promoción no encontrada")
    return {"success": True, "message": "Promoción eliminada"}
