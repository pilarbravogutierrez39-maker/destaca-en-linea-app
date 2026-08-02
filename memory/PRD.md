# Destaca en Línea - PRD

## Problem Statement
Full-stack marketing website for "Destaca en Línea" digital marketing agency (services: custom web development, digital marketing & SEO, SAP development/integration, process automation) with lead generation, AI chatbot, centralized admin dashboard (CMS + CRM + analytics), and multi-language support. **Deployed to production at destacaenlinea.com by the user.**

## Tech Stack
- **Frontend**: React 18, Tailwind CSS (+typography), Framer Motion, react-i18next, recharts
- **Backend**: FastAPI (Python) - Modular routers
- **Database**: MongoDB
- **AI**: Google Gemini 2.5 Flash (via Emergent LLM Key)
- **Email**: Hostinger SMTP
- **Auth**: JWT + bcrypt, DB users with roles (admin/editor)

## Current Features (All Complete ✅)

### Admin Dashboard v2 (REDESIGNED Aug 2, 2026) ✅
Sidebar layout with 7 modules (`/admin`), role-aware, sonner toasts, responsive (mobile hamburger):
1. **Panel Principal (Overview)**: own site analytics (pageviews tracked via /api/track from PageTracker.js), stat cards (visitors, pageviews, leads, conversion rate), recharts area/bar charts, top pages, recent leads, GA4/Search Console connector settings (saved to db.settings)
2. **Promociones (CMS)**: full CRUD, fields: title, badge, description, image, discount_text, coupon_code, CTA text/link, start/end dates (auto scheduling), active toggle, show_countdown. Active promo renders as dynamic popup (PromoPopup.js) on home + is injected into chatbot Iván's system prompt. Old hardcoded summer promo REMOVED (popup, contact form banner, chat prompt)
3. **Blog y Contenido**: HTML editor + live preview, categories select, tags, SEO fields (meta_title, meta_description), featured image with media picker, publish/draft toggle
4. **Servicios y Portafolio**: subtabs Servicios (CRUD, feeds public Services section dynamically w/ i18n key fallback), Casos de Éxito (CRUD), Testimonios (CRUD, public GET /api/testimonials)
5. **Biblioteca de Medios**: local file uploads (10MB max, served at /api/uploads/), copy URL, delete, picker modal reused across forms
6. **Leads (CRM)**: status workflow (nuevo/en_proceso/contactado/cerrado) with filters, form + chatbot subtabs, delete
7. **Usuarios y Roles** (admin only): create/edit/delete users, roles admin/editor (editor: content only, 403 on user mgmt), bcrypt, cannot delete main admin

### Multi-language System (6 Languages)
Español (default), English, 中文, Français, Italiano, Svenska

### Other Features
- AI Chatbot "Iván" (Gemini via Emergent) with lead magnet + dynamic promo awareness
- Dynamic promo popup with countdown (sessionStorage dismiss per promo)
- Page tracking (localStorage visitor_id, skips /admin)
- GDPR Cookie Banner (hidden on /admin)
- Blogs public pages fetch from API with translations

## Admin Credentials
- URL: /admin | admin@destacaenlinea.com / Destaca131131*%

## API Endpoints
### Public
- GET /api/services, /api/testimonials, /api/success-cases?lang=, /api/blogs?lang=, /api/blogs/{slug}
- GET /api/promotions/active
- POST /api/leads, /api/chat, /api/track

### Admin (JWT Bearer)
- POST /api/admin/login → {token, role, name} | GET /api/admin/me
- CRUD: /api/admin/promotions (+PATCH toggle), /api/admin/blogs, /api/admin/success-cases, /api/admin/services, /api/admin/testimonials
- GET /api/admin/analytics/overview?days= | POST /api/admin/analytics/integrations
- POST /api/admin/media/upload | GET/DELETE /api/admin/media
- GET/DELETE /api/admin/leads, /api/admin/chatbot-leads | PATCH .../{id}/status
- Users (admin only): GET/POST/PUT/DELETE /api/admin/users

## Key DB Collections
users, promotions, services, testimonials, media, pageviews, settings, leads, chat_leads, blogs, success_cases

## Testing
- Aug 2, 2026: testing_agent iteration_3.json — 41/41 backend pytest passed, all frontend flows passed (test file: /app/backend/tests/test_dashboard_redesign.py)

## Backlog
### P1
- [ ] Translation editing UI for blogs/cases in admin
### P2
- [ ] Testimonials public section on homepage (data managed in dashboard, not yet rendered publicly)
- [ ] Rate limiting on /api/track; single-active-promo invariant
- [ ] GA4 script injection on public site using saved measurement ID
- [ ] Background task for lead notification emails (currently sync SMTP in request)
- [ ] Guard against demoting the last admin

---
*Last updated: August 2, 2026*
