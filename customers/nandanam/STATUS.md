# Nandanam, senior citizen homes — wall unit

Updated 2026-12-18 (Asia/Kolkata).

## Current state

Viewer built: https://britsingh20-source.github.io/olive-tree-3d-studio/nandanam/ (dist/nandanam/, asset version nd10).

Confirmed:
- Blue centre panel (168 × 60 in) = laminate 8716 OMT Deepstar Brown Agate (centre panel only).
- Two brown strips (24 × 60 in each) = fixed wood-look fluted PVC panels (pvc_reference.jpg, same image as gsquare).
- Two side towers (48 × 24 × 132 in each) = cupboards with shutters.
- Centre panel mica can be changed in the viewer (Bright, 18 Dec 15:54): agate default, first palette swatch; full mica catalogue available; restore brings the agate back.
- 16:06: whole body (towers, base, loft, recess backing) in Bright's wood-grain mica (same photo as gsquare). No single-product view in this project (select() is disabled by NO_PRODUCT_VIEW in dist/nandanam/studio.js only; skill unchanged); tour button, product-view toggle and unit list hidden. A "Try a mica on the centre" strip under the full view applies CENTRE_OPTIONS (model.js) to the centre panel only. 16:13: Bright's 8 Skydecor catalogue screenshots → 23 centre options (dist/nandanam/centre-mica.js, textures/centre/), stepped with ‹ › or tapped; status shows "n of 24".
- Earlier: Bright asked for no further detail ("just proceed with the 3D"): body was white, no internals, shutters closed, base and loft plain.

## Implementation

- scripts/prepare-nandanam-layout.py → dist/nandanam/exact-layout.js (21 source faces, world X centred, front plane Z = 0).
- dist/nandanam/model.js: all boxes use world-scale 24 in UVs; the agate is a shared texture with repeat/offset so the photo still spans the panel exactly. 7 units (left/right tower, base, loft, agate panel, left/right fluted strip), 0 opening actions. Source faces kept under "Reference colours".
- dist/nandanam/studio.js + index.html copied from dist/gsquare (shared rathesh/studio.css, rathesh/tour.js, venki/compatibility.js, vendored Three.js). Text changed to "wall unit"; lighting and open/close buttons hidden (no lights or openings); default finish White matte; full-unit view angle softened and Front view is straight-on.
- Textures: deepstar-brown-agate-ref.jpg (original photo), deepstar-brown-agate-sheet.jpg (cropped/rotated), fluted-panel-ref.jpg, louver-slat.jpg.
- check-nandanam.mjs (source test).

## Validation performed (2026-12-18)

- `node check-nandanam.mjs`: passed (21 source faces exact, bounds 312 × 132 × 24 in, unit sizes/positions, agate and fluted placed exactly on the blue/brown source faces, 0 actions, no coplanar same-facing overlaps, reference toggle).
- Local http server + headless Google Chrome (Playwright), WebGL via ANGLE/SwiftShader (software GL, not a real GPU): desktop 1366×900 full view, Front view, a drag to the side (angle kept after release), resize to 1100×800 (angle kept, no reframe), Reference colours; mobile 390×844 full view. Only console messages were SwiftShader ReadPixels performance warnings and a favicon 404. Screenshots inspected visually.
- Not tested: tour playback, finish swatches/persistence after reload, selection taps, real phone/GPU.

### Mica change test (nd4, 2026-12-18)

- `node check-nandanam.mjs`: passed (now also checks the centre is finishable, agate is default, and the agate photo spans x −84..84, y 48..108 in exactly).
- Local headless Chrome, SwiftShader WebGL, 1366×900: Front view → tapped the centre panel → "Centre panel" selected, mica panel shown, agate listed first → applied Warm grey matte (panel changed) → reload (kept) → Restore original (agate back). Screenshots inspected.
- Live page (commit 73faa45, Pages deploy succeeded), same headless setup: tapped the centre panel → Mica catalogue loaded 306 samples → applied BROWN FIGURED ANIGRE (shown tiled at 24 in) → reload kept it → Restore original brought the agate back. Console: favicon 404 and THREE "texture marked for update but no image data" warnings while catalogue images load (same shared code as other viewers). Not tested on a real phone/GPU.

### Wood body / centre strip test (nd6, 2026-12-18)

- `node check-nandanam.mjs`: passed (adds wood-mica defaults, grain orientation flags, CENTRE_OPTIONS starts with the agate).
- Local headless Chrome (SwiftShader), 1366×900 and 390×844: tapping the centre panel kept FULL UNIT (no focus); strip shows the agate selected; wood body visible. Screenshots inspected.

### Centre options test (nd9, 2026-12-18)

- `node check-nandanam.mjs`: passed (24 options, every texture file exists, codes valid, SHG = gloss, each sample centred on the panel).
- Local headless Chrome (SwiftShader), 1366×1300: › stepped to options 2, 9, 11, 15, 21 (screenshots inspected), reload kept option 21, ‹ went to 20, Restore original returned to the agate (1 of 24). First version mirrored the samples (mirror-image patterns visible); changed to plain sheet repeat and re-inspected options 2, 11, 15.

### Grain change (nd10, 2026-12-18 16:26)

- Bright: wood grain must be vertical (base, loft and centre surround were horizontal). All units now use the vertical texture. `node check-nandanam.mjs` passed (asserts no horizontal defaults); local headless Chrome front view inspected.

## Next action

None pending. If Bright picks one, record it as the confirmed centre mica.
