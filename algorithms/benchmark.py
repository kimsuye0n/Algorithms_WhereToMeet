from statistics import median
from time import perf_counter_ns

from algorithms.bfs import bfs
from structures.graph import Graph


def measure_bfs():
    """Measure BFS on path graphs, excluding graph construction."""
    results = []

    for node_count in (100, 1000, 5000):
        graph = Graph(node_count)
        for node in range(node_count - 1):
            graph.add_edge(node, node + 1, 1)

        bfs(graph, 0)
        samples = []
        for _ in range(20):
            start = perf_counter_ns()
            bfs(graph, 0)
            samples.append(perf_counter_ns() - start)

        results.append({
            "nodes": node_count,
            "edges": node_count - 1,
            "median_ms": median(samples) / 1_000_000,
        })

    return results
