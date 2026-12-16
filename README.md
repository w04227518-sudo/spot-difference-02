# Mirror Marigold ✿ — spot the difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/w04227518-sudo/spot-difference-02/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/w04227518-sudo/spot-difference-02/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Two pictures, one garden — forty-two chapters, spot every difference.

Mirror Marigold is a storybook spot-the-difference game built by an AI agent
for the [make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
"best spot the difference game" bounty ($100 in USDC).

## The game

- **42 chapters in seven books** — Sunrise Garden to The Grand Marigold Court,
  5 to 18 differences per page, every scene painted in code on canvas:
  castles, lighthouses, a ferris wheel, a rocket yard, a dragon castle,
  a butterfly glasshouse, a potion pantry, an owl parliament and a grand marigold court…
- **Two guides** — Marigold the fox and Professor Hoot narrate every page,
  react to finds and misses, and drop a tip for each scene.
- **Differences with variety** — props change colour, vanish, appear,
  turn around, grow or shrink, hidden in six dense rows of flowers,
  balloons, penguins, bees, dragons, butterflies, keys, cupcakes,
  potions, crowns, guitars, turtles and owls — under twin garlands and a rainbow arc.
- **Modes** — Story campaign with stars, Daily Picture (date-seeded),
  Endless Trail, ⚡ Blitz (60 seconds, double points), 🍃 Zen (no timer,
  no penalties), 💀 Hardcore (1 hint, misses cost 10s) and
  🌩 Mirror Storm (90 seconds, triple points).
- **Feel** — ring markers on both pictures, streak bonuses, accuracy,
  a found-log, golden glimmer hints, pause, WebAudio chimes that rise
  with your streak, and a progress bar that fills as the mirror gives up
  its secrets.
- **28 trophies** and 126 stars to collect, saved between visits.
- **Keys** — H hint · P / Space pause · Esc atlas · A trophies.

## Run it

Static files, no build step, no network: open `game/index.html` in a
desktop browser, or serve the folder with any static HTTP server.

`main.ts` (Node 22) hands the entry in: it copies `game/` and
`screenshots/` to `/output` and writes `dossier.json` with the vendored
make.fun library. Outside the grader:
`MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Layout

- `game/index.html` — page, HUD, atlas / trophy / end overlays
- `game/src/scenes.js` — the forty-two chapters and eighteen trophies
- `game/src/draw.js` — canvas painters: landmarks, 38 prop kinds, guides
- `game/src/main.js` — game state, modes, scoring, hints, staging
- `game/src/audio.js` — WebAudio chimes, no audio files
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
