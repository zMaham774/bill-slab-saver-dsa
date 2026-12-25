import pytest
from fastapi.testclient import TestClient

from app.core import config
from app.main import app

USER = {"name": "Test User", "email": "test@example.com", "password": "long-password"}


@pytest.fixture(autouse=True)
def temp_database(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "DATABASE_PATH", tmp_path / "test.db")


def test_sign_up_log_out_log_in():
    with TestClient(app) as client:
        assert client.post("/api/auth/signup", json=USER).status_code == 201
        assert client.get("/api/auth/me").json()["name"] == "Test User"
        assert client.post("/api/auth/logout").status_code == 204
        assert client.get("/api/auth/me").status_code == 401
        login = {"email": " TEST@example.com ", "password": USER["password"]}
        assert client.post("/api/auth/login", json=login).status_code == 200


def test_rejects_duplicates_wrong_passwords_and_short_passwords():
    with TestClient(app) as client:
        client.post("/api/auth/signup", json=USER)
        assert client.post("/api/auth/signup", json=USER).status_code == 409
        wrong = {"email": USER["email"], "password": "wrong-password"}
        assert client.post("/api/auth/login", json=wrong).status_code == 401
        short = {**USER, "email": "b@example.com", "password": "short"}
        assert client.post("/api/auth/signup", json=short).status_code == 422


def test_accounts_survive_a_restart():
    with TestClient(app) as client:
        client.post("/api/auth/signup", json=USER)
    with TestClient(app) as client:
        assert client.post("/api/auth/login", json=USER).status_code == 200
