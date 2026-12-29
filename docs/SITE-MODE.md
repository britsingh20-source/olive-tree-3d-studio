# Site mode (/site/)

Live: https://britsingh20-source.github.io/olive-tree-3d-studio/site/

Bright asked (2026-12-29): on every site visit he says the measurements and the 3D must be made live. This page does that on his phone: speech (browser speech recognition, en-IN or ta-IN) or typing -> `dist/site/parse.js` -> room state -> `dist/site/model.js` redraws while he is still speaking.

Changed 2026-12-29 (Bright): not voice alone. One **Start** button opens the camera, records the video and listens together; the camera is on top and the 3D below. In the kitchen he names what goes where (cutlery, basket, oil pull-out, "here only shutters") and the units and shutter sizes are worked out. `dist/site/film.js` records.

- The camera does not measure. Every size comes from what he says or types.
- Video: canvas copy of the camera with captions (what he said, what was understood), room and time burnt in. Saved in IndexedDB on the phone every 3 s; Save/Share/Delete under List & share. No sound by default, because on many phones speech recognition and recording cannot share the mic; "Record sound also" is a choice under Sites.
- Kitchen sections (`PARTS`) run left to right as he faces the wall. A section without a width takes the balance; several share it equally. If the total was not said, it is the sum of the sections.
- Shutter count when not said: as near to 18 in as the width allows, pairs preferred (`autoCount`). A loft follows the wardrobe's count. Sizes are nominal: no gaps or edge banding deducted, so not a cutting list. Base shutter height is given only after skirting and granite thickness are said.
- Drawer counts for cutlery/drawers/thali/basket that were not said are only drawn, not measured facts.
- Lengths in inches; `null` = not measured. Unmeasured sizes use placeholder values only for drawing, are dashed/see-through, labelled "?" and listed as NOT MEASURED. Never copy placeholder values from `TYPES` into a client's design.json.
- Shutter splits, colours and positions along a wall that were not spoken are only for looks. "From left" is as you face that wall.
- Sites are saved in localStorage on that phone. Nothing is uploaded; this repo holds no site data. "Share 3D link" carries the data in the URL after `#s=`; "Share measurements" gives WhatsApp-ready text.
- To turn a visit into a client project: take the shared text or link, create the client record as usual, and use only measured values.
- Keep every phrase that was misheard on a real visit as a new case in `check-site.mjs`, then fix `parse.js`. Bump `?v=` in index.html, app.js imports and sw.js together.

## Phone and automatic measuring (2026-12-29)

- Bright uses an iPhone: give him Safari steps, not Chrome. He reported the camera option was not showing; cause not confirmed (most likely the older page was still cached, the button also only said "Start"). Now it says "Start camera", errors stay on screen with what to do, the service worker always asks the server for a new version, and voice starts inside the tap before the camera.
- He asked for automatic room and unit sizes from the camera. iPhone browsers have no WebXR AR (caniuse, checked 2026-12-29), so a web page cannot do it there. Apple RoomPlan needs a LiDAR iPhone Pro and a native app, and is centimetres off.
- Instead: **Measure** (`dist/site/measure.js`). One photo, 4 corners of a flat rectangle of known size on the same face, then two points. It shows a likely error, fills the size being asked for, and marks it "(photo)" until it is said or typed. The likely error covers marking only, not lens distortion. Estimate only; never use photo sizes for a cutting list.

## The conversation (2026-12-29)

Bright asked for an interactive model: he says "here is the wardrobe, 8.5 feet", it suggests door plans and what fits the balance, he answers, the 3D follows. `dist/site/advise.js`: `question(state)` is the next question with numbered choices, `answer()` matches spoken words to a choice, `choose()` applies it, `settle()` returns to unfinished items. Questions are read aloud (mic off meanwhile); can be turned off under Sites.

- Confirmed by Bright: 2 doors = 3 ft, 4 doors = 6 ft (`DOOR` = 18 in, replaces the earlier 21 in guess). His example: 8.5 ft = 4 doors (6 ft) + 2.5 ft for a dressing unit or a once-worn clothes box.
- Using 18 in for kitchens and lofts, the width ranges for balance units (`REST`), and quick sizes marked "usual" are Claude's suggestions, not confirmed. A quick size counts only after he picks it.
- Order: width, doors, balance unit, side, height, depth, loft. Kitchen: base unit size, then sections until the balance is used.
- He has an iPhone 17 and still wants the size itself taken automatically. Not possible from a web page there; he says or types the width.

## Panning the room (2026-12-29)

Bright put automatic measuring on hold. He points at a wall, says the unit and size, and pans over the whole room (wardrobe, TV unit, dressing unit, entrance panelling).

- `dist/site/pan.js` reads the phone's motion sensor (iPhone asks once, inside the Start tap). The direction he faces when he says the room name becomes the back wall; each quarter turn is the next wall. The wall button over the video, or saying "this is the left wall", corrects it. Without motion he names the wall.
- A unit goes on the wall faced when he began that sentence. Position along the wall is still in order from the left, not from where he points.
- The room scan is a picture strip painted while panning, saved as a JPG per room. It carries no sizes and does not detect furniture or windows.
- The same type with a full new size, once the earlier one is complete, is taken as one more unit; "change wardrobe ..." corrects.

## Opening the page (2026-12-29)

