// Starlight Salvage — deterministic screenshot scenes.
// One clear job: put the real game into the exact state each screenshot
// shows, using the same state the rules use. ?shot=start|play|end&seed=1

import { CONFIG } from "./config.js";
import { startExpedition } from "./game.js";

export function applyShot(game, shot, callbacks) {
  const ferrum = game.world.sites.find((site) => site.id === "ferrum");
  const verdant = game.world.sites.find((site) => site.id === "verdant");
  const ring = game.world.sites.find((site) => site.id === "ring");

  if (shot === "start") {
    game.phase = "title";
    game.ship.x = game.world.station.x + 160;
    game.ship.y = game.world.station.y - 40;
    game.ship.vx = 0;
    game.ship.vy = 0;
    game.ship.angle = -0.4;
    return;
  }

  startExpedition(game);
  if (shot === "play") {
    // Mid-expedition: two sites already surveyed, a third scan in progress.
    ferrum.surveyed = true;
    verdant.surveyed = true;
    game.fuel = 62;
    game.hull = 100;
    game.timeLeft = 252; // 4:12 on the clock
    game.log.add(`<b>FERRUM-3</b> — Rust deserts, iron dunes. Old mining rigs, picked clean.`, 331);
    game.log.add(`<b>VERDANT REEF</b> — A living ocean world. Bioluminescent reefs worth a fortune.`, 298);
    game.log.add(`<b>SS KESTREL</b> — A derelict hauler, crew long gone. Her tanks are still full.`, 260);
    game.world.sites.find((site) => site.id === "kestrel").surveyed = true;
    game.salvage = 170;
    // Park the ship beside the Shattered Ring, scan ring at 60%.
    game.ship.x = ring.x - 180;
    game.ship.y = ring.y + 30;
    game.ship.vx = 24;
    game.ship.vy = -8;
    game.ship.angle = 0.25;
    game.ship.thrusting = true;
    game.scan = { site: ring, progress: 0.6 };
    game.banner = "VERDANT REEF SURVEYED";
    game.bannerSub = "+80 salvage";
    game.bannerUntil = Infinity;
    callbacks.onHud(game);
    callbacks.onBanner(game);
    return;
  }

  if (shot === "end") {
    // A finished run: five of six sites surveyed, a strong rank.
    // Park the ship in empty space so the summary reads cleanly.
    game.ship.x = 1800;
    game.ship.y = 300;
    game.ship.vx = 0;
    game.ship.vy = 0;
    game.ship.angle = -0.6;
    for (const site of game.world.sites) site.surveyed = true;
    game.world.sites.find((site) => site.id === "anomaly").surveyed = false;
    game.salvage = 350;
    game.fuel = 34;
    game.hull = 75;
    game.timeLeft = 0;
    game.phase = "end";
    game.endReason = "The clock ran out over the belt.";
    game.log.add(`<b>FERRUM-3</b> — Rust deserts, iron dunes. Old mining rigs, picked clean.`, 331);
    game.log.add(`<b>VERDANT REEF</b> — A living ocean world. Bioluminescent reefs worth a fortune.`, 298);
    game.log.add(`<b>SS KESTREL</b> — A derelict hauler, crew long gone. Her tanks are still full.`, 260);
    game.log.add(`<b>THE SHATTERED RING</b> — A broken moon, still spinning. Ice and ore in the debris.`, 187);
    game.log.add(`<b>EMBER-9</b> — A volcanic furnace world. Rich, and it bites back.`, 96);
    callbacks.onEnd(game, {
      salvage: 350,
      sites: 5,
      total: 6,
      rank: "SALVAGE ACE",
      reason: "The clock ran out over the belt.",
    });
    return;
  }
  void CONFIG;
}
