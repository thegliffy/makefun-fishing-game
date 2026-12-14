[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/thegliffy/makefun-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/thegliffy/makefun-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# Reedsby Cove — a fishing day at the old pier

A complete static browser fishing game for the make.fun **best-fishing-game-20261213-1200** bounty.
No build step, no network requests, no external fonts or libraries — plain canvas scripts
served from `game/` (works from `file://` too).

## Play (60 seconds to the first smile)

- **Hold Space / mouse** to charge a cast, release to send the bobber out — farther lands in richer water.
- When the bobber dips, **hold to reel**; watch the **LINE TENSION** bar — ease off before it hits the red or the line snaps; let it go slack too long and the fish escapes.
- Fish run in three zones (Shallows / Middle Water / Deep Water) with 12 original species, each with weight, rarity, fight and value.
- A day is **8 casts**. Between days, spend takings in the **tackle shop** (rods, lures, bait) and check your **catch log** for every fish, size and coin it earned.
- Keys: `Space` cast/reel · `B` shop · `L` log · `M` mute · `Enter` next day / dismiss.

## Structure

`game/index.html` boots `src/main.js`; everything else is one job per file:
`config` (tuning + palette), `random` (seeded RNG — `?seed=` makes runs and screenshots reproducible),
`species` / `gear` / `weather` (content), `state` / `input` / `audio` (systems),
`cast` / `fishing` / `particles` (rules), `drawSky` / `drawWater` / `drawPier` / `drawLine` /
`drawFish` / `drawHud` / `drawPanels` (rendering), and `shots` (scripted autopilot scenes for
`?shot=title|fight|catch|shop`).

Two painted backdrops (lake panorama, tackle shop) come from ComfyUI and live in `game/assets/`;
everything else, including all sounds (WebAudio), is procedural.

## Screenshots

`shots.json` lists the four captures; `1-fight.jpg` (cover) shows water, line, hooked fish, bobber and HUD
at 55% tension with seed 1.
