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
const findButton = document.querySelector("#find-meeting");
const meetingResult = document.querySelector("#meeting-result");

findButton.addEventListener("click", () => {
  if (selectedNodes.size < 2) {
    meetingResult.textContent = "출발점을 두 곳 이상 골라 주세요.";
    return;
  }

const algorithm = document.querySelector("#algorithm");
const criterion = document.querySelector("#criterion");

const algorithmLabel = algorithm.selectedOptions[0].textContent;
const criterionLabel = criterion.selectedOptions[0].textContent;

meetingResult.textContent =
  `예시 결과 · 1번에서 만나요! (${algorithmLabel} / ${criterionLabel})`;});