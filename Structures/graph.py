from structures.linked_list import LinkedList

class Graph:
    def __init__(self, num_nodes):
        self.num_nodes = num_nodes
        self.adj_list =  [
            LinkedList() for _ in range(num_nodes)
        ]
    
    def add_edge(self, u, v, weight):
        self.adj_list[u].append(v, weight)
        self.adj_list[v].append(u, weight)
        
    def get_neighbors(self, node_id):
        return self.adj_list[node_id].head
    