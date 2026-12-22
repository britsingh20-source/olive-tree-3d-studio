# Mr. Vijaykumar — wardrobe (assumed bedroom)

Updated 2026-12-22 (Asia/Kolkata).

## Current state

Viewer built (version vb1): https://britsingh20-source.github.io/olive-tree-3d-studio/vijaykumar-bedroom/

`vib.skp` extracted fully: 68 vertices, 110 edges, 43 faces, 120 x 20 x 120 in, no components. The client name is assumed from the file name.

Confirmed: three tall wardrobe doors = 9021 Burgeon. Other fronts of the same source colour are assumed Burgeon. Inner sides of the open bay = 8008 Gothic Grey. Dark brown recess = open display shelves, Gothic Grey mica, small flower pots, concealed lights (shelf count assumed 3). Light brown side panel = door of a once-worn clothes cupboard: Gothic Grey outside, mirror inside the door, hooks inside. Side of the display = closed, Gothic Grey mica. Base in the bay = seat with a grey cushion; panel under it is fixed, Burgeon. Low front under the display = fixed panel, Burgeon. Behind the seat = window with curtain blinds. Two-door section inside (confirmed figure): rod at 78 in, shelf at 36 in with a drawer under it, bottom shelf at 15 in. Single-door section = only shelves (5 proposed). Loft fronts = side-opening doors, Burgeon. No handles anywhere.

**Colours swapped 2026-12-22 12:23 (overrides the colours above):** Gothic Grey = tall doors, loft, both fixed panels, end strips and outer sides. Burgeon = display, once-worn cupboard, seat-bay sides. Version vb2; the browser storage key moved to v2 so earlier saved finishes do not hide the swap.

**vb3 (2026-12-22 12:27):** room is exactly 10 ft wide; back wall and floor end at the unit, side walls touch both ends (a side wall hides when seen from outside). Room depth in front (78 in) is not from Bright.

**vb4 (12:38):** side walls removed; back wall and floor are exactly 10 ft wide; shelves and drawer shown in a light wood tone so they can be seen.

## Walkthrough video (2026-12-22)

Asked for an MP4 opening all doors and drawers. 54 s, 1080x1920, 30 fps, silent; not stored in the repo. Made with scripts/walkthrough-vijaykumar-bedroom/. The ceiling and longer floor are film-only, 10 ft wide.

## Implementation

- scripts/prepare-vijaykumar-bedroom-layout.py -> exact-layout.js (43 source faces; front on Z = 0, faces +Z).
- dist/vijaykumar-bedroom/model.js: 8 items, 11 actions (3 tall doors, drawer, 6 loft doors, cupboard door). studio.js/index.html adapted from dist/vijaykumar.

## Validation performed (2026-12-22)

- `node check-vijaykumar-bedroom.mjs`: passed (source faces exact, doors/display/cushion on source planes, confirmed counts and colours, all doors and the drawer open together without clashing, mirror faces the room).
- Local headless Chrome, SwiftShader software WebGL (not a real GPU), 1200x900/1000: first view, front view, all open, display and cupboard alone, reference colours, drag and resize (angle kept), tap selection, Gothic Grey on the wardrobe kept after reload, restore, lighting off, first ~45 s of the tour then stop. 390x844 touch: first and front views, no sideways scroll. Screenshots inspected.
- Live page (commit d39e6ab, Pages run 50993770899 succeeded), same headless setup at 1200x1000: first view and all doors open. Only a favicon 404.
- vb2 colour swap: source check passed; local headless Chrome 1200x1000 first, front, all-open and display views inspected.
- vb3: source check passed (side walls at 0 and 120 in); local headless Chrome 1200x1000 first, front, open and top views and 390x844 first view inspected.
- Not tested: a real phone or GPU, the full tour, pinch zoom, mica catalogue.

## Next action

Bright reviews the viewer. Open points are in design.json openQuestions.
