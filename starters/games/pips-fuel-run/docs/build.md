# Source and setup

[Pip’s Fuel Run](../README.md) · [Agent prompt](../README.md#build-your-own-game)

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

## What to reuse

Try renaming the game in `src/shell.html` and changing `speed` from `3.45` to `4.1` in [settings.js](../src/settings.js).

| Part | Where it lives in the starter |
| --- | --- |
| Movement, pickups, docking and restart | [flight.js](../src/flight.js) and [flight tests](../test/flight.test.mjs) |
| Speed, boost and scoring | [settings.js](../src/settings.js) |
| Controls, menus, score display and game loop | [main.js](../src/main.js) |
| Title, instructions and layout | [shell.html](../src/shell.html) and [style.css](../src/style.css) |
| Loading the player and rocket models | [world.js](../src/world.js), [pip.glb](../assets/pip.glb) and [rocket.glb](../assets/rocket.glb) |
| Islands, background and motion effects | [islands.js](../src/islands.js), [sky.js](../src/sky.js) and [effects.js](../src/effects.js) |
| Audio and snapshots | [sound.js](../src/sound.js) and [postcard.js](../src/postcard.js) |

To change the default pilot, replace `assets/pip.glb` with a self-contained textured GLB and set `pilot` in `src/settings.js`. The loader centers and scales the model. Both samples face +Z.

## Build and check

Edit the source in your copy. Each build replaces `Play.html`. After each change, run both commands.

```sh
npm run build
npm run check
```

Open the new `Play.html` in a regular browser. Check the title and speed, complete a flight and restart. The score and position should reset.

## Troubleshooting

- **Old game or title?** Rebuild and open `Play.html` from the folder the script printed.
- **Blank screen?** Extract the ZIP and enable WebGL 2 and hardware acceleration in your browser.
- **Wrong pilot?** Check the filename in **Change pilot**. Choose a self-contained GLB up to 40 MB. Reloading restores the default pilot.
- **npm can’t find the project?** Open a terminal in the new folder containing `package.json`.

## Credits

Pip and rocket models made with Meshy. Based on [Meshy Cookbook recipe 13](https://github.com/meshy-dev/meshy-cookbook/tree/main/examples/13-image-to-threejs-character). Keep the notices for [Three.js](../assets/THREE-LICENSE.txt), [Meshy Cookbook](../assets/COOKBOOK-LICENSE.txt), [Nunito](../assets/NUNITO-OFL.txt) and [Lilita One](../assets/LILITA-OFL.txt).
