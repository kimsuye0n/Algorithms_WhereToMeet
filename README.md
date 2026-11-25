# Where To Meet?

Optimal Meeting Point Finder Using BFS and Dijkstra Algorithm

## 1. Development Environment

| 항목 | 내용 |
| --- | --- |
| 자료구조 및 알고리즘 | Python |
| Frontend | HTML, CSS, JavaScript |
| Backend | Flask |
| 데이터 교환 형식 | JSON |
| 함수 및 변수명 | snake_case (Python) |
| 클래스명 | PascalCase |
| 노드 ID | 0부터 시작하는 연속적인 정수 |
| 이동 비용 | 양의 정수 |

## 2. Project Structure

```text
Where-To-Meet/
├── app.py
├── structures/
│   ├── __init__.py
│   ├── linked_list.py
│   ├── graph.py
│   ├── queue.py
│   └── min_heap.py
├── algorithms/
│   ├── __init__.py
│   ├── bfs.py
│   ├── dijkstra.py
│   └── meeting_point.py
├── data/
│   └── map_data.json
├── templates/
│   └── index.html
├── static/
│   ├── css/
│   ├── js/
│   └── images/
│       └── map.png
├── tests/
└── README.md
```

## 3. Map Data Format

모든 자료구조, 알고리즘 및 UI는 동일한 지도 데이터 형식을 사용한다.

### `data/map_data.json`

```json
{
    "nodes": [
        {"id": 0, "x": 100, "y": 200},
        {"id": 1, "x": 150, "y": 200},
        {"id": 2, "x": 150, "y": 300}
    ],
    "edges": [
        {"from": 0, "to": 1, "weight": 50},
        {"from": 1, "to": 2, "weight": 100}
    ]
}
```

| Field | Description |
| --- | --- |
| `id` | 노드의 고유 번호 |
| `x`, `y` | 원본 지도 이미지 기준 픽셀 좌표 |
| `from`, `to` | 간선으로 연결된 두 노드의 ID |
| `weight` | 간선의 이동 비용 |

### Data Rules

- 노드 ID는 0부터 시작하는 연속적인 정수를 사용한다.
- 좌표는 원본 이미지의 왼쪽 상단을 원점으로 한다.
- 간선의 가중치는 양의 정수로 설정한다.
- 무방향 그래프이므로 JSON에는 각 간선을 한 번만 기록한다.
- Graph 객체 생성 시 간선을 양방향으로 저장한다.

## 4. Data Structure Interfaces

자료구조 구현 시 아래 클래스명, 메서드명, 매개변수 및 반환값을 준수한다.

### 4.1. Linked List

- File: `structures/linked_list.py`
- Class: `LinkedList`
- Purpose: 인접 노드 및 이동 비용 저장

| Method / Attribute | Description | Return |
| --- | --- | --- |
| `LinkedList()` | 연결 리스트 생성 | LinkedList |
| `append(node_id, weight)` | 인접 노드 추가 | None |
| `head` | 첫 번째 연결 리스트 노드 | ListNode 또는 None |

#### ListNode

```python
class ListNode:
    def __init__(self, node_id, weight):
        self.node_id = node_id
        self.weight = weight
        self.next = None
```

### 4.2. Graph

- File: `structures/graph.py`
- Class: `Graph`
- Purpose: Linked List 기반 가중치 무방향 그래프 구현

| Method / Attribute | Description | Return |
| --- | --- | --- |
| `Graph(num_nodes)` | 그래프 생성 | Graph |
| `add_edge(u, v, weight)` | 양방향 간선 추가 | None |
| `get_neighbors(node_id)` | 인접 연결 리스트의 첫 번째 원소 조회 | ListNode 또는 None |
| `num_nodes` | 전체 노드 수 | int |

#### Usage

```python
graph = Graph(3)

graph.add_edge(0, 1, 50)
graph.add_edge(1, 2, 100)
```

#### Neighbor Traversal

```python
current = graph.get_neighbors(node_id)

while current is not None:
    neighbor = current.node_id
    weight = current.weight

    # 탐색 로직

    current = current.next
```

