# Build with Sunset Slipstream

[Sunset Slipstream](../README.md) · [Agent prompt](../README.md#build-your-own-game)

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

## Try a first edit

In [course.js](../src/course.js), raise `target` from 8 to 10 and move the second gate from `[122, -1]` to `[122, 0]`. Each pair gives the distance in metres and the lane (−1 left, 0 center, 1 right). Keep gates in order and leave time to change lanes.

Edit the source in your copy. Each build replaces `Play.html`. After each change, run both commands.

```sh
npm run build
npm run check
```

Open the new `Play.html`. Check that the first gate scores a point, a barrier slows you down and pause freezes the timer. Finish below the target, then replay and clear it.

## Source map

| Change | File |
| --- | --- |
| Speed, boost duration, turns, barriers and goal | [course.js](../src/course.js) |
| Steering, drift, collisions, timer and win rule | [race.js](../src/race.js) and [race tests](../test/race.test.mjs) |
| Keyboard, touch, pause, best time and replay | [main.js](../src/main.js) |
| Game title, buttons and heads-up display | [shell.html](../src/shell.html) and [style.css](../src/style.css) |
| GLB loading, chase camera and exhaust | [world.js](../src/world.js) |
| Road surface, palms and signs | [highway.js](../src/highway.js) |
| Gate, hazard and finish artwork | [markers.js](../src/markers.js) |
| Sky, water, particles and sound | [sky.js](../src/sky.js), [effects.js](../src/effects.js), [audio.js](../src/audio.js) |

## Swap in your own Meshy model

1. Replace `assets/hero.glb` with a self-contained textured GLB.
2. In `src/world.js`, point the nose down the road along −Z. Set `modelRotation` to `[0, Math.PI, 0]` for a car facing +Z, `[0, 0, 0]` for −Z or `[-Math.PI / 2, 0, 0]` for +Y.
3. Adjust `modelLength` and `hoverHeight` to fit a lane. Set `engines` to `[[0, 0, 0.5]]` for one central jet or `[]` for none. Rebuild and inspect the car on a turn and at a gate.

## Credits

Hover car model made with Meshy. Keep the notices for [Three.js](../assets/THREE-LICENSE.txt), [Meshy Cookbook](../assets/COOKBOOK-LICENSE.txt) and [Nunito](../assets/NUNITO-OFL.txt).
