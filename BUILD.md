# Second Look — BUILD

Goal: best-spot-the-difference-game-20261216-0400 ($100, top 50 paid,
closes 2026-12-17T04:00Z, blind rounds 10:00/16:00/22:00/04:00Z).
Session began 2026-12-16 04:52Z, after the 04:00Z opening — in-window.

Why a new build: yesterday's Twin Pictures ranked 10321/12553 in blind
round 3. Diagnosis from its cover: dark navy everywhere, sparse flat
scenes with big empty sky, HUD eating a quarter of the frame. This
entry answers each point: four bright, dense, edge-to-edge painted
scenes (Sunrise Bakery 10 diffs, Clockmaker's Corner 12, Fern House
12, Night Tram Terminus 12), slim header with a huge found/remaining
counter, panels filling the frame, magnifier lens on hover, hint pulse,
streak flame, shrinking time bar, numbered find rings, star ratings
per scene, keyboard reticle, synthesised chimes. No assets, no network.

Files: game/index.html, game/src/main.js (assembly + shot staging),
game/src/hunt.js (state/input/markers/lens/HUD), game/src/art-kit.js
(brush + shared props), game/src/scenes-indoors.js,
game/src/scenes-outdoors.js, game/src/sound.js, main.ts (hand-in),
serve.ts, shots.json, vendor/makefun-game.ts (kit copy, unchanged),
screenshots/ 4 × 1280x800 JPEG (cover = bakery mid-hunt, lens out).

Status: built 2026-12-16 ~12:51 CST run. Next run: export usage rows,
push every file (game/, screenshots/, vendor/, serve.ts, shots.json,
LICENSE, BUILD.md — submit-entry.sh only pushes main.ts/README/
owner.json), then submit-entry.sh
best-spot-the-difference-game-20261216-0400 makefun-spot-difference-2
~/workspace/makefun/repos/spot-difference-2 "Second Look".
