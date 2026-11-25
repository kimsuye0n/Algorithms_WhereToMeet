class MinHeap:
    def __init__(self, num_nodes):
        self.heap = []
        self.position = [-1] * num_nodes
        
    def is_empty(self):
        return len(self.heap) == 0
    
    def contains(self, node_id):
        return self.position[node_id] != -1
    
    def _swap(self, i, j):
        self.heap[i], self.heap[j] = self.heap[j], self.heap[i]
        
        self.position[self.heap[i][0]] = i
        self.position[self.heap[j][0]] = j
        
    def _sift_up(self, i):
        while i > 0:
            parent = (i - 1) // 2
            
            if self.heap[parent][1] <= self.heap[i][1]:
                break
            
            self._swap(i, parent)
            i = parent
            
    def _sift_down(self, i):
        size = len(self.heap)
        
        while True:
            smallest = i
            left = 2 * i + 1
            right = 2 * i + 2
            
            if left < size:
                if self.heap[left][1] < self.heap[smallest][1]:
                    smallest = left
                    
            if right < size:
                if self.heap[right][1] < self.heap[smallest][1]:
                    smallest = right
                    
            if smallest == i:
                break
            
            self._swap(i, smallest)
            i = smallest
            
    def insert(self, node_id, distance):
        if self.contains(node_id):
            raise ValueError("Node already exist in heap")
        
        self.heap.append((node_id, distance))
        
        i = len(self.heap) - 1
        self.position[node_id] = i
        
        self._sift_up(i)
        
    def extract_min(self):
        if self.is_empty():
            raise IndexError("Heap is empty")
        
        min_node = self.heap[0]
        
        self._swap(0, len(self.heap) - 1)
        self.heap.pop()
        
        self.position[min_node[0]] = -1
        
        if not self.is_empty():
            self._sift_down(0)
            
        return min_node
    
    def decrease_key(self, node_id, distance):
        if not self.contains(node_id):
            raise ValueError("Node does not exist in heap")
        
        i = self.position[node_id]
        
        if distance > self.heap[i][1]:
            raise ValueError("New distance must not be greater")
        
        self.heap[i] = (node_id, distance)
        self._sift_up(i)
        
        
heap = MinHeap(5)

# 빈 힙 확인
assert heap.is_empty()

# 원소 삽입
heap.insert(0, 10)
heap.insert(1, 5)
heap.insert(2, 8)
heap.insert(3, 15)

# 노드 존재 여부 확인
assert heap.contains(0)
assert heap.contains(3)
assert not heap.contains(4)

# 최솟값 추출 확인
assert heap.extract_min() == (1, 5)
assert not heap.contains(1)

# 이동 비용 갱신 확인
heap.decrease_key(3, 2)

assert heap.extract_min() == (3, 2)
assert heap.extract_min() == (2, 8)
assert heap.extract_min() == (0, 10)

# 모든 원소 삭제 후 상태 확인
assert heap.is_empty()
assert heap.position == [-1] * 5

# 빈 힙에 다시 삽입
heap.insert(4, 7)
assert heap.extract_min() == (4, 7)

# 빈 힙 삭제 테스트 (Edge Case)
try:
    heap.extract_min()
except IndexError:
    print("Empty heap test passed!")
else:
    raise AssertionError("Expected IndexError")

print("All tests passed!")