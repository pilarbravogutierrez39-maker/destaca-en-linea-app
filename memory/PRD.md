# Destaca en Línea - PRD (Product Requirements Document)

## Original Problem Statement
Build a full-stack web platform for the digital marketing agency "Destaca en Línea". The goal is a modern, persuasive website optimized for lead generation with a dark theme, micro-interactions, and interactive animations.

## Target Audience
- Small and medium businesses (PYMES) looking for digital marketing services
- Business owners seeking to grow their online presence
- Spanish-speaking clients (primarily Spain)

## Core Requirements

### Design
- Modern, clean, tech-oriented aesthetic
- Dark theme with violet/fuchsia gradients
- Responsive design
- Micro-interactions and animations (Framer Motion)
- Parallax effects on service page images

### Key Sections
- Hero section with interactive mobile mockup animation
- Services section (Email Marketing, Google Ads, AI Web Dev, etc.)
- Logo carousel (social proof)
- Case studies ("Casos de Éxito") - **NOW DYNAMIC CAROUSEL**
- Google Reviews section (Elfsight widget)
- Process section
- FAQ section
- Contact form with email notifications
- Blog section
- Full footer with legal links
- **Admin Dashboard** (NEW)

### Functionality
- Lead capture forms (stored in MongoDB + email notifications via Hostinger SMTP)
- SEO optimized (meta tags, schema, sitemap, robots.txt)
- AI-powered Chatbot (Gemini integration) with Lead Magnet feature
- Automatic PDF guide delivery to leads
- **Admin Dashboard for managing leads and success cases** (NEW)

## Architecture

### Tech Stack
- **Frontend**: React, Tailwind CSS, Framer Motion, React Router
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **AI/LLM**: Google Gemini 2.0 Flash (Direct API)
- **Email**: Hostinger SMTP via aiosmtplib
- **Reviews**: Elfsight widget

### File Structure
```
/app/
├── backend/
│   ├── .env                # MONGO_URL, GEMINI_API_KEY, ADMIN credentials, SMTP config
│   ├── email_service.py    # Hostinger SMTP email handling
│   ├── requirements.txt
│   ├── server.py           # FastAPI endpoints (~850 lines)
│   └── uploads/            # Success case images
└── frontend/
    ├── .env
    ├── public/
    │   ├── index.html      # SEO meta tags, schema markup
    │   ├── robots.txt
    │   ├── sitemap.xml
    │   └── favicon.ico
    ├── src/
    │   ├── components/     # Navbar, Hero, ChatBot, CasosExito, CookieBanner, etc.
    │   └── pages/          # HomePage, ServiceDetailPage, AdminDashboard, Blogs, etc.
```

### API Endpoints

#### Public Endpoints
- `POST /api/leads` - Submit contact form (+ email notification)
- `GET /api/leads` - Retrieve leads
- `POST /api/chat` - Chatbot endpoint (Gemini AI + lead capture + PDF delivery)
- `GET /api/chat-leads` - Retrieve chatbot leads
- `GET /api/success-cases` - Public list of success cases for carousel

#### Admin Endpoints (Require Token)
- `POST /api/admin/login` - Admin login (returns token)
- `GET /api/admin/leads` - Get all contact form leads
- `DELETE /api/admin/leads/{id}` - Delete a lead
- `GET /api/admin/chatbot-leads` - Get all chatbot leads
- `DELETE /api/admin/chatbot-leads/{id}` - Delete a chatbot lead
- `GET /api/admin/success-cases` - Get all success cases
- `POST /api/admin/success-cases` - Create success case
- `PUT /api/admin/success-cases/{id}` - Update success case
- `DELETE /api/admin/success-cases/{id}` - Delete success case
- `POST /api/admin/success-cases/upload-image` - Upload image

### Database Schema
- **leads**: `{ id, nombre, telefono, email, empresa, interes_principal, presupuesto_mensual, mensaje, created_at, status }`
- **chat_leads**: `{ id, email, session_id, source, created_at, status }`
- **chat_conversations**: `{ session_id, user_message, bot_response, timestamp }`
- **success_cases**: `{ id, title, category, location, url, description, results[], image_url, created_at }` (NEW)

