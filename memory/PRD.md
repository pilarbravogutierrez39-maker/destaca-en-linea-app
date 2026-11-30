# Destaca en Línea - PRD

## Estado vigente — 2026-11-30 (prevalece sobre el historial)

### Solicitud actual y decisiones del usuario
- «Ya no hagas los cambios de correos, que siga saliendo desde notificaciones.destacaenlinea.com y tampoco cambies el logo de los correos, comprueba que nada se haya movido y que todo funcione bien».
- «Vamos a Cambiar los colores de la web, vamos a cambiar el logo de la empresa [...] tocaremos unicamnete el frontend», siguiendo `prompt_rediseno_destaca_en_linea.md` y PNG/JSON adjuntos.
- Aprobó restaurar únicamente el remitente anterior si fuese necesario. **No hizo falta:** el remitente efectivo ya era `notificaciones@notificaciones.destacaenlinea.com`. Reply-to `info@destacaenlinea.com`; logo de correo original `q28vbdrh_logo_blanco_2000x800.png`. No retomar avatar Gmail, BIMI ni cambio a info@.
- Aprobó dos correcciones frontend adicionales: Escape en menú móvil y control del error al copiar un cupón cuando el navegador impide el clipboard.
- **Rechazó expresamente** modificar la configuración de vista previa para filtrar el aviso ResizeObserver de las reseñas: «No, dejarlo documentado». No suprimir el aviso, cambiar craco, dependencias o integración sin una nueva autorización.

### Implementado
- Identidad web blanco frío `#F5F7FA`, navy `#071827`, cian `#00A9E8`, acción accesible `#006DA8`; logo oficial en cabecera/pie/admin/portal y símbolo en referencias favicon/manifest.
- Nuevos tokens y estilos en `frontend/src/styles/brand-{tokens,compat,layout}.css`; URLs públicas persistentes en `src/lib/brand.js`. Uploads privados NO copiados a la app ni expuestos con URLs temporales.
- Cabecera flotante, hero original con 3 imágenes también en móvil, superficies claras, bandas navy, botones sólidos, formularios/tablas/estados/gráficos, blog y legales. Sin halos ni degradados corporativos violetas/fucsia. `brand-view` y `brand-dark` adaptan el sistema existente sin alterar contenido ni datos del CMS.
- Todas las superficies públicas y privadas incluidas. Emails y previsualizaciones de campañas conservan su logo y colores originales, independientemente del tema web.
- Corregidos subtítulo del chat, reflow interno de Ecommerce320px, paneles cálidos de Automatización, contraste de anticipo seleccionado, focus/Escape móvil, clipboard seguro y toast bajo navbar. Chat se oculta visualmente durante consentimiento/menú sin desmontarse ni perder borrador.
- No cambios en backend, endpoints, DB, contratos, hooks de negocio, rutas, auth, pagos, traducciones, scripts SEO, `.env` ni dependencias. Excepciones de interacción solo las autorizadas. JWT continúa en localStorage según decisión anterior.

### Verificación y evidencia
- `test_reports/iteration_14.json`: regresión extensa; admin real read-only11 módulos, navegación pública/servicios/blog/legales/6idiomas, cookies, FAQ y dos mensajes de chat reales sin PII. `iteration_15.json`: correcciones específicas. `iteration_15_followup.md`: últimos controles y toast aprobados con navegador.
- `tests/test_redesign_readonly.py`: **14/14**. Backend idéntico a `504b13f`; funciones de plantillas de correo iguales a `de54d41` por comparación AST. Remitente/logo/adjuntos/cabeceras verificados con transporte **MOCKED**, no entrega real.
- Pruebas visuales320/360/390/768/1024/1440/1920 y reflow200% equivalente. Cuatro controles WebDevGuide pasan20 selecciones finales a320/360/390/768/960 con hit-testing estable; no fallo de estado confirmado.
- Build final `/tmp/rediseno-final-build.log`: compilación correcta, prerender **12/12**, JS438.75kB gzip y CSS22.87kB gzip,40.61s. Sin nuevas dependencias; no Lighthouse ni comparación previa de rendimiento.
- Formulario/promoción y portal/pagos: **SIMULADOS/MOCKED solo en las pruebas del navegador**, para evitar envíos y cobros LIVE. La aplicación mantiene APIs reales. No checkout ni envío real ejecutado.
- Credenciales admin existentes válidas; credenciales de ejemplo del portal devolvieron401. Marcadas NO válidas en `memory/test_credentials.md`. No se creó ni reseteó ninguna cuenta.
- Informe entregable detallado, mini sistema, inventario de archivos y capturas: `docs/REDISENO_FRONTEND.md`. Capturas nuevas escritorio/móvil en `test_reports/`; referencia anterior solo escritorio entregada en chat, no comparación pixel a pixel ni captura móvil anterior.

