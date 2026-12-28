# Pulse Patrol

Survive three waves of drones. Your pilot fires at the nearest drone while you dodge, trigger shockwaves and choose upgrades.

**[Play on MeshyLand](https://meshy.land/g/pulse-patrol-xymk5bqxtkiu)**

![A white patrol drone faces a pink swarm above the city.](docs/preview.jpg)

## Play

If you have the game ZIP, extract it. If you cloned the cookbook, run `npm ci`, `npm run build` and `npm run check` inside `pulse-patrol` with Node.js 20 or newer.

Open `Play.html` in a WebGL 2 browser. The game runs offline.

- Move with **WASD**, the arrow keys, a tap or a drag. Dodge the orange strike zones.
- Press **Space** or tap **Pulse** to hit nearby drones. Catch two at once for bonus points.
- Choose an upgrade between waves with **1–3** or the buttons. **Esc** pauses. Choose **Play again** to restart.

## Build your own game

Open `pulse-patrol` in a coding agent that can edit files and run terminal commands. Paste this prompt.

```text
Make an arena game from Pulse Patrol. If I haven't given you an idea,
ask who I control, what comes in waves and how I win. Wait for my answer.

Read AGENTS.md and docs/build.md. Run node scripts/create-game.mjs
once and work only in the new folder. Use local assets. Build and
test one round, including a win, a loss and a restart. Tell me
which Play.html to open and how to play.
```

[Change the waves or pilot](docs/build.md#make-it-yours) · [Game settings](src/settings.js)
