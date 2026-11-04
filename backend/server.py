# Main server file - Refactored
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from starlette.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime, timezone
import uuid
import logging

from config import db, UPLOADS_DIR, client
from models import StatusCheck, StatusCheckCreate

# Import routers
from routers.auth import router as auth_router, seed_admin_user
from routers.leads import router as leads_router, admin_router as leads_admin_router
from routers.chat import router as chat_router
from routers.cases import router as cases_router, admin_router as cases_admin_router, seed_success_cases
from routers.blogs import router as blogs_router, admin_router as blogs_admin_router, seed_blogs
from routers.promotions import router as promotions_router, admin_router as promotions_admin_router
from routers.analytics import router as analytics_router, admin_router as analytics_admin_router
from routers.media import admin_router as media_admin_router
from routers.users_mgmt import admin_router as users_admin_router
from routers.services_mgmt import router as services_router, admin_router as services_admin_router, seed_services
from routers.client_auth import router as client_auth_router
from routers.portal import router as portal_router, webhook_router as stripe_webhook_router
from routers.projects_mgmt import admin_router as projects_admin_router
from routers.site_settings import router as site_settings_router, admin_router as site_settings_admin_router
from routers.marketing import router as marketing_router, admin_router as marketing_admin_router
from routers.seo import router as seo_router
from routers.client_google_auth import router as client_google_router
from marketing_service import init_marketing

# Logging configuration
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(title="Destaca en Línea API", version="2.0.0")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Health check endpoint
@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}


# Status check endpoints
@app.post("/api/", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    """Create a status check entry"""
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.status_checks.insert_one(doc)
    return status_obj


@app.get("/api/")
async def get_status_checks():
    """Get all status checks"""
    checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in checks:
        if isinstance(check.get('timestamp'), str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return checks


# Include all routers
app.include_router(auth_router)
app.include_router(leads_router)
app.include_router(leads_admin_router)
app.include_router(chat_router)
app.include_router(cases_router)
app.include_router(cases_admin_router)
app.include_router(blogs_router)
app.include_router(blogs_admin_router)
app.include_router(promotions_router)
app.include_router(promotions_admin_router)
app.include_router(analytics_router)
app.include_router(analytics_admin_router)
app.include_router(media_admin_router)
app.include_router(users_admin_router)
app.include_router(services_router)
app.include_router(services_admin_router)
app.include_router(client_auth_router)
app.include_router(portal_router)
app.include_router(stripe_webhook_router)
app.include_router(projects_admin_router)
app.include_router(site_settings_router)
app.include_router(site_settings_admin_router)
app.include_router(marketing_router)
app.include_router(marketing_admin_router)
app.include_router(seo_router)
app.include_router(client_google_router)

# Mount static files for uploaded images
app.mount("/api/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")


@app.on_event("startup")
async def startup_event():
    """Initialize database with default data"""
    logger.info("Starting up Destaca en Línea API v2.0.0")
    await seed_success_cases()
    await seed_blogs()
    await seed_admin_user()
    await seed_services()
    await init_marketing()
    logger.info("Database seeding complete")


@app.on_event("shutdown")
async def shutdown_db_client():
    """Close database connection"""
    client.close()
    logger.info("Database connection closed")
