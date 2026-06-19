# Blogs router
from fastapi import APIRouter, HTTPException, Header
from typing import List, Optional
from datetime import datetime, timezone
import logging
import uuid

from config import db
from models import Blog, BlogInput, BlogUpdate
from routers.auth import verify_admin_token

router = APIRouter(prefix="/api", tags=["blogs"])
admin_router = APIRouter(prefix="/api/admin", tags=["admin-blogs"])


# Public endpoints
@router.get("/blogs", response_model=List[Blog])
async def get_blogs(lang: str = "es", published_only: bool = True):
    """Get all blogs (public endpoint)"""
    # Normalize language code: "en-US@posix" -> "en", "es-ES" -> "es"
    normalized_lang = lang.split('-')[0].split('@')[0].lower() if lang else "es"
    
    query = {"published": True} if published_only else {}
    blogs = await db.blogs.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    result = []
    for blog in blogs:
        if not blog:
            continue
            
        if isinstance(blog.get('created_at'), str):
            blog['created_at'] = datetime.fromisoformat(blog['created_at'])
        if isinstance(blog.get('updated_at'), str):
            blog['updated_at'] = datetime.fromisoformat(blog['updated_at'])
        
        # Apply translation if available and requested - only override fields with actual content
        translations = blog.get("translations") or {}
        if normalized_lang != "es" and translations.get(normalized_lang):
            translation = translations[normalized_lang]
            if translation:
                # Only apply translated fields that have actual content
                for key, value in translation.items():
                    if value:  # Only override if translation has actual content
                        blog[key] = value
        
        result.append(blog)
    return result


@router.get("/blogs/{slug}")
async def get_blog_by_slug(slug: str, lang: str = "es"):
    """Get a single blog by slug"""
    # Normalize language code: "en-US@posix" -> "en", "es-ES" -> "es"
    normalized_lang = lang.split('-')[0].split('@')[0].lower() if lang else "es"
    
    blog = await db.blogs.find_one({"slug": slug, "published": True}, {"_id": 0})
    if not blog:
        raise HTTPException(status_code=404, detail="Blog no encontrado")
    
    if isinstance(blog.get('created_at'), str):
        blog['created_at'] = datetime.fromisoformat(blog['created_at'])
    if isinstance(blog.get('updated_at'), str):
        blog['updated_at'] = datetime.fromisoformat(blog['updated_at'])
    
    # Apply translation - only override fields that exist in translation
    translations = blog.get("translations") or {}
    if normalized_lang != "es" and translations.get(normalized_lang):
        translation = translations[normalized_lang]
        if translation:
            # Only apply translated fields that have actual content
            for key, value in translation.items():
                if value:  # Only override if translation has actual content
                    blog[key] = value
    
    return blog


# Admin endpoints
@admin_router.get("/blogs", response_model=List[Blog])
async def admin_get_blogs(authorization: str = Header(None)):
    """Get all blogs (admin only)"""
    verify_admin_token(authorization)
    blogs = await db.blogs.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    for blog in blogs:
        if isinstance(blog.get('created_at'), str):
            blog['created_at'] = datetime.fromisoformat(blog['created_at'])
        if isinstance(blog.get('updated_at'), str):
            blog['updated_at'] = datetime.fromisoformat(blog['updated_at'])
    return blogs


@admin_router.post("/blogs", response_model=Blog)
async def admin_create_blog(input: BlogInput, authorization: str = Header(None)):
    """Create a new blog (admin only)"""
    verify_admin_token(authorization)
    
    # Check if slug already exists
    existing = await db.blogs.find_one({"slug": input.slug})
    if existing:
        raise HTTPException(status_code=400, detail="Ya existe un blog con ese slug")
    
    blog_obj = Blog(**input.model_dump())
    doc = blog_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.blogs.insert_one(doc)
    logging.info(f"New blog created: {blog_obj.title}")
    return blog_obj


