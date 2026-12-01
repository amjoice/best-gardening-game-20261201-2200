// Sproutvale tuning: crops, seasons, weather and garden layout.
// Every number the game balances on lives here so the rules stay readable.

export const GRID_COLS = 8;
export const GRID_ROWS = 5;
export const TILE = 92;               // pixels per bed tile on the 960x600 canvas
export const GRID_X = 56;             // left edge of the bed grid
export const GRID_Y = 96;             // top edge of the bed grid
export const DAYS_PER_SEASON = 7;
export const DAYS_PER_YEAR = 28;
export const GOAL_COINS = 500;
export const CAN_CAPACITY = 8;        // waterings per full can
export const DAILY_ENERGY = 100;
export const ENERGY_PLANT = 4;
export const ENERGY_WATER = 3;
export const ENERGY_HARVEST = 3;
export const ENERGY_COMPOST = 5;
export const START_COINS = 40;

export const SEASONS = [
  { id: "spring", name: "Spring", tint: "#eaf7dc", ground: "#93c56e", accent: "#7fb85c" },
  { id: "summer", name: "Summer", tint: "#fff3c4", ground: "#7fb85c", accent: "#5f9c40" },
  { id: "autumn", name: "Autumn", tint: "#fde3c2", ground: "#a8b56a", accent: "#d08a3e" },
  { id: "winter", name: "Winter", tint: "#e2eefc", ground: "#b9c9a8", accent: "#7d9bbd" },
];

// Six original crops on six different schedules: fast and safe at the top,
// slow and lucrative at the bottom. `seasons` lists where each thrives.
export const CROPS = [
  {
    id: "dewmint", name: "Dewmint", growDays: 2, thirst: 18, seedCost: 3, sellPrice: 9,
    seasons: ["spring", "summer"], hardy: false,
    stageColors: ["#8fd07a", "#5fae4a", "#3f8a35"], fruitColor: "#bff0a8", fruit: "leaf",
    blurb: "Fast, thirsty little leaves. Pays in 2 days.",
  },
  {
    id: "wheat", name: "Golden Wheat", growDays: 3, thirst: 10, seedCost: 4, sellPrice: 13,
    seasons: ["spring", "summer", "autumn", "winter"], hardy: true,
    stageColors: ["#cfe08a", "#e3c96a", "#d9a93f"], fruitColor: "#f2d77e", fruit: "grain",
    blurb: "Hardy all year. The safe backbone crop.",
  },
  {
    id: "pepper", name: "Ember Pepper", growDays: 4, thirst: 22, seedCost: 6, sellPrice: 20,
    seasons: ["summer"], hardy: false,
    stageColors: ["#7cc46a", "#4f9c46", "#357a34"], fruitColor: "#e4572e", fruit: "pepper",
    blurb: "Loves summer heat. Wilts in the cold.",
  },
  {
    id: "frostberry", name: "Frostberry", growDays: 5, thirst: 16, seedCost: 8, sellPrice: 30,
    seasons: ["autumn", "winter"], hardy: true,
    stageColors: ["#9fb8d8", "#6f93bd", "#4a6f9e"], fruitColor: "#5b7fd4", fruit: "berry",
    blurb: "The winter earner. Frost only sweetens it.",
  },
  {
    id: "moonmelon", name: "Moonmelon", growDays: 6, thirst: 30, seedCost: 10, sellPrice: 42,
    seasons: ["summer", "autumn"], hardy: false,
    stageColors: ["#8fd07a", "#63b254", "#478a3f"], fruitColor: "#f4e7a1", fruit: "melon",
    blurb: "Slow, very thirsty, very valuable.",
  },
  {
    id: "starflower", name: "Starflower", growDays: 7, thirst: 26, seedCost: 14, sellPrice: 65,
    seasons: ["spring"], hardy: false,
    stageColors: ["#a8d88a", "#79b85e", "#548c44"], fruitColor: "#ffd166", fruit: "flower",
    blurb: "Spring-only gamble: a full season to bloom.",
  },
];

export const WEATHERS = {
  sunny:  { name: "Sunny",  dryRate: 16, rainWater: 0,  growthBonus: 0.15 },
  cloudy: { name: "Cloudy", dryRate: 10, rainWater: 0,  growthBonus: 0 },
  rain:   { name: "Rain",   dryRate: 0,  rainWater: 55, growthBonus: 0.1 },
  drought:{ name: "Drought",dryRate: 30, rainWater: 0,  growthBonus: -0.1 },
  frost:  { name: "Frost",  dryRate: 8,  rainWater: 0,  growthBonus: -0.2 },
};

export function seasonForDay(dayOfYear) {
  return SEASONS[Math.floor((dayOfYear - 1) / DAYS_PER_SEASON) % 4];
}

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || CROPS[0];
}
