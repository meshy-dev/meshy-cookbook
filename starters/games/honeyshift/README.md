# Honeyshift

Push each drop of nectar into a glowing cell. You can fly over a filled cell, but you can’t push another drop onto it. Flowers block your path.

![A bee hovers over three nectar drops on a honeycomb.](docs/preview.jpg)

## Play

If you have the game ZIP, extract it. If you cloned the cookbook, run `npm ci`, `npm run build` and `npm run check` inside `honeyshift` with Node.js 20 or newer.

Open `Play.html` in a WebGL 2 browser. The game runs offline.

| Fly | Left | Straight | Right |
| --- | --- | --- | --- |
| Up | Q | W | E |
| Down | A | S | D |

Swipe, tap a clear cell to fly there or tap a neighboring drop to push it. Press **Z** to undo, **R** to restart or **M** to mute. Press **H** for a hint and again to take that step.

## Build your own game

Open `honeyshift` in a coding agent that can edit files and run terminal commands. Paste this prompt.

```text
Make a hex puzzle from Honeyshift. If I haven't given you an idea,
ask what I control, what changes on a tile and how I win. Wait for my answer.

Read AGENTS.md and docs/build.md. Run node scripts/create-game.mjs
once and work only in the new folder. Use local assets. Build one
board and update the solver for my rules. Test a solution, undo
and replay. Tell me which Play.html to open and how to play.
```

[Try a first edit](docs/build.md#first-edit) · [Change the map](docs/build.md#edit-the-puzzle)
