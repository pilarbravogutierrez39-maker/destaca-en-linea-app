# B2B Client Portal + Stripe checkout tests (BYOK live mode: no card entry)
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://lead-convert-13.preview.emergentagent.com").rstrip("/")
ADMIN_EMAIL = "admin@destacaenlinea.com"
ADMIN_PASSWORD = "Destaca131131*%"


@pytest.fixture(scope="module")
def unique_email():
    return f"testco+{uuid.uuid4().hex[:8]}@example.com"


@pytest.fixture(scope="module")
def register_payload(unique_email):
    return {
        "razon_social": "TEST_Acme Global SL",
        "tax_id": "B12345678",
        "address": {
            "street": "Calle Mayor 1",
            "city": "Madrid",
            "postal_code": "28001",
            "country": "ES",
        },
        "contact_name": "TEST QA",
        "email": unique_email,
        "password": "secret123",
    }


@pytest.fixture(scope="module")
def registered(register_payload):
    r = requests.post(f"{BASE_URL}/api/portal/register", json=register_payload, timeout=30)
    assert r.status_code == 200, r.text
    return r.json()


@pytest.fixture(scope="module")
def client_token(registered):
    return registered["token"]


@pytest.fixture(scope="module")
def admin_token():
    r = requests.post(f"{BASE_URL}/api/admin/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=30)
    assert r.status_code == 200, r.text
    return r.json()["token"]


# ----------------- Registration -----------------

def test_register_returns_token_and_client(registered, register_payload):
    assert registered.get("success") is True
    assert isinstance(registered.get("token"), str) and len(registered["token"]) > 10
    c = registered["client"]
    assert c["email"] == register_payload["email"].lower()
    assert c["razon_social"] == register_payload["razon_social"]
    assert c["tax_id"] == register_payload["tax_id"]
    assert "password_hash" not in c
    assert c["address"]["postal_code"] == "28001"


def test_duplicate_registration_returns_409(register_payload):
    r = requests.post(f"{BASE_URL}/api/portal/register", json=register_payload, timeout=30)
    assert r.status_code == 409
    body = r.json()
    # Spanish error message
    detail = body.get("detail", "")
    assert "correo" in detail.lower() or "cuenta" in detail.lower()


# ----------------- Login -----------------

def test_login_success(register_payload):
    r = requests.post(f"{BASE_URL}/api/portal/login", json={
        "email": register_payload["email"],
        "password": register_payload["password"],
    }, timeout=30)
    assert r.status_code == 200
    data = r.json()
    assert data["success"] is True
    assert data["client"]["email"] == register_payload["email"].lower()


def test_login_wrong_password(register_payload):
    r = requests.post(f"{BASE_URL}/api/portal/login", json={
        "email": register_payload["email"],
        "password": "wrong-password",
    }, timeout=30)
    assert r.status_code == 401


# ----------------- Me + Auth -----------------

def test_me_with_token(client_token, register_payload):
    r = requests.get(f"{BASE_URL}/api/portal/me", headers={"Authorization": f"Bearer {client_token}"}, timeout=30)
    assert r.status_code == 200
    data = r.json()
    assert data["email"] == register_payload["email"].lower()
    assert "password_hash" not in data


def test_me_without_token():
    r = requests.get(f"{BASE_URL}/api/portal/me", timeout=30)
    assert r.status_code == 401


def test_me_with_invalid_token():
    r = requests.get(f"{BASE_URL}/api/portal/me", headers={"Authorization": "Bearer abc.def.ghi"}, timeout=30)
    assert r.status_code == 401


# ----------------- Projects (seed of 2) -----------------

@pytest.fixture(scope="module")
def projects(client_token):
    r = requests.get(f"{BASE_URL}/api/portal/projects", headers={"Authorization": f"Bearer {client_token}"}, timeout=30)
    assert r.status_code == 200, r.text
    return r.json()


def test_projects_auto_seeded_two_pending(projects):
    assert isinstance(projects, list)
    assert len(projects) == 2
    for p in projects:
        assert p["payment_status"] == "pending"
        assert p["deposit_amount"] > 0


def test_projects_requires_auth():
    r = requests.get(f"{BASE_URL}/api/portal/projects", timeout=30)
    assert r.status_code == 401


# ----------------- Scope isolation -----------------

def test_admin_token_rejected_on_portal_me(admin_token):
    r = requests.get(f"{BASE_URL}/api/portal/me", headers={"Authorization": f"Bearer {admin_token}"}, timeout=30)
    assert r.status_code == 403


def test_client_token_rejected_on_admin_me(client_token):
    r = requests.get(f"{BASE_URL}/api/admin/me", headers={"Authorization": f"Bearer {client_token}"}, timeout=30)
    assert r.status_code in (401, 403)


# ----------------- Stripe checkout (LIVE: no card completion) -----------------

@pytest.fixture(scope="module")
def deposit_session(client_token, projects):
    pid = projects[0]["id"]
    r = requests.post(
        f"{BASE_URL}/api/portal/checkout/deposit",
        headers={"Authorization": f"Bearer {client_token}"},
        json={"project_id": pid, "origin_url": "https://example.com"},
        timeout=60,
    )
    assert r.status_code == 200, r.text
    return r.json()


def test_deposit_checkout_returns_valid_url(deposit_session):
    assert deposit_session["checkout_url"].startswith("https://checkout.stripe.com")
    assert deposit_session["session_id"].startswith("cs_")


def test_subscription_checkout_returns_valid_url(client_token, projects):
    pid = projects[1]["id"]
    r = requests.post(
        f"{BASE_URL}/api/portal/checkout/subscription",
        headers={"Authorization": f"Bearer {client_token}"},
        json={"project_id": pid, "origin_url": "https://example.com"},
        timeout=60,
    )
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["checkout_url"].startswith("https://checkout.stripe.com")
    assert data["session_id"].startswith("cs_")


def test_payment_status_pending(client_token, deposit_session):
    sid = deposit_session["session_id"]
    r = requests.get(
        f"{BASE_URL}/api/portal/payments/status/{sid}",
        headers={"Authorization": f"Bearer {client_token}"},
        timeout=30,
    )
    assert r.status_code == 200
    data = r.json()
    assert data["session_id"] == sid
    assert data["type"] == "deposit"
    assert data["payment_status"] == "pending"
