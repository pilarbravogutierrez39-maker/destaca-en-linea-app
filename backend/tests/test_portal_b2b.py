# B2B Client Portal + Admin Projects CRUD + Flexible deposit + Invoices tests
# BYOK LIVE Stripe mode: no card entry, only session creation is verified.
import os
import uuid
import pytest
import requests

BASE_URL = (os.environ.get("REACT_APP_BACKEND_URL") or "https://lead-convert-13.preview.emergentagent.com").rstrip("/")
ADMIN_EMAIL = os.environ["ADMIN_EMAIL"]
ADMIN_PASSWORD = os.environ["ADMIN_PASSWORD"]
TIMEOUT = 30


# ----------------- Fixtures -----------------

@pytest.fixture(scope="module")
def unique_email():
    return f"testco+{uuid.uuid4().hex[:8]}@example.com"


@pytest.fixture(scope="module")
def register_payload(unique_email):
    return {
        "razon_social": "TEST_Acme Global SL",
        "tax_id": "B12345678",
        "address": {"street": "Calle Mayor 1", "city": "Madrid", "postal_code": "28001", "country": "ES"},
        "contact_name": "TEST QA",
        "email": unique_email,
        "password": os.environ["TEST_USER_PASSWORD"],
    }


@pytest.fixture(scope="module")
def registered(register_payload):
    r = requests.post(f"{BASE_URL}/api/portal/register", json=register_payload, timeout=TIMEOUT)
    assert r.status_code == 200, r.text
    return r.json()


@pytest.fixture(scope="module")
def client_token(registered):
    return registered["token"]


@pytest.fixture(scope="module")
def client_id(registered):
    return registered["client"]["id"]


@pytest.fixture(scope="module")
def admin_token():
    r = requests.post(f"{BASE_URL}/api/admin/login",
                      json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=TIMEOUT)
    assert r.status_code == 200, r.text
    return r.json()["token"]


def _auth(tok):
    return {"Authorization": f"Bearer {tok}"}


# ----------------- Registration / Login (regression) -----------------

def test_register_returns_token(registered, register_payload):
    assert registered.get("success") is True
    assert isinstance(registered.get("token"), str)
    assert registered["client"]["email"] == register_payload["email"].lower()
    assert "password_hash" not in registered["client"]


def test_duplicate_registration_409(register_payload):
    r = requests.post(f"{BASE_URL}/api/portal/register", json=register_payload, timeout=TIMEOUT)
    assert r.status_code == 409


def test_login_wrong_password(register_payload):
    r = requests.post(f"{BASE_URL}/api/portal/login",
                      json={"email": register_payload["email"], "password": "wrong"}, timeout=TIMEOUT)
    assert r.status_code == 401


# ----------------- Auto-seed REMOVED: fresh client has 0 projects -----------------

def test_new_client_has_zero_projects(client_token):
    r = requests.get(f"{BASE_URL}/api/portal/projects", headers=_auth(client_token), timeout=TIMEOUT)
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    assert len(data) == 0, f"Auto-seed should be removed but got {len(data)} projects"


def test_projects_requires_auth():
    r = requests.get(f"{BASE_URL}/api/portal/projects", timeout=TIMEOUT)
    assert r.status_code == 401


# ----------------- Scope isolation (both directions) -----------------

def test_admin_token_rejected_on_portal_me(admin_token):
    r = requests.get(f"{BASE_URL}/api/portal/me", headers=_auth(admin_token), timeout=TIMEOUT)
    assert r.status_code == 403


def test_client_token_rejected_on_admin_me(client_token):
    r = requests.get(f"{BASE_URL}/api/admin/me", headers=_auth(client_token), timeout=TIMEOUT)
    assert r.status_code in (401, 403)


def test_client_token_rejected_on_admin_clients(client_token):
    r = requests.get(f"{BASE_URL}/api/admin/clients", headers=_auth(client_token), timeout=TIMEOUT)
    assert r.status_code in (401, 403)


