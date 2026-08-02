# Test Credentials - Destaca en Línea

## Admin Dashboard (/admin)
- URL: /admin
- Email: admin@destacaenlinea.com
- Password: Destaca131131*%
- Role: admin

## Auth Endpoints
- POST /api/admin/login -> {token, role, name}
- GET /api/admin/me (Bearer token)

## Notes
- Users stored in MongoDB `users` collection with bcrypt hashes
- Roles: admin (full access) / editor (content, no user management)
- Editor users can be created from the dashboard (Usuarios y Roles module, admin only)
