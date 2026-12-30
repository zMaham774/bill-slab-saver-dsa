import json

from app.db.database import connect


def load(user_id):
    """Return the user's saved Solar form, or None if nothing is saved."""
    with connect() as db:
        row = db.execute("SELECT data FROM wiring WHERE user_id = ?", (user_id,)).fetchone()
    return json.loads(row["data"]) if row else None


def save(user_id, form):
    with connect() as db:
        db.execute("INSERT OR REPLACE INTO wiring VALUES (?, ?)", (user_id, json.dumps(form)))