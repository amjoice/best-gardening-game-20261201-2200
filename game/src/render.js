// Sproutvale rendering: the whole garden drawn on one canvas — beds with
// crops at every growth stage, the gardener carrying the watering can,
// the well, weather and particles. Plants stay recognisable at a glance
// even when the screenshot is shrunk.

import { GRID_X, GRID_Y, TILE, GRID_COLS, GRID_ROWS, cropById } from "./config.js";
import { growthStage, isRipe } from "./garden.js";
import { plotCenter, WELL } from "./player.js";
import { currentSeason } from "./state.js";

export function drawScene(ctx, state, timeMs) {
  const season = currentSeason(state);
  drawGround(ctx, season, state.weather);
  drawWell(ctx, timeMs);
  drawHouse(ctx);
  for (let i = 0; i < state.plots.length; i++) drawPlot(ctx, state, i, timeMs);
  drawHover(ctx, state);
  drawGardener(ctx, state);
  drawParticles(ctx, state);
  drawFloaters(ctx, state);
  if (state.weather === "rain") drawRain(ctx, timeMs);
  if (state.weather === "frost") drawFrost(ctx);
}

function drawGround(ctx, season, weather) {
  ctx.fillStyle = season.ground;
  ctx.fillRect(0, 0, 960, 600);
  // Mown stripes and a dirt path around the beds.
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  for (let x = 0; x < 960; x += 92) ctx.fillRect(x, 0, 46, 600);
  ctx.fillStyle = "#c9a876";
  ctx.fillRect(GRID_X - 26, GRID_Y - 26, GRID_COLS * TILE + 52, GRID_ROWS * TILE + 52);
  ctx.fillStyle = "#bfa06c";
  ctx.fillRect(GRID_X - 18, GRID_Y - 18, GRID_COLS * TILE + 36, GRID_ROWS * TILE + 36);
  // Fence posts.
  ctx.fillStyle = "#8a6844";
  for (let x = GRID_X - 26; x <= GRID_X + GRID_COLS * TILE + 20; x += 46) {
    ctx.fillRect(x, GRID_Y - 34, 8, 16);
    ctx.fillRect(x, GRID_Y + GRID_ROWS * TILE + 18, 8, 16);
  }
  // Season banner across the top.
  ctx.fillStyle = season.accent;
  ctx.fillRect(0, 0, 960, 40);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 20px Verdana, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Sproutvale — " + season.name, 16, 27);
  ctx.textAlign = "right";
  ctx.font = "bold 15px Verdana, sans-serif";
  ctx.fillText("Beds: plant · water · harvest", 944, 26);
  ctx.textAlign = "left";
  if (weather === "drought") {
    ctx.fillStyle = "rgba(232,163,61,0.16)";
    ctx.fillRect(0, 0, 960, 600);
  }
}

