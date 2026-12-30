# Cloudskip

Jump a bee across floating islands and ring all three bells. Each bell saves your place. Try to collect all 17 stars in one run.

**[Play on MeshyLand](https://meshy.land/g/cloudskip-4g7f2dqs5itw)**

![A bee in flight goggles jumps between islands.](docs/preview.jpg)

## Play

If you have the game ZIP, extract it. If you cloned the cookbook, run `npm ci`, `npm run build` and `npm run check` inside `cloudskip` with Node.js 20 or newer.

Open `Play.html` in a WebGL 2 browser. The game runs offline.

- Move with **A/D** or **←/→**. Jump with **Space**, **W** or **↑**. On a phone, hold an arrow and tap jump.
- Steer in the air to land on moving islands marked with gold chevrons.
- Press **Esc** to pause, **R** to restart or **M** to toggle sound.

## Build your own game

Open `cloudskip` in a coding agent that can edit files and run terminal commands. Paste this prompt.

```text
Make a platformer from Cloudskip. If I haven't given you an idea,
ask what I control, what I jump between and how I win. Wait for my answer.

Read AGENTS.md and docs/build.md. Run node scripts/create-game.mjs
once and work only in the new folder. Use local assets. Build and
test one route, including a fall, a checkpoint and a restart.
Tell me which Play.html to open and how to play.
```

[Move an island](docs/build.md#try-a-change) · [Swap the bee](docs/build.md#use-your-own-character)
