# lullock

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/133al/lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/133al/lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock — a slow puzzle to dim the day. One ring of eight petals turns under a gold star: drag the ring (or use the arrow keys), rest each petal under the star and let go to settle it. Every settled petal dims the scene and quiets the hum a little more, and when the ring is still the session closes on a short breathing cue. No score, no timer, no fail state, no fast action.

## Open it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No install, no network: everything the game loads is a file under `game/`.

## How a session goes

1. **Title** — the ring waits under the night sky. Drag anywhere to begin.
2. **Play** — turn the ring slowly. A petal resting under the star glows; let go (or press Space) to settle it with a soft chime. Eight dots at the bottom show the petals already settled.
3. **Breathing** — when the last petal settles, the ring goes still and a circle breathes with you: in for four seconds, out for six, three breaths.
4. **Done** — "Sleep well." Drag the ring to begin again.

Sound is a low hum made with the Web Audio API (no sound files); press M to mute it. The game also works with keyboard only: ←/→ or A/D to turn, Space to settle.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-game.ts` library. Screenshots are staged with `?shot=start|play|end` (see `shots.json`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
