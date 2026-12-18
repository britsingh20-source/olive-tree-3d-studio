# Nandanam, senior citizen homes — wall unit

Updated 2026-12-18 (Asia/Kolkata).

## Current state

Colour intake in progress. Viewer not built yet; dist/nandanam/ holds only reference textures, so the /nandanam/ page does not exist yet.

Confirmed so far:
- Blue centre panel (168 × 60 in) = laminate 8716 OMT Deepstar Brown Agate (centre panel only).
- Two brown strips (24 × 60 in each) = fixed wood-look fluted PVC panels (pvc_reference.jpg, same image as gsquare).
- Two side towers (48 × 24 × 132 in each) = cupboards with shutters; internals and finish pending.

## Source

Untitled (8).skp (SHA256 08ae7442d9e92f116c56d8350ea21f9cb6f87846c31a6d5d549eea341edeb2be, 216,400 bytes) from Bright's PC folder Downloads\nm. Parsed with the bundled read_skp.py (Python 3, Linux workspace): EXTRACTION_OK, 30 vertices, 50 edges, 21 root faces, inches, bounds 312 × 24 × 132 in, one omitted Ty (human figure). Geometry saved in customers/nandanam/source-geometry.json. Original SKP not committed.

Source colours: Ty_Blue2 (1 face), Ty_Brown2 (2 faces), 18 white/default faces forming the towers, base, loft and recess.

## Validation performed

Only the extraction checks above, plus matplotlib renders of the source faces for the question pictures. No viewer tests yet.

## Next action

Side towers: ask internals next, then shutter finish. Then base, then loft, each with only that section highlighted. Save each answer. Then build dist/nandanam/ from the dist/ratesh/ template with scripts/prepare-nandanam-layout.py and check-nandanam.mjs.
