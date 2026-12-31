---
name: meshy-image-prompt
description: >-
  Write and troubleshoot Meshy reference image prompts and settings for Image to 3D
  or Multi-Image to 3D. Use when a user needs concept art for reconstruction,
  a Text to Image or Image to Image prompt, consistent views, or an A-pose
  or T-pose image for rigging. Diagnose cropped parts, fused limbs and baked
  shadows. For a mesh directly from words use
  meshy-text-to-3d-prompt instead. Skip standalone 2D art, texture-only requests
  and running generation tasks.
license: MIT
metadata:
  author: meshy-dev
  version: "0.3.0"
---

# Meshy reference image prompts for 3D

Write prompts and settings only. Do not submit tasks. Give the requested prompt first. Include only the steps the user needs, with a separate JSON body for each API endpoint if requested. Honor the user's model and budget where supported.

## Choose the starting point

| Input | What to give the user |
|---|---|
| Idea | A `POST /openapi/v2/text-to-image` request with `ai_model` and `prompt`. |
| Sketch, photo to clean up or style reference | A `POST /openapi/v2/image-to-image` request. State what to retain, what to change and what the result must show. Use `reference_image_urls` (1–5) or the `id` of a successful image task as `input_task_id`. |
| Clean, complete reference already chosen | Skip the new image if the user just needs 3D settings. For one image use `image_url` or a successful single-image task's `id` as `input_task_id`. For multiple views follow the multi-view section below. |
| Character for animation | Read [rig-ready characters](references/rig-ready-characters.md) for the three requests, pose, clothing, fingers, quadrupeds and cost. |

## Compose a reference

Name one subject and its defining shapes first. Show the **whole** object at a three-quarter front angle, or a full-body character from the front. Center it with margin. Name materials and colors by part, then style. Finish with soft even studio lighting, a plain white background, one subject, no extra props and no text. Adapt that last phrase when the user needs an integral feature such as a statue's staff or a painted label.

- Retain the structure that identifies the asset. Handles, spindles and roof racks survived the [prop trials](references/evidence.md). Dense chains and plumes are riskier. Leave out unrelated ground and scenery.
- Prefer even lighting. A cast shadow can become part of the texture. Check for cropped edges, hidden hands, extra objects and the wrong part count before suggesting reconstruction. The chair prompt asked for five spindles. The image showed six and the mesh kept all six.
- Clear panes disappeared in one lantern test. Frosted panes stayed solid. If actual transparency matters, flag the material work needed after conversion.
- Keep the image `prompt` concise and nonempty. API v2 publishes no maximum for this field. The checker reports an error above 800 characters by default. For longer image prompts, set `--max` to your own writing limit. The API enforces 800 characters on Text to 3D and `texture_prompt`.

