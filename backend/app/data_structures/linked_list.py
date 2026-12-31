"""A hand-written singly linked list, kept in key order (used for monthly bills)."""


class _Node:
    def __init__(self, key, value):
        self.key = key
        self.value = value
        self.next = None


class LinkedList:
    def __init__(self):
        self._head = None
        self._size = 0

    def __len__(self):
        return self._size

    def __iter__(self):
        node = self._head
        while node is not None:
            yield node.value
            node = node.next

    def put(self, key, value):
        """Add a value in key order, or replace it if the key already exists."""
        previous, node = None, self._head
        while node is not None and node.key < key:
            previous, node = node, node.next

        if node is not None and node.key == key:
            node.value = value
            return

        new = _Node(key, value)
        new.next = node
        if previous is None:
            self._head = new
        else:
            previous.next = new
        self._size += 1