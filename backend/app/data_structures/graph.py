"""A hand-written undirected, weighted graph stored as an adjacency list."""

from app.data_structures.array import DynamicArray
from app.data_structures.queue import Queue

class Graph:
    def __init__(self, size):
        # One empty neighbour list for every power point.
        self._neighbors = DynamicArray(DynamicArray() for _ in range(size))

    def __len__(self):
        return len(self._neighbors)

    def add_edge(self, a, b, weight):
        """Connect points a and b with a wire of the given cost."""
        self._neighbors[a].append((b, weight))
        self._neighbors[b].append((a, weight))

    def neighbors(self, node):
        """Return the (point, cost) pairs wired to this point."""
        return self._neighbors[node]

    def reachable(self, sources):
        """BFS: return True/False for each point, starting from the active sources."""
        seen = DynamicArray(False for _ in range(len(self)))
        waiting = Queue()
        for source in sources:
            seen[source] = True
            waiting.enqueue(source)

        while len(waiting):
            node = waiting.dequeue()
            for neighbor, _ in self.neighbors(node):
                if not seen[neighbor]:
                    seen[neighbor] = True
                    waiting.enqueue(neighbor)
        return seen 