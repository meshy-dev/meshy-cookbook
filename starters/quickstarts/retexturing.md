# Give Pip a blue racing suit

Keep the same 3D shape and change the paint. [Meshy N1](https://docs.meshy.ai/en/api/v2/retexture) uses a reference picture to make a 2K color texture. Try the new look in Pip’s Fuel Run.

**10 credits** for one new texture. The sample model is included, so you can skip model generation. [Check current prices](https://docs.meshy.ai/en/api/pricing).

| Original model | New color reference |
| :---: | :---: |
| <img src="assets/robot-3d.png" width="200" alt="Pip’s yellow shell and matching mittens."> | <img src="assets/pip-blue.png" width="200" alt="Reference illustration with a cobalt shell, cream stripes and orange mittens."> |

## 1. Get the two files

Put [pip.glb](../games/pips-fuel-run/assets/pip.glb) and [pip-blue.png](assets/pip-blue.png) in the same folder. <span data-pack-only>In the offline pack, both are already in <code>my-robot</code>. </span>The GLB supplies the shape. The PNG shows Meshy where to put the blue paint and orange mittens.

[Connect to your agents](image-to-3d.md#1-connect-one-coding-agent) using Meshy’s remote MCP server, then open that folder. Keep both prompts in the same chat.

**Using your own model?** Start with a copy of your GLB and a front view of the same object in the new colors. Change the two filenames in both prompts. A close match in pose and silhouette helps details line up.

## 2. Check for free

```text
Use only Meshy's remote MCP server. Check get_account and get_balance.
Check locally that pip.glb and pip-blue.png are here. Confirm texture_model
supports model_upload_id and texture_image_upload_id, and that I can use
meshy-n1 at 2k for 10 credits. Show my balance and available downloads.
Say READY only if the files, tools, access, price and balance all check out.
Otherwise explain what's missing and stop. No uploads, creates or downloads.
```

## 3. Paint one copy

Continue only after **READY**. This prompt sends both files to Meshy and spends **10 credits**. Approve just those files. N1 reads the picture directly and produces a color map without extra material maps.

```text
Use only remote Meshy MCP. Stop unless the check passed and the price
is still 10 credits. Use create_upload and its transfer instructions
to send only pip.glb (purpose model) and pip-blue.png (purpose image)
directly to Meshy. Keep signed links private. Leave both files unchanged.
Call texture_model once with the GLB upload_id as model_upload_id and
the PNG upload_id as texture_image_upload_id. Set ai_model meshy-n1,
texture_resolution 2k and enable_pbr false. Omit texture_prompt and task_id.
Use a fresh request_id. Maximum 10 credits. No paid retries.
Show the retexture task ID and check it with get_task until it finishes.
Report the result and balance. No new geometry or downloads.
```

**Why use a file?** The remote tool accepts a task ID only for a model it marks as `texturable`. Uploading the GLB lets you start with a model that already has colors, like Pip.

## 4. Fly the new Pip

1. After **SUCCEEDED**, open the new model in [Meshy Workspace](https://www.meshy.ai/workspace). Turn it around. Check that the eye still lines up and the paint continues across the back.
2. If downloads are available, ask your agent to call `download_model` once with the **retexture task ID** and `format: glb`. Save the result as `pip-blue.glb`. Keep the yellow original. Downloads can count against your plan.
3. Open [Pip’s Fuel Run](https://meshy.land/g/pip-s-fuel-run-dwcd2qmzr4fq) and choose **Change pilot → Open my GLB**. Pick `pip-blue.glb` and check the filename. On a phone, tap the robot icon first.
4. Choose **Back to game** and collect a fuel cell. To compare the two versions at game size, choose **My robot → Use Pip**.

**Chat interrupted?** Ask your agent to check the existing task with `get_task`. If you lost the ID, try `list_tasks` first. Keep the same task while you investigate. Sending the paid prompt again could cost another 10 credits.
