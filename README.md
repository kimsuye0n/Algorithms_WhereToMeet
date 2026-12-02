# Where To Meet?

**Optimal Meeting Point Search Using Graph-Based Algorithms**

## Table of Contents

1. Project Overview
2. Installation and Usage
3. Project Structure
4. System Architecture
5. Data Modeling
6. Data Structures
7. Algorithms
8. Time Complexity Analysis
9. Performance Evaluation
10. Testing and Edge Cases
11. Limitations and Future Improvements

## 1. Project Overview

Where To Meet? is a graph-based application designed to determine an optimal meeting point for multiple participants with different starting locations.

The map is modeled as a weighted undirected graph, where vertices represent traversable locations and edges represent connections between them. BFS and Dijkstra's algorithm are used to calculate shortest paths from each starting location.

The primary objective of this project is to implement fundamental data structures and graph algorithms from scratch and demonstrate their practical applications in a multi-source optimization problem.

### Key Objectives

- Implement Graph, Linked List, Queue, and Min Heap without relying on built-in equivalents for core operations.
- Represent spatial data using a weighted undirected graph.
- Implement and compare BFS and Dijkstra's algorithm.
- Determine optimal meeting points using different optimization criteria.
- Analyze the time and space complexity of core operations.
- Evaluate algorithm performance and handle edge cases.
- Visualize node traversal and shortest paths.

## 2. Installation and Usage

### 2.1. Development Environment

| Category | Technology |
|---|---|
| Programming Language | Python |
| Backend | Flask |
| Frontend | HTML, CSS, JavaScript |
| Visualization | HTML Canvas API |
| Data Format | JSON |
| Production Server | Gunicorn |

### 2.2. Installation

Clone the repository:

```bash
git clone https://github.com/kimsuye0n/Algorithms_WhereToMeet.git
cd Algorithms_WhereToMeet
```

Install the required dependencies:

```bash
python -m pip install -r requirements.txt
```

### 2.3. Running the Application

```bash
python app.py
```

On Windows, the following command can also be used:

```bash
py app.py
```

Open the following URLs in a web browser:

- Main Application: http://127.0.0.1:5000
- Complexity Analysis: http://127.0.0.1:5000/complexity

### 2.4. Usage

1. Select two or more starting nodes on the map.
2. Select BFS or Dijkstra's algorithm.
3. Select Min Sum or Min Max as the optimization criterion.
4. Execute the algorithm.
5. Observe the traversal process, optimal meeting point, and shortest paths.

## 3. Project Structure

```text
Algorithms_WhereToMeet/
├── app.py
├── requirements.txt
├── README.md
│
├── structures/
│   ├── graph.py
│   ├── linked_list.py
│   ├── queue.py
│   └── min_heap.py
│
├── algorithms/
│   ├── __init__.py
│   ├── bfs.py
│   ├── dijkstra.py
│   ├── meeting_point.py
│   └── benchmark.py
│
├── data/
│   ├── map_data.json
│   ├── map_background.png
│   └── map_loader.py
│
├── templates/
│   ├── index.html
│   └── complexity.html
│
├── static/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
│
└── tools/
    ├── map_editor.html
    └── README.md
```

### Core Modules

| File | Responsibility |
|---|---|
| `graph.py` | Weighted undirected graph representation |
| `linked_list.py` | Adjacency list storage |
| `queue.py` | FIFO queue for BFS |
| `min_heap.py` | Priority queue for Dijkstra |
| `bfs.py` | Unweighted shortest path search |
| `dijkstra.py` | Weighted shortest path search |
| `meeting_point.py` | Meeting point optimization and path reconstruction |
| `benchmark.py` | Algorithm execution time measurement |
| `map_loader.py` | JSON-to-Graph conversion |
| `map_editor.html` | Map data construction and editing |

## 4. System Architecture

The system separates map data representation, data structure implementation, algorithm execution, and result visualization.

