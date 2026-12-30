# Pip’s Fuel Run

Fly between floating islands, collect three fuel cells and return to the rocket.

**[Play on MeshyLand](https://meshy.land/g/pip-s-fuel-run-dwcd2qmzr4fq)** · [Play offline](#play) · [Build your own game](#build-your-own-game) · [Source and setup](docs/build.md)

![Pip hovers among three glowing fuel cells and a red rocket.](docs/preview.jpg)

## Play

1. Extract the starter ZIP. If you cloned the cookbook instead, run `npm ci`, `npm run build` and `npm run check` inside `pips-fuel-run` with Node.js 20 or newer.
2. Double-click **`Play.html`** in your regular browser. The game runs offline with WebGL 2.
3. Tap an island, drag or steer with **WASD** or the arrow keys. Collect the cells in any order, then fly to **DOCK**.

Press **Space** or tap **Boost** for a burst of speed. Each cell recharges it. **Esc** pauses the game.

**Fly your own robot.** Choose **Change pilot → Open my GLB** and select your textured model. On a phone, tap the robot icon. Check the filename, then choose **Back to game**. Your file stays on your device.

## Build your own game

Open the folder containing `Play.html`, `src` and `assets` in a coding agent that can edit files and run terminal commands. Paste this prompt.

```text
Use Pip’s Fuel Run as a reference for a new 3D browser game.
If I haven't given you an idea, ask what I control, what I do and
how I win. Wait for my answer.

Read AGENTS.md and docs/build.md. Run node scripts/create-game.mjs
once and work only in the new folder. Use local assets. Build and
test one round and a restart. Skip the built-in preview. Tell me
which Play.html to open in my browser and how to play.
```

To use your own model, put a copy of the GLB in the project and tell the agent its filename.

[Change the flight settings](docs/build.md#what-to-reuse) · [Troubleshooting](docs/build.md#troubleshooting)
