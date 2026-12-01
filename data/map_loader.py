import json
from pathlib import Path
from structures.graph import Graph


def load_graph():
    file_path = Path(__file__).parent / "map_data.json"

    with open(file_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    graph = Graph(len(data["nodes"]))

    for edge in data["edges"]:
        graph.add_edge(
            edge["from"],
            edge["to"],
            edge["weight"]
        )

    return graph

if __name__ == "__main__":
    graph = load_graph()

    print("전체 노드 수:", graph.num_nodes)

    edge_count = 0

    for i in range(graph.num_nodes):
        current = graph.get_neighbors(i)

        if current is None:
            print("고립된 노드:", i)

        while current is not None:
            edge_count += 1
            current = current.next

    print("전체 간선 수:", edge_count // 2)