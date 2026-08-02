# Services & Testimonials router
from fastapi import APIRouter, HTTPException, Header
from datetime import datetime, timezone
import logging

from config import db
from models import ServiceItem, ServiceInput, Testimonial, TestimonialInput
from routers.auth import verify_admin_token

router = APIRouter(prefix="/api", tags=["services"])
admin_router = APIRouter(prefix="/api/admin", tags=["admin-services"])

DEFAULT_SERVICES = [
    {"title_key": "services.seo.title", "desc_key": "services.email.description", "icon": "Mail", "gradient": "from-violet-600 to-purple-600", "slug": "email-marketing", "order": 1},
    {"title_key": "services.ads.title", "desc_key": "services.ads.description", "icon": "Target", "gradient": "from-blue-600 to-cyan-600", "slug": "google-ads", "order": 2},
    {"title_key": "services.web.title", "desc_key": "services.web.description", "icon": "Globe", "gradient": "from-fuchsia-600 to-pink-600", "slug": "desarrollo-web-ia", "order": 3},
    {"title": "E-commerce", "desc_key": "services.web.description", "icon": "ShoppingCart", "gradient": "from-emerald-600 to-teal-600", "slug": "ecommerce", "order": 4},
    {"title_key": "services.analytics.title", "desc_key": "services.analytics.description", "icon": "Workflow", "gradient": "from-orange-600 to-red-600", "slug": "automatizacion", "order": 5},
    {"title_key": "services.social.title", "desc_key": "services.social.description", "icon": "TrendingUp", "gradient": "from-indigo-600 to-violet-600", "slug": "escalamiento", "order": 6},
]


async def seed_services():
    count = await db.services.count_documents({})
    if count == 0:
        for svc in DEFAULT_SERVICES:
            item = ServiceItem(**svc)
            doc = item.model_dump()
            doc["created_at"] = doc["created_at"].isoformat()
            await db.services.insert_one(doc)
        logging.info("Services seeded")


@router.get("/services")
async def get_services():
    """Public: active services sorted by order"""
    return await db.services.find({"active": True}, {"_id": 0}).sort("order", 1).to_list(100)


@router.get("/testimonials")
async def get_testimonials():
    """Public: active testimonials sorted by order"""
    return await db.testimonials.find({"active": True}, {"_id": 0}).sort("order", 1).to_list(100)


# ---------- Admin: Services ----------

@admin_router.get("/services")
async def admin_list_services(authorization: str = Header(None)):
    verify_admin_token(authorization)
    return await db.services.find({}, {"_id": 0}).sort("order", 1).to_list(100)


@admin_router.post("/services")
async def admin_create_service(input: ServiceInput, authorization: str = Header(None)):
    verify_admin_token(authorization)
    item = ServiceItem(**input.model_dump())
    doc = item.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.services.insert_one(doc)
    doc.pop("_id", None)
    return doc


@admin_router.put("/services/{service_id}")
async def admin_update_service(service_id: str, input: ServiceInput, authorization: str = Header(None)):
    verify_admin_token(authorization)
    result = await db.services.update_one({"id": service_id}, {"$set": input.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Servicio no encontrado")
    return await db.services.find_one({"id": service_id}, {"_id": 0})


@admin_router.delete("/services/{service_id}")
async def admin_delete_service(service_id: str, authorization: str = Header(None)):
    verify_admin_token(authorization)
    result = await db.services.delete_one({"id": service_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Servicio no encontrado")
    return {"success": True}


# ---------- Admin: Testimonials ----------

@admin_router.get("/testimonials")
async def admin_list_testimonials(authorization: str = Header(None)):
    verify_admin_token(authorization)
    return await db.testimonials.find({}, {"_id": 0}).sort("order", 1).to_list(200)


@admin_router.post("/testimonials")
async def admin_create_testimonial(input: TestimonialInput, authorization: str = Header(None)):
    verify_admin_token(authorization)
    item = Testimonial(**input.model_dump())
    doc = item.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.testimonials.insert_one(doc)
    doc.pop("_id", None)
    return doc


@admin_router.put("/testimonials/{testimonial_id}")
async def admin_update_testimonial(testimonial_id: str, input: TestimonialInput, authorization: str = Header(None)):
    verify_admin_token(authorization)
    result = await db.testimonials.update_one({"id": testimonial_id}, {"$set": input.model_dump()})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Testimonio no encontrado")
    return await db.testimonials.find_one({"id": testimonial_id}, {"_id": 0})


@admin_router.delete("/testimonials/{testimonial_id}")
async def admin_delete_testimonial(testimonial_id: str, authorization: str = Header(None)):
    verify_admin_token(authorization)
    result = await db.testimonials.delete_one({"id": testimonial_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Testimonio no encontrado")
    return {"success": True}
