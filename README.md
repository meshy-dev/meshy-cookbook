[![Meshy Cookbook](./cookbook-header.png)](https://www.meshy.ai/developers/cookbook)

> Browse [Meshy Cookbook](https://www.meshy.ai/developers/cookbook)

Start with a [quickstart](starters/quickstarts/), make a 3D asset with the [Meshy API](https://docs.meshy.ai/en/api/v2), [remix an offline game](starters/) or [give your coding agent a skill](skills/).

## Quickstart guides

Use a coding agent to turn [an image](starters/quickstarts/image-to-3d.md) or [a description](starters/quickstarts/text-to-3d.md) into a robot, [rig and animate a knight](starters/quickstarts/rigging-and-animation.md) or [retexture a game model](starters/quickstarts/retexturing.md). Each guide includes a free check and shows the price before you generate anything. [Get the samples and connect your tools](starters/quickstarts/).

## API recipes

To run a recipe that calls the API directly, you'll need a Meshy account with API access and an API key. [Create your API key](https://www.meshy.ai/developers), then set the `MESHY_API_KEY` environment variable. Alternatively, copy a recipe's `.env.example` to `.env` and add your key there.

Most recipes include Python and TypeScript implementations. A few are carried out by a coding agent with no code, and the Applications recipes are complete apps you run, such as [Character Studio](examples/17-character-studio/). Follow the recipe's README for installation and run commands. Live runs spend Meshy credits; each recipe lists its approximate cost. See [current API pricing](https://docs.meshy.ai/en/api/pricing) for details.

## Game starters

[Choose a Three.js game](starters/) to play and remix. In [Pip’s Fuel Run](starters/games/pips-fuel-run/), collect three fuel cells and fly back to the rocket. You can even swap the pilot for your own 3D model. Each game includes Meshy models, source, tests and a prompt for your coding agent. Play offline without a Meshy account, API key or credits.

## Agent skills

[`skills/`](skills/) holds self-contained skills for writing Meshy prompts and working with assets in Unreal Engine. The four prompt-writing skills cover Text to 3D, Text to Image for Image to 3D, texture and retexture, and Meshy Edit, with advice built from live A/B tests. [`meshy-unreal`](skills/meshy-unreal/SKILL.md) creates, adapts, imports and places assets in Unreal 5.9 Preview, with a 5.8 compatibility reference.

Copy any `skills/<name>` directory into your project's `.claude/skills/` (Claude Code), `.cursor/skills/` (Cursor) or `.agents/skills/` (Codex). See the [skills README](skills/README.md) for examples and installation instructions.

To contribute an example or improve an existing one, see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE).
