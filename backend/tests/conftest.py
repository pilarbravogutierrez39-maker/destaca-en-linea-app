import os
import secrets
from pathlib import Path
from dotenv import dotenv_values

_ROOT = Path(__file__).resolve().parents[2]
for _env_file in (_ROOT / "backend" / ".env", _ROOT / "frontend" / ".env"):
    for _k, _v in dotenv_values(_env_file).items():
        if _v is not None:
            os.environ.setdefault(_k, _v)

# Throwaway password for accounts the tests create themselves
os.environ.setdefault("TEST_USER_PASSWORD", f"Qa-{secrets.token_urlsafe(12)}")