### Pendientes priorizados
- **P0 aceptado/documentado:** aviso ResizeObserver del widget externo Elfsight v3.59.1 al cambiar repetidamente idiomas/anclas y redimensionar1920→768. Reproduce2/2 y el overlay de desarrollo tapa la vista previa. Observadores del proveedor identificados; callback exacto desconocido. NO corregido ni ocultado, por decisión explícita del usuario. No hay evidencia de caída en web compilada; no afirmar garantía de producción.
- **P1 verificación del propietario:** revisar nueva identidad en móvil/escritorio; entrar con cuenta real de cliente y Google. Panel/anticipos probados visualmente con fixtures, no con credenciales reales válidas.
- **P1 externo si se solicita:** confirmar recepción real de correos manteniendo remitente anterior; las pruebas realizadas solo comprueban código/payloads, no entrega.
- **P2 aplazado:** migración httpOnly, solo si el usuario vuelve a solicitarla. No retomar el cambio de remitente/avatar cancelado.
- **Sugerencia opcional:** comparar conversión del CTA principal a formulario con la analítica existente, sin añadir seguimiento ni reescribir textos ahora.

## Problem Statement
Full-stack marketing website for "Destaca en Línea" digital marketing agency (services: custom web development, digital marketing & SEO, SAP development/integration, process automation) with lead generation, AI chatbot, centralized admin dashboard (CMS + CRM + analytics), and multi-language support. **Deployed to production at destacaenlinea.com by the user.**

## Tech Stack
- **Frontend**: React 19, Tailwind CSS 3 (+typography), Framer Motion 12, react-i18next, recharts
- **Backend**: FastAPI (Python) - Modular routers
- **Database**: MongoDB
- **AI**: Google Gemini 2.5 Flash (via Emergent LLM Key)
- **Email**: Resend principal; Hostinger SMTP de respaldo (identidad de correo separada de la marca web)
- **Auth**: JWT + bcrypt, DB users with roles (admin/editor)

## Historical Feature Inventory (see latest verification status above)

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
- URL: /admin | credentials: see `/app/memory/test_credentials.md` (env: ADMIN_EMAIL / ADMIN_PASSWORD)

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

## B2B Client Portal (ADDED Jun 2026) ✅
Separate client-facing portal at `/portal` (independent from `/admin`), Spanish, dark violet theme.

### Enhancements (Jun 2026) ✅
- **Pago Fraccionado Flexible**: deposit modal lets the client choose 30/50/100% of the total; amount computed server-side (`min(pct*total/100, remaining)`), tracked via `amount_paid` → status pending/partial/paid with a progress bar. Invalid % → 400, fully-paid → 400.
- **Panel de Proyectos (Admin)**: new "Proyectos B2B" admin module (`ProjectsModule.js` + `routers/projects_mgmt.py`): CRUD projects per client, client filter, edit amounts/status/subscription. Auto-seed of demo projects REMOVED — new clients start empty and the agency assigns projects. Endpoints: GET `/api/admin/clients`, GET/POST/PUT/DELETE `/api/admin/projects` (Field ge=0 on amounts).
- **Historial de Facturas**: client dashboard "Historial de Facturas" section + GET `/api/portal/invoices`. Deposit sessions use `invoice_creation={enabled}`; on payment, `_billing_links` stores invoice_pdf/hosted_invoice_url/receipt_url per transaction for download.

