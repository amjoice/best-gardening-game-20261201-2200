// Sproutvale economy: buying seeds, selling harvests, and the daily
// order that pays a bonus for delivering what the village asks for.

import { CROPS, cropById, GOAL_COINS } from "./config.js";
import { nextRandom, currentSeason } from "./state.js";

export function buySeed(state, cropId, say) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedCost) { say("Not enough coins for " + crop.name + " seeds (" + crop.seedCost + " coins). Sell a harvest first."); return false; }
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  say("Bought 1 × " + crop.name + " seed for " + crop.seedCost + " coins.");
  return true;
}

export function sellHarvest(state, cropId, say) {
  const crop = cropById(cropId);
  if (state.harvest[cropId] <= 0) { say("No " + crop.name + " in the harvest basket."); return false; }
  state.harvest[cropId] -= 1;
  state.coins += crop.sellPrice;
  state.earnedTotal += crop.sellPrice;
  say("Sold 1 × " + crop.name + " for " + crop.sellPrice + " coins.");
  checkGoal(state, say);
  return true;
}

export function sellAll(state, say) {
  let total = 0;
  for (const crop of CROPS) {
    total += state.harvest[crop.id] * crop.sellPrice;
    state.harvest[crop.id] = 0;
  }
  if (total === 0) { say("The harvest basket is empty."); return false; }
  state.coins += total;
  state.earnedTotal += total;
  say("Sold the whole basket for " + total + " coins.");
  checkGoal(state, say);
  return true;
}

function checkGoal(state, say) {
  if (!state.goalReached && state.earnedTotal >= GOAL_COINS) {
    state.goalReached = true;
    say("Goal reached — " + GOAL_COINS + " coins earned! Keep gardening into Year 2.");
  }
}

// A fresh order each morning: the village asks for a crop that suits
// the season, and pays 1.6x for delivering it today.
export function rollOrder(state) {
  const season = currentSeason(state);
  const inSeason = CROPS.filter((c) => c.seasons.includes(season.id));
  const pool = inSeason.length ? inSeason : CROPS;
  const crop = pool[Math.floor(nextRandom(state) * pool.length)];
  const qty = 1 + Math.floor(nextRandom(state) * 3);
  const reward = Math.round(crop.sellPrice * qty * 1.6);
  state.order = { cropId: crop.id, qty, reward };
  state.orderDone = false;
}

export function deliverOrder(state, say) {
  const order = state.order;
  if (!order || state.orderDone) { say("No open order to deliver."); return false; }
  if (state.harvest[order.cropId] < order.qty) {
    say("The order needs " + order.qty + " × " + cropById(order.cropId).name + " — you have " + state.harvest[order.cropId] + ".");
    return false;
  }
  state.harvest[order.cropId] -= order.qty;
  state.coins += order.reward;
  state.earnedTotal += order.reward;
  state.orderDone = true;
  say("Order delivered! +" + order.reward + " coins (1.6× bonus).");
  checkGoal(state, say);
  return true;
}
