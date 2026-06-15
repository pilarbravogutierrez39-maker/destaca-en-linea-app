# Success Cases router
from fastapi import APIRouter, HTTPException, Header, UploadFile, File
from typing import List
from datetime import datetime, timezone
import logging
import uuid

from config import db, UPLOADS_DIR
from models import SuccessCase, SuccessCaseInput, SuccessCaseUpdate
from routers.auth import verify_admin_token

router = APIRouter(prefix="/api", tags=["success-cases"])
admin_router = APIRouter(prefix="/api/admin", tags=["admin-cases"])


# Public endpoint
@router.get("/success-cases", response_model=List[SuccessCase])
async def get_success_cases(lang: str = "es"):
    """Get all success cases (public endpoint)"""
    cases = await db.success_cases.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    result = []
    for case in cases:
        if isinstance(case.get('created_at'), str):
            case['created_at'] = datetime.fromisoformat(case['created_at'])
        
        # Apply translation if available and requested
        if lang != "es" and case.get("translations", {}).get(lang):
            translation = case["translations"][lang]
            case = {**case, **translation}
        
        result.append(case)
    return result


# Admin endpoints
@admin_router.get("/success-cases", response_model=List[SuccessCase])
async def admin_get_success_cases(authorization: str = Header(None)):
    """Get all success cases (admin only)"""
    verify_admin_token(authorization)
    cases = await db.success_cases.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    for case in cases:
        if isinstance(case.get('created_at'), str):
            case['created_at'] = datetime.fromisoformat(case['created_at'])
    return cases


@admin_router.post("/success-cases", response_model=SuccessCase)
async def admin_create_success_case(input: SuccessCaseInput, authorization: str = Header(None)):
    """Create a new success case (admin only)"""
    verify_admin_token(authorization)
    case_obj = SuccessCase(**input.model_dump())
    doc = case_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.success_cases.insert_one(doc)
    logging.info(f"New success case: {case_obj.title}")
    return case_obj


@admin_router.put("/success-cases/{case_id}", response_model=SuccessCase)
async def admin_update_success_case(case_id: str, input: SuccessCaseUpdate, authorization: str = Header(None)):
    """Update a success case (admin only)"""
    verify_admin_token(authorization)
    update_data = {k: v for k, v in input.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No hay datos para actualizar")
    
    result = await db.success_cases.find_one_and_update(
        {"id": case_id},
        {"$set": update_data},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Caso de éxito no encontrado")
    
    result.pop('_id', None)
    if isinstance(result.get('created_at'), str):
        result['created_at'] = datetime.fromisoformat(result['created_at'])
    return SuccessCase(**result)


@admin_router.delete("/success-cases/{case_id}")
async def admin_delete_success_case(case_id: str, authorization: str = Header(None)):
    """Delete a success case (admin only)"""
    verify_admin_token(authorization)
    result = await db.success_cases.delete_one({"id": case_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Caso de éxito no encontrado")
    return {"success": True, "message": "Caso de éxito eliminado"}


@admin_router.post("/success-cases/upload-image")
async def admin_upload_image(file: UploadFile = File(...), authorization: str = Header(None)):
    """Upload an image for a success case"""
    verify_admin_token(authorization)
    if not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="El archivo debe ser una imagen")
    
    extension = file.filename.split('.')[-1] if '.' in file.filename else 'jpg'
    filename = f"{uuid.uuid4()}.{extension}"
    filepath = UPLOADS_DIR / filename
    
    content = await file.read()
    with open(filepath, 'wb') as f:
        f.write(content)
    
    return {"success": True, "image_url": f"/api/uploads/{filename}"}


async def seed_success_cases():
    """Seed database with default success cases if empty"""
    count = await db.success_cases.count_documents({})
    if count == 0:
        default_cases = [
            {
                "id": str(uuid.uuid4()),
                "title": "Pacha Tattoo",
                "category": "Studio de Tatuaje",
                "location": "París, Francia",
                "url": "https://www.pachatattoo.com/",
                "description": "Web premium para studio de tatuaje con más de 15 años de experiencia.",
                "results": ["Aumento del 200% en reservas online", "Mejora en visibilidad de marca", "Integración con redes sociales"],
                "image_url": "https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/ii4tmwu7_Pacha%20Tatoo%20portada.PNG",
                "translations": {
                    "en": {"title": "Pacha Tattoo", "category": "Tattoo Studio", "description": "Premium website for tattoo studio with over 15 years of experience."},
                    "fr": {"title": "Pacha Tattoo", "category": "Studio de Tatouage", "description": "Site web premium pour studio de tatouage avec plus de 15 ans d'expérience."}
                },
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "title": "Reforma Express",
                "category": "Reformas Integrales",
                "location": "Madrid, España",
                "url": "https://www.reformaexpress.com/",
                "description": "Plataforma de servicios de reformas con sistema de reservas express.",
                "results": ["122 clientes satisfechos", "Sistema de reservas automatizado", "Galería de proyectos antes/después"],
                "image_url": "https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/fq5yxfo0_Reforma%20Express%20portada.PNG",
                "translations": {
                    "en": {"title": "Reforma Express", "category": "Home Renovation", "description": "Renovation services platform with express booking system."},
                    "fr": {"title": "Reforma Express", "category": "Rénovation", "description": "Plateforme de services de rénovation avec système de réservation express."}
                },
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "title": "Okume Karaoke",
                "category": "Entretenimiento",
                "location": "Madrid, España",
                "url": "https://www.okumekaraoke.com/",
                "description": "Web premium para el karaoke más exclusivo de Madrid.",
                "results": ["⭐️ 5 estrellas valoración", "Integración con Instagram feed", "Sistema de promociones dinámicas"],
                "image_url": "https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/5m2cl664_Okume%20portada.PNG",
                "translations": {
                    "en": {"title": "Okume Karaoke", "category": "Entertainment", "description": "Premium website for Madrid's most exclusive karaoke."},
                    "fr": {"title": "Okume Karaoke", "category": "Divertissement", "description": "Site web premium pour le karaoké le plus exclusif de Madrid."}
                },
                "created_at": datetime.now(timezone.utc).isoformat()
            }
        ]
        await db.success_cases.insert_many(default_cases)
        logging.info("Default success cases seeded")