```mermaid
flowchart TD
    DATA[Map JSON Data] --> LOADER[Map Loader]
    LOADER --> GRAPH[Graph]
    LL[Linked List] --> GRAPH

    USER[User Input] --> API[Flask API]
    API --> MP[Meeting Point Selection]

    GRAPH --> BFS[BFS]
    GRAPH --> DIJ[Dijkstra]

    QUEUE[Queue] --> BFS
    HEAP[Min Heap] --> DIJ

    MP --> BFS
    MP --> DIJ

    BFS --> RESULT[Shortest Path Results]
    DIJ --> RESULT

    RESULT --> OPT[Meeting Point Optimization]
    OPT --> PATH[Path Reconstruction]
    PATH --> VIS[Canvas Visualization]
```

### Processing Pipeline

1. Load the map data from a JSON file.
2. Construct an adjacency-list-based graph.
3. Receive starting nodes and algorithm parameters.
4. Execute the selected shortest path algorithm from each starting node.
5. Evaluate feasible meeting point candidates.
6. Select the optimal meeting point.
7. Reconstruct individual shortest paths.
8. Visualize traversal sequences and final paths.

The core graph algorithms operate independently of the graphical interface. The frontend is primarily responsible for collecting user input and visualizing computational results.

## 5. Data Modeling

### 5.1. Graph Representation

The map is represented as a weighted undirected graph:

$$
G=(V,E)
$$

where:

- $V$ is the set of vertices.
- $E$ is the set of undirected edges.
- $w(u,v)$ is the positive integer weight associated with an edge.

| Component | Definition |
|---|---|
| Vertex | A traversable location and potential meeting point |
| Edge | A direct connection between two vertices |
| Weight | The movement cost between connected vertices |
| Path | A sequence of connected vertices |

### Map Statistics

| Property | Value |
|---|---:|
| Number of Vertices | 86 |
| Number of Undirected Edges | 98 |
| Number of Adjacency Entries | 196 |
| Vertex IDs | 0–85 |
| Edge Weight Range | 16–218 |

Each undirected edge is stored once in the JSON file and represented twice in the internal adjacency lists.

### 5.2. Map Data Construction

A standalone map editor was implemented to construct graph data directly from a background image.

```mermaid
flowchart LR
    A[Map Image] --> B[Vertex Placement]
    B --> C[Edge Connection]
    C --> D[Weight Calculation]
    D --> E[JSON Export]
    E --> F[Graph Construction]
```

The editor supports:

- Vertex placement using pixel coordinates.
- Automatic assignment of sequential vertex IDs.
- Edge creation between selected vertices.
- Automatic edge weight calculation.
- Prevention of duplicate edges and self-loops.
- JSON import and export.

For detailed instructions, see the [Map Editor Guide](tools/README.md).

### 5.3. JSON Data Format

Map data is stored in `data/map_data.json`.

Example:

```json
{
    "nodes": [
        {"id": 0, "x": 329, "y": 280},
        {"id": 1, "x": 330, "y": 167},
        {"id": 2, "x": 548, "y": 158}
    ],
    "edges": [
        {"from": 0, "to": 1, "weight": 113},
        {"from": 2, "to": 1, "weight": 218}
    ]
}
```

| Field | Description |
|---|---|
| `id` | Sequential integer vertex identifier |
| `x`, `y` | Pixel coordinates on the map |
| `from`, `to` | Endpoints of an undirected edge |
| `weight` | Positive integer movement cost |

Sequential vertex IDs allow vertices to be accessed directly through array indices rather than hash-based lookup structures.

### 5.4. Edge Weight Calculation

Edge weights are calculated using the rounded Euclidean distance between two connected vertices.

$$
w(u,v)=\max\left(
1,
\operatorname{round}\left(
\sqrt{(x_u-x_v)^2+(y_u-y_v)^2}
\right)
\right)
$$

The minimum weight is set to 1 to ensure that all edges have positive weights.

For example, consider two vertices:

- Vertex 0: (329, 280)
- Vertex 1: (330, 167)