**Example for a wide object** using `POST /openapi/v2/text-to-image`. In the [van trial](references/evidence.md#props-2026-10-20) the cargo box ran off the edge at 1:1. Changing only the ratio to 4:3 fit the whole van. This draft adapts that wording to a newer 4-credit model. Its image quality has not been compared in the cookbook trials.

```json
{
  "ai_model": "nano-banana-3",
  "aspect_ratio": "4:3",
  "prompt": "A cartoon delivery van, full object, three-quarter front view, centered with space around it, short boxy body with an oversized rounded cab, glossy mint-green paint, white cargo box at the back, large round headlights, chunky black tires, chrome front bumper, roof rack, soft even studio lighting, plain white background, single object, no props, no text"
}
```

## Choose image settings

[API v2 image models and pricing](references/evidence.md#api-v2-review-2026-12-17) checked 2026-12-17. The rigging trials used `gpt-image-2-5-flare` for full-body references. For a lower-cost draft, `nano-banana-3` works without the Pro-only restriction. Check the result before relying on an untested pose.

| `ai_model` | Text to Image credits | Image to Image credits |
|---|---:|---:|
| `nano-banana`, `nano-banana-2-lite` | 3 | 3 |
| `nano-banana-3`, `nano-banana-2-1` | 4 | 4 |
| `nano-banana-2` | 6 | 6 |
| `nano-banana-pro` (Pro or above) | 9 | 9 |
| `gpt-image-2`, `gpt-image-2-5-flare`, `gpt-image-2-5-sunburst`, `gpt-image-2-6-flare`, `gpt-image-2-6-sunburst` | 9 | 12 |

- **Single image.** Use `aspect_ratio` of `"4:3"` for wide props, `"3:4"` for standing figures and `"1:1"` for a T-pose or most props. Only GPT Image accepts `"3:2"` and `"2:3"`. The default `background` is `"transparent"`. To retain the generated white backdrop, set `"opaque"`. Inspect `output.image_urls` because background removal can fail even when a task succeeds.
- **Humanoid pose.** On Text to Image choose `pose_mode: "a-pose"` for walking or running, `"t-pose"` for raised-arm work or when requested. Leave matching pose words out. GPT Image respects the requested aspect ratio. Posed Nano Banana images always use 3:4, and `nano-banana` with a pose requires Pro or above. In the T-pose comparison, the Nano Banana 2 variants angled the arms down. Prefer a tested GPT Image model for level arms.
- **Image to Image has no `pose_mode`.** For a pose change describe the limb positions in words, for example “arms straight out at shoulder height, palms down, legs slightly apart, facing forward”. For a statue, specify the body, arms, hands and head explicitly. On Image to 3D, match the visible pose or omit `pose_mode`. A conflicting setting moved the arms in the trials.

## When the back or underside matters

Start from one checked design when possible. In the toy robot trial, generating views from that image kept the wind-up key on the back. Independent details drifted when views came directly from text.

For `POST /openapi/v2/image-to-image`, replace `<image-task-id>` with the approved reference task’s ID. The following request uses Nano Banana 3. The robot trial used Nano Banana Pro.

```json
{
  "input_task_id": "<image-task-id>",
  "ai_model": "nano-banana-3",
  "prompt": "Keep the same toy robot, teal body, red battery pack and brass key centered on the back of that pack. Show the full object in a front view, side view and back view, centered with space around it, identical proportions and colors in each, soft even studio lighting, plain white background, single object, no props, no text.",
  "generate_multi_view": true
}
```

For either image endpoint, `generate_multi_view: true` excludes `aspect_ratio` and `background: "opaque"`. Expect separate transparent front, side and back views. Inspect `output.image_urls` for missing or inconsistent views. Do not ask for a collage. Use the successful views task's ID for `POST /openapi/v2/multi-image-to-3d`, or supply `image_urls` with 1–4 consistent images, front first. Meshy 7.5 also accepts top and bottom views within that total.

```json
{
  "input_task_id": "<views-task-id>",
  "ai_model": "meshy-7.5",
  "texture_model": "meshy-7",
  "enable_pbr": true
}
```

## Match the 3D settings to the asset

For `POST /openapi/v2/image-to-3d` choose a geometry model below. For Multi-Image to 3D use standard models only. As of 2026-12-30, `latest` and `meshy-standard-latest` select 7.5 and `meshy-smart-topology-latest` selects T3, which makes quads by default and costs 10 credits a mesh. From 2026-12-20 it selected T3 Preview (`meshy-t3-preview`), and T2.5 before that. `meshy-t3-preview` still works. Send `meshy-t3` in new requests. In the earlier measurements `latest` meant 7.1. Meshy plans to retire `meshy-6` on 2027-01-28.

| Goal | Geometry and settings | Mesh credits |
|---|---|---:|
| Detailed render or multiple views | `meshy-7.5`. A standard mesh with a target needs `should_remesh: true` and `target_polycount` (100–300,000). | 20 |
| A repeatable 7.1 setup or print | `meshy-7.1`. For a single-color print use `should_texture: false`. | 20 |
| Inexpensive standard draft | `meshy-6-lite`, remeshed by default | 5 |
| Single-image game character or prop | `meshy-t2.5` for detail (100–30,000 triangles, default 15,000) or `meshy-t2` for speed and separate parts (100–15,000, default 4,000) | 5 |
| Single-image quad asset | `meshy-t3` targets 100–25,000 quads, default 7,500. Request OBJ or FBX to keep them. With `topology: "triangle"` target 100–50,000 triangles, default 15,000. | 10 |

- For extra geometry detail on 7.5 or 7.1, set `geometry_resolution` to `"2k"` or `"4k"` (+5 credits). Multi-Image to 3D requires 7.5 for `"4k"` geometry. Choose `texture_resolution` separately.
- For Smart Topology, omit `should_remesh`. Use `target_polycount` for a target or, only on single-image T2.5 and T3, `auto_polycount: true` without a target. Compare `output.target_polycount` with `output.face_count`. Allow headroom below a strict cap and verify triangles after export.
- For a detailed mesh **plus** a lighter copy, 7.5 offers `add_low_poly: true` (+10). For a textured main mesh this requires `meshy-7`. The copy has a normal map, no color and no exact target. Check `output.low_poly.status` independently. When it succeeds, read `output.low_poly.face_count` for triangles and use `output.low_poly.id` for Retexture.
- For mesh only, set `should_texture: false`. Otherwise send `texture_model`. Choose `meshy-7` for a `texture_prompt`, fine markings or PBR (`enable_pbr: true`), or `meshy-n1` for image-driven 2K base color without text or PBR. N1 supports native T3 quads and rejects remeshed quads. Single-image requests also support `meshy-6-lite` for 2K texture. Texturing costs 10 credits at 2K or 4K, 15 at 8K. Only Meshy 7 supports 4K and 8K.

**Example for a single image** using `POST /openapi/v2/image-to-3d`. This draft lets T3 choose a quad count for a carved shield, uses its image colors and preserves quads in FBX. Replace the URL with the approved image.

```json
{
  "image_url": "https://example.com/shield.png",
  "ai_model": "meshy-t3",
  "topology": "quad",
  "auto_polycount": true,
  "target_formats": ["fbx"],
  "texture_model": "meshy-n1"
}
```

## Resources

- [Evidence and API sources](references/evidence.md) records the prompts, crops, poses and reconstruction results. Optionally run `python3 scripts/check_prompt.py --kind image --pose-mode a-pose "…"` from this directory. Omit the pose flag when unset. Adapt single-view suggestions for multi-view and Image to Image.
- Use [the JSON template](assets/meta-prompt-code.txt) in an application or [the plain template](assets/meta-prompt-plain.txt) for copy and paste.
- Cookbook examples cover [text to a hero prop](https://www.meshy.ai/developers/cookbook/recipes/create-textured-3d-prop/), [one reference](https://www.meshy.ai/developers/cookbook/recipes/generate-3d-character/), [low-poly props](https://www.meshy.ai/developers/cookbook/recipes/generate-low-poly-props/) and [matching concept art](https://www.meshy.ai/developers/cookbook/recipes/match-props-to-concept-art/). For rigging, see [walk and run](https://www.meshy.ai/developers/cookbook/recipes/rig-3d-character/), [more clips](https://www.meshy.ai/developers/cookbook/recipes/animate-3d-character/), [three.js](https://www.meshy.ai/developers/cookbook/recipes/animate-character-in-threejs/) or [Unreal](https://www.meshy.ai/developers/cookbook/recipes/game-character-for-unreal/).
