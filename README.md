# Starlight Salvage

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/dxppstef0519/starlight-salvage/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/dxppstef0519/starlight-salvage/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

A tiny browser space exploration game: six uncharted sites, one tank of fuel, and a hold to fill.

You are a salvage-runner working the belt out of **Lantern Station**. Fly your ship
across a star map, scan planets, wrecks and one very strange anomaly, and bring
the salvage home before the 6:00 expedition clock runs out.

## How to play

- **WASD / arrow keys** — fire thrusters (burns fuel, and the ship drifts).
- **Click a planet** — autopilot flies you there and brakes on arrival.
- **E** — hold to scan a site in range; a finished scan claims its salvage
  and writes the discovery into your log.
- **Lantern Station** — dock to refuel, free of charge.
- Survey all six sites before the clock ends. The Pale Anomaly is a gamble:
  an ancient cache, or a storm that eats your hull.

## Run it

The game is plain static files, no build step and no network:

```
node serve.ts
open http://localhost:8080 in a desktop browser
```

For deterministic screenshot scenes, open
`game/index.html?shot=start|play|end&seed=1`.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored make.fun library in `vendor/makefun-game.ts`:

```
MAKEFUN_OUTPUT_DIR=out node main.ts
```

An entry for the make.fun bounty "Make the best space exploration game".
MIT licensed.
