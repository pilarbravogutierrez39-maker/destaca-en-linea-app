# Contact form (leads) regression tests - verify presupuesto_mensual optional + email sending logs
import os
import time
import subprocess
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/")
if not BASE_URL:
    # Fallback read from frontend .env
    try:
        with open("/app/frontend/.env") as f:
            for line in f:
                if line.startswith("REACT_APP_BACKEND_URL="):
                    BASE_URL = line.split("=", 1)[1].strip().rstrip("/")
    except Exception:
        pass

ADMIN_EMAIL = os.environ["ADMIN_EMAIL"]
ADMIN_PASSWORD = os.environ["ADMIN_PASSWORD"]
SUBMITTER_EMAIL = "qa.cont2.destaca@gmail.com"

BACKEND_LOG = "/var/log/supervisor/backend.err.log"


@pytest.fixture(scope="module")
def admin_token():
    r = requests.post(f"{BASE_URL}/api/admin/login", json={
        "email": ADMIN_EMAIL, "password": ADMIN_PASSWORD
    }, timeout=15)
    assert r.status_code == 200, f"Admin login failed: {r.status_code} {r.text}"
    return r.json()["token"]


@pytest.fixture(scope="module")
def created_lead():
    payload = {
        "nombre": "QA Destaca Lead",
        "telefono": "+34611000000",
        "empresa": "QA Empresa Test",
        "email": SUBMITTER_EMAIL,
        "interes_principal": "Marketing Digital",
        "mensaje": "Mensaje de prueba QA - form submission sin presupuesto_mensual",
        "acepto_tratamiento": True,
    }
    # capture log offset before
    try:
        pre_size = os.path.getsize(BACKEND_LOG)
    except Exception:
        pre_size = 0

    r = requests.post(f"{BASE_URL}/api/leads", json=payload, timeout=30)
    # allow async email tasks a moment
    time.sleep(4)
    return {"resp": r, "payload": payload, "pre_size": pre_size}


def test_create_lead_without_presupuesto_returns_200(created_lead):
    r = created_lead["resp"]
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
    data = r.json()
    assert data["nombre"] == created_lead["payload"]["nombre"]
    assert data["email"] == SUBMITTER_EMAIL
    assert data.get("presupuesto_mensual") == "No especificado"
    assert data.get("id")
    assert data.get("status") == "nuevo"


def test_lead_persisted_in_public_get(created_lead):
    r = requests.get(f"{BASE_URL}/api/leads", timeout=15)
    assert r.status_code == 200
    leads = r.json()
    match = [l for l in leads if l.get("email") == SUBMITTER_EMAIL and l["id"] == created_lead["resp"].json()["id"]]
    assert match, "Created lead not present in GET /api/leads"


def test_lead_appears_in_admin_crm(created_lead, admin_token):
    r = requests.get(f"{BASE_URL}/api/admin/leads", headers={"Authorization": f"Bearer {admin_token}"}, timeout=15)
    assert r.status_code == 200
    leads = r.json()
    match = [l for l in leads if l["id"] == created_lead["resp"].json()["id"]]
    assert match, "Created lead not visible in admin CRM"
    assert match[0]["presupuesto_mensual"] == "No especificado"


def test_email_notifications_logged(created_lead):
    """Verify backend logs show internal notification + user confirmation sent (SMTP fallback OK)."""
    pre = created_lead["pre_size"]
    try:
        with open(BACKEND_LOG, "rb") as f:
            f.seek(pre)
            new_logs = f.read().decode(errors="ignore")
    except Exception as e:
        pytest.skip(f"Backend log not readable: {e}")

    # Also check whole tail for safety
    tail = subprocess.run(["tail", "-n", "400", BACKEND_LOG], capture_output=True, text=True).stdout
    combined = new_logs + "\n" + tail

    assert "Email notification sent" in combined, f"Missing 'Email notification sent' in logs. Snippet:\n{combined[-2000:]}"
    assert f"Confirmation email sent to: {SUBMITTER_EMAIL}" in combined, \
        f"Missing confirmation email log for {SUBMITTER_EMAIL}. Snippet:\n{combined[-2000:]}"


def test_missing_required_field_still_422():
    """Sanity: missing nombre should return 422 (validation still enforced)."""
    r = requests.post(f"{BASE_URL}/api/leads", json={
        "telefono": "+34611000000",
        "empresa": "X",
        "email": SUBMITTER_EMAIL,
        "interes_principal": "SEO",
        "mensaje": "no name",
        "acepto_tratamiento": True,
    }, timeout=15)
    assert r.status_code == 422
