const $ = id => document.getElementById(id);
const canvas = $("mapCanvas");
const ctx = canvas.getContext("2d");
const background = new Image();

const colors = [
    "#f2ad55",
    "#a88bd5",
    "#5caaa3",
    "#e58eaa",
    "#668dcc",
    "#91a85e"
];

let mapData = null;
let nodeById = new Map();
let selectedSources = [];

let animationData = null;
let phase = "idle";
let exploreStep = 0;
let routeStep = 0;

let timer = null;
let playing = false;


// ========================================
// 1. 지도 데이터 불러오기
// ========================================

async function initializeMap() {
    try {
        const response = await fetch("/api/map-data");

        if (!response.ok) {
            throw new Error("지도 데이터를 불러오지 못했습니다.");
        }

        mapData = await response.json();

        nodeById = new Map(
            mapData.nodes.map(n => [n.id, n])
        );

        $("nodeStat").textContent = mapData.nodes.length;
        $("edgeStat").textContent = mapData.edges.length;

        background.onload = () => {
            $("mapStatus").textContent = "🌱 마을 준비 완료!";
            drawMap();
        };

        background.onerror = () => {
            $("mapStatus").textContent = "지도 이미지 오류";
            $("status").textContent =
                "data/map_background.png 경로를 확인해 주세요.";
        };

        background.src = "/map-background";

    } catch (error) {
        $("mapStatus").textContent = "지도 로딩 실패";
        $("status").textContent = error.message;
    }
}


// ========================================
// 2. 지도 그리기
// ========================================

