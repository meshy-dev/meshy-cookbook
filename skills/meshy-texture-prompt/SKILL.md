---
name: meshy-texture-prompt
description: >-
  Write, review or fix Meshy texture prompts and choose compatible surface settings
  for Retexture, AI Texturing or a textured 3D generation request. Use when a user
  wants to describe a finish, recolor a model, match a style reference, or diagnose
  wrong colors, misplaced details, seams or missing PBR maps. For a new shape or
  concept image use the corresponding generation prompt skill instead. Skip
  execution-only requests, billing questions and upload debugging.
license: MIT
metadata:
  author: meshy-dev
  version: "0.3.0"
---

# Meshy texture prompts

Write surface instructions and settings only. Do not submit tasks. Use the supplied description, thumbnail or model to identify real parts. A screenshot may show the **current** finish. Use its colors as the target only when the user asks. If essential regions are unknown, ask for a view or describe only the known surfaces.

## Choose how to specify the look

| User needs | `texture_model` | Compatible inputs and settings |
|---|---|---|
| Written direction, fine markings or reflective materials | `meshy-7` | Text or reference images. 2K, 4K or 8K. Use `enable_pbr: true` for metallic, roughness and normal maps. |
| Colors from views of the object, for example an unlit prop | `meshy-n1` | Images only. 2K base color. Omit `texture_prompt` and `enable_pbr`. |
| A 2K draft from words or one image | `meshy-6-lite` | Text or one image, optional PBR. Unavailable for Multi-Image to 3D and Retexture's multi-view field. |

Always send `texture_model` for a textured API v2 request. `meshy-7.5` is a geometry model. Use `meshy-7` for its text-driven texture. A texture or Retexture costs **10 credits** at 2K or 4K, **15** at 8K. PBR adds no charge. Ordinary requests default to 2K and PBR off. For higher resolution, choose Meshy 7 and set `texture_resolution` to `"4k"` or `"8k"`.

If someone asks for a prompt or PBR with N1, explain the conflict. Give an image-only N1 option if a reference exists and a Meshy 7 option for written changes. Never put both options into one request. If no reference exists and N1 is essential, say which view is needed.

## Write text that places materials

Lead with the overall style. For each region, name the visible part, material, specific hue and pattern. Finish with requested wear and how the surfaces should reflect light. Keep `texture_prompt` within **800 characters**. Keep the user’s chosen palette on parts that already look right. Avoid inventing damage or adding parts the model lacks.