$$
w(0,1)=\operatorname{round}
\left(\sqrt{(329-330)^2+(280-167)^2}\right)
=113
$$

Weights represent pixel-based movement costs rather than physical distances.

BFS treats every edge as having a cost of 1, whereas Dijkstra uses the stored edge weights.

### 5.5. Graph Construction

The `load_graph()` function in `data/map_loader.py` converts JSON data into a Graph object.

```python
graph = Graph(len(data["nodes"]))

for edge in data["edges"]:
    graph.add_edge(
        edge["from"],
        edge["to"],
        edge["weight"]
    )
```

Vertex coordinates are used for visualization and weight calculation. The internal Graph object stores only vertex connectivity and edge weights.

This separation allows the shortest path algorithms to operate independently of spatial coordinates.

## 6. Data Structures

All four core data structures are implemented from scratch.

| Data Structure | Internal Representation | Purpose |
|---|---|---|
| Graph | Array-based adjacency lists | Map connectivity |
| Linked List | Singly linked nodes | Neighbor and weight storage |
| Queue | Linked-list-based FIFO queue | BFS traversal |
| Min Heap | Array-based binary heap | Dijkstra priority management |

### 6.1. Graph

**File:** `structures/graph.py`

**Class:** `Graph`

The Graph class represents a weighted undirected graph using adjacency lists.

Each vertex corresponds to an index in an array of LinkedList objects.

```text
Vertex       Adjacency List

  0     ──► (1, 113) ──► ...

  1     ──► (0, 113) ──► (2, 218) ──► ...

  2     ──► (1, 218) ──► (3, 83)  ──► ...
```

Each adjacency entry contains the neighboring vertex ID and its edge weight.

When an undirected edge is added, both endpoints are updated.

```python
self.adj_list[u].append(v, weight)
self.adj_list[v].append(u, weight)
```

#### Design Rationale

An adjacency matrix requires O(V²) space regardless of the number of edges. An adjacency list requires O(V + E) space and allows traversal of existing neighbors without examining unrelated vertices.

Since the map contains relatively few edges compared with the maximum possible number of edges, an adjacency list is more space-efficient.

#### Core Operations

| Operation | Description | Time Complexity |
|---|---|---|
| Initialization | Create an adjacency list for each vertex | O(V) |
| `add_edge()` | Insert an undirected weighted edge | O(1) |
| `get_neighbors()` | Access the first adjacency entry | O(1) |
| Neighbor traversal | Traverse all neighbors of a vertex | O(deg(v)) |

**Space Complexity:** O(V + E)

### 6.2. Linked List

**File:** `structures/linked_list.py`

**Classes:** `ListNode`, `LinkedList`

A singly linked list is used to store adjacency entries for each graph vertex.

Each ListNode contains:

```text
ListNode
├── node_id
├── weight
└── next
```

The LinkedList maintains both `head` and `tail` references.

```text
head                              tail
  │                                 │
  ▼                                 ▼
[ID, Weight, Next] ──► [ID, Weight, Next] ──► None
```

#### Design Rationale

Maintaining a tail reference allows new adjacency entries to be appended without traversing the entire list.

As a result, edge insertion can be performed in constant time, and the number of neighbors does not need to be predetermined.

#### Core Operations

| Operation | Description | Time Complexity |
|---|---|---|
| Initialization | Create an empty list | O(1) |
| `append()` | Add a new entry at the tail | O(1) |
| Sequential traversal | Visit all entries | O(n) |

**Space Complexity:** O(n)

### 6.3. Queue

**File:** `structures/queue.py`

**Class:** `Queue`

A linked-list-based Queue is implemented to manage BFS traversal.

The Queue follows the FIFO (First In, First Out) principle. Elements are inserted at the rear and removed from the front.

```text
Dequeue                                  Enqueue
   ◄── [Front] ──► [Node] ──► [Rear] ◄──
```

The Queue maintains `front` and `rear` references, allowing insertion and removal without shifting existing elements.