function drawMap() {
    if (!mapData || !background.complete ||
        !background.naturalWidth) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(
        background,
        0,
        0,
        canvas.width,
        canvas.height
    );

    // 기본 간선
    ctx.strokeStyle = "rgba(83, 110, 70, .55)";
    ctx.lineWidth = 2;

    for (const edge of mapData.edges) {
        const a = nodeById.get(edge.from);
        const b = nodeById.get(edge.to);

        if (!a || !b) continue;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
    }

    // 탐색 과정 표시
    if (animationData && phase !== "idle") {

        animationData.visit_orders.forEach((order, i) => {

            const color = colors[i % colors.length];

            order.slice(0, exploreStep).forEach(id => {

                const n = nodeById.get(id);
                if (!n) return;

                ctx.beginPath();
                ctx.arc(n.x, n.y, 10, 0, Math.PI * 2);

                ctx.fillStyle = color;
                ctx.globalAlpha = .75;
                ctx.fill();
                ctx.globalAlpha = 1;

                ctx.strokeStyle = "#fff8e8";
                ctx.lineWidth = 2;
                ctx.stroke();
            });
        });
    }

    // 최종 경로 표시
    if (animationData &&
        (phase === "route" || phase === "done")) {

        animationData.paths.forEach((path, i) => {

            if (!path || path.length < 2) return;

            const count = phase === "done"
                ? path.length
                : Math.min(routeStep + 1, path.length);

            ctx.beginPath();
            ctx.strokeStyle = colors[i % colors.length];
            ctx.lineWidth = 6;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            for (let j = 0; j < count; j++) {

                const n = nodeById.get(path[j]);
                if (!n) continue;

                if (j === 0) {
                    ctx.moveTo(n.x, n.y);
                } else {
                    ctx.lineTo(n.x, n.y);
                }
            }

            ctx.stroke();
        });
    }

    // 노드 표시
    for (const n of mapData.nodes) {

        let fill = "#7896d6";
        let radius = 6;

        if (selectedSources.includes(n.id)) {
            fill = "#55a76c";
            radius = 9;
        }

        if (
            animationData &&
            phase === "done" &&
            n.id === animationData.meeting_node
        ) {
            fill = "#e66b61";
            radius = 13;
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y + 2, radius + 1, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(50,40,30,.2)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();

        ctx.lineWidth = 2;
        ctx.strokeStyle = "#fff8e8";
        ctx.stroke();

        ctx.font = "bold 12px Arial";
        ctx.textAlign = "left";
        ctx.fillStyle = "#493b2d";
        ctx.fillText(n.id, n.x + 9, n.y - 9);
    }
}


// ========================================
// 3. 지도에서 노드 선택
// ========================================

canvas.addEventListener("click", event => {

    if (!mapData) return;

    const rect = canvas.getBoundingClientRect();

    const x = (event.clientX - rect.left)
        * canvas.width / rect.width;

    const y = (event.clientY - rect.top)
        * canvas.height / rect.height;

    let nearest = null;
    let minDistance = 30;

    for (const n of mapData.nodes) {

        const distance = Math.hypot(
            n.x - x,
            n.y - y
        );

        if (distance < minDistance) {
            minDistance = distance;
            nearest = n;
        }
    }

    if (!nearest) {
        $("status").textContent =
            "노드 가까이를 클릭해 주세요.";
        return;
    }

    resetVisuals();

    if (selectedSources.includes(nearest.id)) {

        selectedSources = selectedSources.filter(
            id => id !== nearest.id
        );

    } else {

        selectedSources.push(nearest.id);
    }

    selectedSources.sort((a, b) => a - b);

    updateSelection();
    drawMap();
});


// ========================================
// 4. 출발지 선택 목록
// ========================================

function updateSelection() {

    $("selectedCount").textContent =
        `선택된 출발지 ${selectedSources.length}개`;

    $("selectedStat").textContent =
        selectedSources.length;

    $("runButton").disabled =
        selectedSources.length < 2;

    const list = $("selectedList");

    list.replaceChildren();

    if (!selectedSources.length) {

        const empty = document.createElement("span");

        empty.className = "empty-text";
        empty.textContent =
            "지도에서 노드를 클릭해 주세요.";

        list.append(empty);
    }

    selectedSources.forEach(id => {

        const button = document.createElement("button");

        button.className = "node-chip";
        button.type = "button";
        button.textContent = `Node ${id} ×`;

        button.onclick = () => removeSource(id);

        list.append(button);
    });

    $("status").textContent =
        selectedSources.length < 2
            ? "최소 2개의 출발지를 선택해 주세요."
            : `${selectedSources.length}개의 출발지가 선택되었어요.`;
}


function removeSource(id) {

    selectedSources = selectedSources.filter(
        x => x !== id
    );

    resetVisuals();
    updateSelection();
    drawMap();
}


function clearSources() {

    selectedSources = [];

    resetVisuals();
    updateSelection();
    drawMap();
}


function resetVisuals() {

    stopTimer();

    animationData = null;
    phase = "idle";

    $("animationPanel").hidden = true;
    $("resultPanel").hidden = true;
}


// ========================================
// 5. 최적 만남 지점 찾기
// ========================================

async function findMeetingPoint() {

    if (selectedSources.length < 2) return;

    stopTimer();

    $("runButton").disabled = true;
    $("runButton").textContent = "🌱 계산 중...";
    $("status").textContent = "경로를 계산 중이에요.";

    try {

        const response = await fetch(
            "/api/meeting-point",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    sources: [...selectedSources],
                    algorithm: $("algorithm").value,
                    criterion: $("criterion").value
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "요청 실패"
            );
        }

        if (!data.success) {

            $("resultPanel").hidden = false;

            $("resultContent").textContent =
                data.message || "공통 만남 지점이 없습니다.";

            return;
        }

        if (
            !Array.isArray(data.visit_orders) ||
            !Array.isArray(data.paths)
        ) {
            throw new Error(
                "API 응답에 visit_orders 또는 paths가 없습니다."
            );
        }

        startVisualization(data);

    } catch (error) {

        $("status").textContent =
            "오류: " + error.message;

    } finally {

        $("runButton").disabled =
            selectedSources.length < 2;

        $("runButton").textContent =
            "🌷 최적 만남 지점 찾기";
    }
}


// ========================================
// 6. 애니메이션 시작
// ========================================

function startVisualization(data) {

    stopTimer();

    animationData = data;

    phase = "explore";
    exploreStep = 0;
    routeStep = 0;

    $("animationPanel").hidden = false;
    $("resultPanel").hidden = true;

    playing = true;

    $("playButton").textContent =
        "⏸ 일시정지";

    updateAnimationUI();
    drawMap();

    startTimer();
}


function startTimer() {

    if (timer !== null) {
        clearInterval(timer);
    }

    if (playing) {

        timer = setInterval(
            advanceStep,
            Number($("animationSpeed").value)
        );
    }
}


function stopTimer() {

    playing = false;

    if (timer !== null) {
        clearInterval(timer);
        timer = null;
    }

    if ($("playButton")) {
        $("playButton").textContent = "▶ 재생";
    }
}


// ========================================
// 7. 재생 및 일시정지
// ========================================

function togglePlay() {

    if (!animationData || phase === "done") return;

    if (playing) {

        stopTimer();

    } else {

        playing = true;

        $("playButton").textContent =
            "⏸ 일시정지";

        startTimer();
    }
}


// ========================================
// 8. 탐색 한 단계 진행
// ========================================

