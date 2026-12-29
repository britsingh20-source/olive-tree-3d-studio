# Draw mode (/draw/)

Live: https://britsingh20-source.github.io/olive-tree-3d-studio/draw/

Bright dropped the camera approach on 2026-12-29 ("this camera option is not working") and asked for this: type the room size (10 by 8), the floor appears, draw the slab with a pen, it asks what it is for, he says the length, depth and height, and it is built in 3D. Continue here; `/site/` (docs/SITE-MODE.md) stays as it was.

- `shape.js`: finger stroke -> rectangles. A box, one line, L, U, an L outline or an island. Drawn sizes settle on 3 inch steps and stick to walls. A single line has no depth, so depth is asked.
- `talk.js`: the questions. A drawn size is only "as drawn" until he says the size or taps Keep. Numbers without words are length, depth, height in that order. Parts of an L or U share height and type but each side has its own depth (Bright: often one side 2 ft and the other 18 in, in some houses 2 ft both); the corner stays closed, and a side drawn up to the far wall keeps reaching it.
- The length of an L part is measured from the other part, not from the wall corner. Not confirmed by Bright.
- Units, sections, door and shutter rules, 3D and the list come from `dist/site/` (parse.js, advise.js, model.js). Import them with one and the same `?v=` everywhere, or two copies load.
- Saved on the phone (last 30 floors). The 3D link carries the data after `#s=`.

## Kitchen basics (2026-12-29)

Bright: ask "What is this for?" as soon as the line is drawn, understand the kitchen basics first - base unit, L, T or single slab, wash basin placed on it. Work on kitchen basics before the rest.

- On finger lift the shape is named (straight, L, U, T, island) and "What is this for?" stands beside it and is spoken (Voice on/off).
- A line that touches an existing slab asks "Is this part of the same slab?"; Yes copies the height, asks the depth and closes the joint.
- Slab order: lengths, height, depth, wash basin (tap the place, or say "5 feet from left"), stove, then "kitchen basics are ready": units below, top units, draw another. Sections are asked only after "Units below the slab".
- Basin (24 x 18 in) and stove (28 x 20 in) sizes in `FIX`, and the 2 ft spacing note, are Claude's defaults, not confirmed. Stored as `fix:[{t,at}]`, centre from the slab part's left end. Both can be dragged with a finger at any time, in the plan or in 3D, also round the corner (Bright asked for this); the free slab on each side shows while moving, and a tap reopens the question. They are not yet tied to the sections below.

## Verified 2026-12-29

- `node check-draw.mjs` (strokes, his flow, L slab, corner) and `node check-site.mjs`.
- Headless Chromium, SwiftShader, 393x720 touch: 10 by 8 kitchen, slab drawn as a box, sizes, cutlery/basket/oil/shutters, top units, a tall unit as a line, L slab, list, 3D link opened elsewhere, earlier floors. Screenshots inspected.
- Kitchen basics, same setup: L slab, basin and stove by tapping, straight slab joined into a T by a second line, spoken questions (stand-in voice). Screenshots inspected.
- Dragging the basin round the corner in the plan and along the slab in 3D, undo, 18 in and 24 in sides: same setup.
- Not tested: a real phone, a real finger, a real microphone.
