import threading

from app.data_structures.bst import BinarySearchTree
from app.db.database import connect


class EmailTaken(Exception):
    pass


class UserRepository:
    """SQLite keeps users permanently; the BST finds them quickly by email."""

    def __init__(self):
        self._index = BinarySearchTree()
        self._lock = threading.Lock()
        with connect() as db:
            for row in db.execute("SELECT * FROM users ORDER BY id"):
                self._index.insert(row["email"], dict(row))

    def find_by_email(self, email):
        return self._index.search(email)

    def create(self, name, email, password_hash):
        with self._lock:
            if self._index.search(email):
                raise EmailTaken
            with connect() as db:
                cursor = db.execute(
                    "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
                    (name, email, password_hash),
                )
            user = {"id": cursor.lastrowid, "name": name, "email": email, "password_hash": password_hash}
            self._index.insert(email, user)
            return user