function advanceStep() {

    if (!animationData || phase === "done") return;

    if (phase === "explore") {

        const max = Math.max(
            ...animationData.visit_orders.map(a => a.length)
        );

        exploreStep++;

        if (exploreStep >= max) {

            exploreStep = max;
            phase = "route";
            routeStep = 0;
        }

    } else if (phase === "route") {

        const max = Math.max(
            ...animationData.paths.map(a => a.length)
        );

        routeStep++;

        if (routeStep >= max) {

            phase = "done";

            stopTimer();

            showResult(animationData);
        }
    }

    updateAnimationUI();
    drawMap();
}


// ========================================
// 9. 진행 상황 표시
// ========================================

function updateAnimationUI() {

    const maxExplore = Math.max(
        ...animationData.visit_orders.map(a => a.length)
    );

    const maxRoute = Math.max(
        ...animationData.paths.map(a => a.length)
    );

    let percent = 0;
    let label = "";
    let detail = "";

    if (phase === "explore") {

        percent = 70 * exploreStep /
            Math.max(1, maxExplore);

        label = "🌱 노드 탐색 중";

        detail =
            `탐색 단계 ${exploreStep} / ${maxExplore}`;

    } else if (phase === "route") {

        percent = 70 + 30 * routeStep /
            Math.max(1, maxRoute - 1);

        label = "🌼 최종 경로 표시 중";

        detail =
            `Node ${animationData.meeting_node}까지 경로를 그리고 있어요.`;

    } else {

        percent = 100;
        label = "✨ 탐색 완료!";

        detail =
            `Node ${animationData.meeting_node}에서 만났어요!`;
    }

    $("phaseText").textContent = label;

    $("progressText").textContent =
        `${Math.round(percent)}%`;

    $("progressBar").style.width =
        `${percent}%`;

    $("currentNodeText").textContent = detail;
}


// ========================================
// 10. 속도 조절 및 다시 보기
// ========================================

function changeSpeed() {

    if (playing) {
        startTimer();
    }
}


function replay() {

    if (animationData) {
        startVisualization(animationData);
    }
}


// ========================================
// 11. 결과 표시
// ========================================

function showResult(data) {

    $("resultPanel").hidden = false;

    const box = $("resultContent");

    box.replaceChildren();

    const card = document.createElement("div");

    card.className = "meeting-card";

    const title = document.createElement("div");

    title.textContent =
        "🌸 우리들의 만남 장소 🌸";

    const node = document.createElement("div");

    node.className = "big";

    node.textContent =
        `Node ${data.meeting_node}`;

    card.append(title, node);

    box.append(card);

    const info = document.createElement("div");

    info.className = "result-item";

    info.textContent =
        `${$("algorithm").value.toUpperCase()} | ${
            $("criterion").value === "min_sum"
                ? "총 이동 비용 최소화"
                : "최대 개인 이동 비용 최소화"
        }`;

    box.append(info);

    data.costs.forEach((cost, i) => {

        const item = document.createElement("div");

        item.className = "result-item";

        const name = document.createElement("strong");

        name.style.color =
            colors[i % colors.length];

        name.textContent =
            `🌷 참가자 ${i + 1}`;

        const path = document.createElement("div");

        path.textContent =
            `경로: ${data.paths[i].join(" → ")}`;

        const costLine = document.createElement("div");

        costLine.textContent =
            `이동 비용: ${cost}`;

        item.append(name, path, costLine);

        box.append(item);
    });

    const summary = document.createElement("div");

    summary.className = "result-summary";

    summary.textContent =
        `🌻 총 이동 비용: ${data.total_cost} | 최대 개인 이동 비용: ${data.max_cost}`;
    if (Number.isFinite(data.search_seconds)) {
        const searchTime = document.createElement("div");
        searchTime.textContent =
        `경로 탐색 계산 시간: ${(data.search_seconds * 1000).toFixed(3)} ms`;
        summary.append(searchTime);
    }
    box.append(summary);
}


// ========================================
// 12. 버튼 이벤트 연결
// ========================================

$("runButton").addEventListener(
    "click",
    findMeetingPoint
);

$("clearButton").addEventListener(
    "click",
    clearSources
);

$("playButton").addEventListener(
    "click",
    togglePlay
);

$("stepButton").addEventListener("click", () => {

    if (playing) {
        stopTimer();
    }

    advanceStep();
});

$("replayButton").addEventListener(
    "click",
    replay
);

$("animationSpeed").addEventListener(
    "change",
    changeSpeed
);


// ========================================
// 13. 초기 실행
// ========================================

updateSelection();
initializeMap();