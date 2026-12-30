# Image to 3D · Make a floating robot

**After setup, Level 1 takes 2 prompts and 20 Meshy credits. No Meshy API key needed.**

[Make a 3D robot](#level-1-make-a-floating-robot), [bring it to life](#level-2-bring-it-to-life), then [play Pip’s Fuel Run](#play-pips-fuel-run). Want to make your own game? Give your agent the [starter repo](#starter-repo).

You can jump straight to Level 2 or the game and use Pip, the sample robot, for free.

## Level 1. Make a floating robot

Use **Image to 3D** with a coding agent that can read your picture and connect to Meshy’s remote MCP server. **T3 Preview** builds the shape for 10 credits. **N1** uses the same picture to add color and detail for 10 more.

| Starting illustration | Example 3D result |
| :---: | :---: |
| <img src="assets/robot.png" width="220" alt="A yellow floating robot with one turquoise eye, two mittens and a red-tipped antenna."> | <img src="assets/robot-3d.png" width="220" alt="The textured 3D robot from Meshy, turned to show its round shell, smile and hover thruster."> |

**Prefer the terminal?** [Set up Meshy CLI](https://docs.meshy.ai/en/api/cli) and run the commands yourself or ask your agent to run them.

### Get the illustration

- **Reading online?** Create a folder called `my-robot` on your computer. [Open the illustration](assets/robot.png) and save it there as `robot.png`. On GitHub, use **Download raw file**.
- **Already downloaded the starter pack?** Use the included `my-robot` folder. It already contains `robot.png`.

**Prefer to describe the robot in words?** Use the [text-to-3D alternative](text-to-3d.md). Choose one route. Each costs 20 credits.

### 1. Connect one coding agent

Already connected to Meshy’s remote MCP server? Open `my-robot` in your agent and [skip to the free check](#2-check-your-connection-for-free).

Choose the setup guide for your agent. You only need one connection.

- [Claude Code setup](#claude-code-on-desktop)
- [Codex setup](#codex-on-desktop)
- [Other MCP agents](#other-mcp-agents)

You can connect and check your [Meshy account](https://www.meshy.ai/) for free. Making the robot requires generation access and 20 credits.

#### Claude Code on desktop

[Install Claude Desktop](https://claude.com/download) and sign in. In the [Code tab](https://code.claude.com/docs/en/desktop-quickstart), choose **Local**. From the folder menu (sometimes **Start from scratch**), choose **Open a folder** and select `my-robot`. Paste this prompt into chat.

```text
Add Meshy's remote MCP server to this client for me: https://mcp.meshy.ai/mcp (Streamable HTTP, named meshy). Docs: https://docs.meshy.ai/en/api/remote-mcp
It needs no API key: once it's added, tell me how to sign in with my Meshy account in the browser.
```

Follow Claude’s instructions to sign in to Meshy in your browser. Check the account and approve only if you’re comfortable letting Claude spend credits.

<details>
<summary>Set up Claude Code manually</summary>

1. Open [Claude Connectors](https://claude.ai/customize/connectors) in your browser with the same Claude account. If the page says **Plugins**, select **Connectors**.
2. Search for **Meshy**. Use the connector with the address `https://mcp.meshy.ai/mcp`.
   - **Found Meshy or Meshy MCP?** Open it and check the address. If it says **Connected**, skip to step 4.
   - **No match?** Choose **Add → Add custom connector**. Paste the address above and select **Continue**. Check the name **Meshy** and sign-in method **OAuth**, then select **Add**. If **Add custom connector** is disabled, [check your workspace permissions](#help).
3. Select **Connect**, sign in to Meshy and wait for **Connected** in Claude.
4. Save your work, quit Claude Desktop completely and reopen it. Start a new **Code** chat on **Local** in `my-robot`.

</details>

Continue with the [free check](#2-check-your-connection-for-free).

#### Codex on desktop

[Install ChatGPT for desktop](https://learn.chatgpt.com/docs/app), sign in and select **Codex** in the sidebar. Open `my-robot` as a [local project](https://learn.chatgpt.com/docs/projects). Paste this prompt into the **Codex** chat.

```text
Add Meshy's remote MCP server to this client for me: https://mcp.meshy.ai/mcp (Streamable HTTP, named meshy). Docs: https://docs.meshy.ai/en/api/remote-mcp
It needs no API key: once it's added, tell me how to sign in with my Meshy account in the browser.
```

Follow Codex’s instructions to sign in to Meshy in your browser. Check the account and approve only if you’re comfortable letting Codex spend credits.

<details>
<summary>Set up Codex manually</summary>

1. Open [Settings → MCP servers](https://learn.chatgpt.com/docs/extend/mcp?surface=app). If `meshy` already points to `https://mcp.meshy.ai/mcp`, skip to step 3.
2. Select **Add server**. Name it `meshy`, choose **Streamable HTTP** and enter `https://mcp.meshy.ai/mcp`. Leave token and header fields empty. Choose **Save**, then **Restart**.
3. In **MCP servers**, choose **Authenticate** for `meshy` if needed. Sign in to Meshy in your browser.
4. Start a new **Codex** chat in the same project. Type `/mcp` and look for `meshy` in the connected servers.

</details>

Continue with the [free check](#2-check-your-connection-for-free).

#### Other MCP agents

Use an agent that supports remote MCP over **Streamable HTTP** and browser sign-in (**OAuth**). For the picture example, it also needs to read and upload a local file.

1. Open `my-robot` in your agent. In its MCP settings, add a remote server named `meshy`.
2. Enter `https://mcp.meshy.ai/mcp` and choose **Streamable HTTP** if asked. Leave the API key and token fields empty.
3. Connect and sign in to Meshy in your browser. Check the account before authorizing the agent to spend credits.

See [Meshy’s connection guide](https://docs.meshy.ai/en/api/remote-mcp#connect-your-app) for app-specific steps. If your agent can only run terminal commands, try [Meshy CLI](https://docs.meshy.ai/en/api/cli).

Continue with the [free check](#2-check-your-connection-for-free).

### 2. Check your connection for free

Start a new chat in the same project. Check that the open folder contains `robot.png`. Starting with an empty folder? [Use the text prompts instead](text-to-3d.md#free-check).

Paste this into your agent's chat. If asked, allow only the two account checks on Meshy’s remote server.

```text
Use only the remote Meshy MCP connector. Call get_account and get_balance.
No plugins, local servers or Meshy CLI. Don't upload, generate or download anything.

Show the connection, plan, balance, cost of geometry and texture, and total.
Say READY only if both checks worked, I have at least 20 credits and I can use
image_to_3d for a meshy-t3-preview shape with triangles and a meshy-n1
2K base color texture from the input image for 20 credits total.
Otherwise say STOP and explain why. Report remaining downloads separately.
```

Continue only if you see **READY** and a price of **10 + 10 = 20 credits**. If you see **STOP**, [check the setup](#help).

Viewing your robot in Meshy doesn't use a download. One textured download lets you use your own robot in [Level 2](#level-2-bring-it-to-life) and [the game](#play-pips-fuel-run).

### 3. Generate one robot

**Sending this prompt can spend 20 credits immediately.** Send it once in the same chat. Your agent may ask to read `robot.png` and [upload it directly to Meshy](https://docs.meshy.ai/en/api/remote-mcp). Approve only that file and one image-to-3D task. Keep temporary upload links out of shared screenshots.

```text
Use only the same remote Meshy MCP connector. Make one 3D model from
robot.png in this folder. Use the same image as the texture reference.
You may upload just this PNG directly to Meshy using create_upload and its
file transfer instructions. No public file hosts. Keep signed URLs private.

Call image_to_3d once with ai_model meshy-t3-preview, topology triangle,
target_polycount 4000, should_texture true and texture_model meshy-n1
(2K base color only). Omit enable_pbr and texture_prompt.
Stop if unavailable or the price changes. Maximum 20 credits. No paid retries.

Show the task ID when submitted, check progress with get_task until done,
and confirm total spend with get_balance. Don't download anything.
```

Keep the **task ID**. This single reference number covers both the shape and the color. Wait for your agent to confirm that the textured model succeeded.

### 4. See what you made

1. Open [Meshy Workspace](https://www.meshy.ai/workspace) with the same Meshy account you connected.
2. In your personal workspace, open **Assets → My Assets → Models → Textured**.
3. Open your newest robot and drag to rotate it. Look for color on the back and sides.

**Level 1 complete!** If you can turn your colored robot around, your connection works. Look for the eye, smile and antenna. Meshy fills in the back from a single view, so each robot can look a little different.

## Level 2. Bring it to life

**Optional · 0 more Meshy credits · Runs in your browser**

Make your robot hover, follow your pointer and spin when you click. Start with **Pip**, the sample robot, then try your own. The browser moves the whole model without a rig or another generation.

<img src="assets/robot-in-motion.gif" width="480" alt="The yellow robot hovers, glides from side to side and spins once before facing forward again.">

### Open the preview

- **Already have the starter pack?** Open the `my-robot` folder.
- **Reading online?** [Get the preview](README.md#try-the-preview) and save `bring-it-to-life.html` in the same `my-robot` folder as your illustration.

Double-click `bring-it-to-life.html` to open it in your regular browser. Look for **Sample robot** above the scene. Move your pointer across the stars or drag a finger to guide Pip. Click, tap or press **Space** to spin.

### Use your own robot

Already have a GLB? Skip to step 3. If your plan doesn't allow [textured downloads](https://help.meshy.ai/en/articles/15696428-what-is-included-on-the-free-plan) or you have none left, finish with Pip.

1. Open your colored robot in Meshy. Select the green **Download** arrow, leave **Resize** off and choose **glb**. A GLB holds the shape and colors in one file.
2. Click **Download** once. Check your Downloads folder even if the dialog stays open. [Repeat downloads can count against your plan](https://help.meshy.ai/en/articles/10421033-why-can-t-i-download-my-model).
3. In the preview, choose **Open my GLB** and select your file. It stays on your device.
4. Look for the green check and **Your robot is loaded** above the scene. Check the filename next to it, especially if your robot looks just like Pip.

Guide your robot to one side and click. When it spins once and faces you again, **Level 2 is complete!** You can switch back with **Use sample**. Keep your GLB to [fly your robot in Pip’s Fuel Run](#play-pips-fuel-run).

### Optional challenge · Make it yours

Open the folder containing `bring-it-to-life.html` in a coding agent that can edit files. Paste this prompt. You can swap Nova for a name you like.

```text
Copy bring-it-to-life.html to nova.html in this folder.
In the copy, set ROBOT_NAME to "Nova" and SPINS_PER_CLICK to 2.
Change only those two settings. Keep the sample and GLB picker working.
Don't call Meshy, upload files or install anything.

Skip the built-in preview. Don't launch a browser or start a server.
Tell me to double-click nova.html in my-robot to open it in my regular browser.
```

Double-click `my-robot/nova.html` in Finder or File Explorer. In your browser, look for **Hello, Nova!** Each preview starts with the sample. To use your robot, choose **Open my GLB** again and look for the green check. Click once for two spins.

## Play Pip’s Fuel Run

**Optional · 0 more Meshy credits · No setup**

Pip’s rocket is stranded. Collect three glowing fuel cells and fly back to launch it. Both the robot and rocket are included.

<img src="../games/pips-fuel-run/docs/preview.jpg" width="640" alt="Pip hovers between three green fuel cells and a red rocket on floating islands.">

[Play Pip’s Fuel Run](https://meshy.land/g/pip-s-fuel-run-dwcd2qmzr4fq)

- **Already have the starter pack?** Open `pips-fuel-run/Play.html` in your regular browser.
- **Reading online?** Play on MeshyLand above or [build a local copy](../README.md#play-your-first-game) to edit the game.

1. **Pick a pilot.** Fly Pip, or choose **Change pilot → Open my GLB**. On a small screen, tap the robot icon to change pilots. Select the same file you used in the preview. Check **Your robot is loaded** and your filename, then choose **Back to game**.
2. **Collect the cells.** Click or tap an island, or steer with WASD or the arrow keys. Press **Space** or choose **Boost** for a burst of speed. Each cell recharges it.
3. **Launch the rocket.** When you see **3/3**, fly to **DOCK**. You’ve won when you see **Liftoff!**

## Starter repo

Choose a game from the [six game starters](../README.md) or continue with Pip below.

**Use Pip’s Fuel Run as a reference for your own game.** The starter repo is the full working project. It includes the controls, 3D models and code that runs the game in your browser.

1. Open the `pips-fuel-run` folder in a coding agent that can edit files and run terminal commands. Look for `Play.html`, `src` and `assets`.
2. Paste the [game creation prompt](../games/pips-fuel-run/README.md#build-your-own-game). Tell your agent what you control, what you do and how you win.
3. Open the new `Play.html` your agent points you to. Play a round and restart it. Your original Pip’s Fuel Run stays in its own folder.

[Source and setup](../games/pips-fuel-run/docs/build.md)

## Help

**Preview showing code or a blank page?** Open the saved `.html` file in a browser with WebGL 2. If the robot stays still, select **Resume motion**. If your own file won't open, check that it ends in `.glb`, or keep using the sample.

**Can't find Meshy?** Never paste keys or sign-in links into chat. After fixing the connection, open a new chat and repeat **only the free check**.

- **Claude Code** — If **Add custom connector** is disabled, search **Connectors** for **Meshy MCP**. If it's missing, [your workspace owner may need to add it](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp). If the [browser shows Connected](https://claude.ai/customize/connectors) but Code sees only local tools, check that the accounts match, quit Claude Desktop completely and start a fresh **Code** session after reopening it.
- **Codex** — Check that `meshy` is enabled and authenticated in **Settings → MCP servers**. Restart the app. For the free check, look for `mcp__meshy__get_account` and `mcp__meshy__get_balance`. If you see only the Meshy 3D plugin or a local server, return to [Codex setup](#codex-on-desktop).
- **Other MCP agents** — Check the server address and browser sign-in in [MCP setup](#other-mcp-agents). If your agent lists several Meshy connections, choose the remote server you just added.

**Price or access doesn't match?** Check that you're signed in to the right Meshy account. If your organization provides access, confirm the details with them before spending credits.

**Can't find or upload the picture?** Check that the folder open in your app is `my-robot` and that the file inside is named `robot.png`. If uploads are blocked and you know generation never started, you can use the [text alternative](text-to-3d.md). If you're unsure, check the task first.

**Chat stopped or the robot is still gray?** Sending the generation prompt again could spend another 20 credits. Paste this in the same chat to check progress for free.

```text
Use the same remote Meshy connector. Check the existing task ID or IDs
with get_task. Tell me whether the colored model is ready. If you have
no task ID, say so. Don't create, retry, upload or download anything.
```

If there's no task ID, check [Meshy Workspace](https://www.meshy.ai/workspace) for a pending or finished robot before starting another generation.
