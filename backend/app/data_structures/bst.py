"""A hand-written binary search tree, used to look users up by email
and to find appliances within a range of units.

Loops are used instead of recursion, so a lopsided tree can't hit
Python's recursion limit.
"""

from app.data_structures.array import DynamicArray
from app.data_structures.stack import Stack


class _Node:
    def __init__(self, key, value):
        self.key = key
        self.value = value
        self.left = None
        self.right = None


class BinarySearchTree:
    def __init__(self):
        self._root = None
        self._size = 0

    def __len__(self):
        return self._size

    def insert(self, key, value):
        """Add a key, or replace its value if the key already exists."""
        if self._root is None:
            self._root = _Node(key, value)
            self._size = 1
            return
        node = self._root
        while True:
            if key == node.key:
                node.value = value
                return
            side = "left" if key < node.key else "right"
            child = getattr(node, side)
            if child is None:
                setattr(node, side, _Node(key, value))
                self._size += 1
                return
            node = child

    def search(self, key):
        """Return the value stored for key, or None."""
        node = self._root
        while node is not None:
            if key == node.key:
                return node.value
            node = node.left if key < node.key else node.right
        return None

    def between(self, low, high):
        """Return the values with keys from low to high, smallest first."""
        found = DynamicArray()
        path = Stack()
        node = self._root
        while node is not None or len(path):
            while node is not None:
                path.push(node)
                # Smaller keys are only worth visiting if this one is above low.
                node = node.left if node.key > low else None
            node = path.pop()
            if low <= node.key <= high:
                found.append(node.value)
            node = node.right if node.key < high else None
        return found