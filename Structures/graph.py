from linked_list import LinkedList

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
    
graph = Graph(5)

# 간선 추가
graph.add_edge(0, 1, 3)
graph.add_edge(0, 2, 5)
graph.add_edge(1, 3, 2)
graph.add_edge(2, 3, 4)

# 전체 노드 수 확인
assert graph.num_nodes == 5

# 간선 및 가중치 확인
assert graph.get_neighbors(0).node_id == 1
assert graph.get_neighbors(0).weight == 3
assert graph.get_neighbors(0).next.node_id == 2

# 무방향 연결 확인
assert graph.get_neighbors(1).node_id == 0
assert graph.get_neighbors(1).weight == 3

# 연결되지 않은 노드 확인 (Edge Case)
assert graph.get_neighbors(4) is None

# 전체 인접 리스트 출력
for i in range(graph.num_nodes):
    print(f"Node {i}:", end=" ")

    current = graph.get_neighbors(i)

    while current is not None:
        print(
            f"({current.node_id}, {current.weight})",
            end=" -> "
        )
        current = current.next

    print("None")

print("All tests passed!")