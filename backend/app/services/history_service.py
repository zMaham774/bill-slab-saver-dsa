"""Monthly bill history, chained in date order with a linked list."""

from app.data_structures.array import DynamicArray
from app.data_structures.linked_list import LinkedList
from app.repositories import bill_repository as repository


def build_history(bills):
    """Return the months oldest first, each with its change from the one before."""
    chain = LinkedList()
    for bill in bills:
        chain.put(bill["month"], bill)

    rows = DynamicArray()
    previous = None
    for bill in chain:
        change = None if previous is None else bill["units"] - previous["units"]
        rows.append({**bill, "change": change})
        previous = bill
    return list(rows)


def history_for(user_id):
    return build_history(repository.list_all(user_id))