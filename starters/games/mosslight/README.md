# Mosslight

Push every seed onto glowing soil across six floating gardens. Each flower locks in place, so plan your pushes.

**[Play on MeshyLand](https://meshy.land/g/mosslight-x4dfm26v7ivm)**

![A gardener in orange boots nudges a golden seed through a floating garden.](docs/preview.jpg)

## Play

If you have the game ZIP, extract it. If you cloned the cookbook, run `npm ci`, `npm run build` and `npm run check` inside `mosslight` with Node.js 20 or newer.

Open `Play.html` in a WebGL 2 browser. The game runs offline.

- Move with the arrow keys, **WASD**, a swipe or the corner buttons. Tap a path to walk there or a neighboring seed to push it.
- Press **Z** to undo, **R** to reset or **M** to toggle sound. Press **H** for a hint and again to take that step.
- Choose **Next garden** after a win. Select the garden name to switch levels.

## Build your own game

Open `mosslight` in a coding agent that can edit files and run terminal commands. Paste this prompt.

```text
Make a puzzle from Mosslight. If I haven't given you an idea,
ask where it takes place, what I push and how I win. Wait for my answer.

Read AGENTS.md and docs/build.md. Run node scripts/create-game.mjs
once and work only in the new folder. Use local assets. Build one
level and adapt the hint solver to my rules. Test a solution, undo
and reset. Tell me which Play.html to open and how to play.
```

[Design a level](docs/build.md#design-a-level) · [Swap the gardener](docs/build.md#what-to-edit)
