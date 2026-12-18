# Building with Mosslight

Use the player’s idea to choose a setting, action and win condition. Ask for any missing pieces before building. A playable single level is a good first milestone.

1. Read [docs/build.md](docs/build.md). For a new idea run `node scripts/create-game.mjs` once from the starter root. Work inside the new directory printed by the script so the original stays playable. Run `npm ci` in that directory.
2. Start with `src/gardens.js` for levels or `src/puzzle.js` for rules. Keep moves deterministic. Check that undo, hints and the solver tests agree with each rule change.
3. Match the title and instructions in `src/shell.html` and `src/main.js` to the new game. Test the keyboard and touch controls. Use bundled or user-provided models unless the builder asks for generation.
4. Run `npm run build` and `npm run check` in the new project. Open its `Play.html` offline, complete a level, undo or reset, and try again. Report the new file’s location, how to win and any checks that remain.

Edit source files. The build replaces `Play.html`. Keep fonts and models local, retain the notices in `assets` and ask before spending credits, uploading files or publishing.
