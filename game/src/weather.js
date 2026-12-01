// Sproutvale weather: one forecast per day, weighted by season.
// Rain waters every bed, drought dries the soil fast, frost threatens
// anything that is not hardy.

import { nextRandom, currentSeason } from "./state.js";

const SEASON_TABLES = {
  spring: [["sunny", 0.4], ["cloudy", 0.3], ["rain", 0.3]],
  summer: [["sunny", 0.5], ["cloudy", 0.15], ["rain", 0.15], ["drought", 0.2]],
  autumn: [["sunny", 0.3], ["cloudy", 0.35], ["rain", 0.3], ["frost", 0.05]],
  winter: [["cloudy", 0.4], ["frost", 0.35], ["sunny", 0.15], ["rain", 0.1]],
};

export function rollWeather(state) {
  const season = currentSeason(state);
  const table = SEASON_TABLES[season.id] || SEASON_TABLES.spring;
  let roll = nextRandom(state);
  for (const [id, weight] of table) {
    roll -= weight;
    if (roll <= 0) return id;
  }
  return table[0][0];
}

export function weatherAdvice(weatherId) {
  switch (weatherId) {
    case "rain": return "Rain today — every bed gets watered for free. Plant thirsty crops.";
    case "drought": return "Drought today — soil dries fast. Water early and often.";
    case "frost": return "Frost today — tender crops in dry soil may wilt. Hardy crops are safe.";
    case "cloudy": return "Cloudy today — gentle drying, steady growth.";
    default: return "Sunny today — crops grow a little faster in the sun.";
  }
}
