const buttons = document.querySelectorAll("[data-node]");
const selection = document.querySelector("#selection");
const selectedNodes = new Set();

for (const button of buttons) {
  button.addEventListener("click", () => {
    const nodeId = Number(button.dataset.node);

    if (selectedNodes.has(nodeId)) {
      selectedNodes.delete(nodeId);
    } else {
      selectedNodes.add(nodeId);
    }

    button.setAttribute("aria-pressed", String(selectedNodes.has(nodeId)));
    const labels = Array.from(selectedNodes, (id) => id + "번");
    selection.textContent = labels.join(", ") || "없음";
  });
}
