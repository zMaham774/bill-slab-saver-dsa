import os
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[2]
DATABASE_PATH = Path(os.getenv("DATABASE_PATH", BACKEND_DIR / "bill_slab_saver.db"))
SESSION_COOKIE = "bss_session"
SESSION_SECONDS = 60 * 60 * 24 * 7
# Set COOKIE_SECURE=1 once the site is served over HTTPS.
COOKIE_SECURE = os.getenv("COOKIE_SECURE") == "1"
