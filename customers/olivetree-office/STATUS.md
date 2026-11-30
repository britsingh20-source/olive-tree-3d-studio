# Olivetree Interiors — own office

Updated 2026-11-30 (Asia/Kolkata).

## Current state

Colour intake started. Viewer not built yet; the /olivetree-office/ route does not exist yet.

## Source

office.skp (SHA256 6c215f5a3d8fa9a193dc49fd0f947657e14de4e9555cebce60dbec4391a3e5e4, 211,099 bytes) from Bright's PC folder Downloads\office. Parsed with the bundled read_skp.py (Python 3, Linux workspace): EXTRACTION_OK, 222 vertices, 342 edges, 121 root faces, inches, bounds 228 × 120 × 120.45 in, no omitted instances. Geometry saved in customers/olivetree-office/source-geometry.json. Original SKP not committed.

13 named source colours plus 77 white/default faces (room shell and outline boxes). Cabinetry sits at the x≈385–463 end: a wall unit with shelves, a desk, and two tall green strips.

## Validation performed

Only the extraction checks above, plus matplotlib renders of the source faces to make the colour-question pictures. No viewer tests yet.

## Next action

Ask Bright what each source colour is, one at a time, with only that colour highlighted. Save each answer in design.json. Then build dist/olivetree-office/ from the dist/ratesh/ template.
