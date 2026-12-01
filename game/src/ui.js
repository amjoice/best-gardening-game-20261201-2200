// Sproutvale interface: the top bar with the 28-day season calendar,
// the seed and harvest inventories, the watering-can meter and the
// daily order — everything a screenshot must show at a glance.

import { CROPS, WEATHERS, GOAL_COINS, CAN_CAPACITY, DAYS_PER_YEAR, seasonForDay } from "./config.js";
import { dayOfYear, currentSeason } from "./state.js";
import { buySeed, sellHarvest, sellAll, deliverOrder } from "./economy.js";
import { playCoin, playError } from "./audio.js";

let els = null;
let sayFn = () => {};
let onChangeFn = () => {};

export function initUI(say, onChange) {
  sayFn = say;
  onChangeFn = onChange;
  els = {
    day: document.getElementById("stat-day"),
    season: document.getElementById("stat-season"),
    weather: document.getElementById("stat-weather"),
    coins: document.getElementById("stat-coins"),
    goal: document.getElementById("stat-goal"),
    calendar: document.getElementById("calendar-strip"),
    canMeter: document.querySelector("#can-meter > div"),
    canText: document.getElementById("can-text"),
    energyMeter: document.querySelector("#energy-meter > div"),
    energyText: document.getElementById("energy-text"),
    seedList: document.getElementById("seed-list"),
    harvestList: document.getElementById("harvest-list"),
    orderText: document.getElementById("order-text"),
    message: document.getElementById("message"),
    overlay: document.getElementById("overlay"),
    overlayTitle: document.getElementById("overlay-title"),
    overlayBody: document.getElementById("overlay-body"),
    overlayBtn: document.getElementById("overlay-btn"),
  };
  buildCalendar();
  wireTools();
}

function buildCalendar() {
  els.calendar.innerHTML = "";
  for (let d = 1; d <= DAYS_PER_YEAR; d++) {
    const season = seasonForDay(d);
    const cell = document.createElement("div");
    cell.className = "cal-day cal-season-" + season.id;
    cell.id = "cal-day-" + d;
    cell.title = "Day " + d + " — " + season.name;
    const num = document.createElement("span");
    num.textContent = String(d);
    const dot = document.createElement("span");
    dot.className = "season-dot";
    dot.textContent = season.name.slice(0, 3).toUpperCase();
    cell.appendChild(num);
    cell.appendChild(dot);
    els.calendar.appendChild(cell);
  }
}

function wireTools() {
  const map = { plant: "tool-plant", water: "tool-water", harvest: "tool-harvest", compost: "tool-compost" };
  for (const [tool, id] of Object.entries(map)) {
    document.getElementById(id).addEventListener("click", () => {
      window.dispatchEvent(new CustomEvent("sprout-tool", { detail: tool }));
    });
  }
  document.getElementById("sleep-btn").addEventListener("click", () => {
    window.dispatchEvent(new CustomEvent("sprout-sleep"));
  });
}

export function setToolActive(tool) {
  for (const t of ["plant", "water", "harvest", "compost"]) {
    document.getElementById("tool-" + t).classList.toggle("active", t === tool);
  }
}

export function showMessage(text) {
  if (els) els.message.textContent = text;
}

export function showOverlay(title, body, buttonText, onClick) {
  els.overlayTitle.textContent = title;
  els.overlayBody.innerHTML = body;
  els.overlayBtn.textContent = buttonText;
  els.overlay.classList.add("show");
  els.overlayBtn.onclick = () => {
    els.overlay.classList.remove("show");
    if (onClick) onClick();
  };
}

export function hideOverlay() {
  if (els) els.overlay.classList.remove("show");
}

export function refreshUI(state) {
  if (!els) return;
  const season = currentSeason(state);
  const doy = dayOfYear(state);
  els.day.textContent = state.day + " (Year " + state.year + ")";
  els.season.textContent = season.name;
  els.weather.textContent = WEATHERS[state.weather].name;
  els.coins.textContent = String(state.coins);
  els.goal.textContent = state.earnedTotal + " / " + GOAL_COINS + (state.goalReached ? " ✓" : "");
  els.canMeter.style.width = Math.round((state.canWater / CAN_CAPACITY) * 100) + "%";
  els.canText.textContent = (state.canWater === CAN_CAPACITY ? "Full" : state.canWater === 0 ? "Empty" : "Part full") + " (" + state.canWater + " / " + CAN_CAPACITY + ")";
  els.energyMeter.style.width = Math.round(state.energy) + "%";
  els.energyText.textContent = Math.round(state.energy) + " / 100";
  for (let d = 1; d <= DAYS_PER_YEAR; d++) {
    const cell = document.getElementById("cal-day-" + d);
    if (!cell) continue;
    cell.classList.toggle("today", d === doy);
    cell.classList.toggle("past", d < doy);
  }
  refreshSeeds(state);
  refreshHarvest(state);
  refreshOrder(state);
  setToolActive(state.tool);
}

