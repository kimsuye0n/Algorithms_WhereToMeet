import json
import os

from flask import Flask, request, jsonify, render_template

from structures.graph import Graph
from algorithms.meeting_point import find_meeting_point

app = Flask(__name__)

def create_graph_from_json():
    file_path = os.path.join(
        os.path.dirname(__file__),
        "data",
        "map_data.json"
    )

    with open(file_path, "r", encoding="utf-8") as file:
        map_data = json.load(file)

    graph = Graph(map_data["num_nodes"])

    for u, v, weight in map_data["edges"]:
        graph.add_edge(u, v, weight)

    return graph


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/meeting-point", methods=["POST"])
def meeting_point():
    data = request.get_json()

    if not data:
        return jsonify({
            "success": False,
            "message": "JSON data is required"
        }), 400

    sources = data.get("sources")
    algorithm = data.get("algorithm")
    criterion = data.get("criterion")

    if not isinstance(sources, list) or len(sources) == 0:
        return jsonify({
            "success": False,
            "message": "Invalid sources"
        }), 400

    if algorithm not in ["bfs", "dijkstra"]:
        return jsonify({
            "success": False,
            "message": "Invalid algorithm"
        }), 400

    if criterion not in ["min_sum", "min_max"]:
        return jsonify({
            "success": False,
            "message": "Invalid criterion"
        }), 400

    graph = create_graph_from_json()

    if any(type(node) is not int or node < 0 or node >= graph.num_nodes
           for node in sources):
        return jsonify({
            "success": False,
            "message": "Invalid source node"
        }), 400

    try:
        meeting_node, paths, costs, visit_orders = find_meeting_point(
            graph, sources, algorithm, criterion
        )

        if meeting_node is None:
            return jsonify({
                "success": False,
                "meeting_node": None,
                "message": "No reachable meeting point"
            }), 200

        return jsonify({
            "success": True,
            "meeting_node": meeting_node,
            "paths": paths,
            "costs": costs,
            "visit_orders": visit_orders,
            "total_cost": sum(costs),
            "max_cost": max(costs)
        })

    except (ValueError, IndexError) as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 400


if __name__ == "__main__":
    app.run(debug=True)