# Text to 3D · Make a floating robot

**Alternative to [image to 3D](image-to-3d.md) · 2 prompts · 20 Meshy credits**

Start with a description. You can skip the illustration. T3 Preview creates the shape, then Meshy 7 adds color and surface details. Each step costs 10 credits. If you already started the image route, [check your existing task](image-to-3d.md#help) before spending more.

Create an empty folder called `my-robot` or use the one in the starter pack. [Connect to your agents](image-to-3d.md#1-connect-one-coding-agent) using Meshy MCP, then open that folder. Return here for both prompts.

## Free check

Paste this into your agent's chat. If asked, allow the two account checks.

```text
Use only the remote Meshy connector. Call get_account and get_balance.
In Codex use mcp__meshy__get_account and mcp__meshy__get_balance.
No plugins, local servers or CLI. Don't generate or download anything.

Show the connection, plan, balance, cost of each step and total. Say READY
only if both checks worked, I have at least 20 credits and I can make
a meshy-t3-preview shape and a meshy-7 texture at 2K for 10 credits each.
Otherwise say STOP and explain why. Report remaining downloads separately.
```

Continue only if you see **READY** and **10 + 10 = 20 credits**. If you see **STOP**, [check the setup](image-to-3d.md#help). Viewing your robot in Meshy doesn't use a download.

## Generate one robot

**Sending this prompt can spend 20 credits immediately.** Send it once in the same chat. If asked, approve one shape and one texture.

```text
Make one robot with the same remote Meshy connection only. Stop if
it's unavailable or the price changes. Maximum 20 credits. No paid retries.

One friendly floating robot with a rounded yellow shell and ivory belly.
Give it one big turquoise camera eye with a dark blue rim, a tiny smile
below the eye and a short antenna with a red tip. Add two attached arms
with yellow mittens and one small blue hover thruster instead of legs.
Stylized, hand-painted game character. No base, scenery or other objects.

Use that description for both steps. Run text_to_3d_preview once with
meshy-t3-preview, triangle topology and a target of 4,000 triangles.
After it succeeds, run text_to_3d_refine once on that preview with
meshy-7, 2K textures and PBR enabled.

Show each task ID when submitted. Check progress with get_task.
Tell me when the texture succeeds. Don't download anything.
```

The first task makes a gray robot. The second adds color. Keep both task IDs and wait for the **second task** to succeed.

**[Rotate your robot in Meshy](image-to-3d.md#4-see-what-you-made)** to finish Level 1. Your robot may look different from the illustrated example. If your chat stops, [check progress for free](image-to-3d.md#help).

Next, [bring it to life in Level 2](image-to-3d.md#level-2-bring-it-to-life). Use your textured GLB or the sample. No more Meshy credits are needed. You can also [play Pip’s Fuel Run](image-to-3d.md#play-pips-fuel-run) and [explore the starter repo](image-to-3d.md#starter-repo).
