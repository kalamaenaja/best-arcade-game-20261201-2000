# best-arcade-game-20261201-2000

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/kalamaenaja/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/kalamaenaja/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Glowmoth — Lantern Run. An original neon arcade game: pilot a glowmoth through a dark garden, gather golden pollen, chain combos, dash through thornwasps and survive escalating waves.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or open `game/index.html` from any static server. No build step.

## How to play

- **WASD / arrows** — fly · **Space / click** — dash (brief invulnerability; dashing through a wasp shatters it for bonus points)
- **P** — pause · **M** — mute · **Enter** — start · **R** — instant restart after game over

Gather pollen orbs to fill the wave quota — each wave needs more, and the garden answers with more wasps in rings, lines and hunting pairs. Collecting orbs in a row without a sting raises your combo multiplier (up to x6); grazing a wasp's spikes scores a little, getting stung costs a wing. Golden orbs are worth 250 points but spawn near the danger. Three wings, then the light goes out — the game-over screen shows your final score.

## Layout

- `game/` — the playable game as static files (`index.html` + `src/`: config, random, audio, input, world, render, shots, main)
- `screenshots/` — 4 real renders of the game's own code (title, gameplay, wave 3, game over)
- `main.ts` — the entry program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `serve.ts` — a tiny static server for local play-testing

---

<sub>Entered on [make.fun](https://make.fun/?ref=kalamaenaja&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
