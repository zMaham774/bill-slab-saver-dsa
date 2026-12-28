"""Wiring paths for the house. Wire weights are lengths in metres."""

from app.data_structures.graph import Graph

SOURCES = ("Solar", "WAPDA Grid", "Main Board")
SOLAR, GRID, BOARD = 0, 1, 2


def build_wiring(rooms, solar_on, peak_hours, solar_length, grid_length,
                 solar_rate, grid_rate, peak_rate, links=()):
    """rooms: [{"name", "length"}]. links: [{"from", "to", "length"}] between rooms."""
    names = list(SOURCES) + [room["name"] for room in rooms]
    if len(set(names)) != len(names):
        raise ValueError("Each room needs a different name.")
    numbers = [solar_length, grid_length, solar_rate, grid_rate, peak_rate]
    numbers += [item["length"] for item in [*rooms, *links]]
    if any(number < 0 for number in numbers):
        raise ValueError("Lengths and rates cannot be negative.")

    graph = Graph(len(names))
    if solar_on:
        source, rate = SOLAR, solar_rate
        graph.add_edge(SOLAR, BOARD, solar_length)
    else:
        source, rate = GRID, peak_rate if peak_hours else grid_rate
        graph.add_edge(GRID, BOARD, grid_length)

    for point, room in enumerate(rooms, start=len(SOURCES)):
        graph.add_edge(BOARD, point, room["length"])

    # Extra wires between two rooms give the MST a real choice.
    room_names = names[len(SOURCES):]
    for link in links:
        a, b = link["from"], link["to"]
        if a == b or a not in room_names or b not in room_names:
            raise ValueError("A connection needs two different rooms.")
        graph.add_edge(names.index(a), names.index(b), link["length"])

    wires, total = graph.minimum_spanning_tree(source)
    powered = graph.reachable([source])
    return {
        "wires": [{"from": names[a], "to": names[b], "length": d} for a, b, d in wires],
        "total_length": total,
        "rate": rate,
        "powered": {name: powered[i] for i, name in enumerate(names)},
    }