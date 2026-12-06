// Starlight Salvage — wiring: the loop, the HUD, and the screen flow.
// One clear job: connect the rules, the renderer, and the page.

import { CONFIG } from "./config.js";
import { buildWorld } from "./world.js";
import { makeGame, startExpedition, updateGame, nearestSiteInRange, formatClock } from "./game.js";
import { makeLog } from "./log.js";
import { makeCamera, snapCamera, updateCamera, render } from "./render.js";
import { makeInput } from "./input.js";
import { applyShot } from "./shots.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || "1");
const shot = params.get("shot");

const canvas = document.getElementById("space");
const ctx = canvas.getContext("2d");
const world = buildWorld(seed);

const $ = (id) => document.getElementById(id);
const hud = {
  clock: $("hud-clock"),
  fuelFill: $("fuel-fill"),
  fuelNum: $("fuel-num"),
  salvageNum: $("salvage-num"),
  hullFill: $("hull-fill"),
  hullNum: $("hull-num"),
  target: $("hud-target"),
  banner: $("hud-banner"),
  titleScreen: $("screen-title"),
  endScreen: $("screen-end"),
  endHead: $("end-head"),
  endSub: $("end-sub"),
  endStats: $("end-stats"),
  endRank: $("end-rank"),
};

const log = makeLog($("log-list"), $("log-empty"));

function onHud(game) {
  hud.clock.textContent = `⏱ ${formatClock(game.timeLeft)}`;
  hud.clock.classList.toggle("low", game.timeLeft < 60 && game.phase === "playing");
  hud.fuelFill.style.width = `${game.fuel}%`;
  hud.fuelFill.classList.toggle("low", game.fuel < 25);
  hud.fuelNum.textContent = String(Math.floor(game.fuel));
  hud.salvageNum.textContent = `${game.salvage} ⬡`;
  hud.hullFill.style.width = `${game.hull}%`;
  hud.hullNum.textContent = String(Math.floor(game.hull));
  const site = game.phase === "playing" ? nearestSiteInRange(game) : null;
  if (game.ship.autopilot) {
    hud.target.textContent = `AUTO → ${game.ship.autopilot.label}`;
  } else if (site) {
    hud.target.textContent = `IN RANGE — HOLD E TO SCAN ${site.name}`;
  } else if (game.phase === "playing") {
    hud.target.textContent = "";
  }
}

function onBanner(game) {
  if (game.banner) {
    hud.banner.innerHTML = `${game.banner}<small>${game.bannerSub}</small>`;
    hud.banner.classList.add("show");
  } else {
    hud.banner.classList.remove("show");
  }
}

function onEnd(game, result) {
  hud.titleScreen.classList.add("hidden");
  hud.endScreen.classList.remove("hidden");
  hud.endHead.textContent = result.sites === result.total ? "EVERY SITE SURVEYED" : "EXPEDITION COMPLETE";
  hud.endSub.textContent = result.reason;
  hud.endStats.innerHTML =
    `<dt>SALVAGE RECOVERED</dt><dd>${result.salvage} ⬡</dd>` +
    `<dt>SITES SURVEYED</dt><dd>${result.sites} / ${result.total}</dd>` +
    `<dt>FUEL LEFT</dt><dd>${Math.floor(game.fuel)}</dd>` +
    `<dt>HULL</dt><dd>${Math.floor(game.hull)}</dd>`;
  hud.endRank.textContent = `RANK — ${result.rank}`;
  onHud(game);
}

const callbacks = { onHud, onBanner, onEnd };
const game = makeGame(world, log, callbacks);
const camera = makeCamera();

function launch() {
  if (game.phase === "title") {
    startExpedition(game);
    hud.titleScreen.classList.add("hidden");
  }
}

function restart() {
  if (game.phase === "end") {
    hud.endScreen.classList.add("hidden");
    startExpedition(game);
  }
}

function clickWorld(sx, sy) {
  if (game.phase !== "playing") return;
  const wx = sx + camera.x;
  const wy = sy + camera.y;
  let best = null;
  let bestDist = 90;
  for (const site of world.sites) {
    const dist = Math.hypot(site.x - wx, site.y - wy);
    if (dist < bestDist) {
      bestDist = dist;
      best = site;
    }
  }
  const stationDist = Math.hypot(world.station.x - wx, world.station.y - wy);
  if (!best && stationDist < 110) {
    game.ship.autopilot = { x: world.station.x + 90, y: world.station.y, label: world.station.name };
  } else if (best) {
    game.ship.autopilot = { x: best.x, y: best.y, label: best.name };
  } else {
    game.ship.autopilot = { x: wx, y: wy, label: "NAV POINT" };
  }
}

const input = makeInput(canvas, launch, restart, clickWorld);

// Screenshot scenes: the game is put into its shot state, then rendered.
if (shot) {
  hud.titleScreen.classList.add("hidden");
  applyShot(game, shot, callbacks);
  snapCamera(camera, game.ship);
  if (shot === "start") hud.titleScreen.classList.remove("hidden");
  if (shot === "end") hud.endScreen.classList.remove("hidden");
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // Screenshot scenes stay frozen exactly as applyShot set them, so the
  // capture is deterministic; normal play updates every frame.
  if (!shot) updateGame(game, input, dt, callbacks);
  updateCamera(camera, game.ship);
  render(ctx, game, camera, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
