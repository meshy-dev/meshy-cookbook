# Pip’s Fuel Run for coding agents

For a new game, start from the builder’s idea. Ask for the character, action and win condition if any are missing.

1. Read [docs/build.md](docs/build.md). Run `node scripts/create-game.mjs` once for a new idea. Use the folder it reports for the whole remix. Continue an existing game in its own folder.
2. Run `npm ci` in that folder. Edit `src/settings.js` for tuning and `src/flight.js` for rules. Keep keyboard, touch and restart working. Change the title, instructions, goal and tests together.
3. Use the included models or a local GLB the builder provides. Keep assets local and retain notices. Ask before spending credits, uploading files or publishing.
4. Run `npm run build` and `npm run check` in the copy. Verify the new `Play.html` in a browser. Complete a round and restart. Tell the builder where to find the file and how to win.