function refreshSeeds(state) {
  els.seedList.innerHTML = "";
  CROPS.forEach((crop, i) => {
    const row = document.createElement("div");
    row.className = "inv-row" + (state.selectedSeed === crop.id ? " selected" : "");
    const label = document.createElement("span");
    const inSeason = crop.seasons.includes(currentSeason(state).id);
    label.textContent = (i + 1) + ". " + crop.name + " ×" + state.seeds[crop.id] + (inSeason ? " ★" : "");
    label.title = crop.blurb + " Grows in " + crop.growDays + " days. Sells for " + crop.sellPrice + ".";
    const btn = document.createElement("button");
    btn.textContent = "Buy " + crop.seedCost + "c";
    btn.disabled = state.coins < crop.seedCost;
    btn.addEventListener("click", () => {
      if (buySeed(state, crop.id, sayFn)) playCoin(); else playError();
      onChangeFn();
    });
    row.appendChild(label);
    row.appendChild(btn);
    row.addEventListener("click", (e) => {
      if (e.target === btn) return;
      state.selectedSeed = crop.id;
      state.tool = "plant";
      sayFn(crop.name + " selected. " + crop.blurb);
      onChangeFn();
    });
    els.seedList.appendChild(row);
  });
  const hint = document.createElement("div");
  hint.style.cssText = "font-size:11.5px;color:#7a845f;margin-top:5px;font-weight:600";
  hint.textContent = "★ = in season now (grows 25% faster)";
  els.seedList.appendChild(hint);
}

function refreshHarvest(state) {
  els.harvestList.innerHTML = "";
  let any = false;
  for (const crop of CROPS) {
    const count = state.harvest[crop.id];
    if (count <= 0) continue;
    any = true;
    const row = document.createElement("div");
    row.className = "inv-row";
    const label = document.createElement("span");
    label.textContent = crop.name + " ×" + count;
    const btn = document.createElement("button");
    btn.textContent = "Sell " + crop.sellPrice + "c";
    btn.addEventListener("click", () => {
      if (sellHarvest(state, crop.id, sayFn)) playCoin(); else playError();
      onChangeFn();
    });
    row.appendChild(label);
    row.appendChild(btn);
    els.harvestList.appendChild(row);
  }
  if (!any) {
    const empty = document.createElement("div");
    empty.style.cssText = "font-size:13px;color:#7a845f;font-weight:600";
    empty.textContent = "Basket empty — harvest ripe crops (gold ! badge).";
    els.harvestList.appendChild(empty);
  } else {
    const all = document.createElement("button");
    all.textContent = "Sell everything";
    all.style.cssText = "width:100%;margin-top:6px;font:inherit;font-weight:800;padding:7px;border-radius:8px;border:2px solid #355c20;background:#dff0c8;cursor:pointer";
    all.addEventListener("click", () => {
      if (sellAll(state, sayFn)) playCoin(); else playError();
      onChangeFn();
    });
    els.harvestList.appendChild(all);
  }
}

function refreshOrder(state) {
  if (!state.order) { els.orderText.textContent = "No order today."; return; }
  const crop = CROPS.find((c) => c.id === state.order.cropId);
  if (state.orderDone) {
    els.orderText.textContent = "Delivered! The village thanks you. A new order arrives tomorrow.";
    return;
  }
  els.orderText.innerHTML = "";
  const line = document.createElement("div");
  line.textContent = "Deliver " + state.order.qty + " × " + crop.name + " for " + state.order.reward + " coins (1.6× bonus). You have " + state.harvest[crop.id] + ".";
  els.orderText.appendChild(line);
  const btn = document.createElement("button");
  btn.textContent = "Deliver order";
  btn.style.cssText = "width:100%;margin-top:6px;font:inherit;font-weight:800;padding:7px;border-radius:8px;border:2px solid #355c20;background:#fff3c4;cursor:pointer";
  btn.disabled = state.harvest[crop.id] < state.order.qty;
  btn.addEventListener("click", () => {
    if (deliverOrder(state, sayFn)) playCoin(); else playError();
    onChangeFn();
  });
  els.orderText.appendChild(btn);
}