def test_admin_endpoints_require_auth():
    r = requests.get(f"{BASE_URL}/api/admin/clients", timeout=TIMEOUT)
    assert r.status_code in (401, 403)
    r2 = requests.post(f"{BASE_URL}/api/admin/projects",
                       json={"client_id": "x", "name": "y", "product_key": "custom",
                             "total_amount": 1, "deposit_amount": 0},
                       timeout=TIMEOUT)
    assert r2.status_code in (401, 403)


# ----------------- Admin: Clients list contains project_count -----------------

def test_admin_list_clients_has_project_count(admin_token, client_id):
    r = requests.get(f"{BASE_URL}/api/admin/clients", headers=_auth(admin_token), timeout=TIMEOUT)
    assert r.status_code == 200
    clients = r.json()
    assert isinstance(clients, list) and len(clients) > 0
    for c in clients:
        assert "project_count" in c
        assert "password_hash" not in c
    ours = [c for c in clients if c["id"] == client_id]
    assert len(ours) == 1
    assert ours[0]["project_count"] == 0


# ----------------- Admin projects CRUD -----------------

@pytest.fixture(scope="module")
def created_project(admin_token, client_id):
    payload = {
        "client_id": client_id,
        "name": "TEST_Web Corporativa",
        "description": "Desarrollo de sitio corporativo",
        "product_key": "custom_website",
        "total_amount": 3000.0,
        "deposit_amount": 900.0,
    }
    r = requests.post(f"{BASE_URL}/api/admin/projects", json=payload,
                      headers=_auth(admin_token), timeout=TIMEOUT)
    assert r.status_code == 200, r.text
    return r.json()


def test_admin_create_project(created_project, client_id):
    assert created_project["client_id"] == client_id
    assert created_project["name"] == "TEST_Web Corporativa"
    assert created_project["total_amount"] == 3000.0
    assert created_project["payment_status"] == "pending"
    assert created_project["amount_paid"] == 0.0
    assert "id" in created_project


def test_admin_create_project_bad_product(admin_token, client_id):
    r = requests.post(f"{BASE_URL}/api/admin/projects", json={
        "client_id": client_id, "name": "x", "product_key": "invalid",
        "total_amount": 100, "deposit_amount": 10,
    }, headers=_auth(admin_token), timeout=TIMEOUT)
    assert r.status_code == 400


def test_admin_create_project_bad_client(admin_token):
    r = requests.post(f"{BASE_URL}/api/admin/projects", json={
        "client_id": "does-not-exist", "name": "x", "product_key": "custom",
        "total_amount": 100, "deposit_amount": 10,
    }, headers=_auth(admin_token), timeout=TIMEOUT)
    assert r.status_code == 404


def test_admin_list_projects_includes_new(admin_token, created_project):
    r = requests.get(f"{BASE_URL}/api/admin/projects", headers=_auth(admin_token), timeout=TIMEOUT)
    assert r.status_code == 200
    ids = [p["id"] for p in r.json()]
    assert created_project["id"] in ids


def test_admin_update_project_partial(admin_token, created_project):
    r = requests.put(f"{BASE_URL}/api/admin/projects/{created_project['id']}",
                     json={"payment_status": "partial", "amount_paid": 900.0},
                     headers=_auth(admin_token), timeout=TIMEOUT)
    assert r.status_code == 200
    doc = r.json()
    assert doc["payment_status"] == "partial"
    assert doc["amount_paid"] == 900.0


def test_admin_update_project_bad_status(admin_token, created_project):
    r = requests.put(f"{BASE_URL}/api/admin/projects/{created_project['id']}",
                     json={"payment_status": "bogus"},
                     headers=_auth(admin_token), timeout=TIMEOUT)
    assert r.status_code == 400


def test_client_sees_project_after_admin_create(client_token, created_project):
    r = requests.get(f"{BASE_URL}/api/portal/projects", headers=_auth(client_token), timeout=TIMEOUT)
    assert r.status_code == 200
    projects = r.json()
    match = [p for p in projects if p["id"] == created_project["id"]]
    assert len(match) == 1
    p = match[0]
    # After partial update: amount_paid=900, remaining=2100
    assert p["amount_paid"] == 900.0
    assert p["amount_remaining"] == 2100.0
    assert p["payment_status"] == "partial"


