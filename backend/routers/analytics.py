# Site analytics router (own tracking + GA4/GSC connector settings)
from fastapi import APIRouter, Header
from datetime import datetime, timezone, timedelta

from config import db
from models import TrackInput, IntegrationsInput
from routers.auth import verify_admin_token

router = APIRouter(prefix="/api", tags=["analytics"])
admin_router = APIRouter(prefix="/api/admin", tags=["admin-analytics"])


@router.post("/track")
async def track_pageview(input: TrackInput):
    """Public: record a pageview"""
    now = datetime.now(timezone.utc)
    await db.pageviews.insert_one({
        "path": input.path,
        "session_id": input.session_id,
        "referrer": input.referrer,
        "lang": input.lang,
        "date": now.strftime("%Y-%m-%d"),
        "timestamp": now.isoformat()
    })
    return {"success": True}


@admin_router.get("/analytics/overview")
async def analytics_overview(days: int = 30, authorization: str = Header(None)):
    verify_admin_token(authorization)
    now = datetime.now(timezone.utc)
    start = (now - timedelta(days=days - 1)).replace(hour=0, minute=0, second=0, microsecond=0)
    start_date = start.strftime("%Y-%m-%d")
    start_iso = start.isoformat()

    # Pageviews per day
    rows = await db.pageviews.aggregate([
        {"$match": {"date": {"$gte": start_date}}},
        {"$group": {"_id": "$date", "pageviews": {"$sum": 1}, "sessions": {"$addToSet": "$session_id"}}}
    ]).to_list(400)
    by_day = {r["_id"]: {"pageviews": r["pageviews"], "visitors": len(r["sessions"])} for r in rows}

    total_pageviews = sum(v["pageviews"] for v in by_day.values())
    visitor_ids = await db.pageviews.distinct("session_id", {"date": {"$gte": start_date}})
    total_visitors = len(visitor_ids)

    # Leads in period
    form_leads = await db.leads.find({"created_at": {"$gte": start_iso}}, {"_id": 0, "created_at": 1}).to_list(5000)
    chat_leads = await db.chat_leads.find({"created_at": {"$gte": start_iso}}, {"_id": 0, "created_at": 1}).to_list(5000)
    total_leads = len(form_leads) + len(chat_leads)

    leads_by_day = {}
    for lead in form_leads + chat_leads:
        day = str(lead.get("created_at", ""))[:10]
        leads_by_day[day] = leads_by_day.get(day, 0) + 1

    # Build full timeseries
    timeseries = []
    for i in range(days):
        d = (start + timedelta(days=i)).strftime("%Y-%m-%d")
        entry = by_day.get(d, {"pageviews": 0, "visitors": 0})
        timeseries.append({
            "date": d,
            "pageviews": entry["pageviews"],
            "visitors": entry["visitors"],
            "leads": leads_by_day.get(d, 0)
        })

    # Top pages
    top_pages = await db.pageviews.aggregate([
        {"$match": {"date": {"$gte": start_date}}},
        {"$group": {"_id": "$path", "views": {"$sum": 1}}},
        {"$sort": {"views": -1}},
        {"$limit": 8}
    ]).to_list(8)

    recent_leads = await db.leads.find({}, {"_id": 0}).sort("created_at", -1).to_list(5)

    settings = await db.settings.find_one({"key": "integrations"}, {"_id": 0}) or {}
    conversion = round((total_leads / total_visitors) * 100, 2) if total_visitors > 0 else 0

    return {
        "totals": {
            "pageviews": total_pageviews,
            "visitors": total_visitors,
            "leads": total_leads,
            "conversion_rate": conversion
        },
        "timeseries": timeseries,
        "top_pages": [{"path": p["_id"], "views": p["views"]} for p in top_pages],
        "recent_leads": recent_leads,
        "integrations": {
            "ga4_measurement_id": settings.get("ga4_measurement_id", ""),
            "gsc_property": settings.get("gsc_property", ""),
            "ga4_connected": bool(settings.get("ga4_measurement_id")),
            "gsc_connected": bool(settings.get("gsc_property"))
        }
    }


@admin_router.post("/analytics/integrations")
async def save_integrations(input: IntegrationsInput, authorization: str = Header(None)):
    verify_admin_token(authorization)
    await db.settings.update_one(
        {"key": "integrations"},
        {"$set": {"ga4_measurement_id": input.ga4_measurement_id, "gsc_property": input.gsc_property}},
        upsert=True
    )
    return {"success": True}
