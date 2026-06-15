# Destaca en Línea - PRD (Product Requirements Document)

## Original Problem Statement
Build a full-stack web platform for the digital marketing agency "Destaca en Línea". The goal is a modern, persuasive website optimized for lead generation with a dark theme, micro-interactions, and interactive animations.

## Target Audience
- Small and medium businesses (PYMES) looking for digital marketing services
- Business owners seeking to grow their online presence
- Spanish-speaking clients (primarily Spain)
- **International clients (7 languages supported)**

## Core Requirements

### Design
- Modern, clean, tech-oriented aesthetic
- Dark theme with violet/fuchsia gradients
- Responsive design
- Micro-interactions and animations (Framer Motion)
- Parallax effects on service page images
- **RTL support for Arabic**

### Key Sections
- Hero section with interactive mobile mockup animation
- Services section (Email Marketing, Google Ads, AI Web Dev, etc.)
- Logo carousel (social proof)
- Case studies ("Casos de Éxito") - Dynamic carousel from database
- Google Reviews section (Elfsight widget)
- Process section
- FAQ section
- Contact form with email notifications
- Blog section (database-driven)
- Full footer with legal links
- Admin Dashboard

### Functionality
- Lead capture forms (stored in MongoDB + email notifications via Hostinger SMTP)
- SEO optimized (meta tags, schema, sitemap, robots.txt)
- AI-powered Chatbot (Gemini integration) with Lead Magnet feature
- Automatic PDF guide delivery to leads
- Admin Dashboard for managing leads, success cases, and blogs
- **Multi-language support (7 languages)**

## Architecture

### Tech Stack
- **Frontend**: React, Tailwind CSS, Framer Motion, React Router, **react-i18next**
- **Backend**: FastAPI (Python) - **REFACTORED into modular routers**
- **Database**: MongoDB
- **AI/LLM**: Google Gemini 2.0 Flash (Direct API)
- **Email**: Hostinger SMTP via aiosmtplib
- **Reviews**: Elfsight widget
- **Rich Text Editor**: React Quill (for blog editing)

### File Structure (REFACTORED)
```
/app/
├── backend/
│   ├── .env
│   ├── config.py           # Shared configuration (NEW)
│   ├── models.py           # Pydantic models (NEW)
│   ├── email_service.py
│   ├── requirements.txt
│   ├── server.py           # Main app (~100 lines now)
│   ├── routers/            # Modular routers (NEW)
│   │   ├── __init__.py
│   │   ├── auth.py         # Admin authentication
│   │   ├── leads.py        # Leads management
│   │   ├── chat.py         # Chatbot
│   │   ├── cases.py        # Success cases
│   │   └── blogs.py        # Blog management
│   └── uploads/
└── frontend/
    ├── .env
    ├── public/
    ├── src/
    │   ├── i18n/           # Internationalization (NEW)
    │   │   ├── index.js
    │   │   └── locales/
    │   │       ├── es.json
    │   │       ├── en.json
    │   │       ├── zh.json
    │   │       ├── fr.json
    │   │       ├── it.json
    │   │       ├── sv.json
    │   │       └── ar.json
    │   ├── components/
    │   │   ├── LanguageSelector.js (NEW)
    │   │   └── ...
    │   └── pages/
```

### API Endpoints

#### Public Endpoints
- `POST /api/leads` - Submit contact form
- `GET /api/leads` - Retrieve leads
- `POST /api/chat` - Chatbot endpoint
- `GET /api/chat-leads` - Retrieve chatbot leads
- `GET /api/success-cases?lang=es` - Success cases (with language param)
- `GET /api/blogs?lang=es` - Public blogs list
- `GET /api/blogs/{slug}?lang=es` - Single blog by slug
- `GET /api/health` - Health check

