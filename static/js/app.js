const $ = id => document.getElementById(id);
const canvas = $("mapCanvas");
const ctx = canvas.getContext("2d");
const background = new Image();

// 참가자별 탐색 영역과 최종 경로를 서로 구분하는 색상 팔레트다.
const colors = [
    "#ff365e",
    "#783cfa",
    "#ff7800",
    "#0057ff",
    "#d000c8"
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
    // 기본 간선은 지도와 자연스럽게 어우러지는 반투명 녹색으로 그린다.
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
            const visited = new Set(order.slice(0, exploreStep));

            // 현재까지 탐색한 노드 사이의 간선도 참가자 색상으로 표시한다.
            for (const edge of mapData.edges) {
                if (!visited.has(edge.from) ||
                    !visited.has(edge.to)) continue;

                const a = nodeById.get(edge.from);
                const b = nodeById.get(edge.to);
                if (!a || !b) continue;

                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.strokeStyle = color;
                ctx.lineWidth = 4;
                ctx.stroke();
            }

            visited.forEach(id => {

                const n = nodeById.get(id);
                if (!n) return;

                ctx.beginPath();
                ctx.arc(n.x, n.y, 10, 0, Math.PI * 2);

                // 탐색한 노드는 해당 참가자의 색상으로 채운다.
                ctx.fillStyle = color;
                ctx.strokeStyle = color;
                // 지도 배경과 노드 정보를 함께 볼 수 있도록 탐색 색상을 반투명하게 한다.
                ctx.globalAlpha = .75;
                ctx.fill();
                // 이후에 그리는 요소가 투명해지지 않도록 기본 불투명도로 되돌린다.
                ctx.globalAlpha = 1;

                // 탐색 노드의 가장자리는 밝은 아이보리색으로 구분한다.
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
            // 최종 경로도 탐색 때와 같은 참가자 색상으로 연결한다.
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

        // 선택되지 않은 일반 노드는 흰색으로 표시한다.
        let fill = "#ffffff";
        let radius = 2;

        const sourceIndex = selectedSources.indexOf(n.id);
        const isMeeting = animationData &&
            phase === "done" &&
            n.id === animationData.meeting_node;

        if (sourceIndex !== -1 && !isMeeting) {
            // 출발지는 참가자 색상을 유지한 지도 핀 모양으로 표시한다.
            ctx.save();
            ctx.translate(n.x, n.y - 10);
            ctx.scale(1.3, 1.3);
            ctx.beginPath();
            ctx.moveTo(0, 18);
            ctx.bezierCurveTo(-3, 11, -10, 5, -10, -2);
            ctx.arc(0, -2, 10, Math.PI, 0);
            ctx.bezierCurveTo(10, 5, 3, 11, 0, 18);
            ctx.closePath();
            ctx.fillStyle = colors[sourceIndex % colors.length];
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = "#fff8e8";
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(0, -2, 3, 0, Math.PI * 2);
            ctx.fillStyle = "#fff8e8";
            ctx.fill();
            ctx.restore();

            ctx.font = "bold 12px Arial";
            ctx.textAlign = "left";
            ctx.fillStyle = "#493b2d";
            ctx.fillText(n.id, n.x + 11, n.y - 12);
            continue;
        }

        if (isMeeting) {
            // 이모지 대신 직접 그려 별의 색상과 외곽선을 확실히 제어한다.
            ctx.save();
            ctx.translate(n.x, n.y);
            ctx.beginPath();

            for (let i = 0; i < 10; i++) {
                const starRadius = i % 2 === 0 ? 26 : 12;
                const angle = -Math.PI / 2 + i * Math.PI / 5;
                const x = Math.cos(angle) * starRadius;
                const y = Math.sin(angle) * starRadius;

                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }

            ctx.closePath();
            ctx.fillStyle = "#ffff00";
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = "#5b3a00";
            ctx.stroke();
            ctx.restore();

            ctx.font = "bold 12px Arial";
            ctx.textAlign = "left";
            ctx.fillStyle = "#493b2d";
            ctx.fillText(n.id, n.x + 28, n.y - 16);
            continue;
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y + 2, radius + 1, 0, Math.PI * 2);
        // 노드 아래에 반투명한 갈색 그림자를 넣어 지도에서 떠 보이게 한다.
        ctx.fillStyle = "rgba(50,40,30,.2)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
        // 노드 상태에 따라 위에서 결정한 색상으로 본체를 채운다.
        ctx.fillStyle = fill;
        ctx.fill();

        ctx.lineWidth = 3;
        // 노드 외곽선은 밝은 아이보리색으로 지도 배경과 분리한다.
        ctx.strokeStyle = "#fff8e8";
        ctx.stroke();

        ctx.font = "bold 12px Arial";
        ctx.textAlign = "left";
        // 노드 번호는 밝은 지도 위에서도 읽기 쉬운 진한 갈색으로 표시한다.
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
    let minDistance = Infinity;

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

        // 결과의 참가자 이름도 지도 경로와 같은 색상으로 연결해 보여 준다.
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