#### Design Rationale

BFS must process vertices in the order in which they are discovered.

A FIFO Queue ensures that vertices at the current traversal depth are processed before vertices at the next depth.

#### Core Operations

| Operation | Description | Time Complexity |
|---|---|---|
| `enqueue()` | Insert an element at the rear | O(1) |
| `dequeue()` | Remove an element from the front | O(1) |
| `is_empty()` | Check whether the queue is empty | O(1) |

**Space Complexity:** O(n)

### 6.4. Min Heap

**File:** `structures/min_heap.py`

**Class:** `MinHeap`

An array-based binary Min Heap is implemented as the priority queue for Dijkstra's algorithm.

Each heap entry contains a vertex ID and its accumulated distance.

The heap maintains the following property:

$$
key(parent(i)) \leq key(i)
$$

Example:

```text
              (3, 2)
             /      \
         (2, 8)    (0, 10)
         /    \
     (1, 12)  (4, 15)
```

Each pair represents `(node_id, distance)`.

The minimum-distance vertex is always located at the root.

#### Array Representation

A binary heap can be represented using an array without explicit tree pointers.

For an element at index i:

- Parent: `(i - 1) // 2`
- Left child: `2 * i + 1`
- Right child: `2 * i + 2`

#### Position Array

A separate `position` array stores the current heap index of each vertex.

```text
position[node_id] = heap_index
```

This allows the heap to locate a specific vertex in O(1) time.

Whenever two heap entries are swapped, their corresponding positions are updated.

Without the position array, locating an arbitrary vertex could require an O(n) linear search before performing a decrease-key operation.

#### Heap Maintenance

**Sift Up**

Moves an element toward the root until the minimum heap property is restored.

Used during insertion and distance reduction.

**Sift Down**

Moves an element toward its children until the minimum heap property is restored.

Used after removing the root.

#### Core Operations

| Operation | Description | Time Complexity |
|---|---|---|
| `insert()` | Insert a vertex and its distance | O(log n), amortized |
| `extract_min()` | Remove the minimum-distance vertex | O(log n) |
| `decrease_key()` | Reduce the distance of an existing vertex | O(log n) |
| `contains()` | Check whether a vertex exists in the heap | O(1) |
| `is_empty()` | Check whether the heap is empty | O(1) |

**Space Complexity:** O(V)

#### Design Rationale

Dijkstra repeatedly selects the vertex with the smallest accumulated distance.

A linear search requires O(V) time for each minimum selection. The binary Min Heap reduces this operation to O(log V) while supporting efficient distance updates.

The custom position array further eliminates the need for linear searches during decrease-key operations.

## 7. Algorithms

### 7.1. Breadth-First Search (BFS)

**File:** `algorithms/bfs.py`

BFS explores a graph level by level, starting from a given source vertex.

It calculates shortest paths in terms of the number of traversed edges by treating every edge as having a uniform cost of 1.

#### Algorithm Process

1. Initialize all distances to infinity.
2. Set the source distance to 0.
3. Insert the source into the Queue.
4. Remove the front vertex from the Queue.
5. Examine its adjacent vertices.
6. Update the distance and predecessor of each undiscovered vertex.
7. Insert newly discovered vertices into the Queue.
8. Repeat until the Queue is empty.

#### Pseudocode

```text
BFS(G, source):

    initialize distance and previous arrays
    initialize an empty Queue

    distance[source] = 0
    Queue.enqueue(source)

    while Queue is not empty:

        u = Queue.dequeue()

        for each neighbor v of u:

            if v has not been discovered:

                distance[v] = distance[u] + 1
                previous[v] = u
                Queue.enqueue(v)

    return distance, previous, visit_order
```

#### Complexity

Each reachable vertex is discovered at most once, and each adjacency entry is examined once during traversal.

- Time Complexity: O(V + E)
- Auxiliary Space Complexity: O(V)

### 7.2. Dijkstra's Algorithm

**File:** `algorithms/dijkstra.py`

