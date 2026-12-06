// Starlight Salvage — world constants and the six survey sites.
// One clear job: everything tunable lives here, nothing else does.

export const CONFIG = {
  worldWidth: 3600,
  worldHeight: 2400,
  viewWidth: 1280,
  viewHeight: 800,
  expeditionSeconds: 360,
  shipRadius: 14,
  thrustAccel: 260,
  maxSpeed: 280,
  drag: 0.35,
  fuelMax: 100,
  fuelBurnPerSecond: 4,
  scanCost: 5,
  scanSeconds: 2.5,
  scanRange: 130,
  stationRefuelPerSecond: 14,
  stationRadius: 110,
  hullMax: 100,
};

// Each site: where it sits, what it looks like, what surveying it pays.
// Salvage is the score; fuel and hull are the risks and rewards around it.
export const SITES = [
  {
    id: "ferrum",
    name: "FERRUM-3",
    kind: "planet",
    x: 1050, y: 900, radius: 64,
    colors: ["#8a4b2d", "#c97b4a", "#5e2f1c"],
    salvage: 60, fuel: 0, hull: 0,
    blurb: "Rust deserts, iron dunes. Old mining rigs, picked clean.",
  },
  {
    id: "verdant",
    name: "VERDANT REEF",
    kind: "planet",
    x: 1500, y: 1650, radius: 72,
    colors: ["#1f6f4a", "#3fae72", "#0f3d29"],
    salvage: 80, fuel: 0, hull: 0,
    blurb: "A living ocean world. Bioluminescent reefs worth a fortune.",
  },
  {
    id: "ring",
    name: "THE SHATTERED RING",
    kind: "ring",
    x: 2050, y: 750, radius: 92,
    colors: ["#7d8597", "#b9c0cf", "#4a5060"],
    salvage: 50, fuel: 20, hull: 0,
    blurb: "A broken moon, still spinning. Ice and ore in the debris.",
  },
  {
    id: "kestrel",
    name: "SS KESTREL",
    kind: "derelict",
    x: 2450, y: 1500, radius: 42,
    colors: ["#5a6b8a", "#93a5c4", "#2e3a52"],
    salvage: 30, fuel: 40, hull: 0,
    blurb: "A derelict hauler, crew long gone. Her tanks are still full.",
  },
  {
    id: "ember",
    name: "EMBER-9",
    kind: "planet",
    x: 3050, y: 1050, radius: 78,
    colors: ["#7a1f0d", "#e8531f", "#3d0d05"],
    salvage: 120, fuel: 0, hull: -10,
    blurb: "A volcanic furnace world. Rich, and it bites back.",
  },
  {
    id: "anomaly",
    name: "THE PALE ANOMALY",
    kind: "anomaly",
    x: 2900, y: 1950, radius: 56,
    colors: ["#c9a7ff", "#f2e9ff", "#6d4fa3"],
    salvage: 0, fuel: 0, hull: 0,
    blurb: "Something old is singing out here. Scan it and find out.",
  },
];

export const STATION = {
  name: "LANTERN STATION",
  x: 420, y: 1200, radius: 46,
};

// Expedition ranks, by salvage recovered when the clock ends.
export function rankFor(salvage) {
  if (salvage >= 420) return "LEGEND OF THE BELT";
  if (salvage >= 260) return "SALVAGE ACE";
  if (salvage >= 120) return "PROSPECTOR";
  return "DRIFTER";
}
