# Orbit Post for coding agents

Use the builder’s idea. If needed, ask what the player launches, what changes the path and how to win. Keep the first draft to one complete round with a restart.

1. Read [docs/build.md](docs/build.md). For a fresh project run `node scripts/create-game.mjs` once and work in the folder it prints. Continue existing remixes in their own folders. Run `npm ci` in the copy.
2. Edit `src/routes.js` first. Preserve the shared `advance` function in `src/physics.js` for the prediction and the live shot. Update the tests to check the new route, a miss and a retry.
3. Update the document title, visible heading, instructions, labels and end state. Keep touch and keyboard controls. Use local assets and retain their notices.
4. Run `npm run build` and `npm run check` in the copy. Open its `Play.html`. Try a miss and a delivery, rotate the viewport and restart. Report the playable file, how to win and any checks that remain.

The HTML is generated. Ask before spending credits, uploading files or publishing.
