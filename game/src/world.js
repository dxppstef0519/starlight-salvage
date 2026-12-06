// Starlight Salvage — builds the belt: stars, nebulae, drifting rocks.
// One clear job: everything placed in the world, from a seed.

import { CONFIG, SITES, STATION } from "./config.js";
import { mulberry32, range } from "./random.js";

export function buildWorld(seed) {
  const random = mulberry32(seed);
  const stars = [];
  for (let layer = 0; layer < 3; layer++) {
    const count = [420, 220, 110][layer];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: random() * CONFIG.worldWidth,
        y: random() * CONFIG.worldHeight,
        layer,
        size: range(random, 0.6, 1.8 + layer * 0.7),
        twinkle: range(random, 0, Math.PI * 2),
      });
    }
  }
  const nebulae = [];
  const nebulaColors = ["#1b2f5e", "#3d1f4d", "#0f3d3a", "#4d2a1f"];
  for (let i = 0; i < 9; i++) {
    nebulae.push({
      x: random() * CONFIG.worldWidth,
      y: random() * CONFIG.worldHeight,
      radius: range(random, 320, 640),
      color: nebulaColors[i % nebulaColors.length],
    });
  }
  const rocks = [];
  for (let i = 0; i < 130; i++) {
    rocks.push({
      x: random() * CONFIG.worldWidth,
      y: random() * CONFIG.worldHeight,
      radius: range(random, 2, 9),
      spin: range(random, -0.4, 0.4),
      angle: range(random, 0, Math.PI * 2),
    });
  }
  const sites = SITES.map((site) => ({
    ...site,
    surveyed: false,
    craters: Array.from({ length: 7 }, () => ({
      dx: range(random, -0.6, 0.6) * site.radius,
      dy: range(random, -0.6, 0.6) * site.radius,
      r: range(random, 0.08, 0.2) * site.radius,
    })),
  }));
  return {
    seed,
    stars,
    nebulae,
    rocks,
    sites,
    station: { ...STATION },
  };
}
