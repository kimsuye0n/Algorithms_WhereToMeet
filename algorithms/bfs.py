
from structures.queue import Queue


def bfs(graph, source):
    """
    BFS를 이용하여 출발 노드에서 모든 노드까지의 최단 거리를 계산한다.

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

    # 2. Queue 생성 및 출발 노드 설정
    queue = Queue()

    distances[source] = 0
    queue.enqueue(source)

    # 3. BFS 탐색
    while not queue.is_empty():

        # Queue에서 가장 먼저 들어간 노드 꺼내기
        current = queue.dequeue()

        # 탐색 순서 기록
        visit_order.append(current)

        # 현재 노드와 연결된 인접 노드 확인
        neighbor = graph.get_neighbors(current)

        while neighbor is not None:

            next_node = neighbor.node_id

            # 아직 방문하지 않은 노드인지 확인
            if distances[next_node] == float('inf'):

                # 이동 비용은 항상 1로 계산
                distances[next_node] = distances[current] + 1

                # 이전 노드 저장
                previous[next_node] = current

                # 다음 탐색을 위해 Queue에 삽입
                queue.enqueue(next_node)

            neighbor = neighbor.next

    # 4. 결과 반환
    return distances, previous, visit_order

