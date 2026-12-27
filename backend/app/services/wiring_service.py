"""Wiring paths for the house. The user chooses the rooms and their costs."""

from app.data_structures.graph import Graph

SOURCES = ("Solar", "WAPDA Grid", "Main Board")
SOLAR, GRID, BOARD = 0, 1, 2


def build_wiring(rooms, solar_on, peak_hours, solar_cost, grid_cost, peak_cost):
    """rooms is a list like [{"name": "Kitchen", "cost": 6}]."""
    names = list(SOURCES) + [room["name"] for room in rooms]
    if len(set(names)) != len(names):
        raise ValueError("Each room needs a different name.")
    costs = [solar_cost, grid_cost, peak_cost] + [room["cost"] for room in rooms]
    if any(cost < 0 for cost in costs):
        raise ValueError("Costs cannot be negative.")

    graph = Graph(len(names))
    if solar_on:
        source = SOLAR
        graph.add_edge(SOLAR, BOARD, solar_cost)
    else:
        source = GRID
        graph.add_edge(GRID, BOARD, peak_cost if peak_hours else grid_cost)

    for point, room in enumerate(rooms, start=len(SOURCES)):
        graph.add_edge(BOARD, point, room["cost"])

    wires, total = graph.minimum_spanning_tree(source)
    powered = graph.reachable([source])
    return {
        "wires": [{"from": names[a], "to": names[b], "cost": c} for a, b, c in wires],
        "total_cost": total,
        "powered": {name: powered[i] for i, name in enumerate(names)},
    }