Bright reported "when I'm clicking, there is default, there is one model". There is no default model; the likely causes were his earlier test reopening from the phone, or an unmeasured unit drawn at a placeholder size with doors. Now the page asks "Start a new site" or "Continue", and a unit without a width is only an empty dashed outline. Not confirmed by him yet.

## Units on the real wall, by hand (2026-12-29)

Bright: no pointing at the floor line; he shows a blank wall, points with his hand, says "wardrobe, 4 feet with 7 feet height", and it must be drawn there.

- `hand.js`: MediaPipe hand tracking in the browser (files in dist/vendor/mediapipe, about 22 MB on first load, then cached). Index finger = pointer; thumb and finger together = carry a unit along the wall.
- `ar.js`: a new unit is centred where the finger meets the wall, while he is still speaking; without a visible hand, the middle of the picture. "Move it here" moves the current unit. A finger on the screen slides it: sideways along the wall, up/down for farther/nearer.
- The wall is assumed 9 ft away (`WALL`) until he slides a unit, so the drawn scale is only right after that; sizes are what he says. `LONG_FOV` (66 degrees) is assumed: tune it if units slide against the wall while turning.
- Follows turning, not walking: **I moved** places the units again.
- "here 1 TV unit" is a count, not 1 foot. The floor-marking version was removed.
- He reported sticking earlier (cause not confirmed): lighter camera, previews limited to 5 a second, spoken replies off by default on iPhone (**Voice** button), camera and microphone reopened if they go quiet.

## Pointing made exact (2026-12-29, version 10)

Bright pointed at the wall, said "it is 3 feet width and 2 feet height", and the mark came somewhere else. Causes, reproduced: a size without a unit name was taken as the room's size; every unit stood on the floor however high he pointed; and the place was worked out with the phone's angle at the end of the sentence.

- A size said while pointing makes an unnamed unit; the page then asks what it is.
- `Steady` (hand.js) keeps the moment the finger rested: picture, phone angle and fingertip together. The unit is centred on that point (floor units keep their base on the floor) and the picture freezes there. Nothing is pushed aside when he has pointed.
- While frozen: answer by voice, drag, **Bigger/Smaller** or pinch to fit the wall's scale (the said size stays), tap another place and say the next unit, **Share picture**. "Next wall" or **Live camera** goes on.
- A unit is drawn flat until its depth is known.
- The scale on the picture is a guess until he fits it once per wall. Real wall tracking would need an ARKit app or a paid App Clip service, and ARKit is known to struggle with blank walls without LiDAR.

## Claude as the designer (2026-12-29)

Bright's verdict on the rules-only page: nice, but it will not become an interactive model; Claude itself should watch and listen. `dist/site/brain.js` does that when the page runs as a Claude artifact: each time he speaks, the words, one camera picture, the measured state and the recent talk go to Claude, which answers with words, choices and commands run by parse.js. On the GitHub page the same happens once Bright saves his own Claude API key under Sites (`api()` in brain.js, Haiku 5.5). The key is kept only in that browser's localStorage, apart from the site data; never commit a key. Without a key the page uses the rules.
He said the private artifact version gave no reply on his phone; cause unknown, so the GitHub page is the one to continue with. Hand tracking is off in the artifact.

- Build: `python3 scripts/build-claude-site.py OUTDIR`, then publish those files to the private artifact "Site designer". It must declare camera, motion, speech, tts, ui and sample with images.
- Claude may not put a guessed size in a command. Every command form listed in RULES is run by check-site.mjs; add new forms in both places.
- Limits: camera, motion and mic do not open inside the Claude phone app, so use Safari signed in to claude.ai; in the app, Photo and Type still work. It sees single pictures, not continuous video. It uses Bright's Claude plan.

## Verified 2026-12-29

- `node check-site.mjs` passes (phrasing, units, Tamil/Tanglish words, corrections, walls, positions, over-size warnings).
- Local headless Chromium, SwiftShader (not a real GPU), 390x800 touch, with simulated speech results: bedroom and kitchen built live, front/fit, list, edit sheet, drag, reload, undo. Screenshots inspected.
- Same setup with Chromium's fake camera: filming, captions, kitchen sections, his bedroom sentence, stop, saved MP4 downloaded and its frames checked, section editing, camera refused. 
- Photo measuring: maths check on a simulated angled wall, and a drawn test photo marked in the browser (10 ft read as 10 ft with exact marks). No real photo yet.
- His 8.5 ft wardrobe conversation, simulated speech and simulated spoken questions, 393x720.
- Panning with simulated motion events: four walls, a unit on each, scan strip saved. The strip's picture joins could not be judged with the fake camera.
- Version 10: his exact sentence replayed with the hand photo in the middle of a blank wall, the hand leaving and the phone turning before the sentence ended: the 3 x 2 ft unit was drawn on the fingertip in the frozen picture. Also second unit by tap, Bigger, Share picture, back to live.
- Hand pointing: a photo of a pointing hand inside a simulated room video was found by the real MediaPipe model, and units were drawn at the fingertip while the words arrived; second unit, slide, "move it here", Claude by key with a stand-in answer, wrong key message. Not tested: pinch with a real hand, a real key.
- Claude page: with a stand-in for Claude's answers (pictures sent, commands run, failures shown). Claude's real answers inside the page not tested.
- Not tested: units on a real wall, motion sensor and scan strip on a real iPhone, spoken questions on a real iPhone, a real microphone and camera, recording with sound, a real phone or GPU, noise on site, iPhone, offline use, real Tamil recognition.
