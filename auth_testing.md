# Auth Testing Playbook — Client Portal Google Sign-in (Emergent managed)

This app does NOT use Emergent `session_token` cookies. Flow:
1. Button (login/register pages) → `https://auth.emergentagent.com/?redirect=<origin>/portal/dashboard`
2. Return to `/portal/dashboard#session_id=...` → `AppRoutes` (App.js) renders `GoogleAuthCallback` (detects hash via `useLocation().hash`)
3. Frontend POST `/api/portal/google/session {session_id}` → backend calls Emergent `/session-data` (X-Session-ID)
   - existing client (by email) → `{status:"logged_in", token, client}` → our portal JWT stored in localStorage `portalToken`
   - new email → `{status:"needs_signup", signup_token(JWT scope google_signup, 30 min), email, name}` → `/portal/registro` in Google mode (no email/password fields)
4. POST `/api/portal/google/complete {signup_token, account_type: business|individual, full_name, phone?, razon_social?, tax_id?, address?}` → creates client (password_hash null, auth_provider google) → `{token, client}`

## Backend tests (no real Google needed)
- `POST /api/portal/google/session {"session_id":"invalid-session-123"}` → 401
- Forge a signup token (test only):
  ```python
  import jwt, os, datetime as d
  from dotenv import load_dotenv; load_dotenv('/app/backend/.env')
  now = d.datetime.now(d.timezone.utc)
  tok = jwt.encode({"scope":"google_signup","email":"delivered+gtest1@resend.dev","name":"Google Test","google_id":"g1",
                    "iat":now,"exp":now+d.timedelta(minutes=30)}, os.environ["JWT_SECRET"], algorithm="HS256")
  ```
- `POST /api/portal/google/complete` individual → 200 token; `GET /api/portal/me` with it → client (account_type individual)
- business without razon_social/tax_id/address → 422; expired/invalid token → 401; same email twice → 409
- Password login for a Google-only client → 401 (not 500)
- Use only `delivered+...@resend.dev` emails (welcome emails are really sent). Delete created clients afterwards (`db.clients`, `db.marketing_contacts`, `db.projects` by client_id).

## Frontend tests
- `/portal/login` and `/portal/registro` show `google-signin-button` / `google-signup-button`; clicking navigates to auth.emergentagent.com with `redirect=<origin>/portal/dashboard`.
- Simulate return with Playwright route mocking:
  `page.route("**/api/portal/google/session", ...)` fulfilling `{"status":"logged_in","token":<real portal JWT>,"client":{...}}` then open `/portal/dashboard#session_id=fake` → lands on dashboard, hash removed.
  Fulfil `{"status":"needs_signup","signup_token":<forged token>,"email":"delivered+gtest2@resend.dev","name":"Ana Google"}` → lands on `/portal/registro` with `google-signup-note`, no email/password inputs, name prefilled; submit → dashboard.
- Email/password login and normal registration must keep working.