#### Admin Endpoints (Require Token)
- `POST /api/admin/login` - Admin login
- `GET/DELETE /api/admin/leads` - Manage leads
- `GET/DELETE /api/admin/chatbot-leads` - Manage chatbot leads
- `GET/POST/PUT/DELETE /api/admin/success-cases` - Manage cases
- `GET/POST/PUT/DELETE /api/admin/blogs` - Manage blogs (NEW)
- `POST /api/admin/success-cases/upload-image` - Upload image

### Database Schema
- **leads**: Contact form submissions
- **chat_leads**: Chatbot email captures
- **chat_conversations**: Chat history
- **success_cases**: Portfolio items (with translations)
- **blogs**: Blog posts (with translations) - NEW

---

## Implementation Status

### Completed Features (June 2026)

#### Backend Refactoring ✅
- [x] Split server.py into modular routers (~850 lines → ~100 lines main file)
- [x] Created config.py for shared configuration
- [x] Created models.py for Pydantic models
- [x] Created routers/auth.py, leads.py, chat.py, cases.py, blogs.py

#### Blog System ✅
- [x] Blog API endpoints (CRUD)
- [x] Database seeding with 2 articles
- [x] Multi-language support in blog model (translations field)
- [x] Public endpoints with language parameter

#### Multi-language System (IN PROGRESS)
- [x] react-i18next installed and configured
- [x] 7 language files created (es, en, zh, fr, it, sv, ar)
- [x] LanguageSelector component created
- [x] Navbar translated
- [x] RTL support for Arabic configured
- [ ] Hero section translation
- [ ] Services section translation
- [ ] All other sections translation
- [ ] Blog content translation UI in admin
- [ ] Success cases translation UI in admin

#### Admin Dashboard
- [x] Authentication with brute force protection
- [x] Leads management
- [x] Chatbot leads management
- [x] Success cases CRUD
- [ ] Blogs CRUD with rich text editor
- [ ] Translation management UI

#### Previous Features (Complete)
- [x] AI Chatbot with Gemini
- [x] Lead Magnet with PDF delivery
- [x] Email notifications (Hostinger SMTP)
- [x] GDPR Cookie Banner
- [x] SEO optimizations
- [x] Service pages with interactive components

---

## Admin Credentials
- **URL**: /admin
- **Email**: admin@destacaenlinea.com
- **Password**: Destaca131131*%

---

## Supported Languages
| Code | Language | Flag | Direction |
|------|----------|------|-----------|
| es | Español | 🇪🇸 | LTR |
| en | English | 🇬🇧 | LTR |
| zh | 中文 | 🇨🇳 | LTR |
| fr | Français | 🇫🇷 | LTR |
| it | Italiano | 🇮🇹 | LTR |
| sv | Svenska | 🇸🇪 | LTR |
| ar | العربية | 🇸🇦 | RTL |

---

## Backlog / Remaining Tasks

### P0 (Critical - Multi-language)
- [ ] Translate remaining page sections (Hero, Services, Cases, Process, FAQ, Contact, Footer)
- [ ] Add blog management UI in admin dashboard
- [ ] Add translation editing for blogs and cases in admin
- [ ] Test all languages end-to-end

### P1 (High Priority)
- [ ] JWT tokens for admin (persist across restarts)
- [ ] Google Analytics integration
- [ ] Performance optimization

### P2 (Medium Priority)
- [ ] Facebook Pixel integration
- [ ] Image upload to cloud storage

---

## Technical Notes

### Authentication
- Token-based authentication with brute force protection
- Max 5 attempts, then 5-minute lockout
- Tokens expire after 24 hours

### Multi-language
- Uses react-i18next with browser language detection
- Translations stored in JSON files
- Dynamic content (blogs, cases) have translations field in MongoDB
- RTL support configured for Arabic

### Database Translations
```json
{
  "title": "Original Spanish title",
  "translations": {
    "en": { "title": "English title", "description": "..." },
    "fr": { "title": "French title", "description": "..." }
  }
}
```

---

*Last updated: June 16, 2026*
