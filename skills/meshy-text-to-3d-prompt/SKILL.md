---
name: meshy-text-to-3d-prompt
description: >-
  Write, review or troubleshoot Meshy Text to 3D prompts and settings. Use when
  someone asks what to type into Meshy to build an object or character from words,
  why a mesh missed a shape, or how to specify a pose, face budget or quads.
  Start here for a Meshy prompt when the route is open, including a character
  to rig or animate. Choose between direct text and an image first. For an
  explicit reference image prompt use meshy-image-prompt instead. Skip
  surface-only, execution-only, billing and integration requests.
license: MIT
metadata:
  author: meshy-dev
  version: "0.3.0"
---

# Meshy Text to 3D prompts

Write the prompt and settings only. Do not submit tasks. Respect the user's chosen route, model, format and budget. If the caller only needs the prompt, give them the text alone.

## Choose the input

- **Direct from text** works well for a recognizable object with a few defining shapes, a quick mesh to inspect or a T-pose character. If the user asks specifically for Text to 3D, supply it even when you suggest an alternative.
- **Start with an image** when the user needs to check a particular silhouette, style, part count or rigging pose before reconstruction. In the [earlier trials](references/evidence.md), five chair spindles became four slats, and three cartoon van prompts produced realistic vans. Inspect the design in the image too.
- **For walking or running humanoids**, prefer an A-pose reference. Use `meshy-image-prompt` if available. In earlier trials none of 18 text meshes had a standard A-pose. For a direct T-pose, set `pose_mode` to `"t-pose"`. Six of six meshes on Meshy 7.1 and T2.5 held it. These trials predate 7.5 and T3.

If this skill is installed alone, suggest Text to Image with `gpt-image-2-5-flare`, `pose_mode: "a-pose"` and `aspect_ratio: "3:4"`. Show the full body from the front with clear hands, even light and a plain background. Use that image task's ID for Image to 3D with the same pose, `meshy-t2.5` and `texture_model: "meshy-7"`, then the model task's ID for Rigging.

## Write the shape

Lead with one specific subject, then its silhouette, proportions, major parts and visible relief. Put the features that define it first. End with “single standalone object” or “single standalone character”. Keep `prompt` within **800 characters**. In the earlier trials, the model dropped details from long lists. Start with the few features that matter most, up to about eight.

- “A knight's helmet” invited a crest and scrollwork. Name the dome, eye slit and visor that distinguish this helmet.
- Use “window openings” for holes. “Window panels” produced solid surfaces. Describe stacked parts from the base up. For a building, omit paths and landscaping unless the user wants a base.
- Keep intentional structure. For a print, describe sturdy connections and a flat base where relevant. Flag fragile wires or dense repeats. Prompt wording alone cannot guarantee a printable, correctly scaled mesh.
- Separate small scratches, patina, colors and finishes into `texture_prompt`. Keep relief that changes the silhouette, such as a broken rim. For a scene, identify the primary asset and say what you separated. For a requested set, write a prompt per asset.
- If the user means a faceted style by “low poly”, describe broad flat planes and angular edges. If they mean fewer triangles, set a face target. A model can need both.
- Keep camera, background, face counts and A/T instructions out of the shape text. Use `pose_mode` for `"a-pose"` or `"t-pose"`. For a specific action or statue pose, omit that setting and suggest a posed reference if precision matters.

