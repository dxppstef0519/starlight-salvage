// Starlight Salvage — everything the eye sees on the canvas.
// One clear job: draw the belt, the station, the sites, and the ship.

import { CONFIG } from "./config.js";

export function makeCamera() {
  return { x: 0, y: 0 };
}

export function snapCamera(camera, ship) {
  camera.x = Math.max(-120, Math.min(CONFIG.worldWidth - CONFIG.viewWidth + 120, ship.x - CONFIG.viewWidth / 2));
  camera.y = Math.max(-120, Math.min(CONFIG.worldHeight - CONFIG.viewHeight + 120, ship.y - CONFIG.viewHeight / 2));
}

export function updateCamera(camera, ship) {
  const targetX = ship.x - CONFIG.viewWidth / 2;
  const targetY = ship.y - CONFIG.viewHeight / 2;
  camera.x += (targetX - camera.x) * 0.08;
  camera.y += (targetY - camera.y) * 0.08;
  camera.x = Math.max(-120, Math.min(CONFIG.worldWidth - CONFIG.viewWidth + 120, camera.x));
  camera.y = Math.max(-120, Math.min(CONFIG.worldHeight - CONFIG.viewHeight + 120, camera.y));
}

export function render(ctx, game, camera, time) {
  ctx.fillStyle = "#04060f";
  ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
  const world = game.world;

  // Nebulae, far behind everything.
  for (const nebula of world.nebulae) {
    const x = nebula.x - camera.x * 0.85;
    const y = nebula.y - camera.y * 0.85;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, nebula.radius);
    gradient.addColorStop(0, nebula.color + "55");
    gradient.addColorStop(1, nebula.color + "00");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, nebula.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stars, three parallax layers.
  for (const star of world.stars) {
    const depth = [0.25, 0.5, 0.8][star.layer];
    const x = star.x - camera.x * depth;
    const y = star.y - camera.y * depth;
    const wrapX = ((x % (CONFIG.viewWidth + 40)) + CONFIG.viewWidth + 40) % (CONFIG.viewWidth + 40) - 20;
    const wrapY = ((y % (CONFIG.viewHeight + 40)) + CONFIG.viewHeight + 40) % (CONFIG.viewHeight + 40) - 20;
    const alpha = 0.45 + 0.4 * Math.sin(time * 1.4 + star.twinkle);
    ctx.globalAlpha = Math.max(0.15, alpha);
    ctx.fillStyle = star.layer === 2 ? "#cfe0ff" : "#8fa3c8";
    ctx.beginPath();
    ctx.arc(wrapX, wrapY, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Drifting rocks.
  ctx.fillStyle = "#5a6478";
  for (const rock of world.rocks) {
    const x = rock.x - camera.x;
    const y = rock.y - camera.y;
    if (x < -20 || x > CONFIG.viewWidth + 20 || y < -20 || y > CONFIG.viewHeight + 20) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rock.angle + time * rock.spin * 0.05);
    ctx.beginPath();
    ctx.arc(0, 0, rock.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawStation(ctx, world.station, camera, time);
  for (const site of world.sites) drawSite(ctx, site, camera, time, game);
  drawAutopilot(ctx, game, camera);
  drawShip(ctx, game.ship, camera, time);
  if (game.scan) drawScanRing(ctx, game.scan, camera, time);
  drawMinimap(ctx, game, camera);
}

function drawStation(ctx, station, camera, time) {
  const x = station.x - camera.x;
  const y = station.y - camera.y;
  // Docking glow.
  const glow = ctx.createRadialGradient(x, y, 0, x, y, 150);
  glow.addColorStop(0, "rgba(255,200,87,0.20)");
  glow.addColorStop(1, "rgba(255,200,87,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 150, 0, Math.PI * 2);
  ctx.fill();
  // Ring station: two counter-rotating rings and a lit hub.
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = "#c8a24a";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, station.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.rotate(time * 0.25);
  ctx.strokeStyle = "#8a6d2f";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, station.radius - 14, 0, Math.PI * 1.4);
  ctx.stroke();
  ctx.rotate(-time * 0.5);
  ctx.fillStyle = "#ffd97a";
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.fillRect(station.radius - 4, -3, 8, 6);
  }
  ctx.restore();
  ctx.fillStyle = "#ffe9a8";
  ctx.beginPath();
  ctx.arc(x, y, 12, 0, Math.PI * 2);
  ctx.fill();
  drawLabel(ctx, station.name, x, y - station.radius - 16, "#ffd97a");
}

function drawSite(ctx, site, camera, time, game) {
  const x = site.x - camera.x;
  const y = site.y - camera.y;
  if (x < -220 || x > CONFIG.viewWidth + 220 || y < -220 || y > CONFIG.viewHeight + 220) return;
  const [deep, mid, light] = site.colors;

  if (site.kind === "ring") {
    // A shattered moon: a rubble ring around a dark core.
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.4);
    ctx.strokeStyle = mid;
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.ellipse(0, 0, site.radius + 34, (site.radius + 34) * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = light;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, site.radius + 34, (site.radius + 34) * 0.32, 0, Math.PI * 0.9, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();
  }

  const gradient = ctx.createRadialGradient(
    x - site.radius * 0.35, y - site.radius * 0.35, site.radius * 0.1,
    x, y, site.radius,
  );
  gradient.addColorStop(0, light);
  gradient.addColorStop(0.55, mid);
  gradient.addColorStop(1, deep);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, site.radius, 0, Math.PI * 2);
  ctx.fill();

  if (site.kind === "anomaly") {
    // The anomaly breathes: a pulsing halo and orbiting motes.
    const pulse = 1 + 0.12 * Math.sin(time * 2.2);
    ctx.strokeStyle = "rgba(201,167,255,0.85)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, site.radius * pulse + 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#f2e9ff";
    for (let i = 0; i < 5; i++) {
      const a = time * 0.7 + (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * (site.radius + 22), y + Math.sin(a) * (site.radius + 22), 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (site.kind === "planet" || site.kind === "ring") {
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    for (const crater of site.craters) {
      ctx.beginPath();
      ctx.arc(x + crater.dx, y + crater.dy, crater.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (site.kind === "derelict") {
    // A broken hauler: hull plates and a blinking beacon.
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.5);
    ctx.fillStyle = "#2e3a52";
    ctx.fillRect(-34, -9, 68, 18);
    ctx.fillStyle = "#93a5c4";
    ctx.fillRect(-22, -16, 26, 10);
    ctx.fillStyle = Math.sin(time * 3) > 0 ? "#ff5a4d" : "#5a1f1a";
    ctx.beginPath();
    ctx.arc(30, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Surveyed sites wear a gold ring; unsurveyed ones pulse a marker.
  if (site.surveyed) {
    ctx.strokeStyle = "#ffc857";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, site.radius + 10, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    const bob = 6 + 3 * Math.sin(time * 2);
    ctx.fillStyle = "#ffc857";
    ctx.beginPath();
    ctx.moveTo(x, y - site.radius - 18 - bob);
    ctx.lineTo(x - 7, y - site.radius - 30 - bob);
    ctx.lineTo(x + 7, y - site.radius - 30 - bob);
    ctx.closePath();
    ctx.fill();
  }
  drawLabel(ctx, site.name + (site.surveyed ? " ✓" : ""), x, y + site.radius + 22, site.surveyed ? "#ffc857" : "#dfe8ff");
}

function drawLabel(ctx, text, x, y, color) {
  ctx.font = "700 13px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  const width = ctx.measureText(text).width;
  ctx.fillRect(x - width / 2 - 6, y - 11, width + 12, 18);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y + 2);
}

function drawAutopilot(ctx, game, camera) {
  const target = game.ship.autopilot;
  if (!target) return;
  const x1 = game.ship.x - camera.x;
  const y1 = game.ship.y - camera.y;
  const x2 = target.x - camera.x;
  const y2 = target.y - camera.y;
  ctx.strokeStyle = "rgba(159,232,255,0.7)";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "#9fe8ff";
  ctx.beginPath();
  ctx.arc(x2, y2, 16, 0, Math.PI * 2);
  ctx.stroke();
}

function drawShip(ctx, ship, camera, time) {
  const x = ship.x - camera.x;
  const y = ship.y - camera.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    // Engine flame, flickering.
    const flicker = 16 + 6 * Math.sin(time * 31) + 4 * Math.random();
    const flame = ctx.createLinearGradient(-14, 0, -14 - flicker, 0);
    flame.addColorStop(0, "#ffe9a8");
    flame.addColorStop(0.5, "#ff9a3d");
    flame.addColorStop(1, "rgba(255,90,40,0)");
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-14, -6);
    ctx.lineTo(-14 - flicker, 0);
    ctx.lineTo(-14, 6);
    ctx.closePath();
    ctx.fill();
  }
  // A salvage-runner silhouette: dart nose, swept fins, lit canopy.
  ctx.fillStyle = "#e8eefc";
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-10, -11);
  ctx.lineTo(-14, -5);
  ctx.lineTo(-14, 5);
  ctx.lineTo(-10, 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#2b3a5c";
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(-6, -7);
  ctx.lineTo(-10, 0);
  ctx.lineTo(-6, 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#7ef0c1";
  ctx.beginPath();
  ctx.arc(4, 0, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawScanRing(ctx, scan, camera, time) {
  const site = scan.site;
  const x = site.x - camera.x;
  const y = site.y - camera.y;
  ctx.strokeStyle = "#7ef0c1";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, site.radius + 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * scan.progress);
  ctx.stroke();
  ctx.strokeStyle = "rgba(126,240,193,0.3)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, site.radius + 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = "700 14px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#7ef0c1";
  ctx.fillText(`SCANNING ${Math.floor(scan.progress * 100)}%`, x, y - site.radius - 40);
  void time;
}

function drawMinimap(ctx, game, camera) {
  const width = 188;
  const height = 126;
  const x0 = CONFIG.viewWidth - width - 14;
  const y0 = CONFIG.viewHeight - height - 44;
  const sx = width / CONFIG.worldWidth;
  const sy = height / CONFIG.worldHeight;
  ctx.fillStyle = "rgba(6,12,28,0.78)";
  ctx.fillRect(x0 - 6, y0 - 6, width + 12, height + 12);
  ctx.strokeStyle = "#2b3a5c";
  ctx.lineWidth = 1;
  ctx.strokeRect(x0 - 6, y0 - 6, width + 12, height + 12);
  ctx.fillStyle = "#ffd97a";
  ctx.fillRect(x0 + game.world.station.x * sx - 3, y0 + game.world.station.y * sy - 3, 6, 6);
  for (const site of game.world.sites) {
    ctx.fillStyle = site.surveyed ? "#ffc857" : site.colors[1];
    ctx.beginPath();
    ctx.arc(x0 + site.x * sx, y0 + site.y * sy, site.surveyed ? 4 : 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Viewport rectangle and the ship.
  ctx.strokeStyle = "rgba(223,232,255,0.5)";
  ctx.strokeRect(x0 + camera.x * sx, y0 + camera.y * sy, CONFIG.viewWidth * sx, CONFIG.viewHeight * sy);
  ctx.fillStyle = "#7ef0c1";
  ctx.beginPath();
  ctx.arc(x0 + game.ship.x * sx, y0 + game.ship.y * sy, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = "700 10px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = "#8fa3c8";
  ctx.fillText("CHART", x0, y0 - 10);
}
