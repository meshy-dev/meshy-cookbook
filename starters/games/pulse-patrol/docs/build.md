# Build with Pulse Patrol

[Pulse Patrol](../README.md) · [Agent prompt](../README.md#build-your-own-game)

## Start a new game

Use [Node.js](https://nodejs.org/) 20 or newer with npm. From the starter folder, run this once per idea.

```sh
node scripts/create-game.mjs
```

Open the folder it prints (`my-game`, `my-game-2` and so on). Run these commands there. The first install may need internet access.

```sh
npm ci
npm test
```

## Make it yours

**Try a training round.** In [settings.js](../src/settings.js), keep only the first entry of `waves` and lower `count` to 8. Keep `opening` at or below `count`. Set `strikeEvery` to 0 to disable strike zones. Update the canvas label in `src/shell.html` to match the new goal.

| To change | Start here |
| --- | --- |
| Pilot speed, hull, pulse delay and radius | [settings.js](../src/settings.js) |
| Enemy types, wave patterns and choices | [settings.js](../src/settings.js) and [arena.js](../src/arena.js) |
| Movement, collision, scoring, victory and loss | [arena.js](../src/arena.js) and [arena tests](../test/arena.test.mjs) |
| Keyboard, touch, pause, menus and best score | [main.js](../src/main.js) |
| Pilot GLB and enemy silhouettes | [models.js](../src/models.js) |
| Camera, warning circles, shots and explosions | [world.js](../src/world.js) |
| Deck art and skyline | [stage.js](../src/stage.js) |
| Title, visible instructions and HUD | [shell.html](../src/shell.html) and [style.css](../src/style.css) |
| Synthesized sounds | [audio.js](../src/audio.js) |

**Swap the pilot.** Replace `assets/hero.glb` with a self-contained textured GLB facing +Z. Adjust `look.pilotSize` and `look.pilotTilt` in `settings.js`. Move the jets in `look.nozzles` or use `[]` to hide them. Set `pilot.radius` separately for collisions.

**Keep scores separate.** Change `recordKey` in `main.js` for your new game.

## Build and verify

Edit the source in your copy. Each build replaces `Play.html`. After each change, run both commands.

```sh
npm run build
npm run check
```

Open the new `Play.html`. Move with the keyboard and by dragging. Check that pause freezes the action, clearing eight drones ends training and both a win and a loss allow a restart.

## Credits

Patrol drone model made with Meshy. Keep the notices for [Three.js](../assets/THREE-LICENSE.txt), [Meshy Cookbook](../assets/COOKBOOK-LICENSE.txt) and [Nunito](../assets/NUNITO-OFL.txt).
