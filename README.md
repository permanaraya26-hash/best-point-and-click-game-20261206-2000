# The Last Lantern of Pasar Malam — 3 stalls, 5 hotspots, 1 stolen light

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![make.fun rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![make.fun reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A complete point-and-click adventure for the [make.fun "Make the best point and click game" bounty](https://make.fun/c/best-point-and-click-game-20261206-2000) ($100 USDC, top 50 paid).

## The game

One hour before the festival, the great paper lantern — the **Lentera Agung** — of a Yogyakarta night market has gone dark. You are **Rara**, a lantern-maker's apprentice. Talk to **Pak Darno** the satay vendor, search the lane, and use what you carry to bring back her light.

- **3 stalls**: satay, lanterns, toys — a painted night-market lane with a moon, string lights and drifting fireflies
- **5 hotspots**: Darno, the woven mat, the lantern chest, the firefly jar, and a sleeping cat — with **3 clues** that count toward the win
- **1 stolen light**: the puzzle chain — Darno's story → the brass key under the woven mat → the firefly jar → the locked lantern chest → the lit lantern
- An NPC who **remembers what you did**: Darno's answers change as you find the key, the jar, and the ticket
- A sleeping cat, **Kucing**, who solves nothing and purrs anyway

## Play

- **Mouse**: click a hotspot to talk, examine, take or use. Click an inventory item, then a hotspot, to use it there. Hover a hotspot to see what it does.
- **Keyboard**: Tab / arrow keys move between hotspots, Enter interacts, 1 / 2 select inventory items, Esc closes a line or drops the held item, R restarts from the ending.
- **Sound**: all bleeps are synthesised with WebAudio — no audio files.
- **Goal**: light the great lantern. The ending panel shows your clues and click count; the fewest-clicks win is kept in the browser.

## Run it

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

No build step, no network requests, no external assets — every pixel is drawn in code.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-game.ts` library. Running it twice writes a byte-identical dossier.

## Layout

- `game/index.html` — the page; `game/src/` — one file per job: `config` (numbers, colours, hotspots), `random` (seeded RNG), `world` (state + puzzle), `dialogue` (every line, NPC memory), `inventory` (two slots), `input` (mouse + keyboard), `render` (all painting), `audio` (WebAudio bleeps), `shots` (screenshot staging), `main` (boot + loop)
- `screenshots/` — 4 real renders of the game's own code (1280×720)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `main.ts`, `serve.ts` — hand-in program and local server

## License

MIT — see [LICENSE](LICENSE).
