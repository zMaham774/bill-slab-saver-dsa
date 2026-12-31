"""High-bill alerts (max-heap) and search by monthly units (BST)."""

from app.data_structures.array import DynamicArray
from app.data_structures.bst import BinarySearchTree
from app.data_structures.heap import MaxHeap
from app.repositories import appliance_repository as repository
from app.services.planner_service import days_in_month, power


def monthly_units(item):
    """Units used in a month if the appliance runs as entered."""
    return round(power(item) * item["hours"] * days_in_month(item) / 1000, 2)


def build_alerts(appliances, low=0, high=1_000_000):
    """Return the appliances biggest first, and those between low and high units."""
    if low > high:
        raise ValueError("The first number must not be bigger than the second.")

    heap = MaxHeap()
    tree = BinarySearchTree()
    total = 0
    for item in appliances:
        used = monthly_units(item)
        total += used
        row = {"id": item["id"], "name": item["name"], "units": used}
        heap.push(used, row)
        # The id keeps two appliances with equal units from replacing each other.
        tree.insert((used, item["id"]), row)

    biggest = DynamicArray()
    while len(heap):
        biggest.append(heap.pop())

    matches = tree.between((low, 0), (high, float("inf")))
    return {"biggest": list(biggest), "matches": list(matches), "total": round(total, 2)}


def alerts_for(user_id, low, high):
    result = build_alerts(repository.list_all(user_id), low, high)
    result["limit"] = repository.get_limit(user_id)
    return result