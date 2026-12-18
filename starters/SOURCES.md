# Game models and previews

The models below were made with Meshy for these games. The game versions keep the geometry and use an embedded 1,024-pixel JPEG in place of the original 2,048-pixel PNG. The previews are screenshots of the playable builds. Cloudskip and Honeyshift share the same bee so either project can run on its own.

| Model | Used in |
| --- | --- |
| [Pip](games/pips-fuel-run/assets/pip.glb) and [rocket](games/pips-fuel-run/assets/rocket.glb) | [Pip’s Fuel Run](games/pips-fuel-run/) |
| [Hover car](games/sunset-slipstream/assets/hero.glb) | [Sunset Slipstream](games/sunset-slipstream/) |
| [Gardener](games/mosslight/assets/hero.glb) | [Mosslight](games/mosslight/) |
| [Patrol drone](games/pulse-patrol/assets/hero.glb) | [Pulse Patrol](games/pulse-patrol/) |
| [Postal rocket](games/orbit-post/assets/hero.glb) | [Orbit Post](games/orbit-post/) |
| [Bee](games/cloudskip/assets/hero.glb) and [the copy in Honeyshift](games/honeyshift/assets/hero.glb) | [Cloudskip](games/cloudskip/) and [Honeyshift](games/honeyshift/) |

[Model checksums](models.sha256) identify the exact GLBs in these projects. Verify them from the `starters` directory with `shasum -a 256 -c models.sha256` or `sha256sum -c models.sha256`.

## Code and fonts

The starter code uses the [cookbook MIT license](../LICENSE). Pip’s controls and loading code build on [recipe 13](../examples/13-image-to-threejs-character/). Each project includes a copy of the cookbook license and the applicable notices in `assets/`. Keep them with the source and any shared build.

- [Three.js](games/pips-fuel-run/assets/THREE-LICENSE.txt) is distributed under the MIT license.
- [Nunito](games/pips-fuel-run/assets/NUNITO-OFL.txt) and [Lilita One](games/pips-fuel-run/assets/LILITA-OFL.txt) use the SIL Open Font License 1.1. Sunset Slipstream and Pulse Patrol use only Nunito.
