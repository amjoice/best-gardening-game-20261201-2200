// Sproutvale input: keyboard walking + tool keys, and mouse clicks on
// beds. Both routes end in the same applyTool call in main.js.

import { CROPS } from "./config.js";

export function createInput(canvas, handlers) {
  const keys = { left: false, right: false, up: false, down: false };

  function onKeyDown(e) {
    const k = e.key.toLowerCase();
    if (k === "a" || k === "arrowleft") { keys.left = true; e.preventDefault(); }
    else if (k === "d" || k === "arrowright") { keys.right = true; e.preventDefault(); }
    else if (k === "w" && e.shiftKey === false && handlers.isToolKeyW()) {
      // Plain W walks up; the watering tool is picked with the toolbar or T.
      keys.up = true; e.preventDefault();
    }
    else if (k === "arrowup") { keys.up = true; e.preventDefault(); }
    else if (k === "s" || k === "arrowdown") { keys.down = true; e.preventDefault(); }
    else if (k === "e") handlers.onUseFaced();
    else if (k === "p") handlers.onTool("plant");
    else if (k === "t") handlers.onTool("water");
    else if (k === "h") handlers.onTool("harvest");
    else if (k === "c") handlers.onTool("compost");
    else if (k === "enter") handlers.onSleep();
    else if (k >= "1" && k <= "6") {
      const crop = CROPS[Number(k) - 1];
      if (crop) handlers.onSelectSeed(crop.id);
    }
  }

  function onKeyUp(e) {
    const k = e.key.toLowerCase();
    if (k === "a" || k === "arrowleft") keys.left = false;
    else if (k === "d" || k === "arrowright") keys.right = false;
    else if (k === "w" || k === "arrowup") keys.up = false;
    else if (k === "s" || k === "arrowdown") keys.down = false;
  }

  function canvasPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener("mousemove", (e) => {
    const p = canvasPoint(e);
    handlers.onHover(p.x, p.y);
  });
  canvas.addEventListener("mouseleave", () => handlers.onHover(-1, -1));
  canvas.addEventListener("click", (e) => {
    const p = canvasPoint(e);
    handlers.onClick(p.x, p.y);
  });
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("sprout-tool", (e) => handlers.onTool(e.detail));
  window.addEventListener("sprout-sleep", () => handlers.onSleep());

  return keys;
}