### 4.3. Queue

- File: `structures/queue.py`
- Class: `Queue`
- Purpose: BFS의 FIFO 탐색 순서 관리

| Method | Description | Return |
| --- | --- | --- |
| `Queue()` | 큐 생성 | Queue |
| `enqueue(node_id)` | 노드 삽입 | None |
| `dequeue()` | 가장 먼저 삽입된 노드 제거 | int |
| `is_empty()` | 큐가 비어 있는지 확인 | bool |

빈 Queue에서 `dequeue()` 호출 시 `IndexError`를 발생시킨다.

### 4.4. Min Heap

- File: `structures/min_heap.py`
- Class: `MinHeap`
- Purpose: Dijkstra의 탐색 우선순위 관리

| Method | Description | Return |
| --- | --- | --- |
| `MinHeap(num_nodes)` | 최소 힙 생성 | MinHeap |
| `insert(node_id, distance)` | 노드 및 거리 삽입 | None |
| `extract_min()` | 거리가 가장 짧은 원소 제거 | (node_id, distance) |
| `decrease_key(node_id, distance)` | 기존 노드의 거리 감소 | None |
| `contains(node_id)` | 힙 내 노드 존재 여부 확인 | bool |
| `is_empty()` | 힙이 비어 있는지 확인 | bool |

빈 Min Heap에서 `extract_min()` 호출 시 `IndexError`를 발생시킨다.

## 5. Algorithm Interfaces

### 5.1. BFS & Dijkstra

BFS와 Dijkstra는 동일한 입력 및 반환 형식을 사용한다.

- BFS: `algorithms/bfs.py`
- Dijkstra: `algorithms/dijkstra.py`

```python
def bfs(graph, source):
    # BFS implementation
    return distances, previous, visit_order
```

```python
def dijkstra(graph, source):
    # Dijkstra implementation
    return distances, previous, visit_order
```

#### Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `graph` | Graph | 탐색 대상 그래프 |
| `source` | int | 시작 노드 ID |

#### Return Values

| Variable | Type | Description |
| --- | --- | --- |
| `distances` | list | 각 노드까지의 최단 이동 비용 |
| `previous` | list | 최단 경로상 이전 노드 ID |
| `visit_order` | list | 노드 탐색 순서 |

#### Return Example

```python
distances = [0, 2, 5, 7, float('inf')]
previous = [-1, 0, 1, 2, -1]
visit_order = [0, 1, 2, 3]
```

- `distances`와 `previous`의 인덱스는 노드 ID에 대응한다.
- `previous`는 최단 경로 복원에 사용한다.
- `visit_order`는 탐색 과정 애니메이션에 사용한다.
- Dijkstra는 최단 거리가 확정된 순서대로 `visit_order`를 기록한다.

### 5.2. Optimal Meeting Point

- File: `algorithms/meeting_point.py`
- Function: `find_meeting_point()`

```python
def find_meeting_point(graph, sources, algorithm, criterion):
    # Meeting point search implementation
    return meeting_node, paths, costs, visit_orders
```

#### Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `graph` | Graph | 탐색 대상 그래프 |
| `sources` | list | 출발 노드 ID 목록 |
| `algorithm` | str | `"bfs"` 또는 `"dijkstra"` |
| `criterion` | str | `"min_sum"` 또는 `"min_max"` |

#### Return Values

| Variable | Type | Description |
| --- | --- | --- |
| `meeting_node` | int 또는 None | 최적 만남 장소의 노드 ID |
| `paths` | list | 시작점별 최단 경로 |
| `costs` | list | 시작점별 최단 이동 비용 |
| `visit_orders` | list | 시작점별 탐색 순서 |

`paths`, `costs`, `visit_orders`의 순서는 `sources`의 순서와 동일하게 유지한다.

#### Optimization Criteria

- `min_sum`: 모든 시작점에서 만남 장소까지의 이동 비용 합을 최소화한다.
- `min_max`: 시작점별 이동 비용 중 최댓값을 최소화한다.

