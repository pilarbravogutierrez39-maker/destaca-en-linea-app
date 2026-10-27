# Marketing module: contacts DB (CRUD/import/export/template/sync), campaigns (draft/preview/test/send/report),
# public tracking (open/click/unsubscribe) and SEO sitemap. Only @resend.dev recipients are used.
import io
import os
import time
import uuid

import pytest
import requests
from openpyxl import Workbook, load_workbook

BASE_URL = os.environ["REACT_APP_BACKEND_URL"].rstrip("/")
API = f"{BASE_URL}/api"
M = f"{API}/admin/marketing"
RUN = uuid.uuid4().hex[:6]
TAG = f"qa-pytest-{RUN}"
E1 = f"delivered+pt1{RUN}@resend.dev"
E2 = f"delivered+pt2{RUN}@resend.dev"
E3 = f"delivered+pt3{RUN}@resend.dev"
XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
STATE = {}


@pytest.fixture(scope="module")
def H():
    r = requests.post(f"{API}/admin/login", json={"email": os.environ["ADMIN_EMAIL"],
                                                   "password": os.environ["ADMIN_PASSWORD"]}, timeout=20)
    if r.status_code != 200:
        pytest.skip(f"admin login failed {r.status_code}")
    h = {"Authorization": f"Bearer {r.json()['token']}"}
    yield h
    # cleanup
    for cid in STATE.get("campaigns", []):
        requests.post(f"{M}/campaigns/{cid}/pause", headers=h, timeout=15)
        requests.delete(f"{M}/campaigns/{cid}", headers=h, timeout=15)
    r = requests.get(f"{M}/contacts", params={"search": RUN, "limit": 200}, headers=h, timeout=15)
    for c in r.json().get("items", []):
        requests.delete(f"{M}/contacts/{c['id']}", headers=h, timeout=15)
    for uid in STATE.get("users", []):
        requests.delete(f"{API}/admin/users/{uid}", headers=h, timeout=15)
    for lid in STATE.get("leads", []):
        requests.delete(f"{API}/admin/leads/{lid}", headers=h, timeout=15)
    for clid in STATE.get("clients", []):
        requests.delete(f"{API}/admin/clients/{clid}", headers=h, timeout=15)


def _find(H, email):
    r = requests.get(f"{M}/contacts", params={"search": email, "limit": 5}, headers=H, timeout=15)
    items = [c for c in r.json()["items"] if c["email"] == email]
    return items[0] if items else None


# --- Auth guard ---
class TestAuthGuard:
    def test_no_token_401(self):
        for path in ["/contacts", "/campaigns", "/contacts/template"]:
            assert requests.get(f"{M}{path}", timeout=15).status_code == 401

    def test_editor_403(self, H):
        email = f"test_mkt_editor_{RUN}@destacaenlinea.com"
        pw = os.environ["TEST_USER_PASSWORD"]
        r = requests.post(f"{API}/admin/users", json={"name": "TEST Ed", "email": email, "password": pw, "role": "editor"},
                          headers=H, timeout=15)
        assert r.status_code == 200, r.text
        STATE.setdefault("users", []).append(r.json()["id"])
        tok = requests.post(f"{API}/admin/login", json={"email": email, "password": pw}, timeout=15).json()["token"]
        assert requests.get(f"{M}/contacts", headers={"Authorization": f"Bearer {tok}"}, timeout=15).status_code == 403


