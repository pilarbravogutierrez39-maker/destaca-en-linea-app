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

### Key Sections
- Hero section with interactive mobile mockup animation
- Services section (Email Marketing, Google Ads, AI Web Dev, etc.)
- Logo carousel (social proof)
- Case studies ("Casos de Éxito")
- Process section
- FAQ section
- Contact form with webhook integration
- Full footer with legal links

### Functionality
- Lead capture forms (stored in MongoDB)
- SEO optimized
- Analytics-ready
- Google Reviews widget (requires user to enable Google Cloud APIs)
- AI-powered Chatbot (Gemini integration)

## Architecture

### Tech Stack
- **Frontend**: React, Tailwind CSS, Framer Motion, React Router
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **AI/LLM**: Gemini 2.0 Flash via Emergent LLM Key
- **APIs**: Google Places API (for reviews)

### File Structure
```
/app/
├── backend/
│   ├── .env          # MONGO_URL, GEMINI_API_KEY, EMERGENT_LLM_KEY
│   ├── requirements.txt
│   └── server.py     # FastAPI endpoints: /api/leads, /api/chat
└── frontend/
    ├── .env
    ├── src/
    │   ├── components/  # Navbar, Hero, ChatBot, GoogleReviews, etc.
    │   └── pages/       # HomePage, ServiceDetailPage, etc.
```

### API Endpoints
- `POST /api/leads` - Submit contact form
- `GET /api/leads` - Retrieve leads
- `POST /api/chat` - Chatbot endpoint (Gemini AI)

### Database Schema
- **leads**: `{ nombre, telefono, email, empresa, interes_principal, presupuesto_mensual, mensaje, created_at, status }`
- **chat_conversations**: `{ session_id, user_message, bot_response, timestamp }`

---

## Implementation Status

### Completed Features (December 2025)

#### UI/UX
- [x] Navbar with smooth scroll navigation
- [x] Hero section with animated mobile mockups
- [x] Logo carousel
- [x] Services section with cards
- [x] Case studies section
- [x] Process section
- [x] FAQ accordion
- [x] Contact form with country code selector
- [x] Footer with legal links
- [x] Service detail pages (dynamic routing)
- [x] Privacy Policy and Terms & Conditions pages

#### Functionality
- [x] Lead capture form (MongoDB integration)
- [x] ScrollToTop component for navigation
- [x] Navigation links work from sub-pages
- [x] AI Chatbot with Gemini 2.0 Flash (Emergent LLM Key)
  - Multi-turn conversation support
  - Custom "Consultor Senior" persona
  - Conversation stored in database
  - **Lead Magnet Integration**: 
    - Guía gratuita "7 Estrategias de Marketing Digital que Funcionan para PYMES en 2025"
    - Captura automática de emails cuando el usuario proporciona su correo
    - Leads guardados en colección `chat_leads` de MongoDB
    - Endpoint `/api/chat-leads` para consultar leads capturados

#### Integrations
- [x] Chatbot backend with Gemini AI
- [x] MongoDB for data persistence
- [x] Lead magnet email capture

### Pending/Known Issues

#### Google Reviews Widget
- **Status**: Code implemented but requires user action
- **Issue**: `ApiNotActivatedMapError` - User needs to enable APIs in Google Cloud Console
- **Required Actions**:
  1. Enable "Maps JavaScript API" in Google Cloud
  2. Enable "Places API" in Google Cloud
  3. Configure HTTP referrers in API key settings

#### User's Gemini API Key
- **Status**: Quota exceeded on free tier
- **Current Solution**: Using Emergent LLM Key as fallback
- **Note**: User can switch to their own key when quota renews or billing is enabled

---

## Backlog / Future Tasks

### P0 (Critical)
- [ ] User must configure Google Cloud APIs for Reviews widget

### P1 (High Priority)
- [ ] SEO meta tags optimization
- [ ] Analytics integration (Google Analytics)
- [ ] Contact form webhook integration (e.g., Mailerfind)

### P2 (Medium Priority)
- [ ] Performance optimization (lazy loading)
- [ ] Image optimization
- [ ] Accessibility improvements (ARIA labels)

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

*Last updated: December 4, 2025*
