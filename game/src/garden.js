// Sproutvale garden rules: planting, watering, growth, wilting and harvest.
// Soil moisture and fertility carry between days, so yesterday's watering
// still matters tomorrow.

import { CROPS, cropById, WEATHERS, ENERGY_PLANT, ENERGY_WATER, ENERGY_HARVEST, ENERGY_COMPOST } from "./config.js";
import { currentSeason, addParticle, addFloater } from "./state.js";

export function growthStage(plot) {
  if (!plot.cropId) return -1;
  const crop = cropById(plot.cropId);
  const frac = plot.growth / crop.growDays;
  if (frac >= 1) return 3;      // ripe
  if (frac >= 0.62) return 2;   // tall
  if (frac >= 0.3) return 1;    // sprouting
  return 0;                     // seedling
}

export function isRipe(plot) {
  return !!plot.cropId && growthStage(plot) === 3 && !plot.wilted;
}

export function seasonFit(crop, seasonId) {
  if (crop.seasons.includes(seasonId)) return 1.25;   // thrives in season
  if (seasonId === "winter" && !crop.hardy) return 0.25;
  return 0.7;                                          // out of season: slow
}

export function plantSeed(state, idx, say) {
  const plot = state.plots[idx];
  if (plot.cropId) { say("That bed is already planted."); return false; }
  if (state.seeds[state.selectedSeed] <= 0) { say("No " + cropById(state.selectedSeed).name + " seeds left — buy more in the seed panel."); return false; }
  if (state.energy < ENERGY_PLANT) { say("Too tired to plant. Sleep and start fresh tomorrow."); return false; }
  state.seeds[state.selectedSeed] -= 1;
  state.energy -= ENERGY_PLANT;
  plot.cropId = state.selectedSeed;
  plot.growth = 0;
  plot.wilted = false;
  say("Planted " + cropById(state.selectedSeed).name + ". Water it to help it grow.");
  return true;
}

export function waterPlot(state, idx, px, py, say) {
  const plot = state.plots[idx];
  if (state.canWater <= 0) { say("The watering can is empty — refill it at the well."); return false; }
  if (state.energy < ENERGY_WATER) { say("Too tired to water. Sleep and start fresh tomorrow."); return false; }
  state.canWater -= 1;
  state.energy -= ENERGY_WATER;
  plot.moisture = Math.min(100, plot.moisture + 45);
  for (let i = 0; i < 8; i++) addParticle(state, px + (Math.random() - 0.5) * 40, py - 10, "drop");
  say(plot.cropId ? "Watered the " + cropById(plot.cropId).name + "." : "Watered the empty bed. Moist soil helps seeds sprout.");
  return true;
}

export function harvestPlot(state, idx, px, py, say) {
  const plot = state.plots[idx];
  if (!plot.cropId) { say("Nothing planted in that bed."); return false; }
  if (plot.wilted) {
    plot.cropId = null; plot.growth = 0; plot.wilted = false;
    say("Cleared the wilted plant. The bed is ready again.");
    return true;
  }
  if (!isRipe(plot)) { say("Not ripe yet — give it more days and keep the soil moist."); return false; }
  if (state.energy < ENERGY_HARVEST) { say("Too tired to harvest. Sleep and start fresh tomorrow."); return false; }
  state.energy -= ENERGY_HARVEST;
  const crop = cropById(plot.cropId);
  const yieldCount = plot.fertility >= 55 ? 2 : 1;
  state.harvest[crop.id] += yieldCount;
  plot.cropId = null;
  plot.growth = 0;
  plot.fertility = Math.max(10, plot.fertility - 18);
  for (let i = 0; i < 6; i++) addParticle(state, px + (Math.random() - 0.5) * 44, py - 14, "leaf");
  addFloater(state, px, py - 26, "+" + yieldCount + " " + crop.name, "#ffe9a8");
  say("Harvested " + yieldCount + " × " + crop.name + ". Sell it from the harvest panel.");
  return true;
}

export function compostPlot(state, idx, say) {
  const plot = state.plots[idx];
  if (state.energy < ENERGY_COMPOST) { say("Too tired to compost. Sleep and start fresh tomorrow."); return false; }
  if (plot.fertility >= 95) { say("That soil is already rich."); return false; }
  state.energy -= ENERGY_COMPOST;
  plot.fertility = Math.min(100, plot.fertility + 35);
  say("Composted. Rich soil (55+) yields double harvests.");
  return true;
}

// One overnight step for every bed: dry the soil, grow what is watered,
// wilt what was left thirsty or frozen.
export function growOvernight(state) {
  const weather = WEATHERS[state.weather];
  const season = currentSeason(state);
  const notes = { grew: 0, ripened: 0, wilted: 0 };
  for (const plot of state.plots) {
    if (weather.rainWater > 0) plot.moisture = Math.min(100, plot.moisture + weather.rainWater);
    plot.moisture = Math.max(0, plot.moisture - weather.dryRate);
    if (!plot.cropId || plot.wilted) continue;
    const crop = cropById(plot.cropId);
    const watered = plot.moisture >= crop.thirst;
    const frozen = state.weather === "frost" && !crop.hardy;
    if (frozen && plot.moisture < 20) {
      plot.wilted = true; notes.wilted += 1; continue;
    }
    if (watered) {
      const before = growthStage(plot);
      const pace = seasonFit(crop, season.id) * (1 + weather.growthBonus) * (plot.fertility >= 55 ? 1.1 : 0.9);
      plot.growth += pace;
      notes.grew += 1;
      if (before < 3 && growthStage(plot) === 3) notes.ripened += 1;
    } else if (plot.moisture <= 2 && plot.growth > 0) {
      plot.wilted = true; notes.wilted += 1;
    }
  }
  return notes;
}
