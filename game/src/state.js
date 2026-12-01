// Sproutvale game state: one object every module reads and mutates,
// plus the day/season clock and the save shape.

import { CROPS, GRID_COLS, GRID_ROWS, START_COINS, DAILY_ENERGY, CAN_CAPACITY, seasonForDay } from "./config.js";

export function makePlot() {
  return { cropId: null, growth: 0, moisture: 35, fertility: 80, wilted: false };
}

export function createState(seed) {
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) plots.push(makePlot());
  const seeds = {};
  const harvest = {};
  for (const c of CROPS) { seeds[c.id] = 0; harvest[c.id] = 0; }
  seeds.dewmint = 4;
  seeds.wheat = 3;
  return {
    rngState: (seed >>> 0) || 1,
    day: 1,
    year: 1,
    coins: START_COINS,
    earnedTotal: 0,
    energy: DAILY_ENERGY,
    canWater: CAN_CAPACITY,
    tool: "plant",
    selectedSeed: "dewmint",
    plots,
    seeds,
    harvest,
    weather: "sunny",
    order: null,
    orderDone: false,
    gardener: { x: 480, y: 470, dir: "down", walkPhase: 0 },
    hoverPlot: -1,
    particles: [],
    floaters: [],
    daySummary: null,
    goalReached: false,
    started: false,
  };
}

// Small deterministic RNG (mulberry32) so screenshot scenes are stable.
export function nextRandom(state) {
  state.rngState = (state.rngState + 0x6d2b79f5) >>> 0;
  let t = state.rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function dayOfYear(state) {
  return ((state.day - 1) % 28) + 1;
}

export function currentSeason(state) {
  return seasonForDay(dayOfYear(state));
}

export function plotIndex(col, row) {
  return row * GRID_COLS + col;
}

export function addParticle(state, x, y, kind) {
  state.particles.push({ x, y, kind, life: 0, maxLife: 0.7 + Math.random() * 0.4, vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 50 });
}

export function addFloater(state, x, y, text, color) {
  state.floaters.push({ x, y, text, color: color || "#fff", life: 0, maxLife: 1.4 });
}

export function saveGame(state) {
  try {
    const { particles, floaters, ...rest } = state;
    localStorage.setItem("sproutvale-save", JSON.stringify(rest));
  } catch (e) { /* storage may be unavailable; the game still plays */ }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem("sproutvale-save");
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.plots)) return null;
    data.particles = [];
    data.floaters = [];
    return data;
  } catch (e) { return null; }
}
