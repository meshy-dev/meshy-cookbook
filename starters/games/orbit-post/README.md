# Orbit Post

Deliver mail through five star systems. Use gravity to curve your rocket into the mint gate. Pick up the stamp along the way for a bonus.

**[Play on MeshyLand](https://meshy.land/g/orbit-post-4cinznrxjujs)**

![A postal rocket traces an arc around a ringed planet.](docs/preview.jpg)

## Play

If you have the game ZIP, extract it. If you cloned the cookbook, run `npm ci`, `npm run build` and `npm run check` inside `orbit-post` with Node.js 20 or newer.

Open `Play.html` in a WebGL 2 browser. The game runs offline.

1. Drag to aim or use **←/→** for angle and **↑/↓** for power. The dotted line predicts your path.
2. Press **Space** or choose **Launch**. Recall the rocket mid-flight to try again.
3. Press **H** to line up a winning shot, **Esc** to pause or **M** to toggle sound.

## Build your own game

Open `orbit-post` in a coding agent that can edit files and run terminal commands. Paste this prompt.

```text
Make a physics game from Orbit Post. If I haven't given you an idea,
ask what I launch, what changes its path and how I win. Wait for my answer.

Read AGENTS.md and docs/build.md. Run node scripts/create-game.mjs
once and work only in the new folder. Use local assets. Keep the
preview and flight on the same physics. Build and test a hit, a
miss and a retry. Tell me which Play.html to open and how to play.
```

[Edit a route](docs/build.md#try-a-change) · [Swap the rocket](docs/build.md#swap-the-rocket)
