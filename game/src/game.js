// Starlight Salvage — the expedition itself: state, clock, scanning,
// scoring, and the events a survey can trigger. One clear job: the rules.

import { CONFIG, rankFor } from "./config.js";
import { makeShip, updateShip } from "./ship.js";

export function makeGame(world, log, callbacks) {
  const game = {
    phase: "title", // title | playing | end
    world,
    log,
    ship: makeShip(world.station.x + 90, world.station.y),
    timeLeft: CONFIG.expeditionSeconds,
    fuel: CONFIG.fuelMax,
    salvage: 0,
    hull: CONFIG.hullMax,
    scan: null, // {site, progress}
    banner: "",
    bannerSub: "",
    bannerUntil: 0,
    endReason: "",
    now: 0,
  };
  callbacks.onHud(game);
  return game;
}

export function startExpedition(game) {
  game.phase = "playing";
  game.timeLeft = CONFIG.expeditionSeconds;
  game.fuel = CONFIG.fuelMax;
  game.salvage = 0;
  game.hull = CONFIG.hullMax;
  game.scan = null;
  game.endReason = "";
  game.world.sites.forEach((site) => {
    site.surveyed = false;
  });
  game.log.reset();
  game.ship.x = game.world.station.x + 90;
  game.ship.y = game.world.station.y;
  game.ship.vx = 0;
  game.ship.vy = 0;
  game.ship.angle = 0;
  game.ship.autopilot = null;
}

export function nearestSiteInRange(game) {
  return game.world.sites.find((site) => {
    const dist = Math.hypot(site.x - game.ship.x, site.y - game.ship.y);
    return !site.surveyed && dist < CONFIG.scanRange + site.radius;
  });
}

export function updateGame(game, input, dt, callbacks) {
  if (game.phase !== "playing") return;
  game.now += dt;
  game.timeLeft = Math.max(0, game.timeLeft - dt);
  if (game.timeLeft <= 0) {
    endExpedition(game, "The clock ran out over the belt.", callbacks);
    return;
  }

  const thrusting = updateShip(game.ship, input, dt, game.fuel);
  if (thrusting) {
    game.fuel = Math.max(0, game.fuel - CONFIG.fuelBurnPerSecond * dt);
  }

  // Docking at Lantern Station refuels the ship.
  const station = game.world.station;
  const docked =
    Math.hypot(station.x - game.ship.x, station.y - game.ship.y) < CONFIG.stationRadius;
  if (docked && game.fuel < CONFIG.fuelMax) {
    game.fuel = Math.min(CONFIG.fuelMax, game.fuel + CONFIG.stationRefuelPerSecond * dt);
  }

  // Scanning: hold E near an unsurveyed site.
  if (input.scan) {
    const site = nearestSiteInRange(game);
    if (site && game.fuel >= CONFIG.scanCost) {
      if (!game.scan || game.scan.site !== site) game.scan = { site, progress: 0 };
      game.scan.progress += dt / CONFIG.scanSeconds;
      if (game.scan.progress >= 1) {
        finishSurvey(game, site, callbacks);
        game.scan = null;
      }
    } else if (site && game.fuel < CONFIG.scanCost) {
      game.scan = null;
      showBanner(game, "NOT ENOUGH FUEL TO SCAN", "Dock at Lantern Station and try again.", callbacks);
    } else {
      game.scan = null;
    }
  } else {
    game.scan = null;
  }

  if (game.banner && game.now > game.bannerUntil) {
    game.banner = "";
    game.bannerSub = "";
    callbacks.onBanner(game);
  }
  if (game.world.sites.every((site) => site.surveyed)) {
    endExpedition(game, "Every site on the chart, surveyed.", callbacks);
    return;
  }
  if (game.hull <= 0) {
    endExpedition(game, "Hull failure — the tug towed you home.", callbacks);
    return;
  }
  callbacks.onHud(game);
}

function finishSurvey(game, site, callbacks) {
  site.surveyed = true;
  let gained = site.salvage;
  const fuelGain = site.fuel;
  let note = site.blurb;
  if (site.kind === "anomaly") {
    // The anomaly is a gamble: an ancient cache, or a storm.
    if (Math.random() < 0.5) {
      gained = 150;
      note = "An ancient cache, intact. The belt provides.";
      showBanner(game, "ANCIENT CACHE +150 ⬡", note, callbacks);
    } else {
      game.hull = Math.max(0, game.hull - 25);
      gained = 40;
      note = "Micrometeorite storm on the way out. Hull -25.";
      showBanner(game, "STORM DAMAGE — HULL -25", note, callbacks);
    }
  } else {
    showBanner(
      game,
      `${site.name} SURVEYED`,
      `+${gained} salvage${fuelGain ? `, +${fuelGain} fuel` : ""}${site.hull ? `, hull ${site.hull}` : ""}`,
      callbacks,
    );
  }
  game.salvage += gained;
  game.fuel = Math.min(CONFIG.fuelMax, game.fuel + fuelGain - CONFIG.scanCost);
  game.hull = Math.max(0, game.hull + site.hull);
  game.log.add(`<b>${site.name}</b> — ${note}`, game.timeLeft);
}

function showBanner(game, text, sub, callbacks) {
  game.banner = text;
  game.bannerSub = sub;
  game.bannerUntil = game.now + 3.2;
  callbacks.onBanner(game);
}

export function endExpedition(game, reason, callbacks) {
  game.phase = "end";
  game.endReason = reason;
  game.scan = null;
  callbacks.onEnd(game, {
    salvage: game.salvage,
    sites: game.world.sites.filter((site) => site.surveyed).length,
    total: game.world.sites.length,
    rank: rankFor(game.salvage),
    reason,
  });
}

export function formatClock(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${rest}`;
}
