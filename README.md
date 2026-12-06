[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=bounty)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/wuyanzu1101/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=bounty)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/wuyanzu1101/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=bounty)

# Pip and the Clockwork Attic

A complete, original point and click adventure that plays offline in a
desktop browser from static files — an entry for the make.fun bounty
[best-point-and-click-game-20261206-2000](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Pip the inventor has until midnight to wake the brass music box. Its
mainspring is gone, and the winding key with it. Click things to look, take
and use them: the winding key hangs by the round window, a spare gear rests
on the shelf, Marmalade the cat naps on the rug with a hint, and the music
box waits on the workbench. Find the key and the gear, then wind the box.

## What is in the screenshots

- A painted attic scene with Pip the inventor, Marmalade the cat, a round
  dusk window, shelves, a workbench and a grandfather clock.
- Three usable hotspots (the music box, the key, the gear) plus the cat,
  who talks.
- A dialogue line from the cat, and an inventory strip with two objects.
- A title screen with the story and how to play, and a win screen when
  the music box sings again.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Mouse (or keyboard): click to start, click a hotspot to look, take or use
it, click an inventory item to hold it up, Space/Enter to start again,
Esc to close a caption. `?seed=N` fixes the room's small chances;
`?shot=cover|play|puzzle|end&seed=1` stages a screenshot scene.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json` with the
vendored `vendor/makefun-game.ts` library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. All art, sounds and names are original, drawn and written
for this game.
