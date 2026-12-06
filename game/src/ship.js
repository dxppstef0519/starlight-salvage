// Starlight Salvage — the ship: thrust, drift, and autopilot.
// One clear job: where the ship is, how fast it moves, and where it is
// trying to go. Nothing here knows about score or sites.

import { CONFIG } from "./config.js";

export function makeShip(x, y) {
  return {
    x, y,
    vx: 0, vy: 0,
    angle: 0,
    thrusting: false,
    autopilot: null, // {x, y, label} or null
  };
}

function clampSpeed(ship) {
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > CONFIG.maxSpeed) {
    ship.vx = (ship.vx / speed) * CONFIG.maxSpeed;
    ship.vy = (ship.vy / speed) * CONFIG.maxSpeed;
  }
}

export function updateShip(ship, input, dt, fuel) {
  ship.thrusting = false;
  let ax = 0;
  let ay = 0;
  if (input.up) ay -= 1;
  if (input.down) ay += 1;
  if (input.left) ax -= 1;
  if (input.right) ax += 1;
  const manual = ax !== 0 || ay !== 0;
  if (manual) ship.autopilot = null; // any manual thrust takes the helm

  if (!manual && ship.autopilot) {
    const dx = ship.autopilot.x - ship.x;
    const dy = ship.autopilot.y - ship.y;
    const dist = Math.hypot(dx, dy);
    const speed = Math.hypot(ship.vx, ship.vy);
    const stopDist = (speed * speed) / (2 * CONFIG.thrustAccel * 0.8);
    if (dist < 70) {
      ship.autopilot = null;
    } else if (dist > stopDist + 30) {
      ax = dx / dist;
      ay = dy / dist;
    } else {
      // brake: thrust against the velocity
      ax = -ship.vx / (speed || 1);
      ay = -ship.vy / (speed || 1);
    }
  }

  const mag = Math.hypot(ax, ay);
  if (mag > 0 && fuel > 0) {
    ship.thrusting = true;
    ship.vx += (ax / mag) * CONFIG.thrustAccel * dt;
    ship.vy += (ay / mag) * CONFIG.thrustAccel * dt;
    ship.angle = Math.atan2(ship.vy, ship.vx);
  }
  const drag = Math.max(0, 1 - CONFIG.drag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  clampSpeed(ship);
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = Math.max(30, Math.min(CONFIG.worldWidth - 30, ship.x));
  ship.y = Math.max(30, Math.min(CONFIG.worldHeight - 30, ship.y));
  return ship.thrusting;
}
