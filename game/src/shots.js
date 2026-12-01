// Sproutvale screenshot scenes: ?shot=cover|water|harvest|season&seed=N
// builds a deterministic mid-game garden so the three dossier screenshots
// show real renders of the game's own code at its best.

import { CROPS, cropById } from "./config.js";
import { createState } from "./state.js";
import { rollWeather } from "./weather.js";
import { rollOrder } from "./economy.js";

function plantAt(state, idx, cropId, growthFrac, moisture, fertility) {
  const crop = cropById(cropId);
  const plot = state.plots[idx];
  plot.cropId = cropId;
  plot.growth = crop.growDays * growthFrac;
  plot.moisture = moisture;
  plot.fertility = fertility;
  plot.wilted = false;
}

export function buildShotState(shot, seed) {
  const state = createState(seed || 7);
  state.started = true;

  if (shot === "cover") {
    // A thriving summer garden: every growth stage on show, ripe crops
    // ready, full basket, day 11 of the year.
    state.day = 11;
    state.weather = "sunny";
    state.coins = 186;
    state.earnedTotal = 342;
    state.canWater = 6;
    state.energy = 72;
    const plan = [
      ["dewmint", 1.0], ["wheat", 0.85], ["pepper", 0.55], ["moonmelon", 0.35],
      ["starflower", 0.15], ["frostberry", 0.45], ["dewmint", 0.6], ["wheat", 1.0],
      ["pepper", 1.0], ["moonmelon", 0.75], ["wheat", 0.3], ["dewmint", 0.2],
      ["pepper", 0.4], ["frostberry", 0.9], ["moonmelon", 1.0], ["wheat", 0.65],
      ["dewmint", 0.9], ["starflower", 0.5], ["pepper", 0.7], ["wheat", 0.45],
      ["moonmelon", 0.2], ["frostberry", 0.25], ["dewmint", 0.35], ["pepper", 0.9],
    ];
    plan.forEach(([id, frac], i) => plantAt(state, i, id, frac, 55 + (i % 4) * 10, 60 + (i % 3) * 12));
    state.seeds = { dewmint: 3, wheat: 5, pepper: 2, frostberry: 1, moonmelon: 2, starflower: 0 };
    state.harvest = { dewmint: 4, wheat: 6, pepper: 3, frostberry: 0, moonmelon: 1, starflower: 0 };
    state.gardener = { x: 430, y: 560, dir: "up", walkPhase: 1.2 };
    state.tool = "water";
    state.selectedSeed = "pepper";
  } else if (shot === "water") {
    // Spring morning, young sprouts, gardener mid-water with the can.
    state.day = 4;
    state.weather = "rain";
    state.coins = 64;
    state.earnedTotal = 58;
    state.canWater = 5;
    state.energy = 84;
    const plan = [
      ["dewmint", 0.5], ["wheat", 0.35], ["starflower", 0.2], ["dewmint", 0.15],
      ["wheat", 0.6], ["dewmint", 0.8], ["wheat", 0.25], ["starflower", 0.4],
      ["dewmint", 0.3], ["wheat", 0.5], ["dewmint", 0.65], ["wheat", 0.1],
    ];
    plan.forEach(([id, frac], i) => plantAt(state, i, id, frac, 70, 78));
    state.seeds = { dewmint: 2, wheat: 2, pepper: 0, frostberry: 0, moonmelon: 0, starflower: 1 };
    state.harvest = { dewmint: 0, wheat: 0, pepper: 0, frostberry: 0, moonmelon: 0, starflower: 0 };
    state.gardener = { x: 330, y: 560, dir: "up", walkPhase: 0.6 };
    state.tool = "water";
    state.selectedSeed = "dewmint";
  } else if (shot === "harvest") {
    // Autumn harvest day: ripe melons and frostberries, full basket.
    state.day = 18;
    state.weather = "cloudy";
    state.coins = 264;
    state.earnedTotal = 471;
    state.canWater = 8;
    state.energy = 58;
    const plan = [
      ["moonmelon", 1.0], ["frostberry", 1.0], ["wheat", 1.0], ["moonmelon", 0.8],
      ["frostberry", 0.65], ["wheat", 0.7], ["moonmelon", 1.0], ["frostberry", 0.9],
      ["wheat", 0.4], ["moonmelon", 0.5], ["frostberry", 1.0], ["wheat", 1.0],
      ["moonmelon", 0.3], ["frostberry", 0.45], ["wheat", 0.55], ["moonmelon", 0.95],
    ];
    plan.forEach(([id, frac], i) => plantAt(state, i, id, frac, 48 + (i % 3) * 8, 66));
    state.seeds = { dewmint: 0, wheat: 4, pepper: 0, frostberry: 3, moonmelon: 1, starflower: 0 };
    state.harvest = { dewmint: 2, wheat: 8, pepper: 0, frostberry: 5, moonmelon: 3, starflower: 0 };
    state.gardener = { x: 560, y: 560, dir: "up", walkPhase: 2.0 };
    state.tool = "harvest";
    state.selectedSeed = "frostberry";
  } else if (shot === "season") {
    // Winter: only the hardy crops stand, frost on the ground.
    state.day = 24;
    state.weather = "frost";
    state.coins = 312;
    state.earnedTotal = 538;
    state.goalReached = true;
    state.canWater = 7;
    state.energy = 90;
    const plan = [
      ["frostberry", 1.0], ["wheat", 0.8], ["frostberry", 0.55], ["wheat", 1.0],
      ["frostberry", 0.35], ["wheat", 0.45], ["frostberry", 0.85], ["wheat", 0.6],
      ["frostberry", 0.2], ["wheat", 0.3],
    ];
    plan.forEach(([id, frac], i) => plantAt(state, i, id, frac, 40, 70));
    state.seeds = { dewmint: 0, wheat: 6, pepper: 0, frostberry: 4, moonmelon: 0, starflower: 0 };
    state.harvest = { dewmint: 0, wheat: 5, pepper: 0, frostberry: 7, moonmelon: 0, starflower: 0 };
    state.gardener = { x: 480, y: 560, dir: "up", walkPhase: 0.9 };
    state.tool = "plant";
    state.selectedSeed = "frostberry";
  }

  // Keep the daily order deterministic for the scene.
  rollOrder(state);
  return state;
}

export function parseShotQuery() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get("shot");
  if (!shot) return null;
  const seed = Number(params.get("seed") || "7");
  return { shot, seed: Number.isFinite(seed) ? seed : 7 };
}
