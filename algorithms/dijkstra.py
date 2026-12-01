
from structures.min_heap import MinHeap


def dijkstra(graph, source):
    """
    Dijkstra 알고리즘을 이용하여 출발 노드에서
    모든 노드까지의 최단 이동 비용을 계산한다.

    Parameters:
        graph: Graph 객체
        source: 시작 노드 ID

    Returns:
        distances: 각 노드까지의 최단 이동 비용
        previous: 최단 경로상 이전 노드
        visit_order: 노드 탐색 순서
    """

    # 1. 초기화
    distances = [float('inf')] * graph.num_nodes
    previous = [-1] * graph.num_nodes
    visit_order = []

    # 2. Min Heap 생성 및 출발 노드 설정
    min_heap = MinHeap(graph.num_nodes)

    distances[source] = 0
    min_heap.insert(source, 0)

    # 3. Dijkstra 탐색
    while not min_heap.is_empty():

        # 누적 거리가 가장 짧은 노드 선택
        current, current_distance = min_heap.extract_min()

        # 이미 최단 거리가 확정된 노드인지 확인
        if current_distance > distances[current]:
            continue

        # 탐색 순서 기록
        visit_order.append(current)

        # 현재 노드와 연결된 인접 노드 확인
        neighbor = graph.get_neighbors(current)

        while neighbor is not None:

            next_node = neighbor.node_id
            weight = neighbor.weight

            # 새로운 이동 비용 계산
            new_distance = distances[current] + weight

            # 기존 거리보다 짧은 경우 갱신
            if new_distance < distances[next_node]:

                distances[next_node] = new_distance
                previous[next_node] = current

                # Min Heap에 노드 삽입 또는 거리 감소
                if min_heap.contains(next_node):
                    min_heap.decrease_key(next_node, new_distance)
                else:
                    min_heap.insert(next_node, new_distance)

            neighbor = neighbor.next

    # 4. 결과 반환
    return distances, previous, visit_order