@admin_router.put("/blogs/{blog_id}", response_model=Blog)
async def admin_update_blog(blog_id: str, input: BlogUpdate, authorization: str = Header(None)):
    """Update a blog (admin only)"""
    verify_admin_token(authorization)
    update_data = {k: v for k, v in input.model_dump().items() if v is not None}
    
    if not update_data:
        raise HTTPException(status_code=400, detail="No hay datos para actualizar")
    
    # Check slug uniqueness if updating slug
    if input.slug:
        existing = await db.blogs.find_one({"slug": input.slug, "id": {"$ne": blog_id}})
        if existing:
            raise HTTPException(status_code=400, detail="Ya existe un blog con ese slug")
    
    update_data['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    result = await db.blogs.find_one_and_update(
        {"id": blog_id},
        {"$set": update_data},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Blog no encontrado")
    
    result.pop('_id', None)
    if isinstance(result.get('created_at'), str):
        result['created_at'] = datetime.fromisoformat(result['created_at'])
    if isinstance(result.get('updated_at'), str):
        result['updated_at'] = datetime.fromisoformat(result['updated_at'])
    return Blog(**result)


@admin_router.delete("/blogs/{blog_id}")
async def admin_delete_blog(blog_id: str, authorization: str = Header(None)):
    """Delete a blog (admin only)"""
    verify_admin_token(authorization)
    result = await db.blogs.delete_one({"id": blog_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Blog no encontrado")
    return {"success": True, "message": "Blog eliminado"}


async def seed_blogs():
    """Seed database with default blogs if empty"""
    count = await db.blogs.count_documents({})
    if count == 0:
        default_blogs = [
            {
                "id": str(uuid.uuid4()),
                "title": "Google Ads vs SEO: ¿En qué invertir primero si estás comenzando con poco presupuesto?",
                "slug": "google-ads-vs-seo-donde-invertir-primero",
                "excerpt": "Descubre cuál estrategia es mejor para tu negocio cuando tienes un presupuesto limitado. Análisis completo de ventajas y desventajas.",
                "content": """<h2>¿Google Ads o SEO? El dilema del emprendedor</h2>
<p>Si estás comenzando tu negocio digital y tienes un presupuesto limitado (menos de 500€/mes para marketing), probablemente te hayas hecho esta pregunta. La respuesta no es tan simple como parece.</p>

<h3>🎯 Google Ads: Resultados inmediatos</h3>
<ul>
<li><strong>Ventajas:</strong> Tráfico instantáneo, control total del presupuesto, fácil de medir</li>
<li><strong>Desventajas:</strong> Costos recurrentes, competencia por clics, requiere optimización constante</li>
</ul>

<h3>🌱 SEO: Inversión a largo plazo</h3>
<ul>
<li><strong>Ventajas:</strong> Tráfico orgánico sostenible, credibilidad, menor costo por adquisición a largo plazo</li>
<li><strong>Desventajas:</strong> Resultados tardan 3-6 meses, requiere contenido constante, algoritmos cambiantes</li>
</ul>

<h3>💡 Nuestra recomendación</h3>
<p>Si tienes <strong>menos de 500€/mes</strong>, invierte primero en <strong>SEO local básico</strong> y contenido de calidad. El ROI será mejor a mediano plazo.</p>
<p>Si necesitas <strong>resultados rápidos</strong> (lanzamiento, promoción temporal), comienza con Google Ads pero establece un presupuesto diario estricto.</p>

<blockquote>
<p>"La mejor estrategia es una combinación de ambas, pero si debes elegir una, que sea la que mejor se adapte a tu situación actual."</p>
</blockquote>""",
                "cover_image": "https://images.unsplash.com/photo-1432888622747-4eb9a8f5a70d?w=1200",
                "author": "Destaca en Línea",
                "category": "Marketing Digital",
                "tags": ["SEO", "Google Ads", "Presupuesto", "PYMES"],
                "published": True,
                "translations": {
                    "en": {
                        "title": "Google Ads vs SEO: Where to invest first with a small budget?",
                        "excerpt": "Discover which strategy is best for your business when you have a limited budget. Complete analysis of advantages and disadvantages.",
                        "content": "<h2>Google Ads or SEO? The entrepreneur's dilemma</h2><p>If you're starting your digital business and have a limited budget (less than €500/month for marketing), you've probably asked yourself this question...</p>"
                    },
                    "fr": {
                        "title": "Google Ads vs SEO: Où investir en premier avec un petit budget?",
                        "excerpt": "Découvrez quelle stratégie est la meilleure pour votre entreprise avec un budget limité.",
                        "content": "<h2>Google Ads ou SEO? Le dilemme de l'entrepreneur</h2><p>Si vous démarrez votre entreprise numérique avec un budget limité...</p>"
                    }
                },
                "created_at": datetime.now(timezone.utc).isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "title": "7 errores fatales que están matando tu tienda online (y cómo solucionarlos hoy)",
                "slug": "7-errores-fatales-tienda-online",
                "excerpt": "Descubre los errores más comunes que cometen los dueños de e-commerce y aprende a solucionarlos para aumentar tus ventas.",
                "content": """<h2>Tu tienda online puede estar perdiendo ventas sin que lo sepas</h2>
<p>Después de auditar más de 100 tiendas online, hemos identificado los 7 errores más comunes que afectan las conversiones.</p>

<h3>1. 📱 No estar optimizado para móvil</h3>
<p>El 70% del tráfico viene de móviles. Si tu tienda no carga en menos de 3 segundos en móvil, estás perdiendo clientes.</p>

<h3>2. 🛒 Proceso de checkout complicado</h3>
<p>Cada paso adicional reduce las conversiones un 10%. Simplifica al máximo.</p>

<h3>3. 📸 Fotos de baja calidad</h3>
<p>Las imágenes profesionales aumentan las conversiones hasta un 40%.</p>

<h3>4. ❌ Sin política de devoluciones clara</h3>
<p>El 67% de compradores revisan la política de devoluciones antes de comprar.</p>

<h3>5. 🔒 Falta de sellos de confianza</h3>
<p>SSL, métodos de pago reconocidos y reseñas visibles son fundamentales.</p>

<h3>6. 📝 Descripciones pobres de productos</h3>
<p>Las descripciones deben vender beneficios, no solo características.</p>

<h3>7. 🎯 Sin estrategia de remarketing</h3>
<p>El 97% de visitantes no compra en la primera visita. ¿Los estás recuperando?</p>

<h3>🚀 ¿Quieres una auditoría gratuita de tu tienda?</h3>
<p>En Destaca en Línea analizamos tu e-commerce y te damos un plan de acción personalizado.</p>""",
                "cover_image": "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200",
                "author": "Destaca en Línea",
                "category": "E-commerce",
                "tags": ["E-commerce", "Conversiones", "Tienda Online", "UX"],
                "published": True,
                "translations": {
                    "en": {
                        "title": "7 Fatal Mistakes Killing Your Online Store (and how to fix them today)",
                        "excerpt": "Discover the most common mistakes e-commerce owners make and learn how to fix them to increase your sales.",
                        "content": "<h2>Your online store could be losing sales without you knowing</h2><p>After auditing over 100 online stores, we have identified the 7 most common mistakes affecting conversions...</p>"
                    }
                },
                "created_at": datetime.now(timezone.utc).isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat()
            }
        ]
        await db.blogs.insert_many(default_blogs)
        logging.info("Default blogs seeded")