## 6. Common Algorithm Rules

| Case | Rule |
| --- | --- |
| BFS 이동 비용 | 모든 간선의 가중치를 1로 간주 |
| Dijkstra 이동 비용 | 지도 데이터의 가중치 사용 |
| 시작 노드의 거리 | `0` |
| 도달 불가능한 노드의 거리 | `float('inf')` |
| 이전 노드가 없는 경우 | `-1` |
| 최적 만남 장소가 여러 개인 경우 | 노드 ID가 가장 작은 장소 선택 |
| 공통으로 도달 가능한 장소가 없는 경우 | `meeting_node = None` |
| 만남 장소 후보 | 모든 시작점에서 도달 가능한 노드 |
| 시작점 자체가 최적의 만남 장소인 경우 | 허용 |

## 7. API Specification

### Find Meeting Point

```http
POST /api/meeting-point
Content-Type: application/json
```

#### Request

```json
{
    "sources": [0, 5, 12, 20],
    "algorithm": "dijkstra",
    "criterion": "min_sum"
}
```

#### Success Response

```json
{
    "success": true,
    "meeting_node": 7,
    "paths": [
        [0, 3, 7],
        [5, 7],
        [12, 9, 7],
        [20, 15, 7]
    ],
    "costs": [50, 20, 70, 60],
    "visit_orders": [
        [0, 1, 3, 7],
        [5, 4, 7],
        [12, 9, 7],
        [20, 15, 7]
    ],
    "total_cost": 200,
    "max_cost": 70
}
```

#### Response Fields

| Field | Description |
| --- | --- |
| `success` | 만남 장소 탐색 성공 여부 |
| `meeting_node` | 최적 만남 장소의 노드 ID |
| `paths` | 시작점별 최단 경로 |
| `costs` | 시작점별 최단 이동 비용 |
| `visit_orders` | 시작점별 탐색 순서 |
| `total_cost` | 전체 이동 비용의 합 |
| `max_cost` | 개인별 이동 비용의 최댓값 |

#### Failure Response

모든 시작점에서 공통으로 도달 가능한 장소가 없는 경우:

```json
{
    "success": false,
    "meeting_node": null,
    "message": "No reachable meeting point."
}
```

## 8. Implementation Rules

### From Scratch

- [ ] Linked List 직접 구현
- [ ] Graph 직접 구현
- [ ] Queue 직접 구현
- [ ] Min Heap 직접 구현
- [ ] BFS 직접 구현
- [ ] Dijkstra 직접 구현
- [ ] Linear Search 직접 구현

### Restrictions

- 핵심 알고리즘 및 자료구조에서 `heapq`, `sort()`,
  `sorted()`, 내장 `dict`, `set`을 사용하지 않는다.
- 외부 라이브러리는 입출력, 시각화 및 웹 UI 용도로만 사용한다.
- JSON 입출력 및 Flask 응답 처리는 핵심 알고리즘과 분리한다.

### Testing & Complexity

- 각 자료구조 및 알고리즘에 대한 단위 테스트를 작성한다.
- 최소 하나 이상의 Edge Case를 검증한다.
- 핵심 연산별 Big-O 시간 복잡도를 기록한다.
- 입력 크기에 따른 실행 시간 변화를 측정한다.

## 9. Test Cases

| Test Case | Description |
| --- | --- |
| Uniform Travel Costs | BFS를 활용한 최적의 만남 장소 탐색 |
| Varying Travel Costs | Dijkstra를 활용한 최적의 만남 장소 탐색 |
| Disconnected Road Networks | 공통으로 도달 가능한 만남 장소가 없는 경우 처리 |
| Small vs. Large Road Networks | 도로망 크기에 따른 실행 시간 비교 |

## 10. Collaboration Rules

- 클래스명, 메서드명, 매개변수 및 반환 형식을 준수한다.
- 공통 인터페이스 변경 시 팀원들과 사전에 합의한다.
- 담당 기능의 단위 테스트를 작성한 후 코드를 병합한다.
- 인터페이스 변경 사항은 README에 반영한다.