# Client portal: Emergent Google sign-in (session exchange, signup completion) + regression of password register/login
import os
import uuid
import datetime as d

import jwt
import pytest
import requests
from pymongo import MongoClient

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api/portal"
SECRET = os.environ["JWT_SECRET"]

_mongo = MongoClient(os.environ["MONGO_URL"])[os.environ["DB_NAME"]]
CREATED_EMAILS = []


def _email(label):
    e = f"delivered+gt{label}{uuid.uuid4().hex[:6]}@resend.dev"
    CREATED_EMAILS.append(e)
    return e


def forge(email, name="Google Test", scope="google_signup", minutes=30):
    now = d.datetime.now(d.timezone.utc)
    return jwt.encode({"scope": scope, "email": email, "name": name, "google_id": "g-" + email,
                       "iat": now, "exp": now + d.timedelta(minutes=minutes)}, SECRET, algorithm="HS256")


ADDR = {"street": "C. Test 1", "city": "Madrid", "postal_code": "28001", "country": "España"}


@pytest.fixture(scope="module", autouse=True)
def cleanup():
    yield
    for e in CREATED_EMAILS:
        c = _mongo.clients.find_one({"email": e})
        if c:
            _mongo.projects.delete_many({"client_id": c["id"]})
            _mongo.clients.delete_one({"id": c["id"]})
        _mongo.marketing_contacts.delete_many({"email": e})


# Session exchange
class TestGoogleSession:
    def test_invalid_session_401(self):
        r = requests.post(f"{API}/google/session", json={"session_id": "invalid-session-123"})
        assert r.status_code == 401
        assert "Google" in r.json()["detail"]

    def test_short_session_422(self):
        r = requests.post(f"{API}/google/session", json={"session_id": "x"})
        assert r.status_code == 422


# Signup completion
class TestGoogleComplete:
    def test_individual_ok_and_me(self):
        email = _email("ind")
        r = requests.post(f"{API}/google/complete", json={"signup_token": forge(email), "account_type": "individual",
                                                          "full_name": "TEST_Ana Google", "phone": "600111222"})
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["success"] is True and data["token"]
        assert data["client"]["account_type"] == "individual"
        assert data["client"]["email"] == email
        me = requests.get(f"{API}/me", headers={"Authorization": f"Bearer {data['token']}"})
        assert me.status_code == 200
        assert me.json()["account_type"] == "individual"
        assert me.json()["name"] == "TEST_Ana Google"
        db_doc = _mongo.clients.find_one({"email": email})
        assert db_doc["password_hash"] is None and db_doc["auth_provider"] == "google"
        assert _mongo.marketing_contacts.find_one({"email": email}) is not None
        # reused email
        r2 = requests.post(f"{API}/google/complete", json={"signup_token": forge(email), "account_type": "individual",
                                                           "full_name": "TEST_Ana Google"})
        assert r2.status_code == 409
        # password login on google-only account -> 401 not 500
        lr = requests.post(f"{API}/login", json={"email": email, "password": "whatever123"})
        assert lr.status_code == 401

    def test_business_missing_fields_422(self):
        email = _email("bizbad")
        r = requests.post(f"{API}/google/complete", json={"signup_token": forge(email), "account_type": "business",
                                                          "full_name": "TEST_Bob"})
        assert r.status_code == 422
        r = requests.post(f"{API}/google/complete", json={"signup_token": forge(email), "account_type": "business",
                                                          "full_name": "TEST_Bob", "razon_social": "TEST_SL",
                                                          "tax_id": "B1", "address": ADDR})
        assert r.status_code == 422
        assert _mongo.clients.find_one({"email": email}) is None

    def test_business_ok(self):
        email = _email("biz")
        r = requests.post(f"{API}/google/complete", json={"signup_token": forge(email), "account_type": "business",
                                                          "full_name": "TEST_Bob", "razon_social": "TEST_Google SL",
                                                          "tax_id": "B12345678", "address": ADDR})
        assert r.status_code == 200, r.text
        c = r.json()["client"]
        assert c["account_type"] == "business" and c["razon_social"] == "TEST_Google SL"
        assert c["contact_name"] == "TEST_Bob" and c["address"]["city"] == "Madrid"
        me = requests.get(f"{API}/me", headers={"Authorization": f"Bearer {r.json()['token']}"})
        assert me.json()["razon_social"] == "TEST_Google SL"

    def test_expired_token_401(self):
        email = _email("exp")
        r = requests.post(f"{API}/google/complete", json={"signup_token": forge(email, minutes=-5),
                                                          "account_type": "individual", "full_name": "TEST_X"})
        assert r.status_code == 401

    def test_wrong_scope_401(self):
        email = _email("scope")
        r = requests.post(f"{API}/google/complete", json={"signup_token": forge(email, scope="client"),
                                                          "account_type": "individual", "full_name": "TEST_X"})
        assert r.status_code == 401

    def test_garbage_token_401(self):
        r = requests.post(f"{API}/google/complete", json={"signup_token": "abc.def.ghi",
                                                          "account_type": "individual", "full_name": "TEST_X"})
        assert r.status_code == 401

    def test_signup_token_not_usable_as_portal_token(self):
        email = _email("misuse")
        me = requests.get(f"{API}/me", headers={"Authorization": f"Bearer {forge(email)}"})
        assert me.status_code in (401, 403)


# Regression: password register/login after refactor
class TestPasswordRegression:
    def test_register_business_and_login(self):
        email = _email("pwbiz")
        r = requests.post(f"{API}/register", json={"razon_social": "TEST_Pw SL", "tax_id": "B999", "address": ADDR,
                                                   "contact_name": "TEST_Pw", "email": email, "password": "secret123"})
        assert r.status_code == 200, r.text
        assert r.json()["client"]["account_type"] == "business"
        assert _mongo.marketing_contacts.find_one({"email": email}) is not None
        lr = requests.post(f"{API}/login", json={"email": email, "password": "secret123"})
        assert lr.status_code == 200 and lr.json()["client"]["razon_social"] == "TEST_Pw SL"
        assert requests.post(f"{API}/register", json={"razon_social": "TEST_Pw SL", "tax_id": "B999", "address": ADDR,
                                                      "contact_name": "TEST_Pw", "email": email,
                                                      "password": "secret123"}).status_code == 409

    def test_register_individual_and_login(self):
        email = _email("pwind")
        r = requests.post(f"{API}/register/individual", json={"full_name": "TEST_Ind", "email": email,
                                                              "password": "secret123", "phone": "600"})
        assert r.status_code == 200, r.text
        assert r.json()["client"]["account_type"] == "individual"
        lr = requests.post(f"{API}/login", json={"email": email, "password": "secret123"})
        assert lr.status_code == 200 and lr.json()["client"]["name"] == "TEST_Ind"
