class ListNode:
    def __init__(self, node_id, weight):
        self.node_id = node_id
        self.weight = weight
        self.next = None
        
class LinkedList:
    def __init__(self):
        self.head = None
        self.tail = None
        
    def append(self, node_id, weight):
        new_node = ListNode(node_id, weight)
        
        if self.head is None:
            self.head = new_node
            self.tail = new_node
            
        else:
            self.tail.next = new_node
            self.tail = new_node
