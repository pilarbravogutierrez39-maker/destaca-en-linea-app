# QA helper: prepares tokens for frontend Google-callback simulation (prints JSON). Use `cleanup <emails...>` to remove.
import os, sys, json, uuid, datetime as d
import jwt, requests
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv('/app/backend/.env'); load_dotenv('/app/frontend/.env')
API = os.environ['REACT_APP_BACKEND_URL'].rstrip('/') + '/api/portal'
db = MongoClient(os.environ['MONGO_URL'])[os.environ['DB_NAME']]


def forge(email, name):
    now = d.datetime.now(d.timezone.utc)
    return jwt.encode({"scope": "google_signup", "email": email, "name": name, "google_id": "g1",
                       "iat": now, "exp": now + d.timedelta(minutes=30)}, os.environ["JWT_SECRET"], algorithm="HS256")


if len(sys.argv) > 1 and sys.argv[1] == 'cleanup':
    for e in sys.argv[2:]:
        c = db.clients.find_one({"email": e})
        if c:
            db.projects.delete_many({"client_id": c["id"]}); db.clients.delete_one({"id": c["id"]})
        db.marketing_contacts.delete_many({"email": e})
        print("cleaned", e)
    sys.exit(0)

s = uuid.uuid4().hex[:5]
li_email = f"delivered+gtfeli{s}@resend.dev"
r = requests.post(f"{API}/register/individual", json={"full_name": "TEST_FE Logged", "email": li_email, "password": "secret123"})
out = {"li_email": li_email, "li_token": r.json()["token"], "li_client": r.json()["client"],
       "ind_email": f"delivered+gtest2i{s}@resend.dev", "biz_email": f"delivered+gtest2b{s}@resend.dev"}
out["ind_token"] = forge(out["ind_email"], "Ana Google")
out["biz_token"] = forge(out["biz_email"], "Ana Google")
print(json.dumps(out))
