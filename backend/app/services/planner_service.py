"""The Daily Usage Planner.

All energy is counted in "half watt-hours" (watts x half hours), so the sums
use whole numbers and never suffer from rounding errors.
    1 unit = 1 kWh = 2000 half watt-hours
"""

import threading

from app.data_structures.array import DynamicArray
from app.data_structures.heap import MaxHeap
from app.data_structures.queue import Queue
from app.data_structures.stack import Stack
from app.repositories import appliance_repository as repository

DAYS = 30
UNIT = 2000
MAX_APPLIANCES = 50


class PlannerError(Exception):
    pass


def units(amount):
    return round(amount / UNIT, 2)


def power(item):
    """Total watts for all copies of an appliance."""
    return item["watts"] * item.get("quantity", 1)


def days_in_month(item):
    """About how many of the 30 days it is used, from its ticked weekdays."""
    return round(DAYS * item.get("days", "1111111").count("1") / 7)


def build_plan(monthly_units, appliances):
    """Greedy plan: most important first; on a tie, the one that uses less."""
    heap = MaxHeap()
    for item in appliances:
        monthly = power(item) * int(item["hours"] * 2) * days_in_month(item)
        heap.push((item["importance"], -monthly, -item["id"]), item)

    budget = monthly_units * UNIT
    remaining = budget
    wanted_total = 0
    rows = DynamicArray()
    while len(heap):
        item = heap.pop()
        watts, days = power(item), days_in_month(item)
        wanted = int(item["hours"] * 2)
        given = min(wanted, remaining // (watts * days))
        remaining -= given * watts * days
        wanted_total += wanted * watts * days

        # Hourly table: 24 slots, each holding how much of that hour is on (0, 0.5 or 1).
        table = DynamicArray(0 for _ in range(24))
        left, hour = given, item["start_hour"]
        while left > 0:
            share = min(left, 2)
            table[hour] = share / 2
            left -= share
            hour = (hour + 1) % 24

        rows.append({
            "id": item["id"],
            "name": item["name"],
            "importance": item["importance"],
            "wanted_hours": wanted / 2,
            "planned_hours": given / 2,
            "daily_units": units(given * watts),
            "status": "full" if given == wanted else "reduced" if given else "off",
            "schedule": list(table),
        })

    used = budget - remaining
    return {
        "rows": list(rows),
        "daily_budget": units(budget // DAYS),
        "daily_planned": units(used // DAYS),
        "daily_spare": units(remaining // DAYS),
        "monthly_planned": units(used),
        "monthly_wanted": units(wanted_total),
    }


class PlannerService:
    def __init__(self):
        self._undo = {}  # user id -> Stack of earlier states (kept while the server runs)
        self._lock = threading.Lock()

    def state(self, user_id):
        limit = repository.get_limit(user_id)
        appliances = repository.list_all(user_id)
        return {
            "monthly_limit": limit,
            "appliances": appliances,
            "plan": build_plan(limit, appliances),
            "can_undo": len(self._undo.get(user_id, ())) > 0,
        }

    def _remember(self, user_id):
        snapshot = (repository.get_limit(user_id), repository.list_all(user_id))
        self._undo.setdefault(user_id, Stack()).push(snapshot)

    def _require(self, user_id, appliance_id):
        for item in repository.list_all(user_id):
            if item["id"] == appliance_id:
                return item
        raise PlannerError("That appliance no longer exists. Refresh the page.")

    def set_limit(self, user_id, monthly_units):
        with self._lock:
            self._remember(user_id)
            repository.set_limit(user_id, monthly_units)
            return self.state(user_id)

    def add(self, user_id, data):
        with self._lock:
            if len(repository.list_all(user_id)) >= MAX_APPLIANCES:
                raise PlannerError(f"You can add up to {MAX_APPLIANCES} appliances.")
            self._remember(user_id)
            repository.add(user_id, data)
            return self.state(user_id)

    def update(self, user_id, appliance_id, data):
        with self._lock:
            self._require(user_id, appliance_id)
            self._remember(user_id)
            repository.update(user_id, appliance_id, data)
            return self.state(user_id)

    def remove(self, user_id, appliance_id):
        with self._lock:
            self._require(user_id, appliance_id)
            self._remember(user_id)
            repository.remove(user_id, appliance_id)
            return self.state(user_id)

    def undo(self, user_id):
        with self._lock:
            history = self._undo.get(user_id)
            if not history or not len(history):
                raise PlannerError("There is nothing to undo.")
            repository.restore(user_id, *history.pop())
            return self.state(user_id)

    def check_requests(self, user_id, requests):
        """Check extra turn-on requests one by one, in the order they were added."""
        plan = build_plan(repository.get_limit(user_id), repository.list_all(user_id))
        spare = round(plan["daily_spare"] * UNIT)

        waiting = Queue()
        for request in requests:
            item = self._require(user_id, request["appliance_id"])
            waiting.enqueue((item, request["hours"]))

        results = DynamicArray()
        on_today = {row["id"]: row["planned_hours"] for row in plan["rows"]}
        while len(waiting):
            item, hours = waiting.dequeue()
            cost = power(item) * int(hours * 2)
            reason = None
            if on_today[item["id"]] + hours > 24:
                reason = "a day only has 24 hours"
            elif cost > spare:
                reason = "over today's limit"
            allowed = reason is None
            if allowed:
                spare -= cost
                on_today[item["id"]] += hours
            results.append({"name": item["name"], "hours": hours, "units": units(cost), "allowed": allowed, "reason": reason})
        return {"results": list(results), "spare_after": units(spare)}