Dijkstra's algorithm calculates the minimum accumulated cost from a source vertex to every reachable vertex in a graph with nonnegative edge weights.

The algorithm uses the custom Min Heap to prioritize vertices according to their current shortest known distances.

#### Edge Relaxation

For an edge connecting u and v:

$$
d_{\mathrm{new}}(v)=d(u)+w(u,v)
$$

If the newly calculated distance is smaller than the current distance, the distance and predecessor are updated.

$$
d(v)=\min(d(v),d(u)+w(u,v))
$$

#### Algorithm Process

1. Initialize all distances to infinity.
2. Set the source distance to 0.
3. Insert the source into the Min Heap.
4. Extract the vertex with the smallest accumulated distance.
5. Examine its adjacent vertices.
6. Perform edge relaxation.
7. Insert newly discovered vertices or update existing heap entries using decrease-key.
8. Repeat until the Min Heap is empty.

#### Pseudocode

```text
DIJKSTRA(G, source):

    initialize distance and previous arrays
    initialize an empty MinHeap

    distance[source] = 0
    MinHeap.insert(source, 0)

    while MinHeap is not empty:

        u, cost = MinHeap.extract_min()

        for each neighbor v of u:

            new_cost = distance[u] + weight(u, v)

            if new_cost < distance[v]:

                distance[v] = new_cost
                previous[v] = u

                if MinHeap.contains(v):
                    MinHeap.decrease_key(v, new_cost)
                else:
                    MinHeap.insert(v, new_cost)

    return distance, previous, visit_order
```

#### Complexity

Each vertex can be extracted from the heap at most once under standard Dijkstra execution with positive edge weights.

Each successful edge relaxation may require an insertion or decrease-key operation.

- Time Complexity: O((V + E) log V)
- Auxiliary Space Complexity: O(V)

### 7.3. Algorithm Comparison

| Property | BFS | Dijkstra |
|---|---|---|
| Core Data Structure | Queue | Min Heap |
| Edge Cost | Uniform | Nonnegative weighted |
| Selection Principle | FIFO | Minimum accumulated cost |
| Optimization Objective | Minimum number of edges | Minimum total edge weight |
| Time Complexity | O(V + E) | O((V + E) log V) |
| Auxiliary Space | O(V) | O(V) |

Consider the following graph:

```text
       10
   A ────── C
   │        │
  2│        │2
   │        │
   B ────── D
        2
```

For a path from A to C:

| Algorithm | Selected Path | Number of Edges | Total Weight |
|---|---|---:|---:|
| BFS | A → C | 1 | 10 |
| Dijkstra | A → B → D → C | 3 | 6 |

BFS minimizes the number of edges, while Dijkstra minimizes the sum of edge weights. Therefore, the algorithms may produce different shortest paths even when applied to the same graph.

### 7.4. Optimal Meeting Point Selection

**File:** `algorithms/meeting_point.py`

The meeting point problem extends single-source shortest path search to multiple starting vertices.

Let:

- k be the number of participants.
- $S=\{s_1,s_2,\ldots,s_k\}$ be the set of starting vertices.
- $d(s_i,v)$ be the shortest path cost from participant i to vertex v.
- C be the set of vertices reachable from every starting vertex.

The feasible candidate set is defined as:

$$
C=\{v\in V\mid d(s_i,v)<\infty,\ \forall i\}
$$

Each starting vertex is processed independently using BFS or Dijkstra.

The resulting distance arrays are then used to evaluate every feasible meeting point candidate.

#### Min Sum Criterion

Min Sum minimizes the total movement cost across all participants.

$$
v^*=\arg\min_{v\in C}
\sum_{i=1}^{k}d(s_i,v)
$$

This criterion prioritizes overall movement efficiency.

#### Min Max Criterion

Min Max minimizes the largest individual movement cost.

$$
v^*=\arg\min_{v\in C}
\max_{1\leq i\leq k}d(s_i,v)
$$

This criterion reduces the worst individual travel burden.

