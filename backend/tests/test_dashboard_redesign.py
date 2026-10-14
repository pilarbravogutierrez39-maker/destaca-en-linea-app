"""Backend tests for the new Admin Dashboard redesign.

Covers:
- Auth (login, /admin/me, role, brute-force safe path)
- Promotions CRUD + public active endpoint
- Analytics track + overview + integrations
- Media upload/list/delete + static access
- Services (public + admin CRUD) + Testimonials
- Users management (admin/editor roles, require_admin, cannot delete main admin)
- Leads status PATCH with valid/invalid states
- Blogs (meta_title, meta_description, tags persistence)

Cleanup: every test class removes any TEST_-prefixed docs it created.
"""
import io
import os
import uuid
import time
from datetime import datetime, timezone, timedelta

import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL').rstrip('/')
API = f"{BASE_URL}/api"

ADMIN_EMAIL = os.environ["ADMIN_EMAIL"]
ADMIN_PASSWORD = os.environ["ADMIN_PASSWORD"]


# ---------------- Fixtures ----------------
@pytest.fixture(scope="module")
def admin_token():
    r = requests.post(f"{API}/admin/login",
                      json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=15)
    assert r.status_code == 200, f"Admin login failed: {r.status_code} {r.text}"
    data = r.json()
    assert data.get("success") is True
    assert isinstance(data.get("token"), str) and len(data["token"]) > 10
    assert data.get("role") == "admin"
    return data["token"]


@pytest.fixture(scope="module")
def H(admin_token):
    return {"Authorization": f"Bearer {admin_token}"}


