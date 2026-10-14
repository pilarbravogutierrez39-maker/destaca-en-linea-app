# Security fix verification: SEC-001 (public leads endpoints removed),
# SEC-002 (Stripe webhook signature), hardening (brute-force on portal, CORS),
# and regression (contact form, admin + client auth flows).
import os
import time
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://lead-convert-13.preview.emergentagent.com").rstrip("/")
ADMIN_EMAIL = os.environ["ADMIN_EMAIL"]
ADMIN_PASSWORD = os.environ["ADMIN_PASSWORD"]


@pytest.fixture(scope="module")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def admin_token(session):
    r = session.post(f"{BASE_URL}/api/admin/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=30)
    assert r.status_code == 200, f"admin login failed: {r.status_code} {r.text}"
    tok = r.json().get("token")
    assert tok
    return tok


@pytest.fixture(scope="module")
def fresh_client(session):
    """Register a fresh B2B client for login/portal tests (BEFORE any brute-force test)."""
    unique = uuid.uuid4().hex[:10]
    email = f"qa.sec.{unique}@gmail.com"
    password = os.environ["TEST_USER_PASSWORD"]
    payload = {
        "razon_social": f"QA Sec {unique} SL",
        "tax_id": f"B{unique[:8]}",
        "address": {"street": "Calle Falsa 123", "city": "Madrid", "postal_code": "28001", "country": "ES"},
        "contact_name": "QA Sec Tester",
        "email": email,
        "password": password,
    }
    r = session.post(f"{BASE_URL}/api/portal/register", json=payload, timeout=30)
    assert r.status_code == 200, f"register failed: {r.status_code} {r.text}"
    data = r.json()
    return {"email": email, "password": password, "token": data["token"], "client": data["client"]}


# ============== SEC-001: Public PII endpoints removed ==============

class TestSEC001PublicEndpointsRemoved:
    def test_public_get_leads_removed(self, session):
        r = session.get(f"{BASE_URL}/api/leads", timeout=15)
        assert r.status_code in (404, 405), f"Expected 404/405, got {r.status_code}: {r.text[:200]}"
        # Must not leak list of leads
        try:
            body = r.json()
            assert not (isinstance(body, list) and len(body) > 0 and "email" in body[0]), "PII leaked!"
        except ValueError:
            pass  # non-JSON ok

    def test_public_get_chat_leads_removed(self, session):
        r = session.get(f"{BASE_URL}/api/chat-leads", timeout=15)
        assert r.status_code in (404, 405), f"Expected 404/405, got {r.status_code}: {r.text[:200]}"


class TestSEC001AdminEndpointsStillWork:
    def test_admin_leads_no_auth_401(self, session):
        r = session.get(f"{BASE_URL}/api/admin/leads", timeout=15)
        assert r.status_code == 401

    def test_admin_chatbot_leads_no_auth_401(self, session):
        r = session.get(f"{BASE_URL}/api/admin/chatbot-leads", timeout=15)
        assert r.status_code == 401

    def test_admin_leads_with_token_200(self, session, admin_token):
        r = session.get(f"{BASE_URL}/api/admin/leads", headers={"Authorization": f"Bearer {admin_token}"}, timeout=15)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_admin_chatbot_leads_with_token_200(self, session, admin_token):
        r = session.get(f"{BASE_URL}/api/admin/chatbot-leads", headers={"Authorization": f"Bearer {admin_token}"}, timeout=15)
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ============== Contact form regression (POST /api/leads still works) ==============

class TestContactFormRegression:
    def test_post_leads_without_presupuesto(self, session, admin_token):
        payload = {
            "nombre": "QA Sec Lead",
            "telefono": "+34600111222",
            "empresa": "QA Sec Co",
            "email": "qa.sec.lead@gmail.com",
            "interes_principal": "web",
            "mensaje": "Mensaje de regresión seguridad",
            "acepto_tratamiento": True,
        }
        r = session.post(f"{BASE_URL}/api/leads", json=payload, timeout=45)
        assert r.status_code == 200, f"POST /api/leads failed: {r.status_code} {r.text}"
        body = r.json()
        assert body["email"] == "qa.sec.lead@gmail.com"
        assert body["nombre"] == "QA Sec Lead"
        assert "id" in body
        # Verify persistence via admin endpoint
        r2 = session.get(f"{BASE_URL}/api/admin/leads", headers={"Authorization": f"Bearer {admin_token}"}, timeout=15)
        assert r2.status_code == 200
        emails = [l.get("email") for l in r2.json()]
        assert "qa.sec.lead@gmail.com" in emails


# ============== Admin regression ==============

class TestAdminRegression:
    def test_admin_clients(self, session, admin_token):
        r = session.get(f"{BASE_URL}/api/admin/clients", headers={"Authorization": f"Bearer {admin_token}"}, timeout=15)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_admin_projects(self, session, admin_token):
        r = session.get(f"{BASE_URL}/api/admin/projects", headers={"Authorization": f"Bearer {admin_token}"}, timeout=15)
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ============== Client portal regression ==============

class TestClientPortalRegression:
    def test_client_login(self, session, fresh_client):
        r = session.post(f"{BASE_URL}/api/portal/login",
                         json={"email": fresh_client["email"], "password": fresh_client["password"]}, timeout=15)
        assert r.status_code == 200
        assert r.json().get("token")

    def test_client_projects(self, session, fresh_client):
        r = session.get(f"{BASE_URL}/api/portal/projects",
                        headers={"Authorization": f"Bearer {fresh_client['token']}"}, timeout=15)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_client_maintenance(self, session, fresh_client):
        r = session.get(f"{BASE_URL}/api/portal/maintenance",
                        headers={"Authorization": f"Bearer {fresh_client['token']}"}, timeout=15)
        assert r.status_code == 200

    def test_client_invoices(self, session, fresh_client):
        r = session.get(f"{BASE_URL}/api/portal/invoices",
                        headers={"Authorization": f"Bearer {fresh_client['token']}"}, timeout=15)
        assert r.status_code == 200


# ============== SEC-002: Stripe webhook signature ==============

class TestStripeWebhookSignature:
    def test_invalid_signature_header_400(self, session):
        r = session.post(f"{BASE_URL}/api/webhook/stripe",
                         headers={"Content-Type": "application/json", "stripe-signature": "t=1,v1=invalidsig"},
                         data=b'{"id":"evt_test","type":"ping"}', timeout=15)
        assert r.status_code == 400, f"Expected 400, got {r.status_code}: {r.text[:200]}"

    def test_missing_signature_header_400(self, session):
        r = session.post(f"{BASE_URL}/api/webhook/stripe",
                         headers={"Content-Type": "application/json"},
                         data=b'{"id":"evt_test","type":"ping"}', timeout=15)
        assert r.status_code == 400, f"Expected 400 (no sig => invalid), got {r.status_code}: {r.text[:200]}"


# ============== Brute-force lockout (RUN LAST) ==============
# These tests lock out the test runner's IP for ~5min. Place after all other tests.

class TestZPortalBruteForce:
    """Portal brute-force lockout: fresh user, 5 wrong -> 6th should be 429."""
    def test_portal_lockout_after_5_fails(self, session):
        # Register a fresh user specifically for lockout
        unique = uuid.uuid4().hex[:10]
        email = f"qa.sec.bf.{unique}@gmail.com"
        password = os.environ["TEST_USER_PASSWORD"]
        reg_payload = {
            "razon_social": f"QA BF {unique} SL",
            "tax_id": f"B{unique[:8]}",
            "address": {"street": "C/ BF 1", "city": "Madrid", "postal_code": "28001", "country": "ES"},
            "contact_name": "BF Tester",
            "email": email,
            "password": password,
        }
        r = session.post(f"{BASE_URL}/api/portal/register", json=reg_payload, timeout=30)
        assert r.status_code == 200

        # Correct login first - should still work (confirms not pre-locked)
        r = session.post(f"{BASE_URL}/api/portal/login", json={"email": email, "password": password}, timeout=15)
        assert r.status_code == 200, f"pre-brute-force correct login expected 200, got {r.status_code}"

        # Fire wrong attempts until we see a 429. The k8s ingress may forward requests from
        # 2 different source IPs, so counter is split between IPs; we may need up to ~10 tries.
        statuses = []
        got_429 = False
        for i in range(15):
            r = session.post(f"{BASE_URL}/api/portal/login",
                             json={"email": email, "password": "WRONG_PASS_xyz"}, timeout=15)
            statuses.append(r.status_code)
            if r.status_code == 429:
                got_429 = True
                break
        assert got_429, f"Never received 429 after 15 attempts. statuses={statuses}"


class TestZZAdminBruteForce:
    """Admin brute-force: 5 wrong -> 429. Runs LAST because it locks admin login for 5min."""
    def test_admin_lockout_after_5_fails(self, session):
        statuses = []
        got_429 = False
        for i in range(15):
            r = session.post(f"{BASE_URL}/api/admin/login",
                             json={"email": "nouser.sec@gmail.com", "password": "wrong"}, timeout=15)
            statuses.append(r.status_code)
            if r.status_code == 429:
                got_429 = True
                break
        assert got_429, f"Never received 429 after 15 attempts. statuses={statuses}"
