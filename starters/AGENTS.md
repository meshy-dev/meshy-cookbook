# Working with game starters

For the four creative quickstarts, read [the guide index](quickstarts/README.md)
and the selected Markdown file. Start with its free check. Confirm the inputs
and credit limit before each paid step. Recover an existing task by ID.
Edit guide text, prompts and samples in `quickstarts/` or at the linked
originals, then [rebuild the export](tools/README.md#quickstart-guides).

For a remix, read [the game index](README.md). Follow the builder’s choice. If they need help choosing, match the controls or rules to their idea. Ask only for missing details about what they control, what they do and how they win.

1. Open the chosen folder under `games/`. Read its `AGENTS.md`, `README.md` and `docs/build.md`. Use that folder as the working directory.
2. For a new idea run `node scripts/create-game.mjs` once. Work in the fresh folder it prints. To continue a remix, use its existing folder. Keep the original and earlier projects intact.
3. Run `npm ci` in the remix. Build one playable round. Update the rules, controls, on-screen goal and tests together. Keep the model and font notices, keyboard controls and touch input.
4. Run `npm run build` and `npm run check`. Open the new `Play.html` offline. Verify a win and a restart. Tell the builder which file to open, how to play and what you could not verify.

Use included or builder-provided models. Playing, rebuilding and testing require no Meshy credentials or credits. Ask before generating, uploading or publishing.

For cookbook maintenance, edit the starter source directly. Follow the [packaging guide](tools/README.md) and the repository’s contribution guide. Builds replace `Play.html`.