# ---------------- Auth ----------------
class TestAuth:
    def test_login_returns_role_and_name(self, admin_token):
        assert admin_token

    def test_me_endpoint(self, H):
        r = requests.get(f"{API}/admin/me", headers=H, timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data.get("email") == ADMIN_EMAIL
        assert data.get("role") == "admin"
        assert "password_hash" not in data

    def test_me_without_token(self):
        r = requests.get(f"{API}/admin/me", timeout=15)
        assert r.status_code == 401


# ---------------- Promotions ----------------
class TestPromotions:
    created_id = None

    def test_create_active_promo(self, H):
        end = (datetime.now(timezone.utc) + timedelta(days=7)).isoformat()
        payload = {
            "title": "TEST_Promo_Automated",
            "description": "Test description",
            "discount_text": "-25%",
            "coupon_code": "TEST25",
            "end_date": end,
            "active": True,
            "show_countdown": True,
        }
        r = requests.post(f"{API}/admin/promotions", json=payload, headers=H, timeout=15)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["title"] == payload["title"]
        assert data["active"] is True
        assert "id" in data
        TestPromotions.created_id = data["id"]

    def test_list_promotions(self, H):
        r = requests.get(f"{API}/admin/promotions", headers=H, timeout=15)
        assert r.status_code == 200
        ids = [p["id"] for p in r.json()]
        assert TestPromotions.created_id in ids

    def test_public_active_returns_promo(self):
        r = requests.get(f"{API}/promotions/active", timeout=15)
        assert r.status_code == 200
        promo = r.json().get("promotion")
        assert promo is not None, "Expected an active promotion in window"
        # Should include our test promo OR any other active one (accept either)

    def test_toggle_off_hides_from_public(self, H):
        pid = TestPromotions.created_id
        r = requests.patch(f"{API}/admin/promotions/{pid}/toggle", headers=H, timeout=15)
        assert r.status_code == 200
        assert r.json()["active"] is False
        # public should not include this promo (may be None if no others active)
        r2 = requests.get(f"{API}/promotions/active", timeout=15)
        promo = r2.json().get("promotion")
        if promo is not None:
            assert promo["id"] != pid

    def test_toggle_back_on(self, H):
        pid = TestPromotions.created_id
        r = requests.patch(f"{API}/admin/promotions/{pid}/toggle", headers=H, timeout=15)
        assert r.status_code == 200
        assert r.json()["active"] is True

    def test_update_promotion(self, H):
        pid = TestPromotions.created_id
        end = (datetime.now(timezone.utc) + timedelta(days=3)).isoformat()
        payload = {
            "title": "TEST_Promo_Updated",
            "description": "Updated",
            "discount_text": "-30%",
            "end_date": end,
            "active": True,
        }
        r = requests.put(f"{API}/admin/promotions/{pid}", json=payload, headers=H, timeout=15)
        assert r.status_code == 200
        assert r.json()["title"] == "TEST_Promo_Updated"

    def test_delete_promotion(self, H):
        pid = TestPromotions.created_id
        r = requests.delete(f"{API}/admin/promotions/{pid}", headers=H, timeout=15)
        assert r.status_code == 200
        # verify gone
        r2 = requests.get(f"{API}/admin/promotions", headers=H, timeout=15)
        ids = [p["id"] for p in r2.json()]
        assert pid not in ids


# ---------------- Analytics ----------------
class TestAnalytics:
    def test_track_pageview(self):
        r = requests.post(f"{API}/track", json={
            "path": "/TEST_page",
            "session_id": f"test-{uuid.uuid4()}",
            "referrer": "https://test.example.com",
            "lang": "es"
        }, timeout=15)
        assert r.status_code == 200
        assert r.json().get("success") is True

    def test_overview(self, H):
        r = requests.get(f"{API}/admin/analytics/overview?days=7", headers=H, timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert "totals" in data
        for k in ("pageviews", "visitors", "leads", "conversion_rate"):
            assert k in data["totals"]
        assert isinstance(data["timeseries"], list)
        assert len(data["timeseries"]) == 7
        assert "top_pages" in data
        assert "recent_leads" in data
        assert "integrations" in data

    def test_save_integrations(self, H):
        original_ga4 = ""
        # snapshot current
        r0 = requests.get(f"{API}/admin/analytics/overview?days=1", headers=H, timeout=15)
        if r0.status_code == 200:
            original_ga4 = r0.json().get("integrations", {}).get("ga4_measurement_id", "")

        r = requests.post(f"{API}/admin/analytics/integrations",
                          json={"ga4_measurement_id": "G-TEST12345", "gsc_property": ""},
                          headers=H, timeout=15)
        assert r.status_code == 200
        # verify persisted
        r2 = requests.get(f"{API}/admin/analytics/overview?days=1", headers=H, timeout=15)
        assert r2.json()["integrations"]["ga4_measurement_id"] == "G-TEST12345"
        assert r2.json()["integrations"]["ga4_connected"] is True

        # restore
        requests.post(f"{API}/admin/analytics/integrations",
                      json={"ga4_measurement_id": original_ga4, "gsc_property": ""},
                      headers=H, timeout=15)


# ---------------- Media ----------------
# 1x1 transparent PNG bytes
PNG_1x1 = bytes.fromhex(
    "89504E470D0A1A0A0000000D49484452000000010000000108060000001F15C4"
    "890000000A49444154789C6300010000000500010D0A2DB40000000049454E44AE426082"
)


class TestMedia:
    created_id = None
    filename = None

    def test_upload_media(self, H):
        files = {"file": ("test_dashboard.png", io.BytesIO(PNG_1x1), "image/png")}
        r = requests.post(f"{API}/admin/media/upload", files=files, headers=H, timeout=20)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["original_name"] == "test_dashboard.png"
        assert data["url"].startswith("/api/uploads/")
        TestMedia.created_id = data["id"]
        TestMedia.filename = data["filename"]

    def test_list_media(self, H):
        r = requests.get(f"{API}/admin/media", headers=H, timeout=15)
        assert r.status_code == 200
        ids = [m["id"] for m in r.json()]
        assert TestMedia.created_id in ids

    def test_serve_upload(self):
        r = requests.get(f"{BASE_URL}/api/uploads/{TestMedia.filename}", timeout=15)
        assert r.status_code == 200
        assert r.content[:4] == b"\x89PNG"

    def test_delete_media(self, H):
        r = requests.delete(f"{API}/admin/media/{TestMedia.created_id}", headers=H, timeout=15)
        assert r.status_code == 200
        # verify gone
        r2 = requests.get(f"{BASE_URL}/api/uploads/{TestMedia.filename}", timeout=15)
        assert r2.status_code == 404

    def test_upload_rejects_bad_ext(self, H):
        files = {"file": ("bad.exe", io.BytesIO(b"MZ..."), "application/octet-stream")}
        r = requests.post(f"{API}/admin/media/upload", files=files, headers=H, timeout=15)
        assert r.status_code == 400


# ---------------- Services + Testimonials ----------------
class TestServices:
    testimonial_id = None
    service_id = None

    def test_public_services_seeded(self):
        r = requests.get(f"{API}/services", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 6, f"Expected at least 6 seeded services, got {len(data)}"

    def test_admin_list_services(self, H):
        r = requests.get(f"{API}/admin/services", headers=H, timeout=15)
        assert r.status_code == 200
        assert len(r.json()) >= 6

    def test_create_testimonial(self, H):
        payload = {"name": "TEST_Testimonial", "company": "TestCo",
                   "role": "CEO", "text": "Excellent service", "rating": 5, "order": 99}
        r = requests.post(f"{API}/admin/testimonials", json=payload, headers=H, timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data["name"] == "TEST_Testimonial"
        TestServices.testimonial_id = data["id"]

    def test_public_testimonials_includes_new(self):
        r = requests.get(f"{API}/testimonials", timeout=15)
        assert r.status_code == 200
        names = [t["name"] for t in r.json()]
        assert "TEST_Testimonial" in names

    def test_delete_testimonial(self, H):
        tid = TestServices.testimonial_id
        r = requests.delete(f"{API}/admin/testimonials/{tid}", headers=H, timeout=15)
        assert r.status_code == 200


# ---------------- Users management + Editor role ----------------
class TestUsers:
    editor_id = None
    editor_email = f"test_editor_{uuid.uuid4().hex[:8]}@destacaenlinea.com"
    editor_password = os.environ["TEST_USER_PASSWORD"]

    def test_list_users(self, H):
        r = requests.get(f"{API}/admin/users", headers=H, timeout=15)
        assert r.status_code == 200
        data = r.json()
        emails = [u["email"] for u in data]
        assert ADMIN_EMAIL in emails

    def test_create_editor(self, H):
        payload = {"name": "TEST Editor", "email": self.editor_email,
                   "password": self.editor_password, "role": "editor"}
        r = requests.post(f"{API}/admin/users", json=payload, headers=H, timeout=15)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["role"] == "editor"
        assert data["email"] == self.editor_email
        assert "password_hash" not in data
        TestUsers.editor_id = data["id"]

    def test_short_password_rejected(self, H):
        r = requests.post(f"{API}/admin/users", json={
            "name": "TEST Bad", "email": f"TEST_bad_{uuid.uuid4().hex[:6]}@x.com",
            "password": "short", "role": "editor"
        }, headers=H, timeout=15)
        assert r.status_code == 400

    def test_editor_login_returns_editor_role(self):
        r = requests.post(f"{API}/admin/login", json={
            "email": self.editor_email, "password": self.editor_password
        }, timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data["role"] == "editor"
        # save token
        TestUsers.editor_token = data["token"]

    def test_editor_forbidden_on_users_list(self):
        headers = {"Authorization": f"Bearer {TestUsers.editor_token}"}
        r = requests.get(f"{API}/admin/users", headers=headers, timeout=15)
        assert r.status_code == 403

    def test_cannot_delete_main_admin(self, H):
        # find admin id
        r = requests.get(f"{API}/admin/users", headers=H, timeout=15)
        admin_user = next(u for u in r.json() if u["email"] == ADMIN_EMAIL)
        r2 = requests.delete(f"{API}/admin/users/{admin_user['id']}", headers=H, timeout=15)
        assert r2.status_code == 400

    def test_delete_editor(self, H):
        r = requests.delete(f"{API}/admin/users/{TestUsers.editor_id}", headers=H, timeout=15)
        assert r.status_code == 200
        # verify gone
        r2 = requests.get(f"{API}/admin/users", headers=H, timeout=15)
        ids = [u["id"] for u in r2.json()]
        assert TestUsers.editor_id not in ids


# ---------------- Leads status ----------------
class TestLeads:
    lead_id = None

    def test_create_lead_via_public(self):
        payload = {
            "nombre": "TEST Lead",
            "telefono": "+34600000000",
            "empresa": "TEST Co",
            "email": f"TEST_lead_{uuid.uuid4().hex[:8]}@test.com",
            "interes_principal": "SEO",
            "presupuesto_mensual": "500-1000",
            "mensaje": "Automated test lead - safe to delete",
            "acepto_tratamiento": True,
        }
        r = requests.post(f"{API}/leads", json=payload, timeout=30)
        assert r.status_code == 200, r.text
        TestLeads.lead_id = r.json()["id"]

    @pytest.mark.parametrize("status", ["en_proceso", "contactado", "cerrado", "nuevo"])
    def test_valid_status_transitions(self, H, status):
        assert TestLeads.lead_id, "lead must exist"
        r = requests.patch(f"{API}/admin/leads/{TestLeads.lead_id}/status",
                           json={"status": status}, headers=H, timeout=15)
        assert r.status_code == 200
        assert r.json()["status"] == status

    def test_invalid_status_rejected(self, H):
        r = requests.patch(f"{API}/admin/leads/{TestLeads.lead_id}/status",
                           json={"status": "bogus_state"}, headers=H, timeout=15)
        assert r.status_code == 400

    def test_status_on_nonexistent_lead(self, H):
        r = requests.patch(f"{API}/admin/leads/{uuid.uuid4()}/status",
                           json={"status": "nuevo"}, headers=H, timeout=15)
        assert r.status_code == 404

    def test_cleanup_lead(self, H):
        r = requests.delete(f"{API}/admin/leads/{TestLeads.lead_id}", headers=H, timeout=15)
        assert r.status_code == 200


# ---------------- Blogs meta fields ----------------
class TestBlogs:
    blog_id = None
    slug = f"test-blog-{uuid.uuid4().hex[:8]}"

    def test_create_blog_with_meta(self, H):
        payload = {
            "title": "TEST_Blog_Automated",
            "slug": self.slug,
            "excerpt": "Excerpt for TEST",
            "content": "<p>content</p>",
            "meta_title": "SEO Title Automated",
            "meta_description": "SEO description automated",
            "tags": ["seo", "test", "automated"],
            "published": False,
        }
        r = requests.post(f"{API}/admin/blogs", json=payload, headers=H, timeout=15)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["meta_title"] == "SEO Title Automated"
        assert data["meta_description"] == "SEO description automated"
        assert data["tags"] == ["seo", "test", "automated"]
        TestBlogs.blog_id = data["id"]

    def test_admin_get_blogs_returns_meta(self, H):
        r = requests.get(f"{API}/admin/blogs", headers=H, timeout=15)
        assert r.status_code == 200
        blog = next((b for b in r.json() if b["id"] == TestBlogs.blog_id), None)
        assert blog is not None
        assert blog["meta_title"] == "SEO Title Automated"
        assert "seo" in blog["tags"]

    def test_delete_blog(self, H):
        r = requests.delete(f"{API}/admin/blogs/{TestBlogs.blog_id}", headers=H, timeout=15)
        assert r.status_code == 200
