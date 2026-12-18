# Helping a builder remix Pulse Patrol

When a builder asks for a new game, start from their idea. If needed, ask what the player controls, what happens in each wave and how the game ends. Give them an example of a small first round.

1. Read `docs/build.md`. Run `node scripts/create-game.mjs` once in the starter root. Use the exact folder printed by the script for all remix work. Keep the original starter intact.
2. Run `npm ci` in that new folder. Work in `src/` and `test/`. The build replaces `Play.html`.
3. Start with `src/settings.js` and `src/arena.js`. Keep the rules independent of rendering. Update the visible title, control hints, accessible labels and tests when changing the rules.
4. Preserve keyboard and touch play, pause, one clear end condition and restart. Use the bundled assets or a builder-provided local GLB. Keep the game offline. Leave uploads, model generation and publishing to the builder unless they explicitly request them.
5. Run `npm run build` and `npm run check` in the remix folder. Play a round, check replay and mention any verification you could not perform.
6. Return the path to the new `Play.html`, one short explanation of how to play and a specific idea for a second iteration.
