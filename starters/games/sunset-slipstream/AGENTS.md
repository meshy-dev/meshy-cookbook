# Sunset Slipstream

When a builder asks for a remix, use their idea. If the goal is missing, ask what they control and how they win. Keep the first draft to one playable round.

- Read [docs/build.md](docs/build.md). For a new game, run `node scripts/create-game.mjs` from this folder and work in the directory it prints. Use the existing copy when continuing a remix.
- Run `npm ci` in the copy. Keep rules in `src/race.js`, course data in `src/course.js` and matching tests in `test/race.test.mjs`. Keep the keyboard and touch controls usable.
- Change the document title, visible heading, instructions and results together. Leave the starter intact when building a remix.
- Use the bundled Meshy hover car or the builder’s self-contained GLB. Check the nose direction and exhaust positions in `src/world.js` after a swap. Playing and rebuilding require no Meshy account. Keep the project local unless the builder asks to share it.
- Run `npm run build` and `npm run check`. Open the generated `Play.html`, check scoring and replay, then tell the builder where to find the game and how to win.
