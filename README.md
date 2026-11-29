[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Dimas-kusnawa/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Dimas-kusnawa/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — the bedtime puzzle that dims you to sleep

One slow puzzle, played to switch off. A moonlit garden — moon, owl,
pond, willow, lantern — is painted on a dial and scattered into eight
slices, each turned out of place. Turn each slice gently until the
picture joins up again. Every slice that settles dims the room a
little more and quiets the lullaby a little more. When the garden is
whole, the light is low, the music is nearly gone, and the session
closes on three slow breaths: breathe in… breathe out… goodnight.

No score. No timer. No fail state. Nothing rushes, flashes or
startles. Just one unhurried puzzle and a soft landing into sleep.

## How to play

Open `game/index.html` in desktop Chrome — no install, no network.
Everything (art, sound, code) is in the `game/` folder.

| Control | What it does |
| --- | --- |
| Click a slice | Choose it — a soft arc marks the chosen slice |
| `←` `→` / `A` `D` | Turn the chosen slice one gentle 45° step |
| Drag left / right | Turn the chosen slice, slowly |
| `Enter` | Begin from the title screen |
| `M` | Sound on / off |
| `R` | Begin again with a freshly scattered garden |

A slice that joins the picture settles with a soft chime and a faint
glow, and stays settled. Eight small moons around the dial's rim light
up one by one as the garden comes together — the only sign of
progress, and it never hurries you.

## How to run

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Or serve `game/`
with any static HTTP server and open `index.html`.

## What is inside

- `game/index.html` — the page
- `game/src/main.js` — boot, the one loop, screens
- `game/src/world.js` — the dial: wedges, settling, dimming, breathing
- `game/src/render.js` — all original canvas art: the moonlit garden, the dial, the breathing cue
- `game/src/config.js` — tuning numbers and colours in one place
- `game/src/audio.js` — synthesized WebAudio lullaby: a slow pad that quiets as you settle
- `game/src/input.js` — keyboard and pointer input
- `game/src/random.js` — seeded shuffle, so `?seed=N` replays a garden
- `game/src/shots.js` — staged scenes for the screenshots

Plain 2D canvas, no framework, no libraries, no network requests. All
art is drawn in code and all sound is synthesized live.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with
`buildDossier` from `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT © 2026 Dimas-kusnawa. See `LICENSE`.

<sub>Entered on [make.fun](https://make.fun/?ref=g53j9hdm&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
