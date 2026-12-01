import json
import os
from time import perf_counter

from data.map_loader import load_graph

from flask import Flask, request, jsonify, render_template
from flask import send_from_directory

from algorithms.benchmark import measure_bfs
from algorithms.meeting_point import find_meeting_point

app = Flask(__name__)




@app.route("/")
def home():
    return render_template("index.html")


@app.route("/complexity")
def complexity():
    return render_template("complexity.html", results=measure_bfs())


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

    graph = load_graph()

    if any(type(node) is not int or node < 0 or node >= graph.num_nodes
           for node in sources):
        return jsonify({
            "success": False,
            "message": "Invalid source node"
        }), 400

    try:
        started = perf_counter()
        meeting_node, paths, costs, visit_orders = find_meeting_point(
            graph, sources, algorithm, criterion
        )

        search_seconds = perf_counter() - started

        if meeting_node is None:
            return jsonify({
                "success": False,
                "meeting_node": None,
                "search_seconds": search_seconds,
                "message": "No reachable meeting point"
            }), 200

        return jsonify({
            "success": True,
            "meeting_node": meeting_node,
            "search_seconds": search_seconds,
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
@app.route("/map-background")
def map_background():
    return send_from_directory(
        os.path.join(app.root_path, "data"),
        "map_background.png"
    )


@app.route("/api/map-data")
def map_data():
    file_path = os.path.join(
        app.root_path, "data", "map_data.json"
    )

    with open(file_path, "r", encoding="utf-8") as file:
        return jsonify(json.load(file))


if __name__ == "__main__":
    app.run(debug=True)