#### Criterion Comparison

Consider three participants and two feasible meeting point candidates.

| Candidate | Participant 1 | Participant 2 | Participant 3 | Sum | Max |
|---|---:|---:|---:|---:|---:|
| A | 1 | 2 | 9 | 12 | 9 |
| B | 4 | 4 | 5 | 13 | 5 |

- Min Sum selects Candidate A because its total cost is smaller.
- Min Max selects Candidate B because its maximum individual cost is smaller.

The optimal meeting point depends on the selected optimization objective.

### 7.5. Candidate Evaluation

After calculating shortest paths from all starting vertices, the algorithm evaluates candidate vertices through linear traversal.

```text
MEETING_POINT(G, sources, algorithm, criterion):

    distance_arrays = []
    previous_arrays = []

    for each source in sources:

        run the selected shortest path algorithm

        store distances and predecessors

    best_node = None
    best_score = infinity

    for each vertex v in G:

        collect distances from all sources to v

        if any distance is infinity:
            continue

        if criterion is MIN_SUM:
            score = sum of distances

        else if criterion is MIN_MAX:
            score = maximum distance

        if score < best_score:

            best_node = v
            best_score = score

    reconstruct paths to best_node

    return results
```

If multiple candidates have the same score, the candidate with the smallest vertex ID is retained through sequential traversal.

If no candidate is reachable from every starting vertex, the algorithm reports that no feasible meeting point exists.

### 7.6. Path Reconstruction

Both BFS and Dijkstra maintain a `previous` array.

Each entry stores the predecessor of a vertex along its shortest path from the source.

```text
previous[1] = 0
previous[2] = 1
previous[3] = 2
```

Starting from the selected meeting vertex, the algorithm follows predecessor references until the source is reached.

```text
Backward traversal: 3 → 2 → 1 → 0

Reconstructed path: 0 → 1 → 2 → 3
```

Path reconstruction requires O(L) time, where L is the number of vertices in the reconstructed path.

### 7.7. Algorithm Outputs

| Output | Description |
|---|---|
| `meeting_node` | Selected optimal meeting vertex |
| `paths` | Reconstructed paths from all starting vertices |
| `costs` | Individual shortest path costs |
| `visit_orders` | Vertex traversal sequences |
| `total_cost` | Sum of individual costs |
| `max_cost` | Maximum individual cost |
| `search_seconds` | Measured search computation time |

## 8. Time Complexity Analysis

### 8.1. Notation

| Symbol | Definition |
|---|---|
| V | Number of vertices |
| E | Number of undirected edges |
| k | Number of participants |
| n | Number of elements in a data structure |
| deg(v) | Degree of vertex v |
| L | Number of vertices in a reconstructed path |

### 8.2. Data Structure Complexity

| Data Structure | Operation | Time Complexity |
|---|---|---|
| Graph | Initialization | O(V) |
| Graph | Edge insertion | O(1) |
| Graph | Neighbor list access | O(1) |
| Graph | Neighbor traversal | O(deg(v)) |
| Linked List | Append | O(1) |
| Linked List | Traversal | O(n) |
| Queue | Enqueue | O(1) |
| Queue | Dequeue | O(1) |
| Min Heap | Insert | O(log n), amortized |
| Min Heap | Extract minimum | O(log n) |
| Min Heap | Decrease key | O(log n) |
| Min Heap | Membership check | O(1) |

### 8.3. Algorithm Complexity

| Algorithm | Time Complexity | Auxiliary Space |
|---|---|---|
| Graph Construction | O(V + E) | O(V + E) |
| BFS | O(V + E) | O(V) |
| Dijkstra | O((V + E) log V) | O(V) |
| Candidate Evaluation | O(kV) | O(1) for scalar aggregation |
| Path Reconstruction | O(L) | O(L) |

The candidate evaluation space complexity excludes stored distance arrays. If a temporary collection of participant distances is constructed for each candidate, O(k) additional space is required.