# --- Contacts ---
class TestContacts:
    def test_template(self, H):
        r = requests.get(f"{M}/contacts/template", headers=H, timeout=15)
        assert r.status_code == 200 and XLSX in r.headers["content-type"]
        wb = load_workbook(io.BytesIO(r.content))
        assert wb.sheetnames == ["Contactos", "Instrucciones"]
        rows = list(wb["Contactos"].iter_rows(values_only=True))
        assert list(rows[0]) == ["email", "nombre", "empresa", "telefono", "etiquetas"]
        assert len(rows) == 4

    def test_crud_and_duplicate(self, H):
        r = requests.post(f"{M}/contacts", json={"email": E1, "nombre": "Uno", "tags": [TAG, "X"]}, headers=H, timeout=15)
        assert r.status_code == 200, r.text
        c = r.json()
        assert c["email"] == E1 and c["subscribed"] is True and sorted(c["tags"]) == sorted([TAG, "x"])
        assert "unsub_token" not in c
        assert requests.post(f"{M}/contacts", json={"email": E1.upper()}, headers=H, timeout=15).status_code == 409
        r = requests.put(f"{M}/contacts/{c['id']}", json={"email": E1, "nombre": "Uno Edit", "empresa": "ACME", "tags": [TAG]},
                         headers=H, timeout=15)
        assert r.status_code == 200 and r.json()["nombre"] == "Uno Edit"
        got = _find(H, E1)
        assert got["empresa"] == "ACME" and got["tags"] == [TAG]
        r = requests.post(f"{M}/contacts", json={"email": E3, "tags": [TAG]}, headers=H, timeout=15)
        cid3 = r.json()["id"]
        assert requests.delete(f"{M}/contacts/{cid3}", headers=H, timeout=15).status_code == 200
        assert requests.delete(f"{M}/contacts/{cid3}", headers=H, timeout=15).status_code == 404
        assert requests.put(f"{M}/contacts/nope", json={"email": E3}, headers=H, timeout=15).status_code == 404

    def test_import_xlsx(self, H):
        wb = Workbook()
        ws = wb.active
        ws.append(["Correo", "Nombre", "Empresa", "Teléfono", "Etiquetas"])
        ws.append([E2, "Dos", "Emp2", "+34 600", TAG])
        ws.append([E1, "Uno Import", "", "", "imp"])
        ws.append(["not-an-email", "Bad", "", "", ""])
        buf = io.BytesIO()
        wb.save(buf)
        r = requests.post(f"{M}/contacts/import", files={"file": ("c.xlsx", buf.getvalue(), XLSX)},
                          data={"tags": "extra-tag"}, headers=H, timeout=30)
        assert r.status_code == 200, r.text
        d = r.json()
        assert (d["created"], d["updated"], d["invalid"], d["total_rows"]) == (1, 1, 1, 3), d
        assert d["errors"][0]["row"] == 4 and d["errors"][0]["email"] == "not-an-email"
        c1 = _find(H, E1)
        assert c1["nombre"] == "Uno Import" and "imp" in c1["tags"] and "extra-tag" in c1["tags"] and TAG in c1["tags"]

    def test_import_csv_semicolon(self, H):
        csv_text = f"email;nombre;etiquetas\n{E3};Tres;{TAG}, csvtag\n"
        r = requests.post(f"{M}/contacts/import", files={"file": ("c.csv", csv_text.encode(), "text/csv")}, headers=H, timeout=30)
        assert r.status_code == 200 and r.json()["created"] == 1, r.text
        c3 = _find(H, E3)
        assert c3["nombre"] == "Tres" and "csvtag" in c3["tags"]

    def test_import_bad(self, H):
        r = requests.post(f"{M}/contacts/import", files={"file": ("c.xls", b"abc", "application/vnd.ms-excel")}, headers=H, timeout=15)
        assert r.status_code == 400
        r = requests.post(f"{M}/contacts/import", files={"file": ("c.csv", b"name,phone\na,b\n", "text/csv")}, headers=H, timeout=15)
        assert r.status_code == 400

    def test_list_filters_and_export(self, H):
        r = requests.get(f"{M}/contacts", params={"tag": TAG, "status": "subscribed"}, headers=H, timeout=15)
        d = r.json()
        assert d["total"] == 3 and TAG in d["tags"] and set(d["summary"]) == {"total", "subscribed", "unsubscribed"}
        r = requests.get(f"{M}/contacts", params={"tag": TAG, "page": 2, "limit": 2}, headers=H, timeout=15)
        assert len(r.json()["items"]) == 1
        r = requests.get(f"{M}/contacts", params={"tag": TAG, "status": "unsubscribed"}, headers=H, timeout=15)
        assert r.json()["total"] == 0
        r = requests.get(f"{M}/contacts/export", headers=H, timeout=30)
        assert r.status_code == 200 and XLSX in r.headers["content-type"]
        rows = list(load_workbook(io.BytesIO(r.content)).active.iter_rows(values_only=True))
        assert rows[0][0] == "email" and any(row[0] == E1 for row in rows)


