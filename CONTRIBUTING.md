# Contributing to the Meshy Cookbook

A recipe should help someone produce a specific 3D asset or complete a useful workflow. Explain when to use it, show an actual result, and provide code that runs from a fresh clone.

## Community recipes

Anyone can add a recipe. Community recipes appear under the **Community** tab of the [Meshy Cookbook](https://www.meshy.ai/developers/cookbook/), with your name and GitHub avatar on the recipe page.

1. **Propose it first.** Open an issue with the [recipe proposal form](https://github.com/meshy-dev/meshy-cookbook/issues/new?template=recipe-proposal.yml): what the reader makes, the input, the Meshy endpoints, and the approximate credits. A maintainer replies before you build, so two people don't write the same recipe.
2. **Write it in Python or TypeScript.** Recipes by the Meshy team ship both; a community recipe needs one. Start from an existing recipe of the same kind and make every Meshy call through the client in `shared/`.
3. **Run it yourself.** The sample result, previews and measurements come from your own live run, which needs a Meshy plan with API access and spends your credits. Record them as the [tutorial checklist](#tutorial-checklist) describes.
4. **Credit yourself.** In `recipe.yaml`:

   ```yaml
   authors:
   - your-github-username
   contributor: community
   date: '2026-11-02'  # the day you open the pull request; the maintainer who merges sets it to the merge date
   ```

   Then add yourself to [authors.yaml](authors.yaml) in the same pull request:

   ```yaml
   your-github-username:
     name: Your Name
     website: https://github.com/your-github-username
     avatar: https://avatars.githubusercontent.com/your-github-username
   ```

   Each co-author needs a username in `authors` and an entry in `authors.yaml`. `website` can be any https page about you.
5. **Open one pull request** and pass the [local checks](#local-checks). Before merging, a maintainer reads the code and runs the recipe live. The code may read `MESHY_API_KEY` only from the environment or `.env`, call Meshy only through the shared client, and send nothing to any other service. Merging publishes the recipe on meshy.ai with the next site update.

Contributions are released under this repository's [MIT License](LICENSE).

## Repository structure

- `examples/<recipe>/README.md` is the canonical tutorial, readable on GitHub and published by the cookbook site.
- `recipe.yaml` holds discovery metadata and the source, input, and preview paths consumed by the publisher. Its stable slug determines the public route independently of the numbered folder name.
- `sample-result.json` records a representative result and where its measurements came from. Separate historical observations from newly inspected files or newly executed runs.
- `input/` contains small sample inputs and `SOURCES.md` with attribution, licensing, and any generation prompts.
- `assets/` contains curated previews with provenance. Keep runtime output under the ignored language-specific `output/` directories.
- `python/` and `typescript/` contain runnable implementations with equivalent literal request payloads, dependency files, and `.env.example`. A community recipe may have only one of them.
- `agent/` holds the prompts and MCP client configurations of an agent recipe, one a coding agent carries out with the Meshy CLI and no code, such as [cookbook 15](examples/15-text-to-unreal-asset/). An agent recipe has no `python/` or `typescript/`; see the `agent` block in [scripts/README.md](scripts/README.md).
- `app/` holds an application recipe's whole app, such as the Next.js web app of [cookbook 17](examples/17-character-studio/), with its own `package.json`, `.env.example`, tests and an `AGENTS.md` for coding agents. It appears under the site's **Applications** topic and has no `python/` or `typescript/`; see the `app` block in [scripts/README.md](scripts/README.md). Its `check` script runs in CI with `npm run check`, so keep its tests offline.
- `shared/` contains the small HTTP, polling, and download clients. Keep workflow decisions in each example.
- [`starters/games/`](starters/) holds independent offline games. See [Game starters](#game-starters) for their checks.
- `skills/<name>/` holds self-contained agent skills, which are separate from the recipes; see [Agent skills](#agent-skills).

Use an existing recipe as the starting point. Give a new recipe a unique slug and meaningful title; folder numbering only suggests a reading order. Fill in its `site` block too (page URL, description, topics, and a short search name): the cookbook site builds the recipe's page and catalog entry from it. Follow the metadata schema and export contract in [scripts/README.md](scripts/README.md).

## Tutorial checklist

1. Open with the intended result and an input-to-output preview. State whether the example is textured, rigged, optimized, or ready for a particular downstream use.
2. State required runtimes, API access, estimated credits, expected duration, and output formats. Link to current API pricing. Label measured timings and output statistics as observations rather than guarantees.
3. Include complete clone, install, environment, and run commands for each language the recipe ships, followed by positional arguments for custom inputs. An agent recipe gives the CLI commands its prompts run instead.
4. Explain the workflow, relevant parameters, limitations, and how to inspect the files. Link to API reference pages for the full parameter definitions.
5. Keep executable Python snippets consistent with the runner. The publisher checks their statements against the Python source. Show the full source through language links or site code tabs.
6. Add your GitHub username under `authors` with an entry in `authors.yaml`, the `contributor` and first-published `date`, the last verified date, recorded model information, and evidence for sample measurements. Updating prose or inspecting an old output does not count as a new live API verification.
7. Include provenance for inputs and previews. Identify synthetic sample images visibly. Use real photographs only when redistribution is permitted.
8. Explain recovery for workflows with multiple paid stages. Never imply that restarting a script cancels or resumes a remote task unless the code actually does so.

## Preview and model assets

Use actual saved generation results for output previews. For comparisons, distinguish pictured assets from measurements of separate historical runs. Preserve small images in `assets/` so GitHub, local clones, and exported pages work without a generation request.

Publish large curated GLB/USDZ files through durable release or CDN storage when a model download or interactive viewer is ready. Record their source and checksums. API task URLs are temporary and should not be used as permanent website assets. The four initial recipes currently publish static previews; a real photographed product example and hosted interactive model assets can be added when those assets are available.

## Local checks

From the repository root, with Python 3.10+ and Node.js 22+:

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt -r examples/01-image-to-3d-character/python/requirements.txt -r examples/12-image-to-threaded-knob/python/requirements.txt
npm ci
python scripts/publish.py validate
python -m unittest discover -s tests -p 'test_*.py'
npm test
npm run check
python scripts/publish.py build --output dist
```

These checks are offline with respect to Meshy and must not create paid API tasks. Dependency installation needs network access. Test the important client failure and recovery paths with mocks. CI also compiles the Python examples and validates the publishing bundle.

Live smoke tests are separate: state the cost and obtain approval before running them. Record the date, exact submitted settings, task IDs locally, model information if available, elapsed time, consumed credits, and observed artifact measurements. Keep credentials, signed URLs, and private inputs out of Git and exported bundles.

## Publishing and review

Open one pull request containing the tutorial, both implementations, metadata, and preview changes. Check the generated catalog and article assets together. Review relative links and the complete example ZIP, including its shared client and inputs.

The website should build from a reviewed commit and retain the export's source provenance. Preview builds can use a dirty working tree, which is identified in the export. Keep tutorial content in this repository; the website owns navigation, presentation, language tabs, and viewers. An application recipe keeps its whole app in `app/`; an app too large for that can live in its own repository and be linked from a cookbook recipe.

## Writing for coding agents

Describe the capabilities each task needs, such as editing local files, running terminal commands or connecting to a remote MCP server. Keep shared instructions and copyable prompts independent of the app. Use agent names for setup examples and troubleshooting, and include a path for other compatible tools. Record the exact client and version in the verification notes for live tests.

## Quickstart guides

The [four agent guides](starters/quickstarts/) supply both GameJams and the offline
starter pack. Edit the Markdown, sample files and [prompt labels](starters/quickstarts/guides.json)
here. Use links to existing recipe or game assets when possible. Keep generated
files in `starters/dist/`. [Build and check the quickstarts](starters/tools/README.md#quickstart-guides)
and try the local preview before publishing. Quickstarts live outside the API
recipe catalog and its automatic website export.

## Game starters

A [game starter](starters/) is a standalone, editable browser game with a Meshy model.
Keep each project in `starters/games/<slug>/` with its own npm lockfile. Include a
screenshot, controls, a prompt, a first edit and tests for a complete round. Use
only assets you can redistribute. Credit the sources in the build guide, retain
the notices in `assets/` and record the models in [SOURCES.md](starters/SOURCES.md)
and [models.sha256](starters/models.sha256).

Update [games.json](starters/games.json), the [index](starters/README.md) and the
project’s `scripts/starter.json` file list together. From the game folder, run
`npm ci`, `npm run build` and `npm run check`. Open `Play.html` offline, play with
keyboard and touch controls, try a restart and test the first edit in a fresh copy.
Follow the [packaging guide](starters/tools/README.md) to check all projects and
prepare downloads. Keep built games and ZIPs out of Git and the recipe export.

## Agent skills

`skills/` holds four prompt-writing skills and `meshy-unreal`, an Unreal Engine workflow skill. They are not recipes: the publisher ignores them and they are not on the cookbook site.

Check them with:

```sh
python scripts/skills/validate_skills.py
```

The script runs five checks: skill frontmatter; matching versions across every `SKILL.md` and the latest versioned `skills/CHANGELOG.md` entry; links between `SKILL.md` and its reference files; no paths that leave a skill's directory; and identical `check_prompt.py` copies. A release bumps the version in every `SKILL.md` and `skills/CHANGELOG.md` together.

`scripts/skills/check_prompt.py` is copied into each skill so every skill stays self-contained. Edit that copy, then update the four prompt-writing skills that already bundle it. Do not add it to `meshy-unreal`.

`meshy-unreal/references/` `setup.md`, `pipelines.md`, `delivery.md`, `troubleshooting.md`, `animation.md` and `visual-hosts.md` are exact copies of `skills/meshy-3d-generation/references/` in [meshy-3d-agent](https://github.com/meshy-dev/meshy-3d-agent). Keep them unedited: resync by copying the current files, and put Unreal-specific rules in `meshy-unreal/SKILL.md` or its other references. After a resync, compare the CLI version in `SKILL.md` with `setup.md` and check that the copies link only to files the skill has.

`scripts/skills/evals/trigger/<skill>.json` holds 20 to 22 queries per skill: half should trigger it, half are near misses. Rerun them after changing a skill's `description`. `scripts/skills/evals/evals.json` holds end-to-end prompts with assertions.

To check the request bodies in the Text to 3D, image and texture prompt skills, save the [Meshy API v2 OpenAPI JSON](https://docs.meshy.ai/api/v2/openapi.json) locally and run `python scripts/skills/validate_prompt_examples.py /path/to/openapi.json`. Each `json` code block in those skills follows an inline `POST /openapi/v2/…` endpoint. The checker validates field names, types, formats and documented schema constraints offline. It also flags pinned model IDs missing from the relevant `SKILL.md` or either standalone template. Review the evals and endpoint docs for combinations the schema does not express.

Every prompt-writing rule in a `SKILL.md` points to a run in its `references/evidence.md`. Record what a reader can use: the prompt, the settings, the number of runs and what came out; the credits and time per task when they help someone plan; and the Meshy docs page a limit or default comes from. Leave out task ids, local file paths, web-app request details and test budgets. A run that shows a pricing, billing or output anomaly goes to the Meshy team, not into a skill.
