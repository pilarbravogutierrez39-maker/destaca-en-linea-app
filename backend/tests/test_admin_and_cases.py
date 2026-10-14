"""Backend tests for Destaca en Línea: Admin auth, leads, success cases."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://lead-convert-13.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"

ADMIN_EMAIL = os.environ["ADMIN_EMAIL"]
ADMIN_PASSWORD = os.environ["ADMIN_PASSWORD"]


@pytest.fixture(scope="module")
def admin_token():
    r = requests.post(f"{API}/admin/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=15)
    assert r.status_code == 200, f"Admin login failed: {r.status_code} {r.text}"
    data = r.json()
    assert data.get("success") is True
    assert isinstance(data.get("token"), str) and len(data["token"]) > 0
    return data["token"]


@pytest.fixture(scope="module")
def auth_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}"}


# ---------- API root health ----------
class TestHealth:
    def test_root(self):
        r = requests.get(f"{API}/health", timeout=15)
        assert r.status_code == 200
        assert r.json().get("status") == "healthy"


# ---------- Admin auth ----------
class TestAdminAuth:
    def test_login_invalid(self):
        r = requests.post(f"{API}/admin/login", json={"email": ADMIN_EMAIL, "password": "wrong"}, timeout=15)
        assert r.status_code == 401

    def test_login_valid(self, admin_token):
        assert admin_token

    def test_protected_route_no_auth(self):
        r = requests.get(f"{API}/admin/leads", timeout=15)
        assert r.status_code == 401

    def test_protected_route_bad_token(self):
        r = requests.get(f"{API}/admin/leads", headers={"Authorization": "Bearer invalid_token_xyz"}, timeout=15)
        assert r.status_code == 401


# ---------- Public success cases ----------
class TestPublicSuccessCases:
    def test_get_public_success_cases(self):
        r = requests.get(f"{API}/success-cases", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        # Seeded data should exist
        assert len(data) >= 1
        first = data[0]
        for key in ["id", "title", "category", "location", "url", "description", "results"]:
            assert key in first, f"Missing {key} in success case"
        assert isinstance(first["results"], list)


# ---------- Admin leads ----------
class TestAdminLeads:
    def test_list_leads(self, auth_headers):
        r = requests.get(f"{API}/admin/leads", headers=auth_headers, timeout=15)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_list_chatbot_leads(self, auth_headers):
        r = requests.get(f"{API}/admin/chatbot-leads", headers=auth_headers, timeout=15)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_delete_nonexistent_lead(self, auth_headers):
        r = requests.delete(f"{API}/admin/leads/{uuid.uuid4()}", headers=auth_headers, timeout=15)
        assert r.status_code == 404


# ---------- Admin success cases CRUD ----------
class TestAdminSuccessCasesCRUD:
    created_id = None

    def test_admin_list_success_cases(self, auth_headers):
        r = requests.get(f"{API}/admin/success-cases", headers=auth_headers, timeout=15)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_create_success_case(self, auth_headers):
        payload = {
            "title": "TEST_Case_Pytest",
            "category": "Test Category",
            "location": "Test City",
            "url": "https://example.com",
            "description": "TEST case created by automated tests",
            "results": ["Result A", "Result B"],
            "image_url": "https://example.com/img.png"
        }
        r = requests.post(f"{API}/admin/success-cases", json=payload, headers=auth_headers, timeout=15)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["title"] == payload["title"]
        assert data["results"] == payload["results"]
        assert "id" in data
        TestAdminSuccessCasesCRUD.created_id = data["id"]

        # Verify via public GET
        r2 = requests.get(f"{API}/success-cases", timeout=15)
        assert r2.status_code == 200
        ids = [c["id"] for c in r2.json()]
        assert data["id"] in ids

    def test_update_success_case(self, auth_headers):
        cid = TestAdminSuccessCasesCRUD.created_id
        assert cid, "Create test must run first"
        r = requests.put(
            f"{API}/admin/success-cases/{cid}",
            json={"title": "TEST_Case_Updated"},
            headers=auth_headers,
            timeout=15,
        )
        assert r.status_code == 200, r.text
        assert r.json()["title"] == "TEST_Case_Updated"

    def test_delete_success_case(self, auth_headers):
        cid = TestAdminSuccessCasesCRUD.created_id
        assert cid
        r = requests.delete(f"{API}/admin/success-cases/{cid}", headers=auth_headers, timeout=15)
        assert r.status_code == 200
        # Verify gone
        r2 = requests.get(f"{API}/success-cases", timeout=15)
        ids = [c["id"] for c in r2.json()]
        assert cid not in ids

    def test_update_nonexistent(self, auth_headers):
        r = requests.put(
            f"{API}/admin/success-cases/{uuid.uuid4()}",
            json={"title": "x"},
            headers=auth_headers,
            timeout=15,
        )
        assert r.status_code == 404


# ---------- Chatbot (may have quota errors) ----------
class TestChatbot:
    def test_chat_endpoint(self):
        r = requests.post(
            f"{API}/chat",
            json={"message": "Hola", "session_id": f"test-{uuid.uuid4()}"},
            timeout=30,
        )
        # 200 if quota OK, 500 if Gemini quota exceeded (acceptable per request)
        assert r.status_code in (200, 500), r.text
        if r.status_code == 200:
            assert "response" in r.json()