# ----------------- Flexible deposit (30/50/100 %) -----------------

@pytest.mark.parametrize("pct,expected_charge", [
    (30, 900.0),   # 30% of 3000, remaining=2100 -> min(900,2100)=900
    (50, 1500.0),  # 50% of 3000 -> min(1500,2100)=1500
    (100, 2100.0), # 100% of 3000 -> min(3000,2100)=2100 (capped at remaining)
])
def test_flexible_deposit_percentages(client_token, created_project, pct, expected_charge):
    r = requests.post(f"{BASE_URL}/api/portal/checkout/deposit",
                      headers=_auth(client_token),
                      json={"project_id": created_project["id"], "origin_url": "https://example.com",
                            "percentage": pct},
                      timeout=60)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["checkout_url"].startswith("https://checkout.stripe.com")
    assert data["session_id"].startswith("cs_")


def test_deposit_invalid_percentage_400(client_token, created_project):
    r = requests.post(f"{BASE_URL}/api/portal/checkout/deposit",
                      headers=_auth(client_token),
                      json={"project_id": created_project["id"], "origin_url": "https://example.com",
                            "percentage": 42},
                      timeout=30)
    assert r.status_code == 400


def test_deposit_fully_paid_project_400(admin_token, client_token, client_id):
    # Create a project and mark fully paid via admin
    cp = requests.post(f"{BASE_URL}/api/admin/projects", json={
        "client_id": client_id, "name": "TEST_FullyPaid", "product_key": "custom",
        "total_amount": 500.0, "deposit_amount": 100.0,
    }, headers=_auth(admin_token), timeout=TIMEOUT).json()
    pid = cp["id"]
    requests.put(f"{BASE_URL}/api/admin/projects/{pid}",
                 json={"payment_status": "paid", "amount_paid": 500.0},
                 headers=_auth(admin_token), timeout=TIMEOUT)
    r = requests.post(f"{BASE_URL}/api/portal/checkout/deposit",
                      headers=_auth(client_token),
                      json={"project_id": pid, "origin_url": "https://example.com", "percentage": 30},
                      timeout=30)
    assert r.status_code == 400
    # cleanup
    requests.delete(f"{BASE_URL}/api/admin/projects/{pid}", headers=_auth(admin_token), timeout=TIMEOUT)


# ----------------- Subscription checkout -----------------

def test_subscription_checkout(client_token, created_project):
    r = requests.post(f"{BASE_URL}/api/portal/checkout/subscription",
                      headers=_auth(client_token),
                      json={"project_id": created_project["id"], "origin_url": "https://example.com"},
                      timeout=60)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["checkout_url"].startswith("https://checkout.stripe.com")
    assert data["session_id"].startswith("cs_")


# ----------------- Invoices -----------------

def test_invoices_requires_auth():
    r = requests.get(f"{BASE_URL}/api/portal/invoices", timeout=TIMEOUT)
    assert r.status_code == 401


def test_invoices_empty_when_no_paid_txn(client_token):
    r = requests.get(f"{BASE_URL}/api/portal/invoices", headers=_auth(client_token), timeout=TIMEOUT)
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    # No real payment completed in tests -> array should be empty
    assert data == []


# ----------------- Admin delete project (cleanup) -----------------

def test_admin_delete_project(admin_token, created_project):
    r = requests.delete(f"{BASE_URL}/api/admin/projects/{created_project['id']}",
                        headers=_auth(admin_token), timeout=TIMEOUT)
    assert r.status_code == 200
    # Verify gone: admin list no longer contains it
    r2 = requests.get(f"{BASE_URL}/api/admin/projects", headers=_auth(admin_token), timeout=TIMEOUT)
    ids = [p["id"] for p in r2.json()]
    assert created_project["id"] not in ids
    # Second delete -> 404
    r3 = requests.delete(f"{BASE_URL}/api/admin/projects/{created_project['id']}",
                         headers=_auth(admin_token), timeout=TIMEOUT)
    assert r3.status_code == 404