**When revising a result**, preserve the features that worked. If the user got a pedestal instead of a tank, start the description with “short wide cylindrical fuel tank as the base, square body above it”. In the [lantern trial](references/evidence.md#follow-up-variants) that fixed the stacking, but the tank still came out square. Suggest a reference if that curve is critical. If only the finish needs work, reuse the mesh with Retexture.

## Choose geometry for API v2

Send `ai_model` directly. Pin a model for a reproducible selection. As of 2026-12-30, `latest` and `meshy-standard-latest` select `meshy-7.5`, and `meshy-smart-topology-latest` selects `meshy-t3`, which makes quads by default and costs 10 credits a mesh. From 2026-12-20 it selected `meshy-t3-preview`, and `meshy-t2.5` before that. `meshy-t3-preview` still works. Send `meshy-t3` in new requests. Omit the legacy `model_type` and `mode` fields. Only Image to 3D supports `auto_polycount`.

| Goal | `ai_model` | Face settings | Mesh credits |
|---|---|---|---|
| Detailed render or product | `meshy-7.5` | Dense by default. Use `geometry_resolution` of `"2k"` or `"4k"` only for extra detail (+5). | 20 |
| Detailed print or an existing 7.1 workflow | `meshy-7.1` | Same resolution options. No low-poly add-on. | 20 |
| Low-cost standard draft | `meshy-6-lite` | Remeshes by default. The separate `meshy-6` model retires on 2027-01-28. | 5 |
| Real-time prop or character | `meshy-t2.5` | 100–30,000 triangles, default 15,000 | 5 |
| Many simple props with separate parts | `meshy-t2` | 100–15,000 triangles, default 4,000 | 5 |
| Quads for subdivision or rigging | `meshy-t3` | Default `"quad"`, 100–25,000 quads, default 7,500. With `topology: "triangle"`, 100–50,000 triangles, default 15,000. | 10 |

`target_polycount` sets an approximate count. With a strict cap, aim below it and check `output.face_count` after success. It counts the delivered face type. For a triangle budget, check the triangulated export when the mesh has quads. A target of 30,000 yielded 31,105 in one remesh. Avoid promising exact counts or silently changing an out-of-range request.

- T2, T2.5 and T3 generate the topology directly. Omit `should_remesh`. T2 and T2.5 reject quads. For T3 quads, request OBJ or FBX in `target_formats`. GLB and the other formats triangulate them.
- If a standard model needs a target or quads, set `should_remesh: true`, `target_polycount` (100–300,000, default 30,000) and the desired `topology`. Omit `decimation_mode` because it overrides the target. For Rigging, stay within 380,000 triangles, counting a quad as two. A dense existing standard model can go through Remesh. Remesh rejects T3 and T3 Preview tasks.
- For **a detailed mesh plus a lighter copy** on 7.5, `add_low_poly: true` adds 10 credits. Set `low_poly_detail` to `"low"` (default) or `"high"` for more faces. GLB is included. Use `low_poly_target_formats` to add `"fbx"` or `"usdz"`. The target, `target_formats` and texture settings apply only to the main mesh.
- The **lighter copy** can fail even when the main task succeeds. Check `output.low_poly.status` independently. A successful copy has UVs, a normal map and a triangle count in `output.low_poly.face_count`. To color it, pass `output.low_poly.id` to Retexture as `input_task_id`.

## Return the request

For API users, provide a valid body for `POST /openapi/v2/text-to-3d`. Keep assumptions and any deferred texture ideas outside the JSON. For the web app give the prompt and applicable settings in words.

**Inspect the shape first** with `should_texture: false`. For example, this game prop targets 5,000 triangles for 5 credits.

```json
{
  "prompt": "A pirate treasure chest, squat rectangular body, arched lid, two raised bands wrapping over the lid, large central padlock, recessed side handles, chunky beveled corners, single standalone object",
  "ai_model": "meshy-t2.5",
  "target_polycount": 5000,
  "should_texture": false
}
```

Keep weathered oak, rusty iron and brass for the texture. After the mesh succeeds, `POST /openapi/v2/retexture` takes its `id` as `input_task_id`, a `texture_model` and one texture source. Use `meshy-texture-prompt` for the wording if available.

**Texture in the same call** with `POST /openapi/v2/text-to-3d`. Texturing is on by default and requires `texture_model`. This example makes a quad-dominant helmet for 20 credits.

```json
{
  "prompt": "A medieval knight's helmet, tall rounded dome with a narrow horizontal eye slit and a pointed hinged visor, riveted cheek guards, raised ridge along the top from front to back, small breathing holes on the visor, realistic proportions, single standalone object",
  "ai_model": "meshy-t3",
  "topology": "quad",
  "target_polycount": 6000,
  "target_formats": ["obj", "fbx"],
  "texture_model": "meshy-7",
  "texture_prompt": "Realistic medieval style. Dome and visor: dark hammered iron. Rivets: aged brass. Raised strip over the dome: polished steel. Light wear along the edges. Satin finish on the iron.",
  "enable_pbr": true
}
```

Choose `meshy-7` for text and PBR or when texturing with `add_low_poly`. A texture adds 10 credits at 2K or 4K, 15 at 8K. For `texture_resolution` of `"4k"` or `"8k"` use Meshy 7. `meshy-6-lite` textures at 2K only. `meshy-n1` uses images for 2K base color only. It accepts native T3 quads, rejects remeshed quads and needs `texture_image_url` with 6 or 6 Lite geometry. Never combine `texture_prompt` and `texture_image_url`. Each text field has its own 800-character limit.

## Tools and examples

- Optionally lint the shape from this directory with `python3 scripts/check_prompt.py --kind text-to-3d "…"`. Review warnings in context. The checker cannot validate request settings.
- For reusable templates, use [JSON for an application](assets/meta-prompt-code.txt) or [plain text for a person](assets/meta-prompt-plain.txt). The application's `route` and `texture_ideas` are separate from API fields.
- [Evidence and API sources](references/evidence.md) include the original prompts, observations, limits and prices. The [cookbook recipe](https://www.meshy.ai/developers/cookbook/recipes/generate-3d-model-from-text/) uses one description twice. For separate art direction, replace its Retexture `texture_prompt` with the material description.
