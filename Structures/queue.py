class QueueNode:
    def __init__(self, node_id):
        self.node_id = node_id
        self.next = None
        
class Queue:
    def __init__(self):
        self.front = None
        self.rear = None
        
    def enqueue(self, node_id):
        new_node = QueueNode(node_id)
        
        if self.is_empty():
            self.front = new_node
            self.rear = new_node
            
        else:
            self.rear.next = new_node
            self.rear = new_node
            
    def dequeue(self):
        if self.is_empty():
            raise IndexError("Queue is empty")
        
        node_id = self.front.node_id
        self.front = self.front.next
        
        if self.front is None:
            self.rear = None
            
        return node_id
    
    def is_empty(self):
        return self.front is None
    
