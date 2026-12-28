# Sunset Slipstream

Race a hover car along a 1.6 km coastal highway. Hit **8 of 15 gates** to win. Each gate gives you a boost. Red barriers slow you down and break your streak.

**[Play on MeshyLand](https://meshy.land/g/sunset-slipstream-wgk52ughpnsf)**

![A turquoise hover car lines up with a boost gate on a coastal road.](docs/preview.jpg)

## Play

If you have the game ZIP, extract it. If you cloned the cookbook, run `npm ci`, `npm run build` and `npm run check` inside `sunset-slipstream` with Node.js 20 or newer.

Open `Play.html` in a WebGL 2 browser. The game runs offline.

- Press **Space** or choose **Start race**. The car accelerates automatically.
- Steer with **A/D** or **←/→**. On a phone, drag sideways or hold the arrow buttons.
- Press **Esc** to pause or resume. Choose **Race again** at the finish.

## Build your own game

Open `sunset-slipstream` in a coding agent that can edit files and run terminal commands. Paste this prompt.

```text
Make a racer from Sunset Slipstream. If I haven't given you an idea,
ask what I race, where I go and how I win. Wait for my answer.

Read AGENTS.md and docs/build.md. Run node scripts/create-game.mjs
once and work only in the new folder. Use local assets. Build one
course and test scoring, a win and a restart. Tell me which
Play.html to open and how to play.
```

[Change the course](docs/build.md#try-a-first-edit) · [Swap the car](docs/build.md#swap-in-your-own-meshy-model)
