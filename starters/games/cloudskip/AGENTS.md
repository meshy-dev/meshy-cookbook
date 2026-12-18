# Cloudskip for coding agents

Help the builder choose a character, a jumping challenge and a finish. Prefer one complete, testable route. Use the builder’s idea if they already gave one.

- For a new game, read [docs/build.md](docs/build.md), run `node scripts/create-game.mjs` once and edit the printed folder. Continue an existing remix in its own folder.
- Run `npm ci` in the copy. Start with `src/course.js`. Keep the fixed-step rules in `src/run.js` independent of the renderer. Update `test/run.test.mjs` with the route.
- Match the title, visible instructions and win message to the rules. Preserve playable keyboard and touch controls. Use local assets and keep the included notices.
- Run `npm run build` and `npm run check` in the copy. Open the new `Play.html` in a browser. Test one fall after the first checkpoint, finish the route and restart.
- Report the playable file and the controls. Ask before spending credits, sending files or publishing.
