from app.data_structures.bst import BinarySearchTree


def test_insert_search_and_replace():
    tree = BinarySearchTree()
    for key in ["m", "c", "x", "a"]:
        tree.insert(key, key.upper())
    tree.insert("c", "new")
    assert len(tree) == 4
    assert tree.search("a") == "A"
    assert tree.search("c") == "new"
    assert tree.search("z") is None


def test_sorted_keys_do_not_overflow():
    tree = BinarySearchTree()
    for number in range(3000):
        tree.insert(number, number)
    assert tree.search(2999) == 2999