### 8.4. Overall Meeting Point Search

For k participants, the selected shortest path algorithm is executed k times.

#### BFS-Based Search

Shortest path computation:

$$
O(k(V+E))
$$

Candidate evaluation:

$$
O(kV)
$$

Path reconstruction:

$$
O(kV)
$$

Overall search complexity:

$$
O(k(V+E))
$$

#### Dijkstra-Based Search

Shortest path computation:

$$
O(k(V+E)\log V)
$$

Candidate evaluation and path reconstruction:

$$
O(kV)
$$

Overall search complexity:

$$
O(k(V+E)\log V)
$$

These bounds describe the computational search process after graph construction. Graph loading adds O(V + E) time.

### 8.5. Overall Space Complexity

The adjacency-list-based graph requires:

$$
O(V+E)
$$

Distance arrays, predecessor arrays, and traversal results for k participants require:

$$
O(kV)
$$

Therefore, the overall space complexity, including graph storage and search results, is:

$$
O(V+E+kV)
$$

## 9. Performance Evaluation

### 9.1. Objective

The performance evaluation examines how algorithm execution time changes as the input graph size increases.

The experiment focuses on the relationship between theoretical time complexity and empirical execution time.

### 9.2. Benchmark Configuration

**File:** `algorithms/benchmark.py`

The existing benchmark evaluates BFS on path graphs of different sizes.

A path graph containing V vertices has:

$$
E=V-1
$$

Substituting this relationship into the theoretical BFS complexity gives:

$$
O(V+E)=O(V)
$$

Therefore, BFS execution time is expected to increase approximately linearly with the number of vertices in this experiment.

### 9.3. Evaluation Metrics

| Metric | Description |
|---|---|
| Number of Vertices | Input graph size |
| Number of Edges | Graph connectivity size |
| Execution Time | Measured BFS computation time |
| Growth Trend | Relationship between graph size and execution time |

### 9.4. Running the Benchmark

Start the application:

```bash
python app.py
```

Navigate to:

```text
http://127.0.0.1:5000/complexity
```

The complexity page provides the implemented benchmark results and theoretical complexity information.

### 9.5. Result Interpretation

For path graphs, the number of edges increases proportionally with the number of vertices. Consequently, the expected BFS growth rate is linear.

Measured execution times may vary due to:

- Hardware performance
- Python interpreter overhead
- Memory allocation
- Operating system scheduling
- Background processes

The benchmark evaluates empirical BFS performance under a specific graph topology. It does not independently establish performance for every graph structure or verify the empirical complexity of Dijkstra.

## 10. Testing and Edge Cases

### 10.1. Testing Objectives

Testing should verify both data structure invariants and algorithm correctness.

The primary objectives are:

- Verify correct insertion and removal operations.
- Validate adjacency relationships in undirected graphs.
- Verify FIFO ordering in Queue operations.
- Verify the minimum heap property after heap updates.
- Validate shortest path distances and reconstructed paths.
- Verify meeting point selection under different criteria.
- Handle disconnected graphs and invalid inputs.

### 10.2. Data Structure Test Cases

| Data Structure | Test Case | Expected Result |
|---|---|---|
| Graph | Add an undirected edge | Both adjacency lists are updated |
| Linked List | Append to an empty list | Head and tail reference the new entry |
| Linked List | Append multiple entries | Entries retain insertion order |
| Queue | Enqueue and dequeue multiple elements | Elements are removed in FIFO order |
| Queue | Dequeue from an empty queue | Underflow is handled |
| Min Heap | Insert multiple elements | Minimum-distance entry becomes the root |
| Min Heap | Extract the minimum element | Heap property is maintained |
| Min Heap | Decrease an existing key | Entry moves to its correct position |
| Min Heap | Swap heap entries | Position array remains consistent |
| Min Heap | Extract from an empty heap | Underflow is handled |

### 10.3. Algorithm Test Cases

#### Test Case 1: Uniform Edge Weights

```text
0 ── 1 ── 2 ── 3
```

