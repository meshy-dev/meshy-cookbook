# Build with Mosslight

[Mosslight](../README.md) · [Agent prompt](../README.md#build-your-own-game)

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

## Design a level

Replace the entries in [gardens.js](../src/gardens.js) with this four-move garden. The solution is right, down, right, up.

```js
{
  name: 'Meadow Gate',
  color: '#ef8b82',
  rows: [
    '##.+#',
    '.@o..',
    '....#',
  ],
}
```

| Symbol | Tile |
| --- | --- |
| `@` | Gardener starting point. Use one. |
| `o` | Movable seed. |
| `+` | Soil ring. Use one per seed. |
| `.` | Open path. |
| `#` | Raised stone. The back corners may grow a tree or hold a lantern. |
| Space | Open sky. |

Start with one to three seeds. Keep rows equally wide, including spaces. The solver tests every map. Give each garden a unique name to keep its best score separate.

## What to edit

| Change | Files |
| --- | --- |
| Push rules, flower locks, walking and shortest routes | [puzzle.js](../src/puzzle.js) and [puzzle tests](../test/puzzle.test.mjs) |
| Moves, hint button, undo history, progress and input | [main.js](../src/main.js) |
| Page title, button labels, layout and type | [shell.html](../src/shell.html) and [style.css](../src/style.css) |
| Load the Meshy gardener, style the seed and flower | [pieces.js](../src/pieces.js) |
| Animate pieces, map taps to tiles and frame the camera | [view.js](../src/view.js) |
| Compose the terrain, tree and lantern | [island.js](../src/island.js) and [sculpt.js](../src/sculpt.js) |
| Paint the background and play notes | [sky.js](../src/sky.js) and [sound.js](../src/sound.js) |
| Animate windblown petals and planting bursts | [petals.js](../src/petals.js) |

**Swap the gardener.** Replace `assets/hero.glb` with a self-contained textured GLB facing +Z. Adjust `gardener()` in `src/pieces.js` to fit it on a tile. The pivot sits at the character’s feet.

**Change a rule.** The game and solver both use `step`. Return a new state for a move or `null` for a blocked turn. Keep old states intact for undo. If seeds have different abilities, include their identities in the search key.

## Build and check

Edit the source in your copy. Each build replaces `Play.html`. After each change, run both commands.

```sh
npm run build
npm run check
```

Open the new `Play.html`. Push a seed, undo, try a hint and finish the garden. Check that reset restores the starting tiles.

## Credits

Gardener model made with Meshy. Keep the notices for [Three.js](../assets/THREE-LICENSE.txt), [Meshy Cookbook](../assets/COOKBOOK-LICENSE.txt), [Nunito](../assets/NUNITO-OFL.txt) and [Lilita One](../assets/LILITA-OFL.txt).
