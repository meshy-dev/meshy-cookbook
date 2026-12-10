# Agent files for cookbook 16

These are the setup commands and prompts that [cookbook 16](../README.md) uses to make a rigged character with the Meshy CLI for Unreal Engine 5.8. The recipe has no code: your coding agent runs the Meshy commands, you import the files in the editor, and the agent can place the character in your level through Unreal MCP.

| File | What it is |
|---|---|
| [prompts.md](prompts.md) | Every prompt in the recipe, in the order you paste them |

Unreal MCP is optional: one prompt uses it to place the character in your level. To set it up, follow [cookbook 15's agent files](../../15-text-to-unreal-asset/agent/README.md), which hold the editor steps and the MCP client configurations for Claude Code, Cursor and Codex.

## Install the Meshy CLI and the skills

Needs Node.js 22.20 or newer, for npm and the skills installer, and a paid Meshy plan (Pro or above). Paste this into your agent:

```text
Help me install Meshy CLI and the meshy-3d-agent skills: https://raw.githubusercontent.com/meshy-dev/meshy-3d-agent/main/INSTALL.md. Then run meshy balance get and tell me my credit balance. Do not generate anything yet.
```

Or run the same steps yourself:

    npm install -g meshy-cli
    meshy auth login
    npx -y skills add meshy-dev/meshy-3d-agent --skill meshy-3d-generation --skill meshy-3d-printing -g -y
    meshy balance get

Outside an agent, add `-a claude-code`, or your agent's name, to the `npx -y skills add` line so the skills install for that agent. `meshy auth login` prints a link and a short code, and opens the link in your browser when it runs in a terminal. On a machine without a browser, open the link on any device and enter the code. No API key is involved.

## The three Meshy commands

The prompts have the agent run these, from your Unreal project folder. Each `create` prints the task ID that the next command takes, and `meshy download` saves every file of the rig task.

    meshy text-to-image create --ai-model gpt-image-2-5-flare --pose-mode a-pose --aspect-ratio 3:4 --background opaque --prompt "<description>" --wait -o MeshyAssets/mechanic/concept/
    meshy image-to-3d create --input-task-id <image task ID> --ai-model meshy-t2.5 --target-polycount 30000 --texture-model meshy-7 --enable-pbr --texture-resolution 2k --pose-mode a-pose --wait
    meshy rigging create --input-task-id <model task ID> --height-meters 1.8 --wait
    meshy download <rig task ID> --all -o MeshyAssets/mechanic/

For another image, run the first command again with a new folder, such as `MeshyAssets/mechanic/concept-2/`, since the CLI won't overwrite the first image, and give the second command the task ID of the image you keep.

They cost 9, 15 and 5 credits. Their dry runs don't price them.