- **Auth** (`clients` collection, bcrypt, JWT scope="client", reused JWT_SECRET): register collects Razón Social, NIF/CIF/EIN, fiscal address (street/city/postal_code/country), contact name, corporate email, password. Login + protected routes. Cross-scope isolation enforced both ways (client token 403 on /admin/*, admin token 403 on /portal/*).
- **Dashboard** (`/portal/dashboard`, protected): "Proyectos / Pedidos" cards with name, product badge, total + deposit amounts, status (Pendiente/Pagado). Two CTAs enabled only when Pendiente: "Pagar Anticipo del Proyecto" (one-time) + "Suscribirse al Mantenimiento" (recurring). New clients auto-seed 2 demo projects.
- **Stripe (BYOK / Flow B, raw stripe SDK, LIVE keys in backend/.env)**: `/api/portal/checkout/deposit` → mode=payment dynamic price_data; `/api/portal/checkout/subscription` → mode=subscription price_id from env (STRIPE_PRICE_MAINTENANCE). Both use billing_address_collection='required' + tax_id_collection enabled + customer_email prefill (B2B invoicing). Status via `/api/portal/payments/status/{session_id}` (polls Stripe directly → no webhook required) + webhook `/api/webhook/stripe`. Price IDs in env: STRIPE_PRICE_WEBSITE, STRIPE_PRICE_STORE, STRIPE_PRICE_MAINTENANCE.
- **Email**: switched EmailService transport to Resend (user's own account, RESEND_API_KEY) with branded templates + corporate signature (Ivan Flores Bejarano); SMTP Hostinger fallback. Triggers: client welcome, order/subscription confirmation, contact confirmation. Best-effort/non-blocking.
- **Frontend**: `context/ClientAuthContext.js` (localStorage 'portalToken', axios Bearer), `components/portal/PortalProtectedRoute.js`, pages under `pages/portal/`. Navbar "Área de Clientes" link → /portal/login.
- Tested: `/app/test_reports/iteration_4.json` (backend 14/14 after security fix, frontend 100%). Test file `/app/backend/tests/test_portal_b2b.py`.
- **Prod note**: preview .env keys do NOT carry to production — user must add Stripe (STRIPE_API_KEY, price IDs) + RESEND_API_KEY in Manage → Secrets and redeploy. Optional: configure Stripe webhook at https://destacaenlinea.com/api/webhook/stripe + STRIPE_WEBHOOK_SECRET.

## Key DB Collections
users, promotions, services, testimonials, media, pageviews, settings, leads, chat_leads, blogs, success_cases, clients, projects, payment_transactions

---
*Last updated: October 2026*
- Security audit remediation (Jun 2026): Fixed **SEC-001 (HIGH)** — removed the public unauthenticated `GET /api/leads` and `GET /api/chat-leads` that leaked all lead/chatbot PII (data now only via admin-authenticated `/api/admin/leads` + `/api/admin/chatbot-leads`). Fixed **SEC-002** — Stripe webhook now rejects requests when `STRIPE_WEBHOOK_SECRET` is missing and always verifies the signature. Hardening: removed weak hardcoded JWT fallback (now `secrets.token_urlsafe(32)`), added brute-force lockout to client portal login (`/api/portal/login`, mirrors admin), set CORS `allow_credentials=False`. Verified: `iteration_11.json` (backend 17/17). Not applied (intentional): keying brute-force on `X-Forwarded-For` — rejected because the first XFF value is attacker-spoofable and would let the lockout be bypassed; `request.client.host` (ingress IP) is un-spoofable. Positive controls confirmed by audit: no IDOR (all portal reads scoped by token client_id), server-side deposit amounts, HS256-only JWT, no password_hash in responses, admin routes gated.
- Fix (Jun 2026): **Contact form was broken** — backend `LeadFormInput`/`Lead` required `presupuesto_mensual` which the homepage form no longer sends, so every submission returned 422 (no lead saved, no emails). Made `presupuesto_mensual` optional (default 'No especificado') and gave `Lead` fields safe defaults (also fixed a pre-existing 500 on public `GET /api/leads` from legacy rows). Internal lead notification now uses the branded template. Both emails (client confirmation + internal to info@destacaenlinea.com) are delivered via **Hostinger SMTP fallback** because the provided Resend key is NOT yet authorized for destacaenlinea.com (domain not verified in Resend). Verified: `iteration_9.json` + `iteration_10.json` (backend 100%, frontend 100%). Tests: `/app/backend/tests/test_contact_form_leads.py`.
  - ACTION for user: to use Resend (better deliverability/branding), verify `destacaenlinea.com` in the Resend dashboard (add SPF/DKIM DNS records). For production, ensure `SMTP_USER`, `SMTP_PASS`, `RESEND_API_KEY`, `EMAIL_SENDER`, `NOTIFICATION_EMAIL` are set in Manage → Secrets.
- Update (Jun 2026): Admin client management — `GET/PUT/DELETE /api/admin/clients/{id}` (edit email/company/contact/phone with 409 dup-email guard; delete cascades projects + payment_transactions). New admin module "Clientes B2B" (`ClientsModule.js`). Business clients now also see a direct "Mantenimiento y Soporte Web Mensual" card on their dashboard (client-level subscription via `/checkout/maintenance`); the per-project "Suscribirse al Mantenimiento" button was removed to unify to a single maintenance subscription. Verified: `iteration_8.json` (backend 11/11, frontend 100%). Tests: `/app/backend/tests/test_admin_clients_mgmt.py`.
- Update (Jun 2026): (1) Configured Stripe webhook signing secret (`STRIPE_WEBHOOK_SECRET`) — `/api/webhook/stripe` now validates signatures via `construct_event` on the raw body (400 on bad signature). (2) Navbar: "Área de Clientes" is now the right gradient CTA (→ /portal/login) and "Contacto" is a scroll link. (3) New INDIVIDUAL (particular) account type: `POST /api/portal/register/individual` (simple form), `account_type` field on clients, individual dashboard shows a single "Mantenimiento y Soporte Web Mensual" card (manual support) with `POST /api/portal/checkout/maintenance` (no tax_id collection → receipt only) + `GET /api/portal/maintenance`; individuals get a receipt email. `/api/portal/me` normalized via `_client_public`. Verified: `iteration_7.json` (backend 11/11, frontend 100%). Tests: `/app/backend/tests/test_individual_maintenance.py`.
- Fix (Jun 2026): resolved a webpack/Babel build error in `ClientRegisterPage.js` (visual-edits babel-metadata-plugin crashed on a custom `Field` wrapper + identifier-valued props) that showed a "Compiled with problems" overlay on every route. Rewrote the page to the plain inline pattern used by `ClientLoginPage.js`. Verified: `iteration_6.json` (frontend 6/6, no error overlay).

### Update (Oct 2026) — Resend domain, editable Hero images, unified Clients panel ✅
- **Resend domain verified**: user verified subdomain `notificaciones.destacaenlinea.com` (Sending access) in Resend. Added `RESEND_FROM_EMAIL="notificaciones@notificaciones.destacaenlinea.com"` to backend/.env; `email_service.py` now sends FROM that verified subdomain with `reply_to=info@destacaenlinea.com`. SMTP Hostinger remains the fallback (still sends from the real mailbox). Verified live: lead POST now logs `Email (Resend) enviado` for BOTH the internal notification (info@) and the client confirmation (previously fell back to SMTP).
- **Editable Hero images**: new `routers/site_settings.py` — public `GET /api/site-settings` (returns `hero_images` 3 slots, falling back to defaults) + admin `PUT /api/admin/site-settings`. Stored in `settings` collection key="site". `Hero.js` fetches images on mount (fallback to defaults). New admin module "Imágenes del Hero" (`SiteModule.js`) with 3 `ImageInput` fields (external link OR media gallery) + save.
- **Unified Clients panel (B2B + B2C)**: `ClientsModule.js` renamed to "Clientes" with a summary line (X registrados · N empresas · M particulares). `admin_list_clients` now attaches `total_paid`, `payments_count`, `currency`, `maintenance_status`. New admin endpoint `GET /api/admin/clients/{id}/payments` → per-client paid transactions with project name, amount, date, invoice_pdf/hosted_invoice_url/receipt_url. Each client row shows total paid + "Mantenimiento activo" badge and an expandable payment/invoice history.
- Verified via curl (site-settings GET/PUT, enriched /admin/clients, /admin/clients/{id}/payments) + screenshots of the Clientes panel (demo B2C client with expanded payments) and the Hero editor. Demo seed data cleaned up after verification.
- **Prod note**: `RESEND_FROM_EMAIL` must also be added to production Secrets (Manage → Secrets) and redeployed for Resend sending to work on destacaenlinea.com. The `notificaciones.destacaenlinea.com` domain must stay verified in Resend.

### Update (Oct 2026) — Contact form email flow: welcome + pricing ✅
- Verified config: lead notifications → `NOTIFICATION_EMAIL=info@destacaenlinea.com`; all transactional mail sent via Resend FROM `notificaciones@notificaciones.destacaenlinea.com` (reply-to info@). `RESEND_FROM_EMAIL` now defaults to the verified sender (so prod never uses the unverified From). SMTP fallback found UNRELIABLE: Hostinger outbound filter blocked earlier client emails to Gmail (550 5.7.1 [CS] Message blocked).
- `POST /api/leads` now sends in a background task, in order: (1) internal notification (interest shown with price), (2) client WELCOME email (`get_lead_welcome_template`), (3) client PRICING email (`get_lead_pricing_email`, map `LEAD_PRICING` in email_service.py): Email Marketing 90€/mes, Google Ads 500€/mes, Desarrollo web con IA 700€, Tienda Online 1600€, Automatización 90€/mes, Escalamiento y Captación 120€/mes; "otros"/unknown → invitation to call/WhatsApp. All pricing emails include WhatsApp + "Llamar ahora" buttons (+34 611 436 663). No VAT mention (user choice).
- Fixed: `send_email` ignored `attachments` → chatbot "Guía Maestra" PDF was sent WITHOUT the PDF. Now supported for Resend (base64) and SMTP (MIMEApplication). Resend RateLimitError → one retry before SMTP fallback. Chatbot notification now HTML-escapes the user message.
- Verified: all 7 pricing variants sent via Resend; E2E lead to info@ → all 3 emails landed in the real INBOX (IMAP check); web form E2E (otros) → 200 + new toast + welcome & "Hablemos de tu proyecto" sent. Test leads deleted.

### Update (Oct 2026) — Code review remediation ✅
- **XSS**: blog HTML now sanitized with DOMPurify (`dompurify` added) in `BlogDetailPage.js` (public) and the admin preview in `BlogsModule.js`. Verified with a malicious blog (img onerror / script / javascript: link) → all neutralized, safe HTML still renders. Test blog deleted.
- **Test secrets**: removed the hardcoded admin password from all 7 test files; new `backend/tests/conftest.py` loads backend/frontend `.env` into `os.environ`; tests read `ADMIN_EMAIL`/`ADMIN_PASSWORD`; throwaway accounts use a random `TEST_USER_PASSWORD` per run; demo-login test skips unless `DEMO_CLIENT_PASSWORD` set. Password also scrubbed from PRD.md and test_reports. Stale `test_root` now hits `/api/health`. Verified: 66 tests passed (admin_and_cases, admin_clients_mgmt, portal_b2b).
- **Reviewed as false positives (no change)**: "undefined" `session`/`payload` (always assigned or raise first); `is` vs `==` (all are `is None`); exhaustive-deps (eslint react-hooks reports 0 warnings across src); index keys (only static/append-only/fixed-length lists).
- **Deferred (user choice)**: httpOnly-cookie token migration; large component/function refactors.
- Follow-up review (Oct 2026): `ClientAuthContext.refresh()` no longer swallows errors — on 401/403 it logs the client out (clears token). Removed all 7 `console.*` statements from app code (dead `applyPreferences` placeholder removed from CookieBanner). Re-flagged items (XSS already sanitized, is-None, hooks, undefined vars) re-verified as fixed/false positives. httpOnly cookie migration still deferred (user choice). Verified: frontend compiles, cookie consent accept works, invalid portal token → token cleared + redirect to /portal/login, no app console logs.
- Email delivery incident (Oct 2026, PRODUCTION): bounces in info@ show live-site lead emails (welcome/pricing/internal) went via Hostinger SMTP fallback (Resend failing in prod) and were rejected: Hostinger "550 5.7.1 [CS] Message blocked" + Gmail "Messages missing a valid Message-ID". Internal alert in prod goes to pilarbravogutierrez39@gmail.com → prod `NOTIFICATION_EMAIL` (and likely `RESEND_API_KEY`, from an old Resend testing account) differ from preview. Fix in code: SMTP messages now include `Message-ID` + `Date` headers. Deployer debug dispatched to confirm prod secrets. ACTION: in prod Secrets set RESEND_API_KEY (account with notificaciones.destacaenlinea.com verified), RESEND_FROM_EMAIL=notificaciones@notificaciones.destacaenlinea.com, NOTIFICATION_EMAIL=info@destacaenlinea.com, then redeploy.

### Update (Oct 2026) — Marketing area, responsive pass, Google-ready SEO ✅
- **Marketing (Email)** admin module (admin role only): contacts DB (`marketing_contacts`: email unique, nombre, empresa, telefono, tags, source, subscribed, unsub_token) with search/tag/status filters + pagination, manual CRUD, Excel/CSV import (header aliases, per-row errors), downloadable **Excel template** (`/api/admin/marketing/contacts/template`, sheets Contactos + Instrucciones), export, "Traer leads y clientes" sync; auto-upsert on new form lead / chatbot lead / portal registration (never re-subscribes). Campaigns (`marketing_campaigns`, `marketing_sends`): WYSIWYG editor + blocks (image, title, body, button), {{nombre}} personalization, audience by tags, live preview, test send, Resend **batch** sending (100/batch, permissive validation, idempotency keys, pause/resume, auto-resume on restart), own open pixel + click redirect tracking, one-click unsubscribe (List-Unsubscribe headers + page), report with rates, link clicks and recipient list. Files: backend/marketing_service.py, backend/routers/marketing.py, frontend/src/components/admin/marketing/*.
- **SEO**: `useSeo` (frontend/src/lib/seo.js) per-page title/description/canonical/OG/Twitter/JSON-LD (Service, BlogPosting, Breadcrumb); private routes noindex; dynamic `/api/sitemap.xml` (backend/routers/seo.py) incl. blogs; robots.txt only blocks private paths (public API allowed so Googlebot can render data); site defaults to Spanish (no navigator detection). **Prerender**: `yarn build` now runs `scripts/prerender.js` (jsdom renders every public route + blog posts → build/<route>.html with full content & route head; fallback guard clears home markup on non-prerendered routes; never fails the build). Verified locally 12/12 pages. Blog posts published after a deploy are served client-side until the next deploy.
- **Responsive**: navbar hamburger <1280px, footer grid, hero mockups sized for lg/xl, chatbot panel fits mobile (dvh), internal message scroll, 16px inputs on mobile (no iOS zoom), overflow-x clip. Audited 360/768/1024/1280 on public pages, portal and all admin modules → no overflow.
- Tests: /app/test_reports/iteration_12.json (17/17 backend `tests/test_marketing.py`, frontend flows pass); fixed afterwards: unsubscribe XSS (ids sanitized + escaped), server-side body_html cleaning, robots/i18n SEO issues, selector label, hero 1280 overflow, counters placeholder.
- NOTE: production still needs valid `RESEND_API_KEY` + `NOTIFICATION_EMAIL` secrets (see incident above); >3,000 contacts needs a paid Resend plan.

### Update (Oct 2026) — Google sign-in for the client portal ✅
- Emergent-managed Google auth on /portal/login ("Continuar con Google") and /portal/registro ("Registrarme con Google"); email/password kept. Redirect = window.location.origin + '/portal/dashboard'; `AppRoutes` (App.js) catches `#session_id` → `GoogleAuthCallback` → POST /api/portal/google/session (backend calls Emergent session-data). Existing client email → our portal JWT; new email → signup token (30 min) → /portal/registro in Google mode (choose Empresa/Particular, no email/password) → POST /api/portal/google/complete. Google clients: auth_provider google, password_hash null. Admin login unchanged (user choice).
- Refactor: client_auth.py shared helpers business_client_doc / individual_client_doc / create_client (welcome email + marketing contact). verify_password handles null hash; FiscalAddress fields min_length=1.
- Tests: /app/test_reports/iteration_13.json (11/11 backend `tests/test_portal_google_auth.py`, all frontend flows); mobile polish applied afterwards. Testing guide: /app/auth_testing.md.
