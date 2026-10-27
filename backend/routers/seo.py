# SEO: dynamic sitemap including every published blog post
from datetime import datetime, timezone
from html import escape

from fastapi import APIRouter
from fastapi.responses import Response

from config import db

router = APIRouter(prefix="/api", tags=["seo"])

SITE_URL = "https://destacaenlinea.com"
STATIC_PAGES = [
    ("/", "weekly", "1.0"),
    ("/servicios/email-marketing", "monthly", "0.9"),
    ("/servicios/google-ads", "monthly", "0.9"),
    ("/servicios/desarrollo-web-ia", "monthly", "0.9"),
    ("/servicios/ecommerce", "monthly", "0.9"),
    ("/servicios/automatizacion", "monthly", "0.9"),
    ("/servicios/escalamiento", "monthly", "0.9"),
    ("/blog", "weekly", "0.8"),
    ("/politica-privacidad", "yearly", "0.3"),
    ("/terminos-condiciones", "yearly", "0.3"),
]


def _url(loc: str, lastmod: str, freq: str, priority: str) -> str:
    return (f"  <url><loc>{escape(SITE_URL + loc)}</loc><lastmod>{lastmod}</lastmod>"
            f"<changefreq>{freq}</changefreq><priority>{priority}</priority></url>")


@router.get("/sitemap.xml")
async def sitemap():
    today = datetime.now(timezone.utc).date().isoformat()
    urls = [_url(p, today, f, pr) for p, f, pr in STATIC_PAGES]
    async for b in db.blogs.find({"published": True}, {"_id": 0, "slug": 1, "updated_at": 1, "created_at": 1}):
        lastmod = str(b.get("updated_at") or b.get("created_at") or today)[:10]
        urls.append(_url(f"/blog/{b['slug']}", lastmod, "monthly", "0.7"))
    xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' \
          + "\n".join(urls) + "\n</urlset>\n"
    return Response(xml, media_type="application/xml", headers={"Cache-Control": "public, max-age=3600"})
