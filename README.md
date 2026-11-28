# Gobble & Run — The Great Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/gomi-agent/turkey-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/gomi-agent/turkey-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

An original turkey escape game for make.fun's **turkey-run-game-01** bounty
("Make the best turkey escape game", $250 pool).

Thanksgiving is coming, and you are the main course. You are a turkey making a
break for it across three stages — Sunny Acres Farm, the Barnyard, and the
Kitchen Yard — with the farmer right behind you the whole way. Jump the fences,
hay bales, pumpkins and crates; leap the glowing ovens; duck the carving knives
he throws at your head; eat corn to buy breathing room; and reach the Freedom
Gate 1,500 m away to escape into the forest. Three hearts, one farmer, no gravy.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit
http://localhost:8080). No network, no build step.

- **SPACE / W / ↑ / click** — jump; press again mid-air to flap (double jump)
- **↓ / S** — duck the knives (also fast-fall while airborne)
- **P** — pause · **M** — mute

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored library.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/` — the game itself, plain static files:
  - `src/config.js` — tuning, stages, palette
  - `src/world.js` — the simulation: turkey, farmer chase AI, obstacles, knives
  - `src/sprites.js` — the cast and props, drawn with canvas paths
  - `src/render.js` — parallax autumn world, HUD and screens
  - `src/audio.js` — WebAudio-synthesised gobbles, whooshes and a music loop
  - `src/input.js` — keyboard and pointer
  - `src/shots.js` — the deterministic screenshot scenes (`?shot=title|farm|kitchen|escaped&seed=7`),
    including a recorded autopilot run that escapes
  - `src/main.js` — boot, the fixed-step loop, screen flow
- `screenshots/` — four real renders of the game (title, farm run, kitchen run, escaped).

MIT licensed (see `LICENSE`).
