import time

from app.db.database import connect


def add(token_hash, user_id, lifetime):
    with connect() as db:
        db.execute("DELETE FROM sessions WHERE expires_at <= ?", (int(time.time()),))
        db.execute("INSERT INTO sessions VALUES (?, ?, ?)", (token_hash, user_id, int(time.time()) + lifetime))


def find_user(token_hash):
    with connect() as db:
        row = db.execute(
            "SELECT users.id, users.name, users.email FROM sessions "
            "JOIN users ON users.id = sessions.user_id "
            "WHERE token_hash = ? AND expires_at > ?",
            (token_hash, int(time.time())),
        ).fetchone()
    return dict(row) if row else None


def remove(token_hash):
    with connect() as db:
        db.execute("DELETE FROM sessions WHERE token_hash = ?", (token_hash,))
