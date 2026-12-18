# Rig-ready characters

## API v2 example for a walking humanoid

This 29-credit plan adapts [the earlier trials](evidence.md) to the API v2 contract checked on 2026-12-17. The examples are drafts. Each `input_task_id` stands for the preceding task's `id` after it succeeds. Use the user's existing image or model when available and omit earlier stages.

### 1. Text to Image, 9 credits

`POST /openapi/v2/text-to-image`

```json
{
  "ai_model": "gpt-image-2-5-flare",
  "prompt": "A stocky dwarf blacksmith, braided grey beard reaching the belt, short saddle-brown leather apron over a red tunic, heavy brown boots, full body, front view, centered with space around it, stylized proportions, soft even studio lighting, plain white background, single character, no props, no text",
  "pose_mode": "a-pose",
  "aspect_ratio": "3:4",
  "background": "opaque"
}
```

Check the head, fingertips and feet fit the frame, with visible gaps between hands and torso and between the legs. In the apron test, fabric spanning both legs stretched during the walk. If clothing spans the legs, suggest a shorter or split version. For a knight with a long cape and sword, describe the character with empty hands, then note how to attach the weapon and fit the cape after rigging. Give separate accessory requests only when asked. The cape and weapon are recommendations based on visibility. These trials did not test them.

For a T-pose use `"t-pose"` with `"1:1"` here and `"t-pose"` in step 2. A-pose suited walking and running in the tests below. T-pose reduced shoulder distortion in overhead motion. For finger rigging describe visible separated fingers. On Image to Image, put pose instructions in the prompt instead of sending `pose_mode`.

### 2. Image to 3D, 15 credits

`POST /openapi/v2/image-to-3d`

```json
{
  "input_task_id": "<image-task-id>",
  "ai_model": "meshy-t2.5",
  "target_polycount": 30000,
  "texture_model": "meshy-7",
  "enable_pbr": true,
  "texture_resolution": "2k",
  "pose_mode": "a-pose"
}
```

- For a supplied image, replace `input_task_id` with `image_url`. Match the pose actually visible in the image or omit `pose_mode`. A mismatched setting moved the arms in testing.
- For an unlit character, `texture_model: "meshy-n1"` paints 2K base color from the image. Omit `enable_pbr` and `texture_prompt`. This costs the same. The T-pose comparison used Meshy 7.
- Use the requested triangle budget. T2.5 targets 100–30,000 triangles. Example targets are 5,000 for crowds and 20,000 for side characters. The runs below used 30,000 and sometimes exceeded it. Read `output.face_count` and check a triangulated file against a hard cap.
- For native quads, `meshy-t3-preview` with `topology: "quad"` targets 100–15,000 quads. Choose OBJ or FBX to keep them. A textured T3 task at 2K costs 20 credits, bringing this plan to 34. For finger bones, choose triangles from the start.

### 3. Rigging, 5 credits

`POST /openapi/v2/rigging`

```json
{
  "input_task_id": "<model-task-id>"
}
```

Use the 3D model task ID here. A separate Retexture task, if used, supplies its own ID. Walking and running are included. Set `height_meters` only for a known height. By default the rig keeps the source size. API v2 defaults to `skeleton_template: "mixamo"` for bipeds, in meters. Use a different template when the target workflow specifies one. Do not infer a fixed bone count from the earlier evidence.

