# Test Credentials - Destaca en Línea

## Admin Dashboard (/admin)
- URL: /admin
- Email: admin@destacaenlinea.com
- Password: Destaca131131*%
- Role: admin

## Admin Auth Endpoints
- POST /api/admin/login -> {token, role, name}
- GET /api/admin/me (Bearer token)

## B2B Client Portal (/portal)
- Register: POST /api/portal/register  (razon_social, tax_id, address{street,city,postal_code,country}, contact_name, email, password) -> {token, client}
- Login: POST /api/portal/login {email, password} -> {token, client}
- Me: GET /api/portal/me (Bearer token)
- Projects: GET /api/portal/projects (Bearer token)
- Deposit checkout: POST /api/portal/checkout/deposit {project_id, origin_url}
- Subscription checkout: POST /api/portal/checkout/subscription {project_id, origin_url}
- Payment status: GET /api/portal/payments/status/{session_id}
- Stripe webhook: POST /api/webhook/stripe

### Historical example only — NOT an available test account
- Email: qa.b2b@example.com
- Password: secret123
- Razón Social: Acme Global SL / NIF: B12345678
- Verification 2026-11-30: these example credentials returned 401. No account was created or reset. Do not retry as a valid login. Client-dashboard visual checks used browser-only intercepted fixtures; real authorized portal verification is pending. New clients start with no projects (admin assigns them).

## Client Portal — Google sign-in (Emergent managed)
- No app password: any Google account can sign in at /portal/login → "Continuar con Google".
- Existing client email → logged in directly; new email → completes signup (Empresa/Particular) at /portal/registro (Google mode).
- Google-created clients have password_hash = null (password login returns 401). Testing without Google: see /app/auth_testing.md (forged signup token with JWT_SECRET + route mocking).

## Notes
- Admin users: MongoDB `users` collection (bcrypt). Roles: admin/editor.
- B2B clients: MongoDB `clients` collection (bcrypt) — SEPARATE from admin users.
- Client JWT carries scope="client"; admin routes reject client tokens and vice versa.
- Stripe: BYOK (Flow B) using the user's OWN LIVE keys in backend/.env (STRIPE_API_KEY = rk_live_...).
  IMPORTANT: Do NOT complete real payments during testing (live mode). Only verify that
  checkout session creation returns a valid checkout_url + session_id.
- Email: Resend (user's own account, RESEND_API_KEY), effective sender notificaciones@notificaciones.destacaenlinea.com; reply-to info@destacaenlinea.com. Original email logo preserved. Verified 2026-11-30 with intercepted transport; no actual delivery claimed.
