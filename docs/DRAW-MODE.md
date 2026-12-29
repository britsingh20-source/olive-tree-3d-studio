# Draw mode (/draw/)

Live: https://britsingh20-source.github.io/olive-tree-3d-studio/draw/

Bright dropped the camera approach on 2026-12-29 ("this camera option is not working") and asked for this: type the room size (10 by 8), the floor appears, draw the slab with a pen, it asks what it is for, he says the length, depth and height, and it is built in 3D. Continue here; `/site/` (docs/SITE-MODE.md) stays as it was.

- `shape.js`: finger stroke -> rectangles. A box, one line, L, U, an L outline or an island. Drawn sizes settle on 3 inch steps and stick to walls. A single line has no depth, so depth is asked.
- `talk.js`: the questions. A drawn size is only "as drawn" until he says the size or taps Keep. Numbers without words are length, depth, height in that order. Parts of an L or U share depth, height and type; the corner stays closed.
- The length of an L part is measured from the other part, not from the wall corner. Not confirmed by Bright.
- Units, sections, door and shutter rules, 3D and the list come from `dist/site/` (parse.js, advise.js, model.js). Import them with one and the same `?v=` everywhere, or two copies load.
- Saved on the phone (last 30 floors). The 3D link carries the data after `#s=`.

## Verified 2026-12-29

- `node check-draw.mjs` (strokes, his flow, L slab, corner) and `node check-site.mjs`.
- Headless Chromium, SwiftShader, 393x720 touch: 10 by 8 kitchen, slab drawn as a box, sizes, cutlery/basket/oil/shutters, top units, a tall unit as a line, L slab, list, 3D link opened elsewhere, earlier floors. Screenshots inspected.
- Not tested: a real phone, a real finger, a real microphone.
