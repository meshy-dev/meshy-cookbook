# Game starters

Pick one of six Three.js games, play a round and change one thing. Each project includes Meshy models, keyboard and touch controls, tests and a prompt for your coding agent. **Play offline without a Meshy account, API key or credits.**

[Play your first game](#play-your-first-game) · [Make it yours](#make-it-yours) · [Explore the Honeyshift remix](#how-two-games-became-honeyshift)

**Want to make your own assets?** Try [Image to 3D](quickstarts/image-to-3d.md), [Text to 3D](quickstarts/text-to-3d.md), [Rigging & Animation](quickstarts/rigging-and-animation.md) or [Retexturing](quickstarts/retexturing.md). The [quickstart guides](quickstarts/) include sample files, setup instructions and the cost of each project.

| [Pip’s Fuel Run](games/pips-fuel-run/) | [Sunset Slipstream](games/sunset-slipstream/) | [Mosslight](games/mosslight/) |
| --- | --- | --- |
| [![Pip flies toward a rocket on a floating island](games/pips-fuel-run/docs/preview.jpg)](games/pips-fuel-run/) | [![A hover car races through a boost gate](games/sunset-slipstream/docs/preview.jpg)](games/sunset-slipstream/) | [![A gardener pushes a seed toward glowing soil](games/mosslight/docs/preview.jpg)](games/mosslight/) |
| Free flight and a GLB picker | Chase camera and boost gates | Tile puzzles, hints and undo |
| **[Play on MeshyLand](https://meshy.land/g/pip-s-fuel-run-dwcd2qmzr4fq)** | **[Play on MeshyLand](https://meshy.land/g/sunset-slipstream-wgk52ughpnsf)** | **[Play on MeshyLand](https://meshy.land/g/mosslight-x4dfm26v7ivm)** |
| [Fly faster](games/pips-fuel-run/docs/build.md#what-to-reuse) | [Move a gate](games/sunset-slipstream/docs/build.md#try-a-first-edit) | [Design a garden](games/mosslight/docs/build.md#design-a-level) |

| [Pulse Patrol](games/pulse-patrol/) | [Orbit Post](games/orbit-post/) | [Cloudskip](games/cloudskip/) |
| --- | --- | --- |
| [![A drone dodges a pink swarm over a city](games/pulse-patrol/docs/preview.jpg)](games/pulse-patrol/) | [![A rocket plots a flight around a ringed planet](games/orbit-post/docs/preview.jpg)](games/orbit-post/) | [![A bee jumps between islands above the clouds](games/cloudskip/docs/preview.jpg)](games/cloudskip/) |
| Auto-aim and enemy waves | Gravity and a flight preview | Moving platforms and checkpoints |
| **[Play on MeshyLand](https://meshy.land/g/pulse-patrol-xymk5bqxtkiu)** | **[Play on MeshyLand](https://meshy.land/g/orbit-post-4cinznrxjujs)** | **[Play on MeshyLand](https://meshy.land/g/cloudskip-4g7f2dqs5itw)** |
| [Tune a wave](games/pulse-patrol/docs/build.md#make-it-yours) | [Move a stamp](games/orbit-post/docs/build.md#try-a-change) | [Lift an island](games/cloudskip/docs/build.md#try-a-change) |

## Play your first game

**Have a game ZIP?** Extract it and double-click `Play.html` in a WebGL 2 browser. In the full collection, open `meshy-game-starters/index.html` to choose a game.

**Starting from source?** Clone or download the cookbook. From the repository root, build [Pip’s Fuel Run](games/pips-fuel-run/) with [Node.js](https://nodejs.org/) 20 or newer and npm. The first install needs internet access.

```sh
cd starters/games/pips-fuel-run
npm ci
npm run build
npm run check
```

Open `Play.html` in that folder. Drag or use the arrow keys to collect three fuel cells. Fly back to the rocket and look for **Liftoff!** Try a model of your own with **Change pilot → Open my GLB**. The file stays on your device.

To play another game, use its folder in the first command. Each project installs independently.

## Make it yours

**With a coding agent**, open one game folder. Your agent needs to edit files and run terminal commands. Copy the **Build your own game** prompt from its README. Add a sentence about what you control, what you do and how you win.

> I fly a firefly home after lighting three lanterns in a dark forest.

**By hand**, run `node scripts/create-game.mjs` from the game folder. Open the fresh folder it prints (`my-game`, `my-game-2` and so on), run `npm ci` there, then try the change under the game’s picture. Run `npm run build` and `npm run check` in the copy.

Open your new `Play.html`. Try a win and a restart. Each build replaces that file, so edit the files in `src/`.

## How two games became Honeyshift

[<img src="games/honeyshift/docs/preview.jpg" alt="A bee and three drops of nectar on a glowing honeycomb" width="440">](games/honeyshift/)

> I play a beekeeper who must push nectar into every empty cell in a hive.

A coding agent combined [Mosslight’s puzzle](games/mosslight/src/puzzle.js) and [Cloudskip’s bee](games/cloudskip/assets/hero.glb). It turned the square grid into a honeycomb and updated the hint solver for six directions. A bee can cross a filled cell, but another drop can’t enter it.

[Try Honeyshift](games/honeyshift/) · [See how the puzzle works](games/honeyshift/docs/build.md#edit-the-puzzle)

## Next steps

- [Generate and animate a new character](../examples/13-image-to-threejs-character/) with the Meshy API. This optional workflow spends credits.
- [Check the model sources and notices](SOURCES.md) or [build the game ZIPs](tools/README.md).
