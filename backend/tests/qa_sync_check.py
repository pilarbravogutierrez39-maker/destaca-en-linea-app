# One-off: verify /contacts/sync, then remove contacts it created; also checks unsubscribe `s` reflection + sitemap blogs
import os, requests
from pymongo import MongoClient
import conftest  # noqa: loads env
B = os.environ["REACT_APP_BACKEND_URL"].rstrip("/") + "/api"
db = MongoClient(os.environ["MONGO_URL"])[os.environ["DB_NAME"]]
tok = requests.post(f"{B}/admin/login", json={"email": os.environ["ADMIN_EMAIL"], "password": os.environ["ADMIN_PASSWORD"]}).json()["token"]
H = {"Authorization": f"Bearer {tok}"}
before = {c["email"] for c in db.marketing_contacts.find({}, {"email": 1})}
r = requests.post(f"{B}/admin/marketing/contacts/sync", headers=H)
print("sync", r.status_code, r.json())
after = list(db.marketing_contacts.find({"email": {"$nin": list(before)}}, {"_id": 0, "email": 1, "tags": 1, "source": 1}))
print("new contacts:", len(after), after[:8])
print("leads", db.leads.count_documents({}), "chat_leads", db.chat_leads.count_documents({}), "clients", db.clients.count_documents({}))
r2 = requests.post(f"{B}/admin/marketing/contacts/sync", headers=H)
print("resync", r2.json())
res = db.marketing_contacts.delete_many({"email": {"$nin": list(before)}})
print("cleaned", res.deleted_count)
# XSS reflection check on unsubscribe confirm page
c = db.marketing_contacts.find_one({"subscribed": True, "email": {"$regex": "resend.dev$"}})
if c:
    t = requests.get(f"{B}/marketing/unsubscribe", params={"t": c["unsub_token"], "s": '"><script>alert(1)</script>'}).text
    print("XSS reflected:", "<script>alert(1)</script>" in t)
sm = requests.get(f"{B}/sitemap.xml").text
print("published blogs", db.blogs.count_documents({"published": True}), "blog urls", sm.count("/blog/"))
print("robots:", requests.get(os.environ["REACT_APP_BACKEND_URL"] + "/robots.txt").text[:600])
