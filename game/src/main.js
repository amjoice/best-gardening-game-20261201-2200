// Sproutvale entry point: boots the garden, runs the frame loop,
// applies tools to beds, and closes each day cleanly with sleep.

import { createState, loadGame, saveGame, currentSeason, dayOfYear } from "./state.js";
import { plantSeed, waterPlot, harvestPlot, compostPlot, growOvernight } from "./garden.js";
import { moveGardener, plotAtPoint, plotCenter, facedPlot, nearWell, refillCan } from "./player.js";
import { rollWeather, weatherAdvice } from "./weather.js";
import { rollOrder } from "./economy.js";
import { drawScene } from "./render.js";
import { initUI, refreshUI, showMessage, showOverlay, setToolActive } from "./ui.js";
import { createInput } from "./input.js";
import { buildShotState, parseShotQuery } from "./shots.js";
import { WEATHERS, DAILY_ENERGY, GOAL_COINS, DAYS_PER_YEAR } from "./config.js";
import { playPlant, playWater, playHarvest, playError, playSleep, playRefill } from "./audio.js";

const canvas = document.getElementById("garden");
const ctx = canvas.getContext("2d");

let state;
const shot = parseShotQuery();
if (shot) {
  state = buildShotState(shot.shot, shot.seed);
} else {
  state = loadGame() || createState(20261202);
  if (!state.order) rollOrder(state);
  if (!state.weather) state.weather = rollWeather(state);
}

function say(text) {
  showMessage(text);
}

function applyTool(idx) {
  if (idx < 0) return;
  const c = plotCenter(idx);
  let ok = false;
  if (state.tool === "plant") { ok = plantSeed(state, idx, say); if (ok) playPlant(); }
  else if (state.tool === "water") { ok = waterPlot(state, idx, c.x, c.y, say); if (ok) playWater(); }
  else if (state.tool === "harvest") { ok = harvestPlot(state, idx, c.x, c.y, say); if (ok) playHarvest(); }
  else if (state.tool === "compost") { ok = compostPlot(state, idx, say); if (ok) playPlant(); }
  if (!ok) playError();
  refreshUI(state);
  if (!shot) saveGame(state);
}

function sleep() {
  playSleep();
  const notes = growOvernight(state);
  const wasSeason = currentSeason(state).name;
  state.day += 1;
  if (dayOfYear(state) === 1 && state.day > 1) state.year += 1;
  state.energy = DAILY_ENERGY;
  state.weather = rollWeather(state);
  rollOrder(state);
  const nowSeason = currentSeason(state).name;
  const seasonLine = nowSeason !== wasSeason
    ? "<br><b>" + nowSeason + " has arrived!</b> Check which crops thrive now (★ in the seed panel)."
    : "";
  const yearLine = dayOfYear(state) === 1 && state.day > 1
    ? "<br>A new year begins — Year " + state.year + ". The garden carries on."
    : "";
  showOverlay(
    "Day " + state.day + " — " + nowSeason,
    "Overnight: " + notes.grew + " crops grew, " + notes.ripened + " ripened" +
      (notes.wilted ? ", " + notes.wilted + " wilted (keep soil moist!)" : "") + "." +
      "<br>Today: <b>" + WEATHERS[state.weather].name + "</b>. " + weatherAdvice(state.weather) +
      seasonLine + yearLine +
      "<br>Coins earned so far: <b>" + state.earnedTotal + " / " + GOAL_COINS + "</b>.",
    "Start day " + state.day,
    () => { refreshUI(state); }
  );
  say("Day " + state.day + " begins. " + weatherAdvice(state.weather));
  refreshUI(state);
  if (!shot) saveGame(state);
}

initUI(say, () => { refreshUI(state); if (!shot) saveGame(state); });

const keys = createInput(canvas, {
  isToolKeyW: () => true,
  onTool: (tool) => {
    state.tool = tool;
    setToolActive(tool);
    say(tool === "plant" ? "Plant tool: click an empty bed to sow the selected seed."
      : tool === "water" ? "Watering can: click a bed to water it. Refill at the well."
      : tool === "harvest" ? "Harvest tool: click a ripe crop (gold ! badge)."
      : "Compost tool: click a bed to restore its soil.");
  },
  onSelectSeed: (cropId) => {
    state.selectedSeed = cropId;
    state.tool = "plant";
    refreshUI(state);
  },
  onUseFaced: () => {
    if (nearWell(state) && state.tool === "water") {
      if (refillCan(state, say)) playRefill(); else playError();
      refreshUI(state);
      return;
    }
    const idx = facedPlot(state);
    if (idx >= 0) applyTool(idx);
    else say("Face a bed and press E, or click a bed directly.");
  },
  onHover: (x, y) => {
    state.hoverPlot = x < 0 ? -1 : plotAtPoint(x, y);
  },
  onClick: (x, y) => {
    const idx = plotAtPoint(x, y);
    if (idx >= 0) { applyTool(idx); return; }
    if (Math.hypot(x - 868, y - 118) < 52) {
      if (refillCan(state, say)) playRefill(); else playError();
      refreshUI(state);
    }
  },
  onSleep: () => sleep(),
});

if (!shot && !state.started) {
  state.started = true;
  showOverlay(
    "Welcome to Sproutvale",
    "Grow a garden across <b>four seasons</b> (28 days). Plant seeds, keep the soil moist with your <b>watering can</b>, " +
      "harvest ripe crops and sell them. Earn <b>" + GOAL_COINS + " coins</b> before the year ends!<br><br>" +
      "Walk with <b>WASD</b>, click beds to work them, refill the can at the <b>well</b>, and sleep to end each day. " +
      "Crops grow fastest in their season — plan what to plant now against what the season rewards.",
    "Start gardening",
    () => { refreshUI(state); }
  );
}

refreshUI(state);
say("Welcome to Sproutvale. Pick a seed, click an empty bed to plant, then water it.");

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!shot) moveGardener(state, keys, dt);
  // Particles and floaters drift and fade.
  for (const p of state.particles) {
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 160 * dt;
  }
  state.particles = state.particles.filter((p) => p.life < p.maxLife);
  for (const f of state.floaters) f.life += dt;
  state.floaters = state.floaters.filter((f) => f.life < f.maxLife);
  drawScene(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Screenshot scenes: one static frame is enough, but keep the loop so
// swaying plants and the ripe pulse read as alive.
if (shot) {
  say("Sproutvale — " + currentSeason(state).name + ", day " + state.day + ". Beds, watering can, inventories and the season calendar, all in play.");
}
