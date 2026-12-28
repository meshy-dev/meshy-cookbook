# Quickstart guides

Pick a project and open its guide in a new tab. Each one starts with a free check. Only send a paid prompt after checking the price and your balance.

| Guide | Start with | Make | Meshy credits |
| --- | --- | --- | --- |
| [Image to 3D](image-to-3d.md) | [Pip’s picture](assets/robot.png) | A textured robot you can fly | 20 |
| [Text to 3D](text-to-3d.md) | A description in the guide | A robot from words alone | 20 |
| [Rigging & Animation](rigging-and-animation.md) | A Meshy character or [the knight](../../examples/09-image-to-animated-character/input/concept-art.png) | A walk, run and optional jump | 6 for the rig and check, 3 more for a jump, 20 more if starting from a picture |
| [Retexturing](retexturing.md) | [Pip’s model](../games/pips-fuel-run/assets/pip.glb) and a [blue reference](assets/pip-blue.png) | A new paint job on the same model | 10 |

**New to Meshy?** Try Image to 3D first. Text to 3D is another way to make the same robot. To try retexturing, you can use the included model for free and pay only for the new colors. [Check current prices](https://docs.meshy.ai/en/api/pricing). Model downloads depend on your plan.

**Getting the files on GitHub?** Open a sample above and choose **Download raw file**. Save the knight’s `concept-art.png` as `knight.png` so the prompt can find it.

## Connect your tools

- **[Meshy MCP](image-to-3d.md#1-connect-one-coding-agent)** lets your agent run the prompts. Choose [Claude Code](image-to-3d.md#claude-code-on-desktop), [Codex](image-to-3d.md#codex-on-desktop) or [another MCP agent](image-to-3d.md#other-mcp-agents). Use your project folder in place of `my-robot`, sign in to Meshy and return to your guide for its free check.
- **[Meshy CLI](https://docs.meshy.ai/en/api/cli)** lets you work in a terminal. It’s optional for these guides.

## Try the preview

Fly the sample robot in [Pip’s Fuel Run](https://meshy.land/g/pip-s-fuel-run-dwcd2qmzr4fq) for free. For a spin preview, open `my-robot/bring-it-to-life.html` from the extracted quickstarts. Choose **Open my GLB** to try a model from your computer. Your file stays on your device.

**Want the ready-made files?** Sign in to GitHub and open [Validate cookbook](https://github.com/meshy-dev/meshy-cookbook/actions/workflows/validate.yml). Select a successful run containing the guides, download **quickstarts** under **Artifacts**, and extract the ZIP. Keep the folders together. Make a copy before customizing the preview.

### From a clone

With [Node.js](https://nodejs.org/) 22 or newer and npm, run these commands from the cookbook root. The first command installs the same locked dependencies as Pip’s Fuel Run.

```sh
npm ci --prefix starters/games/pips-fuel-run
node starters/tools/quickstarts.mjs
```

Copy `starters/dist/quickstarts/` to your project folder and open its `README.md`. The `my-robot` folder contains the working preview and Pip files. The `my-character` folder includes the knight under the filename the prompts expect. The build makes no Meshy calls.

[Browse game starters](../README.md) · [Check the sample sources](../SOURCES.md#quickstart-samples)
