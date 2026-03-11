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
- Case studies ("Casos de Éxito")
- Google Reviews section (Elfsight widget)
- Process section
- FAQ section
- Contact form with email notifications
- Full footer with legal links

### Functionality
- Lead capture forms (stored in MongoDB + email notifications via Resend)
- SEO optimized (meta tags, schema, sitemap, robots.txt)
- AI-powered Chatbot (Gemini integration) with Lead Magnet feature
- Automatic PDF guide delivery to leads

## Architecture

### Tech Stack
- **Frontend**: React, Tailwind CSS, Framer Motion, React Router
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **AI/LLM**: Gemini 2.0 Flash via Emergent LLM Key
- **Email**: Resend API
- **Reviews**: Elfsight widget

### File Structure
```
/app/
├── backend/
│   ├── .env          # MONGO_URL, GEMINI_API_KEY, EMERGENT_LLM_KEY, RESEND_API_KEY
│   ├── requirements.txt
│   └── server.py     # FastAPI endpoints: /api/leads, /api/chat, /api/chat-leads
└── frontend/
    ├── .env
    ├── public/
    │   ├── index.html   # SEO meta tags, schema markup
    │   ├── robots.txt
    │   ├── sitemap.xml
    │   └── favicon.ico
    ├── src/
    │   ├── components/  # Navbar, Hero, ChatBot, ElfsightReviews, etc.
    │   └── pages/       # HomePage, ServiceDetailPage, etc.
```

### API Endpoints
- `POST /api/leads` - Submit contact form (+ email notification)
- `GET /api/leads` - Retrieve leads
- `POST /api/chat` - Chatbot endpoint (Gemini AI + lead capture + PDF delivery)
- `GET /api/chat-leads` - Retrieve chatbot leads

### Database Schema
- **leads**: `{ nombre, telefono, email, empresa, interes_principal, presupuesto_mensual, mensaje, created_at, status }`
- **chat_leads**: `{ email, session_id, source, created_at, status }`
- **chat_conversations**: `{ session_id, user_message, bot_response, timestamp }`

---

## Implementation Status

### Completed Features (March 2026)

#### UI/UX
- [x] Navbar with smooth scroll navigation
- [x] Hero section with animated mobile mockups
- [x] Logo carousel
- [x] Services section with cards
- [x] Case studies section
- [x] Google Reviews section (Elfsight widget with custom CSS styling)
- [x] Process section
- [x] FAQ accordion
- [x] Contact form with country code selector
- [x] Footer with legal links
- [x] Service detail pages with parallax images
- [x] Privacy Policy and Terms & Conditions pages
- [x] Custom favicon and social media preview images
- [x] ScrollToTop component

#### AI Chatbot (Complete)
- [x] Gemini 2.0 Flash via Emergent LLM Key
- [x] Multi-turn conversation support
- [x] Custom "Consultor Senior" persona
- [x] Conversations stored in MongoDB
- [x] Elongated button design on all pages
- [x] Auto-opens on first visit
- [x] **Lead Magnet Feature**:
  - Offers "Guía Maestra de Marketing 2026" PDF
  - Automatic email capture
  - **PDF attachment sent automatically to user via Resend**
  - Notification email sent to business

#### Email Integration (Resend)
- [x] Contact form submissions trigger email notifications
- [x] Chatbot lead captures trigger email notifications
- [x] PDF guide automatically sent as attachment to leads

#### SEO (Complete)
- [x] Dynamic page titles for all pages
- [x] Meta descriptions optimized
- [x] Open Graph tags for social sharing
- [x] JSON-LD schema markup (LocalBusiness, FAQPage)
- [x] robots.txt configured
- [x] sitemap.xml generated

---

## Pending / Notes

### Resend Domain Verification
- **Current Status**: Emails sent from `onboarding@resend.dev` (Resend sandbox)
- **For Production**: User must verify domain `destacaenlinea.com` in Resend dashboard
- **After verification**: Change `from` address to `notificaciones@destacaenlinea.com`

---

## Backlog / Future Tasks

### P1 (High Priority)
- [ ] Verify domain in Resend for production emails
- [ ] Google Analytics integration
- [ ] Performance optimization (lazy loading)

### P2 (Medium Priority)
- [ ] Accessibility improvements (ARIA labels)
- [ ] Image optimization (WebP format)

### P3 (Nice to Have)
- [ ] Blog/News section
- [ ] Multi-language support
- [ ] Admin dashboard for leads

---

## Contact Information (in the app)
- Phone: +34 611 436 663
- Email: info@destacaenlinea.com
- WhatsApp available

---

*Last updated: March 11, 2026*
