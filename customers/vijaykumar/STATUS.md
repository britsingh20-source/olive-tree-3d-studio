# Mr. Vijaykumar — hall

Updated 2026-12-22 (Asia/Kolkata).

## Current state

Viewer built (version vk1): https://britsingh20-source.github.io/olive-tree-3d-studio/vijaykumar/

All 17 colour questions are answered; see design.json. In short:
- TV wall: cream marble-look panel, brown wood mica ledge and band, wood louvers above, low box with five wood mica doors (tinted grey glass in the middle one). LED under the ledge, behind the left edge and under the low box.
- Glass wall box: clear glass doors in brown wood mica frames, 2 glass shelves, no light.
- Arch: brown wood mica.
- Opposite wall: grass mat centre, wood louvers both sides, LED on both inner edges.

## Implementation

- scripts/prepare-vijaykumar-layout.py -> dist/vijaykumar/exact-layout.js (101 source faces; TV wall faces +Z, box/arch face -X, grass wall faces -Z).
- dist/vijaykumar/model.js: 8 items, 7 door actions. studio.js/index.html adapted from dist/gsquare. "TV wall" and "Grass wall" view buttons. A wall seen from behind is hidden in the full view (model.cull), so the grass wall appears when the room is rotated or with its button.

## Walkthrough video (2026-12-22)

Bright asked for a walkthrough: entrance, TV unit top to bottom, arch, display box, grass wall. Delivered as a 44 s, 1080x1920, 30 fps silent MP4 (not stored in the repo). Made with scripts/walkthrough-vijaykumar/. The entrance position, ceiling, tiled floor and the space beyond the arch are film-only context, not in the SKP. The camera passes the arch from inside the hall.

## Validation performed (2026-12-22)

- `node check-vijaykumar.mjs`: passed (source faces exact, built parts on their source planes, 5 + 2 doors open into the room without clashing, lights toggle, wall hiding).
- Local headless Chrome, SwiftShader software WebGL (not a real GPU): 1200x900 first view, TV wall, grass wall, all doors open, glass box and low box alone, reference colours, drag (angle kept, no selection), resize to 1050x850 (angle kept), tap on the low box, Ivory applied and kept after reload, restore, lighting off, first ~45 s of the tour then stop. 390x844 touch: page and grass wall button, no sideways scroll. Screenshots inspected.
- Live page (commit 9d5d7cc, Pages run 50976817073 succeeded), same headless setup: first view and TV wall at 1200x900, first view at 390x844 with the arch fully in frame. Only a favicon 404.
- Not tested: a real phone or GPU, the full tour to the end, pinch zoom, mica catalogue.

## Next action

Bright reviews the viewer. Open points are in design.json openQuestions.
