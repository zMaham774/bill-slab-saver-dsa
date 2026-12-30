import sqlite3
from contextlib import contextmanager

from app.core import config

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id),
    expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS limits (
    user_id       INTEGER PRIMARY KEY REFERENCES users(id),
    monthly_units INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS appliances (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL REFERENCES users(id),
    name       TEXT NOT NULL,
    watts      INTEGER NOT NULL,
    hours      REAL NOT NULL,
    importance INTEGER NOT NULL,
    start_hour INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS wiring (
    user_id INTEGER PRIMARY KEY REFERENCES users(id),
    data    TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS bills (
    user_id INTEGER NOT NULL REFERENCES users(id),
    month   TEXT NOT NULL,
    units   INTEGER NOT NULL,
    amount  REAL NOT NULL,
    PRIMARY KEY (user_id, month)
);
"""


@contextmanager
def connect():
    connection = sqlite3.connect(config.DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    try:
        with connection:  # commits, or rolls back on error
            yield connection
    finally:
        connection.close()


def init_db():
    with connect() as db:
        db.executescript(SCHEMA)
        # Add the new columns to databases that were created without them.
        columns = {row["name"] for row in db.execute("PRAGMA table_info(appliances)")}
        if "quantity" not in columns:
            db.execute("ALTER TABLE appliances ADD COLUMN quantity INTEGER NOT NULL DEFAULT 1")
        if "days" not in columns:
            db.execute("ALTER TABLE appliances ADD COLUMN days TEXT NOT NULL DEFAULT '1111111'")