# --- Auto contact on lead / portal registration ---
class TestAutoUpsert:
    def test_lead_creates_contact(self, H):
        email = f"delivered+lead{RUN}@resend.dev"
        r = requests.post(f"{API}/leads", json={"nombre": "Lead QA", "telefono": "600", "empresa": "LeadCo", "email": email,
                                                "interes_principal": "seo", "mensaje": "test", "acepto_tratamiento": True}, timeout=20)
        assert r.status_code == 200, r.text
        STATE.setdefault("leads", []).append(r.json()["id"])
        c = _find(H, email)
        assert c and "lead" in c["tags"] and "interes-seo" in c["tags"] and c["source"] == "lead"

    def test_individual_register_creates_contact(self, H):
        email = f"delivered+cli{RUN}@resend.dev"
        r = requests.post(f"{API}/portal/register/individual", json={"full_name": "Cli QA", "email": email,
                                                                    "password": os.environ["TEST_USER_PASSWORD"], "phone": "611"}, timeout=20)
        assert r.status_code == 200, r.text
        STATE.setdefault("clients", []).append(r.json()["client"]["id"])
        c = _find(H, email)
        assert c and set(["cliente", "particular"]) <= set(c["tags"])


# --- Campaigns ---
def _camp(**kw):
    d = {"name": f"QA {RUN}", "subject": "Hola {{nombre}}", "preheader": "pre", "title": "Hola {{nombre}}",
         "body_html": "<p>Hola {{nombre}}, mira <a href=\"https://example.com/a\">esto</a></p>", "image_url": "",
         "button_text": "Ver", "button_url": "https://destacaenlinea.com/servicios/email-marketing", "audience_tags": [TAG]}
    d.update(kw)
    return d


