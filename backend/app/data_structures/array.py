"""A hand-written dynamic array: fixed-size storage that doubles when full."""


class DynamicArray:
    def __init__(self, items=()):
        self._capacity = 4
        self._slots = [None] * self._capacity
        self._size = 0
        for item in items:
            self.append(item)

    def __len__(self):
        return self._size

    def __getitem__(self, index):
        self._check(index)
        return self._slots[index]

    def __setitem__(self, index, value):
        self._check(index)
        self._slots[index] = value

    def __iter__(self):
        for index in range(self._size):
            yield self._slots[index]

    def _check(self, index):
        if not 0 <= index < self._size:
            raise IndexError("index out of range")

    def append(self, value):
        if self._size == self._capacity:
            self._capacity *= 2
            bigger = [None] * self._capacity
            for index in range(self._size):
                bigger[index] = self._slots[index]
            self._slots = bigger
        self._slots[self._size] = value
        self._size += 1

    def pop(self):
        """Remove and return the last item."""
        value = self[self._size - 1]
        self._size -= 1
        self._slots[self._size] = None
        return value