- Replace an ambiguous name like “top ridge” with a location such as “the raised strip running over the crown”. Give color-critical parts their own sentence. Group matching surfaces to keep the palette simple. There is no four-material API limit.
- “Dark brown leather with small burn marks” went charcoal in the [apron trials](references/evidence.md). “Saddle-brown” stayed warm in four runs, including one with burn marks. Preserve intentional wear and anchor the hue on the affected part.
- Describe paint, wear and shallow scratches. A request to lengthen an apron or attach a buckle requires geometry work. Explain where that change belongs. Avoid camera directions and cast shadows that could be painted into the color map.
- If a finish looks generic, replace a broad style label with a visible pattern or treatment. In the [helmet test](references/evidence.md#formula-versus-bare-prompt-helmet-texture-stage-10-credits-each), “iron helmet” left the rivets grey. Naming “Rivets: brass” made them stand out. Keep changes local in the wording and warn that Retexture repaints the model.
- For metal that looks like plastic, check `enable_pbr` and whether the viewer uses the metallic and roughness maps. Exact lettering, pattern placement, glass transparency and emissive effects need separate verification.

## Put the prompt in the right field

For a prompt alone, give paste-ready text. When settings are requested, give the relevant endpoint and a JSON body. Show missing IDs or URLs as labeled placeholders and keep notes outside the JSON.

| API v2 endpoint | Model or geometry input | Texture guidance |
|---|---|---|
| Text to 3D or Image to 3D | `prompt` for shape, or `image_url` / `input_task_id` for the source image | At most one of `texture_prompt` and `texture_image_url`. The input image can drive the texture directly. |
| Multi-Image to 3D | `image_urls` or `input_task_id` | At most one of `texture_prompt`, `texture_image_url` and `texture_image_urls` (1–4, front first). Only Meshy 7 and N1. |
| Retexture | Exactly one of `input_task_id` for a successful model task and `model_url` for a file | Exactly one of `texture_prompt`, `texture_image_url` and `multiview_image_urls` (1–4 views of the same object, front first). |

Prefer a reference with a similar shape. N1 treats a single texture image as a front view. For a recolor from words, describe the colors in `texture_prompt` and keep the current thumbnail out of the request.

For a new textured model, leave `should_texture` at its default of `true`. On Text to 3D, N1 can use an internally generated reference. When using N1 with `meshy-6-lite` or the retiring `meshy-6` geometry model, supply `texture_image_url` explicitly. A 7.5 request with `add_low_poly: true` requires Meshy 7 when texturing the main model.

**Example with a text prompt** for `POST /openapi/v2/retexture`. Replace `<model-task-id>` with the model task's ID.

```json
{
  "input_task_id": "<model-task-id>",
  "texture_model": "meshy-7",
  "texture_prompt": "Stylized game art. Apron: saddle-brown leather with scuffs and a few small burn marks near the hem. Belt and boots: chestnut leather. Buckle: aged brass. Tunic: brick-red wool. Beard: silver-grey hair. Moderate wear on the apron. Matte wool, satin leather and polished buckle edges.",
  "enable_pbr": true
}
```

**Example with two views** for `POST /openapi/v2/retexture`. Replace the example URLs. This requests a binary FBX with the original faces and UV layout where supported.

```json
{
  "model_url": "https://example.com/prop.fbx",
  "texture_model": "meshy-n1",
  "multiview_image_urls": ["https://example.com/front.png", "https://example.com/back.png"],
  "uv_mode": "preserve",
  "target_formats": ["fbx"]
}
```

## Preserve the right asset

- **7.5 low-poly copy.** Check `output.low_poly.status` is `SUCCEEDED`. Pass `output.low_poly.id` as `input_task_id` to Retexture to keep the UVs and baked normal map. A file URL loses that association. This route generates PBR regardless of `enable_pbr` except with N1, which contributes only base color.
- **Meshy task IDs.** N1 accepts native T3 Preview quads. For the result of a Meshy quad remesh, choose Meshy 7 because N1 rejects that input. For T3 quads request OBJ or FBX explicitly. The default GLB triangulates them. N1 Retexture accepts up to 7,999,999 triangles, counting each quad twice.
- **Uploaded files.** Retexture returns a centered model without the uploaded rig or clips. An uploaded binary FBX (7.1 or newer) with its own quads follows a separate rule. Pass it via `model_url`. When N1 keeps the file's UVs under `uv_mode` of `"auto"` or `"preserve"`, the FBX output retains its original faces. The N1 triangle limit still applies.
- **Seams or smears.** First check the UV layout. `uv_mode: "auto"` keeps usable UVs and creates missing ones. Use `"regenerate"` if a poor layout needs replacing. With `"preserve"` a tiny UV layout can cause `model_insufficient_uv`. Avoid a separate unwrap task by default.

## Resources

- [Evidence and API sources](references/evidence.md) separates the original wording tests from current API behavior. Optionally lint **text** from this directory with `python3 scripts/check_prompt.py --kind texture "…"`. Review style warnings in context.
- [Application template](assets/meta-prompt-code.txt) and [plain template](assets/meta-prompt-plain.txt) convert an idea into wording and settings. For a shape prompt use `meshy-text-to-3d-prompt`. For the reference artwork use `meshy-image-prompt`.
- [Restyle a model with a text prompt](https://www.meshy.ai/developers/cookbook/recipes/restyle-3d-model/) uses Meshy 7 with PBR. [Match concept art](https://www.meshy.ai/developers/cookbook/recipes/match-props-to-concept-art/) uses Meshy N1 with a reference image.
