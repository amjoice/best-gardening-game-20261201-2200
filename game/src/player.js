// Sproutvale gardener: walking, facing, the watering can in hand,
// and which bed the gardener stands beside.

import { GRID_X, GRID_Y, TILE, GRID_COLS, GRID_ROWS, CAN_CAPACITY } from "./config.js";

export const WELL = { x: 868, y: 118, r: 44 };
const SPEED = 230; // pixels per second

export function moveGardener(state, keys, dt) {
  const g = state.gardener;
  let dx = 0, dy = 0;
  if (keys.left) dx -= 1;
  if (keys.right) dx += 1;
  if (keys.up) dy -= 1;
  if (keys.down) dy += 1;
  if (dx !== 0 && dy !== 0) { dx *= 0.7071; dy *= 0.7071; }
  if (dx !== 0 || dy !== 0) {
    g.walkPhase += dt * 9;
    if (Math.abs(dx) > Math.abs(dy)) g.dir = dx < 0 ? "left" : "right";
    else g.dir = dy < 0 ? "up" : "down";
  }
  g.x = clamp(g.x + dx * SPEED * dt, 26, 934);
  g.y = clamp(g.y + dy * SPEED * dt, 52, 578);
  // Beds are solid: keep the gardener on the paths around them.
  const bed = bedRect();
  if (g.x > bed.x - 14 && g.x < bed.x + bed.w + 14 && g.y > bed.y - 10 && g.y < bed.y + bed.h + 16) {
    const pushLeft = Math.abs(g.x - (bed.x - 14));
    const pushRight = Math.abs(g.x - (bed.x + bed.w + 14));
    const pushUp = Math.abs(g.y - (bed.y - 10));
    const pushDown = Math.abs(g.y - (bed.y + bed.h + 16));
    const m = Math.min(pushLeft, pushRight, pushUp, pushDown);
    if (m === pushLeft) g.x = bed.x - 14;
    else if (m === pushRight) g.x = bed.x + bed.w + 14;
    else if (m === pushUp) g.y = bed.y - 10;
    else g.y = bed.y + bed.h + 16;
  }
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

export function bedRect() {
  return { x: GRID_X, y: GRID_Y, w: GRID_COLS * TILE, h: GRID_ROWS * TILE };
}

export function plotCenter(idx) {
  const col = idx % GRID_COLS;
  const row = Math.floor(idx / GRID_COLS);
  return { x: GRID_X + col * TILE + TILE / 2, y: GRID_Y + row * TILE + TILE / 2, col, row };
}

export function plotAtPoint(x, y) {
  const col = Math.floor((x - GRID_X) / TILE);
  const row = Math.floor((y - GRID_Y) / TILE);
  if (col < 0 || row < 0 || col >= GRID_COLS || row >= GRID_ROWS) return -1;
  return row * GRID_COLS + col;
}

// The bed the gardener faces: used by the E key.
export function facedPlot(state) {
  const g = state.gardener;
  const reach = 58;
  let fx = g.x, fy = g.y;
  if (g.dir === "left") fx -= reach;
  if (g.dir === "right") fx += reach;
  if (g.dir === "up") fy -= reach;
  if (g.dir === "down") fy += reach;
  const direct = plotAtPoint(fx, fy);
  if (direct >= 0) return direct;
  // Fall back to the nearest bed within reach.
  let best = -1, bestDist = 120;
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) {
    const c = plotCenter(i);
    const d = Math.hypot(c.x - g.x, c.y - g.y);
    if (d < bestDist) { bestDist = d; best = i; }
  }
  return best;
}

export function nearWell(state) {
  const g = state.gardener;
  return Math.hypot(g.x - WELL.x, g.y - WELL.y) < WELL.r + 26;
}

export function refillCan(state, say) {
  if (state.canWater >= CAN_CAPACITY) { say("The watering can is already full."); return false; }
  state.canWater = CAN_CAPACITY;
  say("Watering can refilled at the well (" + CAN_CAPACITY + " waterings).");
  return true;
}
