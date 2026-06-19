# Destaca en Línea - PRD

## Problem Statement
Full-stack marketing website for "Destaca en Línea" digital marketing agency with lead generation, AI chatbot, admin dashboard, and multi-language support.

## Tech Stack
- **Frontend**: React 18, Tailwind CSS, Framer Motion, react-i18next
- **Backend**: FastAPI (Python) - Modular routers
- **Database**: MongoDB
- **AI**: Google Gemini 2.5 Flash (via Emergent LLM Key)
- **Email**: Hostinger SMTP
- **Auth**: JWT tokens

## Current Features (All Complete ✅)

### Multi-language System (6 Languages)
- Español 🇪🇸 (default), English 🇬🇧, 中文 🇨🇳, Français 🇫🇷, Italiano 🇮🇹, Svenska 🇸🇪
- Language selector in navbar
- Translated: Navbar, Hero, Services, Cases, Process, FAQ, Contact, Footer
- *(Arabic removed per user request)*

### Summer Promotion 2026 (NEW June 19, 2026) ✅
- **Popup de Oferta**: Diseño espectacular con contador regresivo hasta fin de Junio
- **Chatbot Iván**: Promociona la oferta de web gratis a usuarios sin web
- **Banner en formulario**: Indica que la promoción está activa
- **Oferta**: Web gratis a medida para negocios sin web
- **Requisitos**: Rellenar formulario + Seguir en Instagram + Enviar captura

### Admin Dashboard (/admin)
- JWT authentication with brute force protection
- Leads management (form + chatbot)
- Success cases CRUD with image URLs
- **Blogs CRUD with enhanced HTML editor + live preview** ✅
- 4 tabs: Leads Formulario, Leads Chatbot, Casos de Éxito, Blogs

### Blog Editor Features
- Formatting toolbar: H2, H3, P, Bold, Italic, List, Link, Blockquote, Image, Code
- **Live HTML Preview** toggle button
- Full CSS styling for preview (headings, paragraphs, lists, quotes, code blocks)

### Backend (Refactored)
- Modular router structure:
  - `/routers/auth.py` - JWT authentication
  - `/routers/leads.py` - Lead management
  - `/routers/chat.py` - AI chatbot (Emergent LLM Key + Summer Promo) ✅
  - `/routers/cases.py` - Success cases
  - `/routers/blogs.py` - Blog management
- Main `server.py` ~100 lines

### Other Features
- AI Chatbot "Iván" (Gemini 2.5 Flash via Emergent) with lead magnet ✅
- PDF guide email delivery
- GDPR Cookie Banner
- SEO optimized
- Logo carousel
- Case studies carousel

## Admin Credentials
- URL: /admin
- Email: admin@destacaenlinea.com
- Password: Destaca131131*%

## API Endpoints

### Public
- GET /api/success-cases?lang=es
- GET /api/blogs?lang=es
- GET /api/blogs/{slug}?lang=es
- POST /api/leads
- POST /api/chat

### Admin (JWT required)
- POST /api/admin/login
- GET/DELETE /api/admin/leads
- GET/DELETE /api/admin/chatbot-leads
- GET/POST/PUT/DELETE /api/admin/success-cases
- GET/POST/PUT/DELETE /api/admin/blogs

## Recent Bug Fixes (June 19, 2026)

### Dynamic Blog Fetching ✅
- Fixed `BlogsPage.js` and `BlogDetailPage.js` to fetch blogs from `/api/blogs` instead of static data
- Fixed language code parsing in backend: now handles `es-ES`, `en-US@posix` formats correctly
- Normalized language code extraction: `lang.split('-')[0].split('@')[0].lower()`
- 6 blogs now display correctly with translation support for blogs that have translations

## Backlog

### P1 - Translation Content
- [ ] Add translation editing UI for blogs and cases in admin
- [ ] Add translations to the 4 newer blogs (currently only 2 have EN/FR translations)

### P2 - Enhancements
- [ ] Image upload to cloud storage
- [ ] Google Analytics / Facebook Pixel
- [ ] Refactor AdminDashboard.js into sub-components (LeadsTab, CasesTab, BlogsTab)

---
*Last updated: June 19, 2026*
