# Build with Cloudskip

[Cloudskip](../README.md) · [Agent prompt](../README.md#build-your-own-game)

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

## Try a change

In [course.js](../src/course.js), add `lift: 0.25` to the second island, which starts at `left: 4.3`. This moves the island and its passenger together. Change the title and heading in [shell.html](../src/shell.html).

Edit the source in your copy. Each build replaces `Play.html`. After each change, run both commands.

```sh
npm run build
npm run check
```

Open the new `Play.html`. Ride the moving island, fall after the first bell and check that the bee returns to it. Finish and restart with zero stars.

## Where to work

| Change | Source |
| --- | --- |
| Tune jumping, add platforms or place bells | [course.js](../src/course.js) |
| Change gravity, landing, star pickups or checkpoint behavior | [run.js](../src/run.js) and [run tests](../test/run.test.mjs) |
| Remap input or change the menus and results | [main.js](../src/main.js), [shell.html](../src/shell.html) and [style.css](../src/style.css) |
| Load a GLB, frame the hero or change the camera | [world.js](../src/world.js) |
| Change plants, windmills, bells and the parallax sky | [scenery.js](../src/scenery.js) and [sky.js](../src/sky.js) |
| Compose new cues | [sound.js](../src/sound.js) |

Order islands from left to right. Place at least one bell inside an island. A full-speed jump covers about 4.2 units on level ground. Use shorter gaps uphill. The route test checks that the course is possible.

## Use your own character

Replace `assets/hero.glb` with a self-contained textured GLB. The bee stands along +Y and faces +Z. If your character faces sideways, rotate it in `loadHero` before measuring its bounds. The loader scales its longest side to 1.48 units. Collisions use the character’s feet.

## Credits

Bee model made with Meshy. Keep the notices for [Three.js](../assets/THREE-LICENSE.txt), [Meshy Cookbook](../assets/COOKBOOK-LICENSE.txt), [Nunito](../assets/NUNITO-OFL.txt) and [Lilita One](../assets/LILITA-OFL.txt).
