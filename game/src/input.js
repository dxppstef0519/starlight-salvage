// Starlight Salvage — keyboard and mouse.
// One clear job: turn keys and clicks into the intents the rules read.

export function makeInput(canvas, onLaunch, onRestart, onClickWorld) {
  const input = {
    up: false,
    down: false,
    left: false,
    right: false,
    scan: false,
  };
  const keys = new Set();

  function refresh() {
    input.up = keys.has("KeyW") || keys.has("ArrowUp");
    input.down = keys.has("KeyS") || keys.has("ArrowDown");
    input.left = keys.has("KeyA") || keys.has("ArrowLeft");
    input.right = keys.has("KeyD") || keys.has("ArrowRight");
    input.scan = keys.has("KeyE");
  }

  window.addEventListener("keydown", (event) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code === "Enter" || event.code === "Space") onLaunch();
    if (event.code === "KeyR") onRestart();
    refresh();
  });
  window.addEventListener("keyup", (event) => {
    keys.delete(event.code);
    refresh();
  });
  window.addEventListener("blur", () => {
    keys.clear();
    refresh();
  });

  canvas.addEventListener("click", (event) => {
    const rect = canvas.getBoundingClientRect();
    onClickWorld(event.clientX - rect.left, event.clientY - rect.top);
    onLaunch();
  });

  return input;
}
