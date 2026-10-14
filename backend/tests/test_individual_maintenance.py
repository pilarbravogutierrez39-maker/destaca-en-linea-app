# Iteration 7: Individual account type + maintenance + webhook signature
import os
import uuid
import pytest
import requests
from pathlib import Path
from dotenv import dotenv_values

_fe_env = dotenv_values(Path(__file__).resolve().parents[2] / "frontend" / ".env")
BASE_URL = (os.environ.get("REACT_APP_BACKEND_URL") or _fe_env.get("REACT_APP_BACKEND_URL") or "").rstrip("/")
assert BASE_URL, "REACT_APP_BACKEND_URL not set"
ADMIN_EMAIL = os.environ["ADMIN_EMAIL"]
ADMIN_PASSWORD = os.environ["ADMIN_PASSWORD"]
DEMO_EMAIL = "demo.cliente@example.com"
DEMO_PASSWORD = os.environ.get("DEMO_CLIENT_PASSWORD")
TIMEOUT = 30


def _auth(tok):
    return {"Authorization": f"Bearer {tok}"}


# ---------- Fixtures ----------
@pytest.fixture(scope="module")
def ind_email():
    return f"testind+{uuid.uuid4().hex[:8]}@example.com"


@pytest.fixture(scope="module")
def ind_payload(ind_email):
    return {"full_name": "TEST Individual", "email": ind_email,
            "password": os.environ["TEST_USER_PASSWORD"], "phone": "+34600111222"}


@pytest.fixture(scope="module")
def ind_registered(ind_payload):
    r = requests.post(f"{BASE_URL}/api/portal/register/individual",
                      json=ind_payload, timeout=TIMEOUT)
    assert r.status_code == 200, r.text
    return r.json()


@pytest.fixture(scope="module")
def ind_token(ind_registered):
    return ind_registered["token"]


@pytest.fixture(scope="module")
def admin_token():
    r = requests.post(f"{BASE_URL}/api/admin/login",
                      json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=TIMEOUT)
    assert r.status_code == 200, r.text
    return r.json()["token"]


# ---------- Individual registration ----------
def test_individual_register_returns_token(ind_registered, ind_payload):
    assert ind_registered.get("success") is True
    assert isinstance(ind_registered.get("token"), str)
    c = ind_registered["client"]
    assert c["account_type"] == "individual"
    assert c["email"] == ind_payload["email"].lower()
    assert c["name"] == ind_payload["full_name"]
    assert c.get("maintenance_status", "none") == "none"
    assert "password_hash" not in c


def test_individual_duplicate_409(ind_payload):
    r = requests.post(f"{BASE_URL}/api/portal/register/individual",
                      json=ind_payload, timeout=TIMEOUT)
    assert r.status_code == 409


def test_individual_me(ind_token, ind_payload):
    r = requests.get(f"{BASE_URL}/api/portal/me", headers=_auth(ind_token), timeout=TIMEOUT)
    assert r.status_code == 200
    data = r.json()
    assert data["account_type"] == "individual"
    assert data["name"] == ind_payload["full_name"]
    assert data["email"] == ind_payload["email"].lower()


# ---------- Maintenance ----------
def test_maintenance_status_none_for_new(ind_token):
    r = requests.get(f"{BASE_URL}/api/portal/maintenance",
                     headers=_auth(ind_token), timeout=TIMEOUT)
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "none"
    assert data["subscription_id"] is None


def test_maintenance_checkout_creates_session(ind_token):
    r = requests.post(f"{BASE_URL}/api/portal/checkout/maintenance",
                      headers=_auth(ind_token),
                      json={"origin_url": "https://example.com"}, timeout=60)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["checkout_url"].startswith("https://checkout.stripe.com")
    assert data["session_id"].startswith("cs_")


# ---------- Business regression ----------
def test_business_demo_login_and_projects():
    if not DEMO_PASSWORD:
        pytest.skip("DEMO_CLIENT_PASSWORD not set")
    r = requests.post(f"{BASE_URL}/api/portal/login",
                      json={"email": DEMO_EMAIL, "password": DEMO_PASSWORD}, timeout=TIMEOUT)
    assert r.status_code == 200, r.text
    tok = r.json()["token"]
    me = requests.get(f"{BASE_URL}/api/portal/me", headers=_auth(tok), timeout=TIMEOUT)
    assert me.status_code == 200
    assert me.json().get("account_type", "business") == "business"
    p = requests.get(f"{BASE_URL}/api/portal/projects", headers=_auth(tok), timeout=TIMEOUT)
    assert p.status_code == 200
    assert isinstance(p.json(), list)


def test_business_register_and_deposit_flow(admin_token):
    email = f"testbiz+{uuid.uuid4().hex[:8]}@example.com"
    reg = requests.post(f"{BASE_URL}/api/portal/register", json={
        "razon_social": "TEST_BizSL", "tax_id": "B99999999",
        "address": {"street": "s", "city": "c", "postal_code": "1", "country": "ES"},
        "contact_name": "TEST", "email": email, "password": os.environ["TEST_USER_PASSWORD"],
    }, timeout=TIMEOUT)
    assert reg.status_code == 200, reg.text
    tok = reg.json()["token"]
    cid = reg.json()["client"]["id"]

    projects = requests.get(f"{BASE_URL}/api/portal/projects",
                            headers=_auth(tok), timeout=TIMEOUT).json()
    assert projects == []

    # Admin creates project
    proj = requests.post(f"{BASE_URL}/api/admin/projects", headers=_auth(admin_token), json={
        "client_id": cid, "name": "TEST_Iter7", "product_key": "custom",
        "total_amount": 1000, "deposit_amount": 300,
    }, timeout=TIMEOUT)
    assert proj.status_code == 200, proj.text
    pid = proj.json()["id"]

    # Client sees it
    lst = requests.get(f"{BASE_URL}/api/portal/projects",
                       headers=_auth(tok), timeout=TIMEOUT).json()
    assert any(x["id"] == pid for x in lst)

    # Deposit checkout
    dep = requests.post(f"{BASE_URL}/api/portal/checkout/deposit", headers=_auth(tok),
                        json={"project_id": pid, "origin_url": "https://example.com", "percentage": 30},
                        timeout=60)
    assert dep.status_code == 200, dep.text
    assert dep.json()["checkout_url"].startswith("https://checkout.stripe.com")

    # cleanup
    requests.delete(f"{BASE_URL}/api/admin/projects/{pid}",
                    headers=_auth(admin_token), timeout=TIMEOUT)


# ---------- Webhook signature ----------
def test_webhook_invalid_signature_returns_400():
    r = requests.post(f"{BASE_URL}/api/webhook/stripe",
                      data=b'{"type":"noop"}',
                      headers={"stripe-signature": "t=1,v1=bad", "Content-Type": "application/json"},
                      timeout=TIMEOUT)
    assert r.status_code == 400


def test_webhook_missing_signature_returns_400():
    r = requests.post(f"{BASE_URL}/api/webhook/stripe",
                      data=b'{"type":"noop"}',
                      headers={"Content-Type": "application/json"},
                      timeout=TIMEOUT)
    assert r.status_code == 400


# ---------- Scope isolation ----------
def test_admin_token_forbidden_on_portal(admin_token):
    r = requests.get(f"{BASE_URL}/api/portal/me", headers=_auth(admin_token), timeout=TIMEOUT)
    assert r.status_code == 403


def test_client_token_forbidden_on_admin(ind_token):
    r = requests.get(f"{BASE_URL}/api/admin/clients", headers=_auth(ind_token), timeout=TIMEOUT)
    assert r.status_code in (401, 403)
