from app.db.database import connect


def list_all(user_id):
    with connect() as db:
        rows = db.execute("SELECT month, units, amount FROM bills WHERE user_id = ?", (user_id,))
        return [dict(row) for row in rows]


def save(user_id, month, units, amount):
    """Add a month's bill, or correct it if that month is already saved."""
    with connect() as db:
        db.execute("INSERT OR REPLACE INTO bills VALUES (?, ?, ?, ?)", (user_id, month, units, amount))


def remove(user_id, month):
    with connect() as db:
        db.execute("DELETE FROM bills WHERE user_id = ? AND month = ?", (user_id, month))