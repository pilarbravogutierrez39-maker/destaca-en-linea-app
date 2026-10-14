"""Backend tests for admin client management (edit/delete cascade) + business maintenance."""
import os
import uuid
import time
import pytest
import requests
from pathlib import Path
from dotenv import dotenv_values

# Load BASE_URL from frontend/.env for public routing
_env = dotenv_values(Path(__file__).parent.parent.parent / "frontend" / ".env")
BASE_URL = (_env.get("REACT_APP_BACKEND_URL") or os.environ.get("REACT_APP_BACKEND_URL", "")).rstrip("/")

ADMIN_EMAIL = os.environ["ADMIN_EMAIL"]
ADMIN_PASSWORD = os.environ["ADMIN_PASSWORD"]


def _rand():
    return uuid.uuid4().hex[:8]


@pytest.fixture(scope="module")
def admin_token():
    r = requests.post(f"{BASE_URL}/api/admin/login",
                      json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=15)
    assert r.status_code == 200, r.text
    return r.json()["token"]


@pytest.fixture(scope="module")
def admin_h(admin_token):
    return {"Authorization": f"Bearer {admin_token}"}


def _register_business():
    email = f"TEST_biz_{_rand()}@example.com"
    payload = {
        "razon_social": f"TEST Biz {_rand()}",
        "tax_id": f"B{_rand().upper()}",
        "address": {"street": "Calle 1", "city": "Madrid", "postal_code": "28001", "country": "ES"},
        "contact_name": "Test Contact",
        "email": email,
        "password": os.environ["TEST_USER_PASSWORD"],
    }
    r = requests.post(f"{BASE_URL}/api/portal/register", json=payload, timeout=15)
    assert r.status_code in (200, 201), r.text
    body = r.json()
    return body["client"], body["token"], email


def _register_individual():
    email = f"TEST_ind_{_rand()}@example.com"
    payload = {"full_name": "Test Ind", "email": email, "password": os.environ["TEST_USER_PASSWORD"]}
    r = requests.post(f"{BASE_URL}/api/portal/register/individual", json=payload, timeout=15)
    assert r.status_code in (200, 201), r.text
    body = r.json()
    return body["client"], body["token"], email


# ------------------ Admin clients list ------------------

