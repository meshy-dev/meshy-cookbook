# Evidence: texture prompts

These tests ran on 2026-10-07, when `latest` for Text to 3D selected Meshy 7.1. The initial texture stages painted untextured meshes with `enable_pbr: true`. The Retexture tests used a remeshed dwarf. The 512-pixel thumbnails allowed comparison of color and placement but limited assessment of fine scratches. Each variant ran once unless a count is given. The December API review adds no generation runs.

## Formula versus bare prompt (helmet texture stage, 10 credits each)

| Arm | Prompt | Result |
|---|---|---|
| Bare | "iron helmet" | Plain grey steel, light rust, rivets the same color as the shell |
| Formula | "Realistic medieval style. Dome and visor: dark hammered iron with fine scratches. Rivets: brass. Top ridge: polished steel. Cheek guards: dark iron with an engraved vine pattern along the edges. Moderate wear, light rust in the dents and around the rivets. Satin finish on the metal." | Brass rivets, dark iron, rust patches, engraved vine pattern |

Describing the strip by position is a suggested revision. The original test used “Top ridge”.

## What the detailed texture stages followed and missed

| Prompt asked for | Texture produced |
|---|---|
| Rivets: brass | Brass rivets |
| Top ridge: polished steel | Dark, same as the shell |
| Cheek guards: engraved vine pattern along the edges | Engraving beside the eye slit |
| Dome and visor: dark hammered iron | Dark blue-black metal; hammered texture not visible at thumbnail size |
| Face and hands: warm tan skin, rosy cheeks and nose | As asked |
| Beard and hair: grey with lighter streaks | As asked |
| Tunic: faded red wool with a visible weave | As asked |
| Apron, belt and boots: dark brown leather with scuffs and small burn marks on the apron | Belt and boots brown leather; apron charcoal grey |
| Stylized hand-painted style | Smooth 3D-render look |

Dwarf prompt: "Stylized hand-painted style. Face and hands: warm tan skin with rosy cheeks and nose. Beard and hair: grey with lighter streaks. Tunic: faded red wool with a visible weave. Apron, belt and boots: dark brown leather with scuffs and small burn marks on the apron. Moderate wear on the apron and boots. Matte skin and cloth, slight sheen on the leather."

## The apron: color words and damage words (Retexture on the remeshed dwarf, 10 credits each)

Only the apron slot changed between runs; the rest of the prompt was the dwarf prompt above with "Stylized game-art style" and the apron given its own slot.

| Apron slot | Apron color |
|---|---|
| Dark brown leather with scuffs and small burn marks | Charcoal grey |
| Dark brown leather with scuffs | Dark grey-brown |
| Brown leather | Muted grey-brown |
| Saddle-brown leather (3 runs) | Warm brown in all 3 |
| Saddle-brown leather with small burn marks | Warm brown, slightly redder |

Generic color words drifted toward grey, and "small burn marks" pushed "dark brown" to charcoal. A specific hue held in 4 of 4 runs, including the run with burn marks. The apron came out charcoal whether grouped with the belt and boots or given its own slot, so the grouping was not the cause.

## API v2 review, 2026-12-17

- [Retexture](https://docs.meshy.ai/en/api/v2/retexture) specifies one model source, one texture source, UV behavior and file requirements. It documents the N1 triangle limit and FBX preservation. Use `texture_model` with `texture_prompt`, `texture_image_url` or `multiview_image_urls`. Old Retexture field names such as `text_style_prompt` and `image_style_url` are invalid in v2.
- [Text to 3D](https://docs.meshy.ai/en/api/v2/text-to-3d) and [Image to 3D](https://docs.meshy.ai/en/api/v2/image-to-3d) allow up to 800 characters in `texture_prompt` and reject a simultaneous `texture_image_url`. [Multi-Image to 3D](https://docs.meshy.ai/en/api/v2/multi-image-to-3d) uses `texture_image_urls` for several texture views.
- [Models](https://docs.meshy.ai/en/api/v2/models) compares Meshy 7, N1 and 6 Lite. The [December changelog](https://docs.meshy.ai/en/api/changelog#dec-2026) confirms N1 support for native T3 Preview quads and FBX files with usable UVs. It also describes how Retexture handles the low-poly task ID from Meshy 7.5.
- [Pricing](https://docs.meshy.ai/en/api/pricing) lists 10 credits for 2K or 4K and 15 for 8K. [Deprecations](https://docs.meshy.ai/en/api/deprecations#model-status) covers the January 28, 2027 retirement of `meshy-6`. The v2 texture choices above do not include it.
- [Prompting best practices](https://docs.meshy.ai/en/webapp/guides/prompting) recommends a focused material palette. [AI Texturing](https://docs.meshy.ai/en/webapp/guides/3d-model/ai-texturing) covers material descriptions, PBR and troubleshooting.
