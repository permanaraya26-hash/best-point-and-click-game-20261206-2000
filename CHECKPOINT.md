# CHECKPOINT — slice 1 (build + verify), 7 Dec 2026 ~04:55 WIB

## What was built
**The Last Lantern of Pasar Malam — 3 stalls, 5 hotspots, 1 stolen light.** An original
point-and-click adventure (canvas 2D, vanilla JS, no external assets, no network requests):
Rara, a lantern-maker's apprentice, must relight the great paper lantern of a Yogyakarta
night market before the festival. Puzzle chain: talk to Pak Darno (clue 1) → brass key
under the woven mat → firefly jar from the toy stall → unlock the lantern chest with the
key (clue 2, torn ticket) → light the lantern with the jar (clue 3) → ending panel.
Darno remembers what the player did (his lines change per flag); a sleeping cat, Kucing,
is a purring red herring. Keyboard: Tab/arrows + Enter, 1/2 inventory, Esc, R restart.
WebAudio bleeps synthesised in code. Seeded RNG (fireflies, stars).

## Local graded score: 21/21 play-test checks PASS
- Loads to title, click starts play, intro dialogue shown
- Enter talks to Darno (clue 1); Tab+Enter lifts mat → brass key; Tab Tab+Enter takes jar
- Chest locked without key; wrong item (jar on chest) refused with a line; key unlocks
  chest (clue 2); jar lights lantern → ending, 3/3 clues
- R restarts; Esc clears dialogue; cat petted; 0 console errors; 0 external requests
  (11 local requests); all 10 source files `node --check` OK

## Screenshots (1280x720 JPEG, real renders, fresh browser profile)
- 1-cover.jpg — 81,587 B: full scene, Rara + Darno, 5 ringed hotspots, Darno dialogue, inventory Key + Jar
- 2-examine.jpg — 75,218 B: locked chest examined, key in inventory
- 3-inventory.jpg — 79,887 B: Darno talking, brass key selected in the strip
- 4-ending.jpg — 64,998 B: "THE FESTIVAL IS SAVED", 3/3 clues, 5 clicks, lit lantern behind

## Determinism
- main.ts run twice → byte-identical dossier.json, sha256
  `e45abed29eeba2453b93e57679c04f0d23fce656dbe1d2165bcc56a39e567bb9`
- dossier 466,394 B (cap 1.5 MiB); dossier text 61,554 B (cap 160 KiB); 11 source files
  listed, 4 images; game/ 60,845 B (cap 48 MiB), 11 files; index.html 992 B (cap 1 MiB)

## Files changed (all written from scratch in this slice)
- game/index.html, game/src/{config,random,world,dialogue,inventory,input,render,audio,shots,main}.js
- main.ts (from scratch), serve.ts (from scratch), LICENSE (MIT + SPDX), README.md
  (3 live make.fun badges), .makefun/owner.json, shots.json
- vendor/makefun-game.ts — kit copy, unchanged (sha256 dc671875… matches kit/starter)
- Test scripts (NOT part of the entry): /tmp/lantern-test.mjs, /tmp/lantern-shots.mjs

## Remaining failures: none in this slice
- NOT done by this slice (parent's steps): create GitHub repo, bundle transcripts,
  makefun check, submit --repo-url signed.
- Cosmetic note: `node main.ts` prints a MODULE_TYPELESS_PACKAGE_JSON warning on this
  VM (no package.json); exit code is 0 and the dossier is correct — same as the kit
  starter, which ships no package.json either.