---

## Implementation Status

### Completed Features (June 2026)

#### UI/UX
- [x] Navbar with smooth scroll navigation
- [x] Hero section with animated mobile mockups
- [x] Logo carousel
- [x] Services section with interactive code-based components (not static images)
- [x] **Case studies section - CONTINUOUS CAROUSEL from database** (UPDATED)
- [x] Google Reviews section (Elfsight widget with custom CSS styling)
- [x] Process section
- [x] FAQ accordion
- [x] Contact form with country code selector
- [x] Footer with legal links
- [x] Service detail pages with parallax images
- [x] Privacy Policy and Terms & Conditions pages
- [x] Custom favicon and social media preview images
- [x] ScrollToTop component
- [x] **GDPR Cookie Banner** (AEPD compliant)
- [x] **Blog Section** with 2 articles

#### Admin Dashboard (NEW - June 2026)
- [x] Login page with token-based authentication
- [x] Leads management (view, delete)
- [x] Chatbot leads management (view, delete)
- [x] Success cases CRUD (create, read, update, delete)
- [x] Image URL support for success cases
- [x] Responsive design
- [x] Cookie banner hidden on admin pages

#### AI Chatbot (Complete)
- [x] **Google Gemini 2.0 Flash via Direct API** (Updated from Emergent wrapper)
- [x] Multi-turn conversation support
- [x] Custom "Consultor Senior" persona
- [x] Conversations stored in MongoDB
- [x] Elongated button design on all pages
- [x] Auto-opens on first visit
- [x] **Lead Magnet Feature**:
  - Offers "Guía Maestra de Marketing 2026" PDF
  - Automatic email capture
  - **PDF attachment sent automatically via Hostinger SMTP**
  - Notification email sent to business

#### Email Integration (Hostinger SMTP)
- [x] **Migrated from Resend to Hostinger SMTP** (UPDATED)
- [x] Contact form submissions trigger email notifications
- [x] Chatbot lead captures trigger email notifications
- [x] PDF guide automatically sent as attachment to leads
- [x] User confirmation emails

#### SEO (Complete)
- [x] Dynamic page titles for all pages
- [x] Meta descriptions optimized
- [x] Open Graph tags for social sharing
- [x] JSON-LD schema markup (LocalBusiness, FAQPage)
- [x] robots.txt configured
- [x] sitemap.xml generated

---

## Admin Credentials
- **URL**: /admin
- **Email**: admin@destacaenlinea.com
- **Password**: Destaca131131*%

---

## Technical Notes

### Authentication
- Admin uses token-based authentication (not HTTP Basic Auth)
- Token stored in localStorage as 'adminToken'
- Tokens are in-memory only (lost on server restart)
- For production: migrate to JWT or persist in DB

### Gemini API
- Using user's direct API key: AIzaSyBOg1skVj09x1A8wB0b0z_j-U615z1YAtI
- May have quota limits (429 errors possible)

### Cookie Banner
- Hidden on /admin routes
- GDPR/AEPD compliant
- Supports necessary, analytics, and marketing categories

---

## Backlog / Future Tasks

### P1 (High Priority)
- [ ] JWT tokens for admin authentication (persist across restarts)
- [ ] Token expiration logic
- [ ] Google Analytics integration

### P2 (Medium Priority)
- [ ] Refactor server.py into separate router files
- [ ] Migrate blogs to database (admin manageable)
- [ ] Performance optimization (lazy loading)

### P3 (Nice to Have)
- [ ] Facebook Pixel integration
- [ ] Multi-language support
- [ ] Image upload to cloud storage (currently URL-based)

---

## Contact Information (in the app)
- Phone: +34 611 436 663
- Email: info@destacaenlinea.com
- WhatsApp available

---

*Last updated: June 15, 2026*
