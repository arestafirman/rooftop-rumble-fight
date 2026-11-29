# Rooftop Rumble: Pigeon vs Rat

[![Make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/arestafirman/rooftop-rumble-fight/rank.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/arestafirman/rooftop-rumble-fight/reward.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)

A complete two-player fighting game on one keyboard, on a sunset rooftop.
Pip the Pigeon vs Remy the Rat — first to 2 rounds wins the roof.

## How to play

Two players, one keyboard, one screen. Best of 3 rounds, 60 seconds a round.
Hold BACK (away from your rival) to block.

| | P1 — Pigeon | P2 — Rat |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Jab (fast, short, 0.2s recovery) | F — Peck | , — Nibble |
| Swipe (mid range, 0.5s recovery) | G — Wing Swipe | . — Tail Whip |
| Dive (slow, long, heavy, 1.0s recovery) | H — Dive Slam | / — Lunge Bite |

- **Enter** — 2 players · **2** — solo vs CPU rat · **R** — rematch · **M** — music
- Jump onto the AC unit and the antenna base for height advantage.
- The Dive Slam / Lunge Bite has a visible cooldown lamp under each health bar.

## Run it

```sh
node serve.ts   # http://localhost:8080/
```

100% offline: canvas 2D, procedural art and WebAudio sounds, no network, no assets.

## Layout

- `game/src/config.js` — tuning: moves, arena, platforms
- `game/src/fighters.js` — fighter state, attacks, hitboxes
- `game/src/combat.js` — movement, physics, hit resolution, rounds
- `game/src/input.js` — two-player keyboard
- `game/src/ai.js` — solo CPU opponent
- `game/src/render.js` — sunset rooftop, fighters, HUD
- `game/src/audio.js` — procedural WebAudio sounds
- `game/src/shots.js` — deterministic screenshot mode (`?shot=fight&seed=…`)
- `game/src/main.js` — game loop and phases
