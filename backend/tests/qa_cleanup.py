# Cleanup of QA data created during iteration 12 marketing tests
import os, re, requests
import conftest  # noqa
from pymongo import MongoClient
db = MongoClient(os.environ["MONGO_URL"])[os.environ["DB_NAME"]]
B = os.environ["REACT_APP_BACKEND_URL"].rstrip("/") + "/api"
tok = requests.post(f"{B}/admin/login", json={"email": os.environ["ADMIN_EMAIL"], "password": os.environ["ADMIN_PASSWORD"]}).json()["token"]
H = {"Authorization": f"Bearer {tok}"}
for c in db.marketing_campaigns.find({"name": {"$regex": "^(QA UI campaign|QA [0-9a-f]{6})"}}, {"id": 1, "name": 1}):
    print("del campaign", c["name"], requests.delete(f"{B}/admin/marketing/campaigns/{c['id']}", headers=H).status_code)
rx = re.compile(r"^delivered\+(pt[123]|lead|cli|resp|ui|uic)[0-9a-f]{5,6}@resend\.dev$")
for cl in list(db.clients.find({}, {"id": 1, "email": 1})):
    if rx.match(cl.get("email", "")):
        print("del client", cl["email"], requests.delete(f"{B}/admin/clients/{cl['id']}", headers=H).status_code)
print("leads", db.leads.delete_many({"email": {"$regex": rx.pattern}}).deleted_count)
print("contacts", db.marketing_contacts.delete_many({"email": {"$regex": rx.pattern}}).deleted_count)
print("editors", db.users.delete_many({"email": {"$regex": "^test_mkt_editor_"}}).deleted_count)
print("remaining contacts:", [c["email"] for c in db.marketing_contacts.find({}, {"email": 1})])
