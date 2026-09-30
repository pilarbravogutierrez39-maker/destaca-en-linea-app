# Leads router
from fastapi import APIRouter, HTTPException, Header
from typing import List
from datetime import datetime, timezone
import logging

from config import db, NOTIFICATION_EMAIL
from models import Lead, LeadFormInput, ChatLead, LeadStatusUpdate
from routers.auth import verify_admin_token
from email_service import (
    email_service,
    get_user_confirmation_template,
    get_lead_notification_template,
)

router = APIRouter(prefix="/api", tags=["leads"])


async def send_notification_email(subject: str, html_content: str):
    """Send notification email"""
    try:
        result = await email_service.send_email(
            to=NOTIFICATION_EMAIL,
            subject=subject,
            html_content=html_content
        )
        if result["success"]:
            logging.info(f"Email notification sent: {subject}")
        return result
    except Exception as e:
        logging.error(f"Failed to send email: {str(e)}")
        return None


async def send_confirmation_to_user(user_email: str, user_name: str):
    """Send confirmation email to user"""
    try:
        html_content = get_user_confirmation_template(user_name)
        result = await email_service.send_email(
            to=user_email,
            subject=f"✅ {user_name}, hemos recibido tu solicitud - Destaca en Línea",
            html_content=html_content
        )
        if result["success"]:
            logging.info(f"Confirmation email sent to: {user_email}")
        return result
    except Exception as e:
        logging.error(f"Failed to send confirmation: {str(e)}")
        return None


@router.post("/leads", response_model=Lead)
async def create_lead(input: LeadFormInput):
    """Create a new lead from contact form"""
    try:
        lead_dict = input.model_dump()
        lead_obj = Lead(**lead_dict)
        
        doc = lead_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        
        await db.leads.insert_one(doc)
        logging.info(f"New lead: {lead_obj.nombre} - {lead_obj.empresa}")

        # Branded internal notification to info@destacaenlinea.com
        email_html = get_lead_notification_template({
            "nombre": lead_obj.nombre,
            "empresa": lead_obj.empresa,
            "email": lead_obj.email,
            "telefono": lead_obj.telefono,
            "interes_principal": lead_obj.interes_principal,
            "presupuesto_mensual": getattr(lead_obj, "presupuesto_mensual", "N/A"),
            "mensaje": lead_obj.mensaje,
        })
        await send_notification_email(
            subject=f"🎯 Nuevo Lead: {lead_obj.nombre} - {lead_obj.empresa}",
            html_content=email_html
        )

        await send_confirmation_to_user(lead_obj.email, lead_obj.nombre)

        return lead_obj
    except Exception as e:
        logging.error(f"Error creating lead: {str(e)}")
        raise HTTPException(status_code=500, detail="Error procesando el formulario")


@router.get("/leads", response_model=List[Lead])
async def get_leads():
    """Get all leads"""
    leads = await db.leads.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for lead in leads:
        if isinstance(lead.get('created_at'), str):
            lead['created_at'] = datetime.fromisoformat(lead['created_at'])
    return leads


@router.get("/chat-leads", response_model=List[ChatLead])
async def get_chat_leads():
    """Get all chatbot leads"""
    leads = await db.chat_leads.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for lead in leads:
        if isinstance(lead.get('created_at'), str):
            lead['created_at'] = datetime.fromisoformat(lead['created_at'])
    return leads


# Admin routes for leads
admin_router = APIRouter(prefix="/api/admin", tags=["admin-leads"])


@admin_router.get("/leads")
async def admin_get_leads(authorization: str = Header(None)):
    """Get all leads (admin only)"""
    verify_admin_token(authorization)
    leads = await db.leads.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for lead in leads:
        if isinstance(lead.get('created_at'), str):
            lead['created_at'] = datetime.fromisoformat(lead['created_at'])
    return leads


@admin_router.get("/chatbot-leads")
async def admin_get_chatbot_leads(authorization: str = Header(None)):
    """Get all chatbot leads (admin only)"""
    verify_admin_token(authorization)
    leads = await db.chat_leads.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for lead in leads:
        if isinstance(lead.get('created_at'), str):
            lead['created_at'] = datetime.fromisoformat(lead['created_at'])
    return leads


VALID_LEAD_STATUSES = {"nuevo", "en_proceso", "contactado", "cerrado"}


@admin_router.patch("/leads/{lead_id}/status")
async def admin_update_lead_status(lead_id: str, input: LeadStatusUpdate, authorization: str = Header(None)):
    """Update lead status (admin only)"""
    verify_admin_token(authorization)
    if input.status not in VALID_LEAD_STATUSES:
        raise HTTPException(status_code=400, detail="Estado inválido")
    result = await db.leads.update_one({"id": lead_id}, {"$set": {"status": input.status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Lead no encontrado")
    return {"success": True, "status": input.status}


@admin_router.patch("/chatbot-leads/{lead_id}/status")
async def admin_update_chat_lead_status(lead_id: str, input: LeadStatusUpdate, authorization: str = Header(None)):
    """Update chatbot lead status (admin only)"""
    verify_admin_token(authorization)
    if input.status not in VALID_LEAD_STATUSES:
        raise HTTPException(status_code=400, detail="Estado inválido")
    result = await db.chat_leads.update_one({"id": lead_id}, {"$set": {"status": input.status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Lead no encontrado")
    return {"success": True, "status": input.status}


@admin_router.delete("/leads/{lead_id}")
async def admin_delete_lead(lead_id: str, authorization: str = Header(None)):
    """Delete a lead (admin only)"""
    verify_admin_token(authorization)
    result = await db.leads.delete_one({"id": lead_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Lead no encontrado")
    return {"success": True, "message": "Lead eliminado"}


@admin_router.delete("/chatbot-leads/{lead_id}")
async def admin_delete_chatbot_lead(lead_id: str, authorization: str = Header(None)):
    """Delete a chatbot lead (admin only)"""
    verify_admin_token(authorization)
    result = await db.chat_leads.delete_one({"id": lead_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Lead no encontrado")
    return {"success": True, "message": "Lead eliminado"}
