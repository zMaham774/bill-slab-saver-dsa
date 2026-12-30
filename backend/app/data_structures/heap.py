"""A hand-written binary max-heap stored in our dynamic array."""

from app.data_structures.array import DynamicArray


class MaxHeap:
    def __init__(self):
        self._items = DynamicArray()  # (priority, value) pairs

    def __len__(self):
        return len(self._items)

    def push(self, priority, value):
        items = self._items
        items.append((priority, value))
        child = len(items) - 1
        while child > 0:  # sift up
            parent = (child - 1) // 2
            if items[child][0] <= items[parent][0]:
                break
            items[child], items[parent] = items[parent], items[child]
            child = parent

    def pop(self):
        """Remove and return the value with the highest priority."""
        if not len(self):
            raise IndexError("pop from an empty heap")
        items = self._items
        top = items[0]
        last = items.pop()
        if len(items):
            items[0] = last
            parent = 0
            while True:  # sift down
                largest = parent
                for child in (2 * parent + 1, 2 * parent + 2):
                    if child < len(items) and items[child][0] > items[largest][0]:
                        largest = child
                if largest == parent:
                    break
                items[parent], items[largest] = items[largest], items[parent]
                parent = largest
        return top[1]


class MinHeap(MaxHeap):
    """Like MaxHeap, but pop() returns the value with the LOWEST priority."""

    def push(self, priority, value):
        super().push(-priority, value)    
