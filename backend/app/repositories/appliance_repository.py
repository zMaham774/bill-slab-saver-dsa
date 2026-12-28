from app.db.database import connect

FIELDS = ("name", "watts", "hours", "importance", "start_hour", "quantity", "days")
COLUMNS = ", ".join(FIELDS)
MARKS = ", ".join("?" for _ in FIELDS)
DEFAULT_LIMIT = 200


def get_limit(user_id):
    with connect() as db:
        row = db.execute("SELECT monthly_units FROM limits WHERE user_id = ?", (user_id,)).fetchone()
    return row["monthly_units"] if row else DEFAULT_LIMIT


def set_limit(user_id, monthly_units):
    with connect() as db:
        db.execute("INSERT OR REPLACE INTO limits VALUES (?, ?)", (user_id, monthly_units))


def list_all(user_id):
    with connect() as db:
        rows = db.execute("SELECT * FROM appliances WHERE user_id = ? ORDER BY id", (user_id,))
        return [dict(row) for row in rows]


def add(user_id, data):
    with connect() as db:
        db.execute(
            f"INSERT INTO appliances (user_id, {COLUMNS}) VALUES (?, {MARKS})",
            (user_id, *(data[field] for field in FIELDS)),
        )


def update(user_id, appliance_id, data):
    changes = ", ".join(f"{field} = ?" for field in FIELDS)
    with connect() as db:
        db.execute(
            f"UPDATE appliances SET {changes} WHERE id = ? AND user_id = ?",
            (*(data[field] for field in FIELDS), appliance_id, user_id),
        )


def remove(user_id, appliance_id):
    with connect() as db:
        db.execute("DELETE FROM appliances WHERE id = ? AND user_id = ?", (appliance_id, user_id))


def restore(user_id, monthly_units, appliances):
    """Put back an earlier limit and appliance list (used by Undo)."""
    with connect() as db:
        db.execute("INSERT OR REPLACE INTO limits VALUES (?, ?)", (user_id, monthly_units))
        db.execute("DELETE FROM appliances WHERE user_id = ?", (user_id,))
        for item in appliances:
            db.execute(
                f"INSERT INTO appliances (id, user_id, {COLUMNS}) VALUES (?, ?, {MARKS})",
                (item["id"], user_id, *(item[field] for field in FIELDS)),
            )