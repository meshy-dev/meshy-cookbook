# Make a knight walk and jump

A **rig** is a skeleton that lets your character bend at the knees, swing its arms and land on its feet. Meshy includes walk and run clips with the rig. Add a jump when you’re ready.

**With a Meshy character**, spend **6 credits** to check and rig it, or **9** with the jump. **Starting from the picture** costs **26 credits** through the rig, or **29** with the jump. [Check current prices](https://docs.meshy.ai/en/api/pricing).

| Starting picture | Example model |
| :---: | :---: |
| <img src="../../examples/09-image-to-animated-character/input/concept-art.png" width="190" alt="A knight facing forward with both hands clear of the hips."> | <img src="../../examples/09-image-to-animated-character/assets/result.png" width="190" alt="The cookbook’s silver knight with both feet visible."> |

<details>
<summary>Watch the sample jump</summary>

<img src="../../examples/09-image-to-animated-character/assets/jump.gif" width="240" height="304" alt="The knight crouches, jumps with both feet and bends its knees on landing.">

This clip and the model above come from [Meshy Cookbook 09](https://github.com/meshy-dev/meshy-cookbook/tree/main/examples/09-image-to-animated-character). Your pose and colors will vary. [Sample license](../../LICENSE)

</details>

## 1. Choose a character

[Connect to your agents](image-to-3d.md#1-connect-one-coding-agent) using Meshy’s remote MCP server. Use the same chat for every step.

- **Have a character?** Give your agent the task ID of a finished model in your Meshy account. Choose one upright, forward-facing humanoid with separate arms and legs and no more than 300,000 faces. Pip has a thruster instead of legs, so use the knight for this exercise.
- **Starting from scratch?** Open the `my-character` folder in your agent. If you’re starting with an empty folder, save [the knight image](../../examples/09-image-to-animated-character/input/concept-art.png) there as `knight.png`.

Paste this first. Looking up the jump is free. The pose check in step 3 costs one credit.

```text
Use only Meshy's remote MCP server. No uploads, creates or downloads.
Check get_account and get_balance. Use list_animations with rig_type biped
and search jump. Confirm Regular Jump (466) and show its preview link.
If I gave a model ID, check it with get_task. Confirm it succeeded and
has at most 300,000 faces. Otherwise check for knight.png locally.
Quote the selected path: 20 credits only if creating the knight, 1 for
check_rigging, 5 for rig_model and an optional 3 for one action.
Report available downloads separately. Stop if any tool, input, access
or price is wrong, or the balance is too low. Wait for my next prompt.
```

## 2. Make the knight if needed

**Already have a model ID?** [Skip to the rig](#3-add-the-skeleton). Otherwise, this prompt uploads one picture and spends **20 credits**. [Meshy T3 Preview](https://docs.meshy.ai/en/api/v2/models) builds the shape and N1 takes the colors from the picture. A T-pose holds the arms out to the sides.

```text
Use remote Meshy MCP only. If the free check passed and we have no model
ID yet, upload only knight.png to Meshy via create_upload (purpose image).
Follow its upload instructions. Keep signed links private.
Call image_to_3d once with its image_upload_id, ai_model meshy-t3-preview,
topology triangle, target_polycount 8000, pose_mode t-pose,
should_texture true and texture_model meshy-n1. Omit texture_prompt and
enable_pbr. Use a fresh request_id. Maximum 20 credits. No paid retries.
Show the model task ID and poll it with get_task until it finishes.
Stop there. No rig or download.
```

Wait for **SUCCEEDED**. In [Meshy Workspace](https://www.meshy.ai/workspace), rotate the model. Check for a gap between the legs and space under each arm. If the limbs merge, choose another character before paying for a rig.

## 3. Add the skeleton

This spends **1 credit** for a pose check and **5 more** only if the knight passes. The check and the rig use the same original model ID.

```text
Use remote Meshy MCP only. Confirm the chosen character's model task ID,
get_balance and the 1 + 5 credit cost. Stop if uncertain or over budget.
Call check_rigging once on that model. Wait with get_task for SUCCEEDED.
Read rigging_check. If riggable or animatable isn't true, or animation_type
isn't biped, explain the result and stop before rigging.
Otherwise check the balance again. If 5 credits are available,
call rig_model once on the ORIGINAL model task ID with
animation_type biped and skeleton_template mixamo. Use a fresh request_id
per create. Show each task ID and poll each with get_task. Stop on failure
or unknown status. Maximum 6 credits. No paid retries or downloads.
Report the rig task ID and the included walking and running clips.
```

**You can stop here.** To try the walk, ask your agent for one GLB with `download_model`, the **rig task ID**, `format: glb` and `animation: walking`. Check the download allowance first. For a jump, continue with the rig ID.

## 4. Add a jump

**Optional · 3 credits.** A library action is a recorded movement. Meshy applies it to the skeleton you just made.

```text
Use only remote Meshy MCP. Verify the successful biped rig with get_task.
Check get_balance and use list_animations (rig_type biped, search jump)
to confirm Regular Jump is action 466. Stop if anything differs.
Call animate_model once with the RIG task ID as task_id, action_ids [466]
and a fresh request_id. Maximum 3 credits. No paid retries.
Show the animation task ID and follow it with get_task until it finishes.
Report the available formats. Do not download or create another task.
```

## 5. Play the clip

If your plan allows a GLB download, ask your agent for one link using `download_model` with the **animation task ID** and `format: glb`. Save it as `knight-jump.glb`. Downloads can count against your plan.

In Blender, choose **File → Import → glTF 2.0**, select the GLB and press **Space** over the timeline. Look for both feet to leave the ground and the knees to bend on landing. The starter pack’s spin preview moves the whole model and won’t play a skeletal clip.

**Chat interrupted?** Give your agent the last task ID and ask it to call only `get_task`. If you lost the ID, check `list_tasks` first. Keep the model, rig and jump IDs separate. A new generation can spend credits again.
