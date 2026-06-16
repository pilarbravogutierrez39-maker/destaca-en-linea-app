# Destaca en Línea - PRD

## Problem Statement
Full-stack marketing website for "Destaca en Línea" digital marketing agency with lead generation, AI chatbot, admin dashboard, and multi-language support.

## Tech Stack
- **Frontend**: React 18, Tailwind CSS, Framer Motion, react-i18next
- **Backend**: FastAPI (Python) - Modular routers
- **Database**: MongoDB
- **AI**: Google Gemini 2.0 Flash
- **Email**: Hostinger SMTP
- **Auth**: JWT tokens

## Current Features (All Complete ✅)

### Multi-language System (7 Languages)
- Español 🇪🇸, English 🇬🇧, 中文 🇨🇳, Français 🇫🇷, Italiano 🇮🇹, Svenska 🇸🇪, العربية 🇸🇦
- RTL support for Arabic
- Language selector in navbar
- Translated: Navbar, Hero, Services, Cases, Process, FAQ, Contact, Footer

### Admin Dashboard (/admin)
- JWT authentication with brute force protection
- Leads management (form + chatbot)
- Success cases CRUD with image URLs
- **Blogs CRUD with HTML editor** (NEW)
- 4 tabs: Leads Formulario, Leads Chatbot, Casos de Éxito, Blogs

### Backend (Refactored)
- Modular router structure:
  - `/routers/auth.py` - JWT authentication
  - `/routers/leads.py` - Lead management
  - `/routers/chat.py` - AI chatbot
  - `/routers/cases.py` - Success cases
  - `/routers/blogs.py` - Blog management
- Main `server.py` ~100 lines

### Other Features
- AI Chatbot (Gemini) with lead magnet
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

## Backlog

### P1 - Translation Content
- [ ] Add translation editing UI for blogs and cases in admin
- [ ] Translate dynamic content (currently interface only)

### P2 - Enhancements
- [ ] Rich text editor (Quill) integration
- [ ] Image upload to storage
- [ ] Google Analytics

---
*Last updated: June 16, 2026*
