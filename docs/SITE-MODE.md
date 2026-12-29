# Site mode (/site/)

Live: https://britsingh20-source.github.io/olive-tree-3d-studio/site/

Bright asked (2026-12-29): on every site visit he says the measurements and the 3D must be made live. This page does that on his phone: speech (browser speech recognition, en-IN or ta-IN) or typing -> `dist/site/parse.js` -> room state -> `dist/site/model.js` redraws while he is still speaking.

- Lengths in inches; `null` = not measured. Unmeasured sizes use placeholder values only for drawing, are dashed/see-through, labelled "?" and listed as NOT MEASURED. Never copy placeholder values from `TYPES` into a client's design.json.
- Shutter splits, colours and positions along a wall that were not spoken are only for looks. "From left" is as you face that wall.
- Sites are saved in localStorage on that phone. Nothing is uploaded; this repo holds no site data. "Share 3D link" carries the data in the URL after `#s=`; "Share measurements" gives WhatsApp-ready text.
- To turn a visit into a client project: take the shared text or link, create the client record as usual, and use only measured values.
- Keep every phrase that was misheard on a real visit as a new case in `check-site.mjs`, then fix `parse.js`. Bump `?v=` in index.html, app.js imports and sw.js together.

## Verified 2026-12-29

- `node check-site.mjs` passes (phrasing, units, Tamil/Tanglish words, corrections, walls, positions, over-size warnings).
- Local headless Chromium, SwiftShader (not a real GPU), 390x800 touch, with simulated speech results: bedroom and kitchen built live, front/fit, list, edit sheet, drag, reload, undo. Screenshots inspected.
- Not tested: a real microphone, a real phone or GPU, noise on site, iPhone, offline use, real Tamil recognition.