All edges have a weight of 1.

Starting vertex: 0

Expected distances:

```text
BFS:      [0, 1, 2, 3]
Dijkstra: [0, 1, 2, 3]
```

Both algorithms should return equivalent shortest path costs.

#### Test Case 2: Nonuniform Edge Weights

```text
       10
   0 ────── 2
   │        │
  2│        │2
   │        │
   1 ────── 3
        2
```

Starting vertex: 0

Target vertex: 2

Expected results:

| Algorithm | Path | Algorithm Cost |
|---|---|---:|
| BFS | 0 → 2 | 1 |
| Dijkstra | 0 → 1 → 3 → 2 | 6 |

This test demonstrates the difference between minimizing edge count and minimizing accumulated weight.

#### Test Case 3: Disconnected Graph

```text
0 ── 1 ── 2      3
```

Starting vertices: 0 and 3

Vertex 3 is isolated.

Expected result:

```text
No feasible meeting point.
```

A valid meeting point must be reachable from every participant.

#### Test Case 4: Starting Vertex as Meeting Point

```text
0 ── 1 ── 2
```

Starting vertices: 0, 1, and 2

Assuming uniform edge weights:

```text
Meeting point: 1
Individual costs: [1, 0, 1]
Total cost: 2
Maximum cost: 1
```

A participant whose starting vertex is selected as the meeting point has a movement cost of 0.

#### Test Case 5: Equal Candidate Scores

```text
0 ── 1
```

Starting vertices: 0 and 1

Edge weight: 1

Both vertices have identical Min Sum and Min Max scores.

Expected result:

```text
Meeting point: 0
```

The smaller vertex ID is retained when candidate scores are equal.

### 10.4. Edge Case Handling

| Edge Case | Expected Behavior |
|---|---|
| Disconnected starting vertices | Report no feasible meeting point |
| Isolated vertex | Preserve infinite distances to unreachable vertices |
| Insufficient starting vertices | Reject the search request |
| Invalid vertex ID | Reject invalid input |
| Equal candidate scores | Retain the smallest vertex ID |
| Source equals meeting point | Return a zero-cost path |
| Empty Queue | Handle underflow |
| Empty Min Heap | Handle underflow |

### 10.5. Test Verification Status

The test cases above define expected behavior based on the implemented data structures and algorithms.

They should be executed against the final implementation before submission. Expected results are not presented as measured or verified test results.

A separate automated unit test suite should be included to ensure reproducibility.

## 11. Limitations and Future Improvements

### 11.1. Current Limitations

- Edge weights are based on pixel distances rather than real-world travel distances or travel times.
- Vertex IDs are required to be sequential integers because the internal data structures use array-based indexing.
- The entire shortest path search is executed independently for each participant.
- The graph is reconstructed from JSON for each meeting point search request.
- The current benchmark primarily evaluates BFS on path graphs.
- Map editor coordinates and application Canvas coordinates must remain consistent.

### 11.2. Future Improvements

- Extend performance comparisons to both BFS and Dijkstra.
- Evaluate algorithms on sparse, dense, and disconnected graphs.
- Introduce additional graph topologies for benchmarking.
- Compare adjacency lists with adjacency matrices.
- Investigate alternative priority queue implementations.
- Explore optimization strategies for repeated shortest path queries.
- Expand automated unit tests and boundary condition tests.
- Support dynamic edge weights and graph modifications.

## Conclusion

This project demonstrates how fundamental data structures can be combined with graph algorithms to solve a multi-source meeting point optimization problem.

The adjacency-list-based Graph provides a space-efficient representation of sparse map data. The custom Linked List supports constant-time adjacency insertion, the FIFO Queue enables BFS traversal, and the binary Min Heap supports efficient minimum-distance selection and distance updates in Dijkstra's algorithm.

By combining shortest path computation with Min Sum and Min Max optimization criteria, the project illustrates the relationship between data structure design, algorithm selection, computational complexity, and practical optimization objectives.
