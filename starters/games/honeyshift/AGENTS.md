# Honeyshift for coding agents

Ask for the player’s goal and idea if needed. Start with one playable hive. For a new game, read [docs/build.md](docs/build.md) and run `node scripts/create-game.mjs` once. Work only inside the folder it prints. Continue an existing remix in its own folder.

1. Run `npm ci` in the copy. Edit the first map in `src/gardens.js`. Keep the rules and solver together in `src/puzzle.js`. Match the UI, input hints and tests to the new rules.
2. Preserve taps, swipes, keyboard input, hints, undo, restart and a clear win. Keep assets local. Use the included model or a player-supplied GLB. Retain notices.
3. Run `npm run build` and `npm run check`. Play the new `Play.html`, solve a round, undo and try the replay. Tell the player where to open it and how to win. Ask before uploading files, spending credits or publishing.

Edit source files because building replaces `Play.html`.
