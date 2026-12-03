const $ = id => document.getElementById(id);
const canvas = $("mapCanvas");
const ctx = canvas.getContext("2d");
const background = new Image();

// Distinguishes each participant's search area and final route with a dedicated color palette.
const colors = [
    "#ff365e",
    "#783cfa",
    "#ff7800",
    "#0057ff",
    "#d000c8"
];

const STORAGE_KEY = "whereToMeetState_v1";

let mapData = null;
let nodeById = new Map();
let selectedSources = [];
let hoveredNodeId = null;

let animationData = null;
let lastRunMeta = null;
let phase = "idle";
let exploreStep = 0;
let routeStep = 0;

let timer = null;
let playing = false;
let isRestoringState = false;


// ========================================
// 1. Load map data
// ========================================

async function initializeMap() {
    try {
        const response = await fetch("/api/map-data");

        if (!response.ok) {
            throw new Error("Could not load the map data.");
        }

        mapData = await response.json();

        nodeById = new Map(
            mapData.nodes.map(n => [n.id, n])
        );

        const validSources = selectedSources.filter(id => nodeById.has(id));
        if (validSources.length !== selectedSources.length) {
            selectedSources = validSources;
            updateSelection();
        }

        background.onload = () => {
            $("mapError").hidden = true;
            drawMap();
        };

        background.onerror = () => {
            $("mapError").hidden = false;
            $("mapError").textContent =
                "Could not load the map image. Check the data/map_background.png path.";
        };

        background.src = "/map-background";

    } catch (error) {
        $("mapError").hidden = false;
        $("mapError").textContent =
            `Map loading failed: ${error.message}`;
    }
}