- The [Rigging limit](https://docs.meshy.ai/en/api/v2/rigging) is 380,000 triangles, counting each quad as two. For an oversized standard model, target at most 300,000 triangles or 150,000 quads with Remesh, then verify the result. Remesh does not accept T3 Preview models.
- A direct T3 quad task keeps quads in the biped rig's FBX. A Convert or Resize of that model rigs as triangles. `include_fingers: true` conflicts with a quad task input. If both native quads and finger bones are required, explain this trade-off before choosing.
- **Four-legged animals** need all four limbs visible in a natural stance. Omit humanoid pose settings. Send `animation_type: "quadruped"` on Rigging and omit `skeleton_template` and `include_fingers`. Inspect the returned clips because a missing clip can have a null URL. These trials covered bipeds only.
- A pose can fail after the request is accepted with `task_error.code` of `model_not_riggable`. Check the silhouette and character type. [Rigging Check](https://docs.meshy.ai/en/api/v2/rigging-check) is an optional separate 1-credit assessment.

## The same image through three Image to 3D settings

All experiments below ran before the API v2 migration. In the results, `latest` meant Meshy 7.1. On 2026-11-08 one A-pose image (a stocky dwarf blacksmith from `gpt-image-2-5-flare`) went through three Image to 3D settings, and all three models were rigged with `height_meters: 1.8`. One sample per arm. Mesh statistics come from the GLB files; the rigs were judged from rendered frames of the walking and running clips.

| Arm | Image to 3D settings | Credits (image + model + rig) | Model time | Triangles | Non-manifold edges | Textures | GLB | Rig |
|---|---|---|---|---|---|---|---|---|
| Smart Topology + Meshy 7 PBR | `meshy-t2.5`, 30,000, `texture_model: meshy-7`, `enable_pbr`, 2K, `pose_mode: a-pose` | 9 + 15 + 5 = 29 | 55 s | 31,472 | 0 | base, metallic, roughness, normal | 8.3 MB | 24 bones, clean walk and run |
| Smart Topology + Meshy N1 | Same with `texture_model: meshy-n1` | 29 | 96 s | 31,491 | 8 | base color only | 4.7 MB | 24 bones, clean walk and run |
| Standard + remesh (the earlier route) | `ai_model: latest` (Meshy 7.1), `should_remesh`, 30,000, `enable_pbr`, 2K, `pose_mode: a-pose` | 9 + 30 + 5 = 44 | 127 s | 31,093 | 29 | base, metallic, roughness, normal | 12 MB | 24 bones, clean walk and run |

All three rigged and animated cleanly in this comparison. Only the 30,000-face setting went through Rigging. Check the imported character's height and armature scale. The original pre-v2 Meshy rigs had a 0.01 armature scale and 24 joints.

On 2026-10-07 the standard route with `nano-banana-pro` produced 30,912 faces, a standard A-pose and 24 joints. The original longer route used a mesh-only Image to 3D task, Remesh at 30,000 faces and Retexture from the source image before Rigging. A direct Text to 3D A-pose example rigged, but its bent elbows and upturned hands looked unnatural in motion. The later direct T-pose results are below.

## Rig measurements (standard route, 2026-10-07)

Angles measured from the joint positions in each rigged GLB, about 20,000 vertices each after remesh, 24 joints.

| Rig | Upper arm below horizontal | Elbow bend | Forearm or hand vertices weighted to torso | Vertices shared by arm and torso | Vertices weighted to both legs |
|---|---|---|---|---|---|
| Image route A, `pose_mode` image | 55 to 56° | 23 to 24° | 0 | 2.5% | 10.5% |
| Image route B, A-pose words in the image prompt | 52 to 53° | 28 to 29° | 0 | 1.0% | 7.3% |
| Image route C, both | 53 to 55° | 19 to 23° | 0 | 2.0% | 12.6% |
| One-task route (textured Image to 3D with remesh) | 56° | 26° | 0 | clean | — |
| Text to 3D with `pose_mode` (for comparison) | 46 to 47° | 75° | 0 | 0.37% | — |

No image-route rig has a forearm or hand fused to the body, which is the usual failure when arms touch the body in the source image. Some overlap at the shoulders is normal. The leg overlap comes from the long apron: a long apron or skirt is weighted to both legs and stretches when the legs separate, so ask for clothing that ends above the knee or splits between the legs.

## A-pose or T-pose (tested 2026-11-11)

Three characters (the dwarf blacksmith, a knight with large rounded pauldrons, a slim pilot) went through the following pre-v2 workflow once in each pose: `gpt-image-2-5-flare` with `pose_mode` and `aspect_ratio: "3:4"`, Image to 3D on `meshy-t2.5` at 30,000 with `meshy-7` PBR and the matching `pose_mode`, and Rigging with `height_meters: 1.8`. The rigs were measured in Blender. "Shoulder stretch" is the 99th percentile of how much the edges around the shoulders stretch or squash against the bind pose, at the worst frame of the clip, as the absolute value of log(length / bind length). A higher value means more distortion.

| Rig | Upper arm below horizontal | Elbow bend | Vertices shared by arm and torso | Shoulder stretch, walk | Run | Jumping Jacks |
|---|---|---|---|---|---|---|
| Dwarf, T-pose | 17 to 18° | 17° | 8.6% | 0.85 | 1.03 | 1.18 |
| Dwarf, A-pose | 57 to 58° | 16 to 18° | 8.4% | 0.53 | 0.88 | 1.34 |
| Knight, T-pose | 25 to 26° | 19 to 23° | 9.7% | 0.53 | 0.71 | 0.85 |
| Knight, A-pose | 61 to 63° | 19 to 22° | 5.3% | 0.40 | 0.58 | 1.10 |
| Pilot, T-pose | 12 to 14° | 14 to 17° | 7.3% | 0.60 | 0.66 | not run |
| Pilot, A-pose | 64 to 66° | 18 to 19° | 3.7% | 0.35 | 0.54 | not run |
| Text to 3D `latest`, T-pose (textured) | 32 to 34° | 28 to 31° | 15.7% | 0.72 | 0.99 | not run |
| Text to 3D `meshy-t2.5`, T-pose (textured) | 24 to 25° | 22 to 25° | 6.3% | 0.66 | 0.81 | not run |

All eight rigs had 24 bones, no forearm or hand vertex weighted to the torso, and walking and running clips that played. Jumping Jacks is action 326 (3 credits), whose arms swing from the hips to overhead. In the walk and run the T-pose rigs stretched the shoulders more, and with the arms down the T-pose dwarf's shoulders bulged. In Jumping Jacks the A-pose rigs stretched more, and with the arms out the A-pose dwarf's shoulders pinched in. The `meshy-t2.5` Text to 3D model had small floating fragments at the wrists.

`skeleton_template: "mixamo"` and `"ue5_mannequin"` rigged the dwarf and the knight in both poses (8 of 8): 28 bones, an armature in meters, walking and running included, and the same arm angles as the default rig, so the template keeps the model's pose. These were checked in Blender, not imported into an engine. `include_fingers: true` rigged the dwarf and the pilot in both poses (4 of 4) with 38 finger bones. Each rig took 19 to 35 seconds.

## Not yet tested

These runs did not cover capes or held props, Smart Topology below 30,000 faces through Rigging, or a `texture_prompt` in step 2. The image supplied the color in those tests.