function drawWell(ctx, timeMs) {
  const { x, y } = WELL;
  ctx.fillStyle = "#9aa3ad";
  ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6f7a85";
  ctx.beginPath(); ctx.arc(x, y, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#4a90c2";
  ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  const bob = Math.sin(timeMs / 600) * 2;
  ctx.beginPath(); ctx.ellipse(x - 5, y - 4 + bob * 0.3, 9, 3.5, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7a5230";
  ctx.fillRect(x - 30, y - 52, 7, 30);
  ctx.fillRect(x + 23, y - 52, 7, 30);
  ctx.fillStyle = "#a33f2e";
  ctx.beginPath();
  ctx.moveTo(x - 38, y - 50); ctx.lineTo(x, y - 70); ctx.lineTo(x + 38, y - 50); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#243318";
  ctx.font = "bold 12px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("WELL", x, y + 52);
  ctx.textAlign = "left";
}

function drawHouse(ctx) {
  const x = 806, y = 452;
  ctx.fillStyle = "#f3e2b8";
  ctx.fillRect(x, y, 120, 84);
  ctx.fillStyle = "#b5542f";
  ctx.beginPath();
  ctx.moveTo(x - 10, y + 4); ctx.lineTo(x + 60, y - 38); ctx.lineTo(x + 130, y + 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#7a5230";
  ctx.fillRect(x + 48, y + 34, 26, 50);
  ctx.fillStyle = "#bfe3f2";
  ctx.fillRect(x + 12, y + 18, 22, 22);
  ctx.fillRect(x + 86, y + 18, 22, 22);
  ctx.fillStyle = "#243318";
  ctx.font = "bold 11px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("COTTAGE", x + 60, y + 100);
  ctx.textAlign = "left";
}

function soilColor(plot) {
  if (plot.moisture >= 55) return "#5d3f24";
  if (plot.moisture >= 30) return "#7a5230";
  if (plot.moisture >= 12) return "#9a7350";
  return "#b99a72";
}

function drawPlot(ctx, state, idx, timeMs) {
  const plot = state.plots[idx];
  const col = idx % GRID_COLS;
  const row = Math.floor(idx / GRID_COLS);
  const x = GRID_X + col * TILE + 4;
  const y = GRID_Y + row * TILE + 4;
  const w = TILE - 8;
  // Wooden bed frame + soil that darkens when wet.
  ctx.fillStyle = "#8a6844";
  ctx.fillRect(x - 2, y - 2, w + 4, w + 4);
  ctx.fillStyle = soilColor(plot);
  ctx.fillRect(x, y, w, w);
  ctx.fillStyle = "rgba(0,0,0,0.12)";
  for (let r = 0; r < 3; r++) ctx.fillRect(x + 6, y + 14 + r * 26, w - 12, 5);
  // Moisture drops in the corner.
  if (plot.moisture >= 30) {
    ctx.fillStyle = "#7fc4e8";
    ctx.beginPath(); ctx.arc(x + w - 11, y + 11, 5, 0, Math.PI * 2); ctx.fill();
  }
  if (!plot.cropId) return;
  const crop = cropById(plot.cropId);
  const stage = growthStage(plot);
  const sway = Math.sin(timeMs / 500 + idx * 1.7) * 1.6;
  const cx = x + w / 2, base = y + w - 14;
  if (plot.wilted) {
    ctx.strokeStyle = "#8a7a4a";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.quadraticCurveTo(cx + 8, base - 16, cx + 16, base - 10); ctx.stroke();
    ctx.fillStyle = "#a08c52";
    ctx.beginPath(); ctx.ellipse(cx + 16, base - 10, 7, 3.5, 0.5, 0, Math.PI * 2); ctx.fill();
    drawStageBadge(ctx, x, y, "wilted", "#c0533a");
    return;
  }
  drawPlant(ctx, crop, stage, cx, base, sway, timeMs, idx);
  if (isRipe(plot)) {
    ctx.fillStyle = "#ffd166";
    ctx.strokeStyle = "#b8860b";
    ctx.lineWidth = 1.5;
    const pulse = 1 + Math.sin(timeMs / 280) * 0.08;
    ctx.save();
    ctx.translate(x + 12, y + 12);
    ctx.scale(pulse, pulse);
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "#7a5a00";
    ctx.font = "bold 11px Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("!", x + 12, y + 16);
    ctx.textAlign = "left";
  }
}

function drawStageBadge(ctx, x, y, text, color) {
  ctx.fillStyle = color;
  ctx.font = "bold 10px Verdana, sans-serif";
  ctx.fillText(text.toUpperCase(), x + 5, y + 13);
}

function drawPlant(ctx, crop, stage, cx, base, sway, timeMs, idx) {
  const heights = [13, 26, 42, 52];
  const h = heights[stage];
  const color = crop.stageColors[Math.min(stage, 2)];
  ctx.strokeStyle = "#3f7a2e";
  ctx.lineWidth = stage === 0 ? 2.5 : 4.5;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx + sway * 0.4, base - h * 0.55, cx + sway, base - h);
  ctx.stroke();
  // Leaves grow with the stage — big enough to read when shrunk.
  const leaves = stage === 0 ? 2 : stage === 1 ? 4 : 6;
  ctx.fillStyle = color;
  for (let i = 0; i < leaves; i++) {
    const t = (i + 1) / (leaves + 1);
    const lx = cx + sway * t + (i % 2 === 0 ? -1 : 1) * (8 + stage * 3);
    const ly = base - h * t;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 9 + stage * 2, 4.5 + stage * 1.2, i % 2 === 0 ? -0.6 : 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // A soft highlight so each stage pops against the soil.
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.ellipse(cx + sway - 3, base - h + 4, 5 + stage, 3 + stage * 0.6, -0.5, 0, Math.PI * 2);
  ctx.fill();
  if (stage === 3) drawFruit(ctx, crop, cx + sway, base - h, timeMs, idx);
}

function drawFruit(ctx, crop, x, y, timeMs, idx) {
  ctx.fillStyle = crop.fruitColor;
  if (crop.fruit === "melon") {
    ctx.beginPath(); ctx.ellipse(x, y + 12, 17, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#478a3f"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 10, y + 4); ctx.lineTo(x - 8, y + 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 2, y + 2); ctx.lineTo(x + 3, y + 22); ctx.stroke();
  } else if (crop.fruit === "pepper") {
    ctx.beginPath(); ctx.ellipse(x - 8, y + 8, 6, 11, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 8, y + 10, 6, 11, -0.25, 0, Math.PI * 2); ctx.fill();
  } else if (crop.fruit === "berry") {
    for (const [dx, dy] of [[-8, 6], [0, 10], [8, 6], [-4, 14], [5, 15]]) {
      ctx.beginPath(); ctx.arc(x + dx, y + dy, 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath(); ctx.arc(x - 9, y + 4, 1.8, 0, Math.PI * 2); ctx.fill();
  } else if (crop.fruit === "flower") {
    const glow = 0.6 + 0.4 * Math.sin(timeMs / 300 + idx);
    ctx.save();
    ctx.globalAlpha = glow;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 7, 4.5, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  } else if (crop.fruit === "grain") {
    ctx.strokeStyle = crop.fruitColor; ctx.lineWidth = 3;
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath(); ctx.moveTo(x + dx, y + 14); ctx.lineTo(x + dx, y - 4); ctx.stroke();
      ctx.fillStyle = crop.fruitColor;
      ctx.beginPath(); ctx.ellipse(x + dx, y - 7, 4, 8, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    ctx.beginPath(); ctx.ellipse(x, y, 11, 7, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 9, y + 5, 9, 6, 0.4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawHover(ctx, state) {
  if (state.hoverPlot < 0) return;
  const c = plotCenter(state.hoverPlot);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.strokeRect(c.x - TILE / 2 + 3, c.y - TILE / 2 + 3, TILE - 6, TILE - 6);
  ctx.strokeStyle = "rgba(53,92,32,0.9)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(c.x - TILE / 2 + 6, c.y - TILE / 2 + 6, TILE - 12, TILE - 12);
}

function drawGardener(ctx, state) {
  const g = state.gardener;
  const bob = Math.abs(Math.sin(g.walkPhase)) * 2.5;
  const x = g.x, y = g.y - bob;
  // Shadow.
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath(); ctx.ellipse(g.x, g.y + 16, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Legs (alternate while walking).
  const step = Math.sin(g.walkPhase) * 5;
  ctx.fillStyle = "#4a5d7a";
  ctx.fillRect(x - 8, y + 6, 6, 10 + (g.dir === "down" || g.dir === "up" ? step * 0.4 : 0));
  ctx.fillRect(x + 2, y + 6, 6, 10 - (g.dir === "down" || g.dir === "up" ? step * 0.4 : 0));
  // Body: green overalls.
  ctx.fillStyle = "#4a7c2f";
  ctx.fillRect(x - 11, y - 12, 22, 20);
  ctx.fillStyle = "#e8a33d";
  ctx.fillRect(x - 11, y - 12, 22, 5);
  // Head + straw hat.
  ctx.fillStyle = "#f2c894";
  ctx.beginPath(); ctx.arc(x, y - 20, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e3c96a";
  ctx.beginPath(); ctx.ellipse(x, y - 26, 15, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 8, y - 33, 16, 8);
  // Watering can in hand — always visible, on the facing side.
  const side = g.dir === "left" ? -1 : 1;
  const canX = x + side * 20, canY = y - 2;
  ctx.fillStyle = "#4a90c2";
  ctx.fillRect(canX - 8, canY - 6, 16, 13);
  ctx.fillStyle = "#35709c";
  ctx.fillRect(canX - 8, canY - 9, 16, 4);
  // Spout toward the facing direction.
  ctx.strokeStyle = "#35709c";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(canX + side * 8, canY);
  ctx.lineTo(canX + side * 17, canY - 4);
  ctx.stroke();
  ctx.fillStyle = "#2c5c80";
  ctx.beginPath(); ctx.arc(canX + side * 18, canY - 5, 4, 0, Math.PI * 2); ctx.fill();
  // Handle.
  ctx.strokeStyle = "#2c5c80";
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(canX - side * 4, canY - 10, 6, Math.PI, 0); ctx.stroke();
  // Water level stripe on the can.
  if (state.canWater > 0) {
    ctx.fillStyle = "#bfe3f2";
    const frac = state.canWater / 8;
    ctx.fillRect(canX - 6, canY + 5 - 9 * frac, 12, 9 * frac);
  }
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    const a = 1 - p.life / p.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, a);
    if (p.kind === "drop") {
      ctx.fillStyle = "#7fc4e8";
      ctx.beginPath(); ctx.ellipse(p.x, p.y, 2.5, 4, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = "#7fb85c";
      ctx.beginPath(); ctx.ellipse(p.x, p.y, 5, 2.5, p.life * 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

function drawFloaters(ctx, state) {
  ctx.font = "bold 15px Verdana, sans-serif";
  ctx.textAlign = "center";
  for (const f of state.floaters) {
    const a = 1 - f.life / f.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, a);
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillText(f.text, f.x + 1, f.y - f.life * 26 + 1);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - f.life * 26);
    ctx.restore();
  }
  ctx.textAlign = "left";
}

function drawRain(ctx, timeMs) {
  ctx.strokeStyle = "rgba(140,190,230,0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 70; i++) {
    const x = ((i * 137 + timeMs * 0.35) % 980) - 10;
    const y = ((i * 211 + timeMs * 0.7) % 620) - 10;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 13);
  }
  ctx.stroke();
}

function drawFrost(ctx) {
  ctx.fillStyle = "rgba(220,238,255,0.28)";
  ctx.fillRect(0, 0, 960, 600);
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.font = "bold 13px Verdana, sans-serif";
  ctx.fillText("FROST — hardy crops only", 16, 58);
}
