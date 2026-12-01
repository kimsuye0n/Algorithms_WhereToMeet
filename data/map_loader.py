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