class TestAdminClientsList:
    def test_unauthorized(self):
        r = requests.get(f"{BASE_URL}/api/admin/clients", timeout=15)
        assert r.status_code in (401, 403)

    def test_list_returns_clients(self, admin_h):
        r = requests.get(f"{BASE_URL}/api/admin/clients", headers=admin_h, timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        for c in data:
            assert "id" in c and "email" in c
            assert "account_type" in c
            assert "project_count" in c
            assert isinstance(c["project_count"], int)
            assert "password_hash" not in c


# ------------------ Admin edit client ------------------

class TestAdminEditClient:
    def test_edit_business_email(self, admin_h):
        c, _, _ = _register_business()
        new_email = f"test_biz_updated_{_rand()}@example.com"
        r = requests.put(f"{BASE_URL}/api/admin/clients/{c['id']}",
                         headers=admin_h, json={"email": new_email, "phone": "+34999888777"}, timeout=15)
        assert r.status_code == 200, r.text
        assert r.json()["email"] == new_email
        assert r.json()["phone"] == "+34999888777"

        # GET verify
        r2 = requests.get(f"{BASE_URL}/api/admin/clients", headers=admin_h, timeout=15)
        assert any(x["id"] == c["id"] and x["email"] == new_email for x in r2.json())

    def test_duplicate_email_409(self, admin_h):
        c1, _, e1 = _register_business()
        c2, _, _ = _register_business()
        r = requests.put(f"{BASE_URL}/api/admin/clients/{c2['id']}",
                         headers=admin_h, json={"email": e1}, timeout=15)
        assert r.status_code == 409, r.text

    def test_edit_individual_name(self, admin_h):
        c, _, _ = _register_individual()
        r = requests.put(f"{BASE_URL}/api/admin/clients/{c['id']}",
                         headers=admin_h, json={"name": "New Name"}, timeout=15)
        assert r.status_code == 200
        assert r.json()["name"] == "New Name"

    def test_edit_nonexistent(self, admin_h):
        r = requests.put(f"{BASE_URL}/api/admin/clients/nonexistent-id-xyz",
                         headers=admin_h, json={"email": f"x_{_rand()}@example.com"}, timeout=15)
        assert r.status_code == 404


# ------------------ Admin delete client ------------------

class TestAdminDeleteClient:
    def test_delete_cascades_projects_and_login_fails(self, admin_h):
        c, token, email = _register_business()

        # Create a project via admin
        pr = requests.post(f"{BASE_URL}/api/admin/projects", headers=admin_h,
                           json={"client_id": c["id"], "name": "TEST Proj", "total_amount": 1000, "deposit_amount": 300},
                           timeout=15)
        assert pr.status_code in (200, 201), pr.text
        project_id = pr.json()["id"]

        # Delete client
        d = requests.delete(f"{BASE_URL}/api/admin/clients/{c['id']}", headers=admin_h, timeout=15)
        assert d.status_code == 200, d.text
        assert d.json().get("success") is True

        # Verify login fails
        lr = requests.post(f"{BASE_URL}/api/portal/login",
                           json={"email": email, "password": os.environ["TEST_USER_PASSWORD"]}, timeout=15)
        assert lr.status_code == 401

        # Verify project no longer in admin projects list
        pl = requests.get(f"{BASE_URL}/api/admin/projects", headers=admin_h, timeout=15)
        assert pl.status_code == 200
        assert not any(p["id"] == project_id for p in pl.json())

    def test_delete_nonexistent(self, admin_h):
        r = requests.delete(f"{BASE_URL}/api/admin/clients/doesnotexist", headers=admin_h, timeout=15)
        assert r.status_code == 404


# ------------------ Business maintenance ------------------

class TestBusinessMaintenance:
    def test_business_maintenance_status_and_checkout(self):
        c, token, _ = _register_business()
        h = {"Authorization": f"Bearer {token}"}
        # status
        r = requests.get(f"{BASE_URL}/api/portal/maintenance", headers=h, timeout=15)
        assert r.status_code == 200
        assert r.json().get("status") in ("none", None) or r.json().get("status") == "none"

        # checkout
        co = requests.post(f"{BASE_URL}/api/portal/checkout/maintenance", headers=h,
                          json={"origin_url": "https://example.com"}, timeout=30)
        assert co.status_code == 200, co.text
        body = co.json()
        assert body.get("checkout_url", "").startswith("https://checkout.stripe.com/")
        assert body.get("session_id", "").startswith("cs_")


# ------------------ Regression ------------------

class TestRegression:
    def test_individual_register_and_maintenance(self):
        c, token, _ = _register_individual()
        h = {"Authorization": f"Bearer {token}"}
        co = requests.post(f"{BASE_URL}/api/portal/checkout/maintenance", headers=h,
                          json={"origin_url": "https://example.com"}, timeout=30)
        assert co.status_code == 200, co.text
        assert co.json()["checkout_url"].startswith("https://checkout.stripe.com/")

    def test_business_deposit_flow(self, admin_h):
        c, token, _ = _register_business()
        h = {"Authorization": f"Bearer {token}"}
        pr = requests.post(f"{BASE_URL}/api/admin/projects", headers=admin_h,
                           json={"client_id": c["id"], "name": "TEST DepProj",
                                 "total_amount": 2000, "deposit_amount": 600}, timeout=15)
        assert pr.status_code in (200, 201)
        pid = pr.json()["id"]
        co = requests.post(f"{BASE_URL}/api/portal/checkout/deposit", headers=h,
                          json={"project_id": pid, "origin_url": "https://example.com", "percentage": 30}, timeout=30)
        assert co.status_code == 200, co.text
        assert co.json()["checkout_url"].startswith("https://checkout.stripe.com/")
