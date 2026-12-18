# Build the starter downloads

To play or edit **one** project, follow the [game index](../README.md). The steps below are for maintainers packaging all the games.

## Quickstart guides

The [four Markdown guides](../quickstarts/) and [prompt labels](../quickstarts/guides.json)
are the source for the GameJams reader and both versions of the offline pack.
The labels follow the fenced prompts in order. `paid` lists zero-based indexes
of prompts that spend credits. Keep the free checks separate.

From the cookbook root, use Node.js 22 or newer. The preview shares Pip’s locked
dependencies, Three.js license and model with the game.

```sh
npm ci --prefix starters/games/pips-fuel-run
node starters/tools/quickstarts.mjs
node starters/tools/quickstarts.mjs --check
```

In `starters/dist/quickstarts/`, open `README.md` and follow each guide to its
files. Double-click `my-robot/bring-it-to-life.html`, try **Spin**, load
`my-robot/pip.glb` and choose **Use sample**. The check rebuilds in memory and
rejects missing, changed or extra files. Keep custom models and edits elsewhere.

For releases add `--require-clean` to both Node commands. The **quickstarts**
artifact in CI contains the four guides, sample folders, offline preview and a
manifest with the source revision and SHA-256 hashes. Use that same export for
the pack and the reviewed GameJams release. The separate API recipe publisher
does not import the preview or games.

## Build and verify

From the cookbook root, use Python 3.10+, Node.js 22+ and npm.

```sh
python3 starters/tools/package.py
```

The first install needs access to npm. With a populated cache, set `npm_config_offline=true`. The script makes no Meshy requests. It copies each project into a fresh directory using its `scripts/starter.json` and the fixed list of starter-only files in [package.py](package.py). It checks each model against [the recorded checksums](../models.sha256), installs the locked dependencies, builds `Play.html`, runs the tests and checks the embedded assets and notices. Each ZIP contains one ready-to-edit game folder.

Find the ZIPs and `SHA256SUMS` in `starters/dist/games/`. From that folder, run `shasum -a 256 -c SHA256SUMS` or `sha256sum -c SHA256SUMS`. CI saves these files as the **game-starters** review artifact. Building and testing do not create a release.

## Check a change

- Run the [cookbook checks](../../CONTRIBUTING.md#local-checks). They validate the game links, model hashes, starter manifests and the separation between the games and the website export.
- If you change a game, update its preview, first edit and agent prompt as needed. Keep the prompt in a single fenced `text` block. The gallery reads it from the game README.
- Extract the ZIP into an empty directory and open `Play.html` offline. Test a win, restart, keyboard and touch controls. Run `node scripts/create-game.mjs`, make the documented edit in the new project and verify it builds without changing the original.

## Include the offline gallery

The developer starter pack maintains the gallery and the asset cheat sheet separately. Give its build the [game manifest](../games.json) and the individual ZIPs from the same commit. Use the rendered collection directory, where `index.html` sits next to the extracted project folders.

```sh
python3 starters/tools/package.py --gallery /path/to/meshy-game-starters
```

This writes a separate set in `starters/dist/collection/`. It compares every game file with the fresh builds, checks the play links and agent prompts, then adds only the gallery’s `index.html`, `README.md`, `AGENTS.md`, `asset-cheat-sheet.html` and `asset-cheat-sheet.pdf`. Review those five inputs before packaging. Open the extracted `meshy-game-starters/index.html` offline and test **Play** and **Remix**.

## Release checklist

1. Confirm rights to distribute the models and other assets. Review the [sources](../SOURCES.md), notices and checksums. Keep full-resolution references, generation IDs, keys and personal models out of the release.
2. After review, use a versioned tag such as `game-starters-v1.0.0` at the tested commit. Attach the ZIPs listed in the matching `SHA256SUMS` and the checksum file to the GitHub release.
3. Verify the downloads while signed out before adding links to the [index](../README.md). Use `releases/download/<tag>/<game-id>.zip` and `releases/download/<tag>/meshy-game-starters.zip` under the cookbook repository URL. Keep workshop instructions pinned to the tested version.
