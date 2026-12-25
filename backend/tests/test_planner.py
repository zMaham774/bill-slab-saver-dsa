import random

import pytest
from fastapi.testclient import TestClient

from app.core import config
from app.data_structures.array import DynamicArray
from app.data_structures.heap import MaxHeap
from app.data_structures.queue import Queue
from app.data_structures.stack import Stack
from app.main import app
from app.services.planner_service import build_plan


@pytest.fixture(autouse=True)
def temp_database(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "DATABASE_PATH", tmp_path / "test.db")


def appliance(number, watts, hours, importance, start=18):
    return {"id": number, "name": f"A{number}", "watts": watts, "hours": hours,
            "importance": importance, "start_hour": start}


def test_structures():
    numbers = random.sample(range(1000), 200)
    heap, queue, stack, array = MaxHeap(), Queue(), Stack(), DynamicArray(numbers)
    for n in numbers:
        heap.push(n, n)
        queue.enqueue(n)
        stack.push(n)
    assert list(array) == numbers
    assert [heap.pop() for _ in numbers] == sorted(numbers, reverse=True)
    assert [queue.dequeue() for _ in numbers] == numbers
    assert [stack.pop() for _ in numbers] == numbers[::-1]


def test_plan_keeps_important_appliances_and_stays_under_limit():
    items = [appliance(1, 1500, 8, 2, start=22), appliance(2, 150, 24, 5, start=0)]
    plan = build_plan(200, items)
    fridge, ac = plan["rows"]
    assert (fridge["name"], fridge["status"]) == ("A2", "full")
    assert ac["status"] == "reduced" and ac["planned_hours"] == 2.0
    assert ac["schedule"][22] == 1 and ac["schedule"][23] == 1
    assert plan["monthly_planned"] <= 200


def test_add_undo_and_requests():
    with TestClient(app) as client:
        assert client.get("/api/planner").status_code == 401
        client.post("/api/auth/signup", json={"name": "Test", "email": "t@example.com", "password": "long-password"})
        fan = {"name": "Fan", "watts": 80, "hours": 10, "importance": 4, "start_hour": 20}
        state = client.post("/api/planner/appliances", json=fan).json()
        fan_id = state["appliances"][0]["id"]
        body = {"requests": [{"appliance_id": fan_id, "hours": 4}] * 4}
        results = client.post("/api/planner/requests", json=body).json()["results"]
        assert [r["allowed"] for r in results] == [True, True, True, False]
        assert client.delete(f"/api/planner/appliances/{fan_id}").json()["appliances"] == []
        assert client.post("/api/planner/undo").json()["appliances"][0]["id"] == fan_id
        assert client.post("/api/planner/undo").json()["appliances"] == []
        assert client.post("/api/planner/undo").status_code == 400