// ========================================
// 2. Draw the map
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

    // Base edges
    // Draw base edges in translucent green to blend naturally with the map.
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

    // Display the search process
    if (animationData && phase !== "idle") {

        animationData.visit_orders.forEach((order, i) => {

            const color = colors[i % colors.length];
            const visited = new Set(order.slice(0, exploreStep));

            // Draw edges between nodes explored so far in the participant's color.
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

                // Fill explored nodes with the corresponding participant's color.
                ctx.fillStyle = color;
                ctx.strokeStyle = color;
                // Make search colors translucent so the map and node data remain visible.
                ctx.globalAlpha = .75;
                ctx.fill();
                // Restore the default opacity so later elements are not transparent.
                ctx.globalAlpha = 1;

                // Outline explored nodes in light ivory to distinguish them clearly.
                ctx.strokeStyle = "#fff8e8";
                ctx.lineWidth = 2;
                ctx.stroke();
            });
        });
    }

    // Display final routes
    if (animationData &&
        (phase === "route" || phase === "done")) {

        animationData.paths.forEach((path, i) => {

            if (!path || path.length < 2) return;

            const count = phase === "done"
                ? path.length
                : Math.min(routeStep + 1, path.length);

            ctx.beginPath();
            // Draw final routes in the same participant colors used during search.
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

    // Display nodes
    for (const n of mapData.nodes) {

        const sourceIndex = selectedSources.indexOf(n.id);
        const isSelected = sourceIndex !== -1;
        const isHovered = n.id === hoveredNodeId;
        const isMeeting = Boolean(
            animationData &&
            phase === "done" &&
            n.id === animationData.meeting_node
        );

        if (isSelected && !isMeeting) {
            if (isHovered) {
                ctx.beginPath();
                ctx.arc(n.x, n.y, 22, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(255, 248, 232, 0.72)";
                ctx.fill();
            }

            // Show starting points as map pins that retain the participant color.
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
            // Draw stars directly instead of using emoji so their colors and outlines are controlled precisely.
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

        // Leave unselected regular nodes white.
        const fill = "#ffffff";
        const radius = isHovered ? 4 : 2;

        if (isHovered) {
            ctx.beginPath();
            ctx.arc(n.x, n.y, radius + 5, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255, 248, 232, 0.72)";
            ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y + 2, radius + 1, 0, Math.PI * 2);
        // Add a translucent brown shadow below nodes to lift them above the map.
        ctx.fillStyle = "rgba(50,40,30,.2)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
        // Fill the node body with the color selected for its state.
        ctx.fillStyle = fill;
        ctx.fill();

        ctx.lineWidth = 3;
        // Outline nodes in light ivory to separate them from the map background.
        ctx.strokeStyle = "#fff8e8";
        ctx.stroke();

        ctx.font = "600 12px 'Pretendard Variable', Pretendard, -apple-system, sans-serif";
        ctx.textAlign = "left";
        // Use dark brown node numbers so they remain readable over the bright map.
        ctx.fillStyle = "#493b2d";
        ctx.fillText(n.id, n.x + 9, n.y - 9);
    }
}


// ========================================
// 3. Select nodes on the map
// ========================================

function findNearestNode(clientX, clientY) {

    if (!mapData) return null;

    const rect = canvas.getBoundingClientRect();

    const x = (clientX - rect.left)
        * canvas.width / rect.width;

    const y = (clientY - rect.top)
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

    return nearest;
}

canvas.addEventListener("mousemove", event => {

    const nearest = findNearestNode(
        event.clientX,
        event.clientY
    );

    const nextId = nearest ? nearest.id : null;

    canvas.style.cursor = nearest ? "pointer" : "default";

    if (nextId !== hoveredNodeId) {
        hoveredNodeId = nextId;
        drawMap();
    }
});

canvas.addEventListener("mouseleave", () => {

    canvas.style.cursor = "default";

    if (hoveredNodeId !== null) {
        hoveredNodeId = null;
        drawMap();
    }
});

canvas.addEventListener("click", event => {

    if (!mapData) return;

    const nearest = findNearestNode(
        event.clientX,
        event.clientY
    );

    if (!nearest) {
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
// 4. Starting-point selection list
// ========================================

function saveState() {
    if (isRestoringState) return;

    try {
        const state = {
            selectedSources,
            algorithm: $("algorithm").value,
            criterion: $("criterion").value,
            animationSpeed: $("animationSpeed").value,
            animationData,
            lastRunMeta,
            phase,
            exploreStep,
            routeStep,
            currentView: $("resultView").hidden ? "setup" : "result"
        };
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
        // Ignore state when sessionStorage is unavailable
    }
}


function setSelectValueIfValid(selectId, value) {
    const select = $(selectId);
    if (!select || typeof value !== "string") return;

    const exists = Array.from(select.options).some(opt => opt.value === value);
    if (!exists) return;

    select.value = value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
}


function restoreState() {
    isRestoringState = true;

    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return;

        const saved = JSON.parse(raw);
        if (!saved || typeof saved !== "object") return;

        if (Array.isArray(saved.selectedSources)) {
            selectedSources = saved.selectedSources
                .filter(id => Number.isInteger(id))
                .sort((a, b) => a - b);
        }

        setSelectValueIfValid("algorithm", saved.algorithm);
        setSelectValueIfValid("criterion", saved.criterion);
        setSelectValueIfValid("animationSpeed", saved.animationSpeed);

        lastRunMeta = saved.lastRunMeta && typeof saved.lastRunMeta === "object"
            ? saved.lastRunMeta
            : null;

        if (
            saved.animationData &&
            Array.isArray(saved.animationData.visit_orders) &&
            Array.isArray(saved.animationData.paths) &&
            saved.phase &&
            saved.phase !== "idle"
        ) {
            animationData = saved.animationData;
            phase = saved.phase;
            exploreStep = Number.isFinite(saved.exploreStep) ? saved.exploreStep : 0;
            routeStep = Number.isFinite(saved.routeStep) ? saved.routeStep : 0;

            if (phase === "done") {
                showResult(animationData);
            } else {
                $("animationPanel").hidden = false;
                $("resultPanel").hidden = true;
                $("miniReplayButton").hidden = true;
                playing = false;
                $("playButton").textContent = "▶ Play";
                updateAnimationUI();
            }

            showSidebarView(saved.currentView === "setup" ? "setup" : "result");
        }
    } catch (_) {
        // Ignore corrupted saved state
    } finally {
        isRestoringState = false;
    }
}


function showSidebarView(view) {

    const isResult = view === "result";

    $("setupView").hidden = isResult;
    $("resultView").hidden = !isResult;
    $("setupResultBar").hidden = isResult || !animationData;
    closeAllSelects();
    saveState();
}


function canRunSearch() {

    return (
        selectedSources.length >= 2 &&
        Boolean($("algorithm").value) &&
        Boolean($("criterion").value)
    );
}


function updateRunButton() {

    $("runButton").disabled = !canRunSearch();
}


function updateSelection() {

    const ready = selectedSources.length >= 2;

    $("selectedCount").textContent =
        `${selectedSources.length}`;

    $("selectionSummaryCard").classList.toggle("is-ready", ready);

    $("clearButton").hidden =
        selectedSources.length === 0;

    updateRunButton();

    const list = $("selectedList");

    list.replaceChildren();

    if (!selectedSources.length) {

        const empty = document.createElement("span");

        empty.className = "empty-text";
        empty.textContent =
            "Click nodes on the map.";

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

    saveState();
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


function resetAllSettings() {

    selectedSources = [];
    $("algorithm").value = "";
    $("criterion").value = "";
    $("algorithm").dispatchEvent(new Event("change", { bubbles: true }));
    $("criterion").dispatchEvent(new Event("change", { bubbles: true }));

    resetVisuals();
    updateSelection();
    drawMap();
}


function resetVisuals() {

    stopTimer();

    animationData = null;
    lastRunMeta = null;
    phase = "idle";

    $("animationPanel").hidden = true;
    $("resultPanel").hidden = true;
    $("miniReplayButton").hidden = true;
    $("setupResultBar").hidden = true;
    showSidebarView("setup");
}


function showResultMessage(message) {

    showSidebarView("result");
    $("animationPanel").hidden = true;
    $("miniReplayButton").hidden = true;
    $("resultPanel").hidden = false;

    const box = $("resultContent");
    box.replaceChildren();

    const emptyCard = document.createElement("div");
    emptyCard.className = "result-empty-card";
    emptyCard.textContent = message;

    box.append(emptyCard);
}


// ========================================
// 5. Find the optimal meeting point
// ========================================

async function findMeetingPoint() {

    if (!canRunSearch()) return;

    stopTimer();

    $("runButton").disabled = true;
    $("runButton").textContent = "Calculating...";

    try {

        const requestStarted = performance.now();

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
                data.message || "Request failed"
            );
        }

        if (!data.success) {
            showResultMessage(
                data.message || "No shared meeting point was found."
            );
            return;
        }

        if (
            !Array.isArray(data.visit_orders) ||
            !Array.isArray(data.paths)
        ) {
            throw new Error(
                "The API response does not contain visit_orders or paths."
            );
        }

        if (!Number.isFinite(data.search_seconds)) {
            data.search_seconds = (performance.now() - requestStarted) / 1000;
        }

        const selectedCriterionOpt = $("criterion").selectedOptions[0];
        lastRunMeta = {
            algorithm: $("algorithm").value.toUpperCase(),
            criterionText: selectedCriterionOpt
                ? selectedCriterionOpt.textContent
                : ""
        };

        startVisualization(data);

    } catch (error) {

        showResultMessage("Error: " + error.message);

    } finally {

        updateRunButton();

        $("runButton").textContent =
            "Find the Optimal Meeting Point";
    }
}


// ========================================
// 6. Start visualization
// ========================================

function startVisualization(data) {

    stopTimer();

    animationData = data;

    phase = "explore";
    exploreStep = 0;
    routeStep = 0;

    showSidebarView("result");
    $("animationPanel").hidden = false;
    $("resultPanel").hidden = true;
    $("miniReplayButton").hidden = true;

    playing = true;

    $("playButton").textContent =
        "⏸ Pause";

    updateAnimationUI();
    drawMap();

    startTimer();
    saveState();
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
        $("playButton").textContent = "▶ Play";
    }
}


// ========================================
// 7. Play and pause
// ========================================

function togglePlay() {

    if (!animationData || phase === "done") return;

    if (playing) {

        stopTimer();

    } else {

        playing = true;

        $("playButton").textContent =
            "⏸ Pause";

        startTimer();
    }
}


// ========================================
// 8. Advance one search step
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
    saveState();
}


// ========================================
// 9. Update progress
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

        label = "Exploring nodes";

        detail =
            `Search step ${exploreStep} / ${maxExplore}`;

    } else if (phase === "route") {

        percent = 70 + 30 * routeStep /
            Math.max(1, maxRoute - 1);

        label = "Displaying final routes";

        detail =
            `Drawing routes to Node ${animationData.meeting_node}.`;

    } else {

        percent = 100;
        label = "Search complete!";

        detail =
            `Meeting at Node ${animationData.meeting_node}!`;
    }

    $("phaseText").textContent = label;

    $("progressText").textContent =
        `${Math.round(percent)}%`;

    $("progressBar").style.width =
        `${percent}%`;

    $("currentNodeText").textContent = detail;
}


// ========================================
// 10. Speed control and replay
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
// 11. Display results
// ========================================

function showResult(data) {

    showSidebarView("result");
    $("animationPanel").hidden = true;
    $("miniReplayButton").hidden = false;
    $("resultPanel").hidden = false;

    const box = $("resultContent");
    box.replaceChildren();

    const hero = document.createElement("div");
    hero.className = "result-hero";

    const label = document.createElement("div");
    label.className = "result-hero-label";
    label.textContent = "Meeting Place Found";

    const node = document.createElement("div");
    node.className = "result-hero-node";
    node.textContent = `Node ${data.meeting_node}`;

    const meta = document.createElement("span");
    meta.className = "result-meta-pill";
    const selectedCriterionOpt = $("criterion").selectedOptions[0];
    const algorithmText = lastRunMeta
        ? lastRunMeta.algorithm
        : $("algorithm").value.toUpperCase();
    const criterionText = lastRunMeta
        ? lastRunMeta.criterionText
        : (selectedCriterionOpt ? selectedCriterionOpt.textContent : "");
    meta.textContent = `${algorithmText} · ${criterionText}`;

    hero.append(label, node, meta);
    box.append(hero);

    const metrics = document.createElement("div");
    metrics.className = "result-metrics";

    const metricItems = [
        { label: "Total Travel Cost", value: data.total_cost },
        { label: "Maximum Individual Cost", value: data.max_cost }
    ];

    metricItems.forEach(entry => {
        const card = document.createElement("div");
        card.className = "metric-card";

        const mLabel = document.createElement("div");
        mLabel.className = "metric-label";
        mLabel.textContent = entry.label;

        const mValue = document.createElement("div");
        mValue.className = "metric-value";
        mValue.textContent = String(entry.value);

        card.append(mLabel, mValue);
        metrics.append(card);
    });

    box.append(metrics);

    if (Number.isFinite(data.search_seconds)) {
        const searchTime = document.createElement("div");
        searchTime.className = "search-time-card";
        searchTime.textContent =
            `Path search calculation time: ${(data.search_seconds * 1000).toFixed(3)} ms`;
        box.append(searchTime);
    }

    const heading = document.createElement("div");
    heading.className = "participants-heading";
    heading.textContent = `Routes by Participant (${data.costs.length})`;
    box.append(heading);

    const list = document.createElement("div");
    list.className = "participants-list";

    data.costs.forEach((cost, i) => {
        const card = document.createElement("div");
        card.className = "participant-card";

        const head = document.createElement("div");
        head.className = "participant-head";

        const name = document.createElement("span");
        name.className = "participant-name";

        const dot = document.createElement("i");
        dot.className = "participant-dot";
        dot.style.background = colors[i % colors.length];

        const nameText = document.createTextNode(`Participant ${i + 1}`);
        name.append(dot, nameText);

        const costBadge = document.createElement("span");
        costBadge.className = "cost-badge";
        costBadge.textContent = `Cost ${cost}`;

        head.append(name, costBadge);

        const path = document.createElement("div");
        path.className = "participant-path";
        path.textContent = data.paths[i].join(" → ");

        card.append(head, path);
        list.append(card);
    });

    box.append(list);
}


// ========================================
// 12. Custom theme dropdown
// ========================================

const customSelectRegistry = [];

function closeAllSelects(exceptWrapper = null) {
    for (const entry of customSelectRegistry) {
        if (entry.wrapper !== exceptWrapper) {
            entry.close(false);
        }
    }
}

function enhanceSelect(select) {
    if (!select || select.dataset.customized === "true") return;
    select.dataset.customized = "true";

    const wrapper = document.createElement("div");
    wrapper.className = "custom-select";

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "select-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");

    const labelEl = document.querySelector(`label[for="${select.id}"]`);
    if (labelEl) {
        if (!labelEl.id) {
            labelEl.id = `${select.id}Label`;
        }
        trigger.setAttribute("aria-labelledby", labelEl.id);
        labelEl.addEventListener("click", event => {
            event.preventDefault();
            trigger.focus();
            if (wrapper.classList.contains("is-open")) {
                close(true);
            } else {
                open();
            }
        });
    }

    const valueSpan = document.createElement("span");
    valueSpan.className = "select-value";

    const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    chevron.setAttribute("viewBox", "0 0 20 20");
    chevron.setAttribute("aria-hidden", "true");
    chevron.classList.add("select-chevron");

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M5.5 7.5L10 12.2L14.5 7.5");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "2.4");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    chevron.append(path);

    trigger.append(valueSpan, chevron);

    const menu = document.createElement("ul");
    menu.className = "select-menu";
    menu.setAttribute("role", "listbox");
    if (labelEl) {
        menu.setAttribute("aria-labelledby", labelEl.id);
    }

    const selectableOptions = Array.from(select.options).filter(
        opt => !opt.disabled && !opt.hidden
    );
    const optionItems = [];
    let highlightedIndex = 0;

    function findSelectedMenuIndex() {
        return selectableOptions.findIndex(opt => opt.value === select.value);
    }

    function syncFromSelect() {
        const currentOption = select.options[select.selectedIndex];
        const isPlaceholder = !select.value;

        valueSpan.textContent = currentOption ? currentOption.textContent : "";
        trigger.classList.toggle("is-placeholder", isPlaceholder);

        optionItems.forEach((item, idx) => {
            const selected =
                !isPlaceholder && selectableOptions[idx].value === select.value;
            item.classList.toggle("is-selected", selected);
            item.setAttribute("aria-selected", selected ? "true" : "false");
        });
    }

    function setHighlighted(index) {
        if (!optionItems.length) return;
        highlightedIndex = (index + optionItems.length) % optionItems.length;
        optionItems.forEach((item, idx) => {
            item.classList.toggle("is-highlighted", idx === highlightedIndex);
        });
    }

    function chooseOption(index) {
        const option = selectableOptions[index];
        if (!option) return;

        const changed = select.value !== option.value;
        select.value = option.value;
        highlightedIndex = index;
        syncFromSelect();
        close(true);

        if (changed) {
            select.dispatchEvent(new Event("change", { bubbles: true }));
        }
    }

    function open() {
        closeAllSelects(wrapper);

        const rect = wrapper.getBoundingClientRect();
        const estimatedHeight = optionItems.length * 44 + 24;
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;

        wrapper.classList.toggle(
            "open-up",
            spaceBelow < estimatedHeight && spaceAbove > spaceBelow
        );

        wrapper.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");

        const currentIdx = findSelectedMenuIndex();
        setHighlighted(currentIdx >= 0 ? currentIdx : 0);
    }

    function close(restoreFocus = false) {
        if (!wrapper.classList.contains("is-open")) return;
        wrapper.classList.remove("is-open", "open-up");
        trigger.setAttribute("aria-expanded", "false");
        optionItems.forEach(item => item.classList.remove("is-highlighted"));
        if (restoreFocus) {
            trigger.focus();
        }
    }

    selectableOptions.forEach((opt, index) => {
        const item = document.createElement("li");
        item.className = "select-option";
        item.setAttribute("role", "option");
        item.dataset.value = opt.value;

        const text = document.createElement("span");
        text.textContent = opt.textContent;

        const check = document.createElement("span");
        check.className = "select-option-check";
        check.setAttribute("aria-hidden", "true");
        check.textContent = "✓";

        item.append(text, check);

        item.addEventListener("mouseenter", () => {
            setHighlighted(index);
        });

        item.addEventListener("click", event => {
            event.stopPropagation();
            chooseOption(index);
        });

        optionItems.push(item);
        menu.append(item);
    });

    trigger.addEventListener("click", event => {
        event.stopPropagation();
        if (wrapper.classList.contains("is-open")) {
            close(false);
        } else {
            open();
        }
    });

    trigger.addEventListener("keydown", event => {
        const isOpen = wrapper.classList.contains("is-open");

        if (event.key === "ArrowDown") {
            event.preventDefault();
            if (!isOpen) {
                open();
            } else {
                setHighlighted(highlightedIndex + 1);
            }
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            if (!isOpen) {
                open();
            } else {
                setHighlighted(highlightedIndex - 1);
            }
        } else if (event.key === "Home" && isOpen) {
            event.preventDefault();
            setHighlighted(0);
        } else if (event.key === "End" && isOpen) {
            event.preventDefault();
            setHighlighted(optionItems.length - 1);
        } else if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (!isOpen) {
                open();
            } else {
                chooseOption(highlightedIndex);
            }
        } else if (event.key === "Escape" && isOpen) {
            event.preventDefault();
            close(true);
        } else if (event.key === "Tab" && isOpen) {
            close(false);
        }
    });

    select.classList.add("native-select-hidden");
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");
    select.parentNode.insertBefore(wrapper, select);
    wrapper.append(select, trigger, menu);

    select.addEventListener("change", syncFromSelect);
    syncFromSelect();

    customSelectRegistry.push({ wrapper, close });
}

function initializeSelects() {
    document.querySelectorAll("select").forEach(enhanceSelect);

    document.addEventListener("click", event => {
        if (!event.target.closest(".custom-select")) {
            closeAllSelects();
        }
    });
}


// ========================================
// 13. Connect button events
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

$("miniReplayButton").addEventListener(
    "click",
    replay
);

$("viewSetupButton").addEventListener("click", () => {
    showSidebarView("setup");
});

$("viewResultButton").addEventListener("click", () => {
    if (animationData) {
        showSidebarView("result");
    }
});

$("resetSettingsButton").addEventListener(
    "click",
    resetAllSettings
);

$("animationSpeed").addEventListener("change", () => {
    changeSpeed();
    saveState();
});

$("algorithm").addEventListener("change", () => {
    updateRunButton();
    saveState();
});

$("criterion").addEventListener("change", () => {
    updateRunButton();
    saveState();
});

window.addEventListener("pagehide", saveState);


// ========================================
// 14. Initial setup
// ========================================

initializeSelects();
restoreState();
updateSelection();
initializeMap();
