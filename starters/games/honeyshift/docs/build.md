# Build with Honeyshift

[Honeyshift](../README.md) · [Agent prompt](../README.md#build-your-own-game)

Honeyshift combines Mosslight’s puzzle code with Cloudskip’s bee. It uses six directions. The bee can cross a filled cell, but a drop cannot. The solver follows the same rule.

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

## First edit

In [gardens.js](../src/gardens.js), rename `Clover Hollow` to `Moon Meadow` and change the burst color from `#ffb536` to `#84fce3`.

Edit the source in your copy. Each build replaces `Play.html`. After each change, run both commands.

```sh
npm run build
npm run check
```

Open the new `Play.html`. Check for the new name and a mint burst as you fill a cell. Try a hint, undo a move, fill the hive and replay.

## Edit the puzzle

The game uses the first map in `hives`. Each column starts half a cell below the previous one. Use equal row lengths, including trailing spaces, one bee and as many drops as empty cells.

| Symbol | Meaning |
| --- | --- |
| `@` | Bee’s starting position |
| `o` | Loose drop |
| `+` | Cell to fill |
| `.` | Open path |
| `#` | Wildflower that blocks flight |
| Space | Empty sky |

When you change the map, update the ten-move solution in [the tests](../test/puzzle.test.mjs). The solver also checks each puzzle independently.

| Change | File |
| --- | --- |
| Hex directions, pushes, crossing caps, pathfinding and hints | [puzzle.js](../src/puzzle.js) |
| Input, movement and undo | [main.js](../src/main.js) |
| Layout, controls, title and help | [shell.html](../src/shell.html) and [style.css](../src/style.css) |
| Camera, model placement and board drawing | [view.js](../src/view.js) and [island.js](../src/island.js) |
| Bee, drops and props | [pieces.js](../src/pieces.js) |

To swap the bee, replace `assets/hero.glb` with a self-contained textured GLB. The sample stands along +Y and faces +Z. Adjust `beekeeper()` in `src/pieces.js` to fit the model on one tile.

## Credits

Bee model made with Meshy, shared with Cloudskip. Keep the notices for [Three.js](../assets/THREE-LICENSE.txt), [Meshy Cookbook](../assets/COOKBOOK-LICENSE.txt), [Nunito](../assets/NUNITO-OFL.txt) and [Lilita One](../assets/LILITA-OFL.txt).
