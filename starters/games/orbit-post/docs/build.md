# Build with Orbit Post

[Orbit Post](../README.md) · [Agent prompt](../README.md#build-your-own-game)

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

In [routes.js](../src/routes.js), change the first planet’s `look` from `'apricot'` to `'blue'` and the first stamp from `x: 44` to `x: 47`.

Edit the source in your copy. Each build replaces `Play.html`. After each change, run both commands.

```sh
npm run build
npm run check
```

Open the new `Play.html`. Try a miss, then press **H** and **Space** to check that the hint still delivers the stamp.

## How a route works

The board is 100 units across and 52 high. Portrait mode rotates the view and the pointer controls together.

| Setting | Meaning |
| --- | --- |
| `from` and `gate` | Launch center and destination |
| `planets` | Position, radius `r`, gravity strength `mu` and color palette |
| `stamp` | Optional bonus pickup on the way to the gate |
| `initial` | Angle in degrees and power percentage when a route opens |
| `hint` | Tested launch settings that reach the gate with the stamp |

After moving a planet, adjust the angle and power until the preview says **On course with a stamp!** Save those values in `hint`. The tests check every route.

## Source map

| Change | Source |
| --- | --- |
| Destinations, scenery colors and solutions | [routes.js](../src/routes.js) |
| Gravity, collision sizes and path prediction | [physics.js](../src/physics.js) and [tests](../test/orbit.test.mjs) |
| Scoring, retry and route progression | [game.js](../src/game.js) |
| Pointer, keyboard, sound, labels and controls | [main.js](../src/main.js), [sound.js](../src/sound.js), [shell.html](../src/shell.html) and [style.css](../src/style.css) |
| Canvas board, star field and planet textures | [board.js](../src/board.js) and [space.js](../src/space.js) |
| Three.js model, orientation and light | [rocket.js](../src/rocket.js) |

The preview and the live shot share `advance` in `physics.js`. Change gravity or add a force there to keep the two paths aligned.

## Swap the rocket

Replace `assets/hero.glb` with a self-contained textured GLB. The sample points up along +Y and faces +Z. Rotate a sideways model in `makeRocket` before measuring its bounds. The drawing diameter in `board.js` and collision radius in `physics.js` are independent.

## Credits

Postal rocket model made with Meshy. Keep the notices for [Three.js](../assets/THREE-LICENSE.txt), [Meshy Cookbook](../assets/COOKBOOK-LICENSE.txt), [Nunito](../assets/NUNITO-OFL.txt) and [Lilita One](../assets/LILITA-OFL.txt).
