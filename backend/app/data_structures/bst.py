"""A hand-written binary search tree, used to look users up by email.

Loops are used instead of recursion, so a lopsided tree can't hit
Python's recursion limit.
"""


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
