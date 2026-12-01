
from algorithms.bfs import bfs
from algorithms.dijkstra import dijkstra


def _reconstruct_path(previous, source, destination):
    """
    이전 노드 정보를 이용하여 최단 경로를 복원한다.

    Parameters:
        previous: 이전 노드 배열
        source: 출발 노드
        destination: 도착 노드

    Returns:
        출발 노드부터 도착 노드까지의 경로
    """

    path = []
    current = destination

    while current != -1:
        path.append(current)

        if current == source:
            break

        current = previous[current]

    # 출발점까지 경로가 연결되지 않은 경우
    if path[-1] != source:
        return []

    # 역순으로 저장된 경로를 뒤집기
    left = 0
    right = len(path) - 1

    while left < right:
        path[left], path[right] = path[right], path[left]
        left += 1
        right -= 1

    return path


def find_meeting_point(graph, sources, algorithm, criterion):
    """
    여러 출발점에서 최적의 만남 장소를 탐색한다.

    Parameters:
        graph: Graph 객체
        sources: 여러 출발 노드 ID 목록
        algorithm: "bfs" 또는 "dijkstra"
        criterion: "min_sum" 또는 "min_max"

    Returns:
        meeting_node: 최적의 만남 장소 노드 ID
        paths: 출발점별 최단 경로
        costs: 출발점별 이동 비용
        visit_orders: 출발점별 탐색 순서
    """

    # 1. 입력값 확인
    if len(sources) == 0:
        raise ValueError("At least one source is required.")

    if algorithm == "bfs":
        search = bfs
    elif algorithm == "dijkstra":
        search = dijkstra
    else:
        raise ValueError("Invalid algorithm.")

    if criterion != "min_sum" and criterion != "min_max":
        raise ValueError("Invalid meeting criterion.")

    # 2. 각 출발점에서 최단 거리 탐색
    all_distances = []
    all_previous = []
    all_visit_orders = []

    for source in sources:

        distances, previous, visit_order = search(graph, source)

        all_distances.append(distances)
        all_previous.append(previous)
        all_visit_orders.append(visit_order)

    # 3. 최적의 만남 장소 탐색
    meeting_node = None
    best_score = float('inf')

    for node in range(graph.num_nodes):

        total_cost = 0
        max_cost = 0
        reachable = True

        # 모든 참여자가 해당 노드에 도달할 수 있는지 확인
        for i in range(len(sources)):

            distance = all_distances[i][node]

            if distance == float('inf'):
                reachable = False
                break

            total_cost += distance

            if distance > max_cost:
                max_cost = distance

        # 도달할 수 없는 장소는 후보에서 제외
        if not reachable:
            continue

        # 선택 기준에 따른 점수 계산
        if criterion == "min_sum":
            score = total_cost
        else:
            score = max_cost

        # 더 좋은 장소가 발견된 경우 갱신
        # 같은 점수라면 먼저 발견된 작은 노드 ID 유지
        if score < best_score:
            best_score = score
            meeting_node = node

    # 4. 공통으로 도달 가능한 장소가 없는 경우
    if meeting_node is None:
        return None, [], [], []

    # 5. 참여자별 경로 및 이동 비용 복원
    paths = []
    costs = []

    for i in range(len(sources)):

        source = sources[i]

        path = _reconstruct_path(
            all_previous[i],
            source,
            meeting_node
        )

        paths.append(path)
        costs.append(all_distances[i][meeting_node])

    # 6. 최종 결과 반환
    return (
        meeting_node,
        paths,
        costs,
        all_visit_orders
    )