class TestCampaigns:
    def test_preview_and_audience(self, H):
        r = requests.post(f"{M}/campaigns/preview", params={"base_url": BASE_URL}, json=_camp(), headers=H, timeout=15)
        assert r.status_code == 200
        html = r.json()["html"]
        assert "María" in html and "{{nombre}}" not in html and "date de baja" in html
        r = requests.get(f"{M}/campaigns/audience-count", params={"tags": TAG}, headers=H, timeout=15)
        assert r.json()["count"] == 3

    def test_create_update_duplicate(self, H):
        r = requests.post(f"{M}/campaigns", json=_camp(), headers=H, timeout=15)
        assert r.status_code == 200 and r.json()["status"] == "draft"
        cid = r.json()["id"]
        STATE.setdefault("campaigns", []).append(cid)
        STATE["cid"] = cid
        r = requests.put(f"{M}/campaigns/{cid}", json=_camp(name=f"QA {RUN} edit"), headers=H, timeout=15)
        assert r.status_code == 200 and r.json()["name"].endswith("edit")
        r = requests.post(f"{M}/campaigns/{cid}/duplicate", headers=H, timeout=15)
        assert r.status_code == 200 and r.json()["name"].endswith("(copia)") and r.json()["status"] == "draft"
        STATE["campaigns"].append(r.json()["id"])
        assert requests.post(f"{M}/campaigns", json=_camp(name=""), headers=H, timeout=15).status_code == 422

    def test_send_test(self, H):
        r = requests.post(f"{M}/campaigns/{STATE['cid']}/test", json={"email": E1, "base_url": BASE_URL}, headers=H, timeout=30)
        assert r.status_code == 200, r.text
        r = requests.post(f"{M}/campaigns/{STATE['cid']}/test", json={"email": E1, "base_url": "nope"}, headers=H, timeout=30)
        assert r.status_code == 400

    def test_send_campaign_and_report(self, H):
        cid = STATE["cid"]
        r = requests.post(f"{M}/campaigns/{cid}/send", json={"base_url": BASE_URL}, headers=H, timeout=30)
        assert r.status_code == 200, r.text
        assert requests.post(f"{M}/campaigns/{cid}/send", json={"base_url": BASE_URL}, headers=H, timeout=15).status_code == 409
        assert requests.put(f"{M}/campaigns/{cid}", json=_camp(), headers=H, timeout=15).status_code == 409
        c = None
        for _ in range(30):
            c = requests.get(f"{M}/campaigns/{cid}", headers=H, timeout=15).json()
            if c["status"] == "sent":
                break
            time.sleep(1)
        assert c["status"] == "sent", c
        assert c["stats"]["total"] == 3 and c["stats"]["sent"] == 3, c["stats"]
        assert len(c["link_clicks"]) == 2

    def test_tracking_and_unsubscribe(self, H):
        cid = STATE["cid"]
        rec = requests.get(f"{M}/campaigns/{cid}/recipients", headers=H, timeout=15).json()
        assert rec["total"] == 3
        sid = rec["items"][0]["id"]
        r = requests.get(f"{API}/marketing/o/{sid}.gif", timeout=15)
        assert r.status_code == 200 and r.headers["content-type"] == "image/gif"
        r = requests.get(f"{API}/marketing/c/{sid}/1", allow_redirects=False, timeout=15)
        assert r.status_code == 302 and "destacaenlinea.com" in r.headers["location"]
        r = requests.get(f"{API}/marketing/c/{sid}/99", allow_redirects=False, timeout=15)
        assert r.status_code == 302 and r.headers["location"].rstrip("/") == "https://destacaenlinea.com"
        c = requests.get(f"{M}/campaigns/{cid}", headers=H, timeout=15).json()
        assert c["stats"]["opened"] == 1 and c["stats"]["clicked"] == 1 and c["link_clicks"][1]["clicks"] == 1
        assert requests.get(f"{M}/campaigns/{cid}/recipients", params={"filter": "clicked"}, headers=H, timeout=15).json()["total"] == 1
        # unsubscribe requires token: read it from mongo-free path -> export does not include token; use mongo directly
        from pymongo import MongoClient
        db = MongoClient(os.environ["MONGO_URL"])[os.environ["DB_NAME"]]
        email = rec["items"][0]["email"]
        tok = db.marketing_contacts.find_one({"email": email})["unsub_token"]
        r = requests.get(f"{API}/marketing/unsubscribe", params={"t": tok, "s": sid}, timeout=15)
        assert "Confirmar baja" in r.text
        r = requests.post(f"{API}/marketing/unsubscribe", params={"t": tok, "s": sid}, timeout=15)
        assert r.status_code == 200 and "Baja confirmada" in r.text
        assert "Ya estás dado de baja" in requests.get(f"{API}/marketing/unsubscribe", params={"t": tok}, timeout=15).text
        assert "Enlace no válido" in requests.get(f"{API}/marketing/unsubscribe", params={"t": "bad"}, timeout=15).text
        c = requests.get(f"{M}/campaigns/{cid}", headers=H, timeout=15).json()
        assert c["stats"]["unsubscribed"] == 1
        assert requests.get(f"{M}/campaigns/audience-count", params={"tags": TAG}, headers=H, timeout=15).json()["count"] == 2
        # lead re-submission never re-subscribes
        requests.post(f"{API}/leads", json={"nombre": "x", "email": email, "acepto_tratamiento": True}, timeout=15)
        assert _find(H, email)["subscribed"] is False

    def test_pause_and_delete(self, H):
        cid = STATE["cid"]
        assert requests.post(f"{M}/campaigns/{cid}/pause", headers=H, timeout=15).status_code == 409
        assert requests.delete(f"{M}/campaigns/{cid}", headers=H, timeout=15).status_code == 200
        assert requests.get(f"{M}/campaigns/{cid}", headers=H, timeout=15).status_code == 404


# --- SEO ---
class TestSeo:
    def test_sitemap(self):
        r = requests.get(f"{API}/sitemap.xml", timeout=15)
        assert r.status_code == 200 and "xml" in r.headers["content-type"]
        assert r.text.count("<url>") >= 10 and "https://destacaenlinea.com/servicios/google-ads" in r.text
