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

## One highlighted place at a time (29 Dec 2026)

Bright: on an L slab he could not tell what "from left" meant, so the question must point at the place. Every question about a slab side or a place on it now carries `mark` (`{id,a,b}`, inches along the unit): the app paints that stretch orange, a finger points at it, and the bubble asks "For this 3' 0", what should be placed?".

- `dist/draw/stretch.js` splits each slab into places: below the basin, below the stove, the corner covered by another side, and the spaces between. Top units also get a place above the stove.
- Sections in draw mode store their own place (`x`). The camera turns to the side being asked about.
- A pull-out, basket or drawer asks how much of the place it takes; the rest is asked next. A stated size larger than the place may grow into free space beside it, including below the basin; beyond that it says how much is free.
- Gaps under 6 in left after a unit become a closed panel.
- Tapping a finished section highlights it and offers Change or Keep.

Checked: `node check-draw.mjs` (85 passed), `node check-site.mjs` (202 passed), and a headless 393x720 browser run. Not tested on a real iPhone or with a real microphone.

## Olivetree's own kitchen system (29 Dec 2026)

Measurements and rules Bright gave for units below the slab:

| Unit | Width |
|---|---|
| Cutlery + thali, one tandem of 2 boxes (3 when needed) | 2' 0" |
| Oil pull-out, beside the tandem | 1' 0" (3' 0" together) |
| Open wicker basket, 2 or 3 baskets | 2' 0" |
| S corner door | 1' 6", plus a dummy of 2" = about 20" |
| Balance | shutters of 3' 0" or 1' 6" |

- **Order:** planned outward from the wash basin, along the whole slab and round the corner. The stove does not divide the units below. First the tandem and oil, then the wicker basket, then the balance. A slab without the basin is planned outward from the corner.
- **Wash basin:** only shutters below it, placed automatically (`s:1`). They follow the basin; a unit it now stands over is removed and that place is asked again. Less than 1' 6" between the basin and a wall, corner or slab end joins the basin shutters.
- **S corner:** section type `scorner` with `dw` (door), `dm` (dummy) and `side`. The S trays come out of the corner through the door. Drawn open with a see-through door.
- **Dummy:** 2" on both sides of a corner. On the other slab it is placed automatically (`s:2`).
- **Our usual system:** one tap fills every free place this way. Leftovers under 9" become a closed panel.

Limit: the S corner door is offered only on the slab that runs into the corner, and only when the 20" beside the corner is free of basin shutters.

Checked: `node check-draw.mjs` (102 passed), `node check-site.mjs` (202 passed), and a headless 393x720 browser run. Not tested on a real iPhone or with a real microphone.

## Side heights, masala boxes, loft, tall, crockery and fridge (29 Dec 2026)

- **Slab height:** asked for every side of an L, T or U, like the depth. "Same as before" and "All sides" are one tap. An island or a joined piece is asked separately. After a dishwasher is placed, the slab height of that side is asked again.
- **Top units:** masala boxes added (section `masala`, asks its width). No top units are made above an island.
- **Loft:** the concrete slab already exists, so only shutters go on it (`rc:1`, `cover:true`). Per wall: is there a loft slab, and what length. Then, once for all: slab depth, height from the floor to the top of the slab, shutter height up to the ceiling. The second loft starts where the first one ends in the corner. Walls still waiting are in `room.loftq`.
- **Tall unit, crockery, fridge space:** tap the place on the floor, tap a wall button, or draw it. The app shows how much is free, then asks width, height and depth. The unit stands against the end that was tapped (`fs`).
- **Order offered:** units below, top units, loft, tall unit, crockery, fridge.
- **3D sizes:** only the unit being worked on shows its sizes; tap another unit to see its sizes.

Not decided with Bright yet: inside fittings of the tall and crockery units (now plain shutters), and usual masala box width.

Checked: `node check-draw.mjs` (129 passed), `node check-site.mjs` (202 passed), and a headless 393x720 browser run. Not tested on a real iPhone or with a real microphone.

## Cover the piece up to the wall (29 Dec 2026)

Bright's picture showed the slab, basin shutters and top unit stopping short of the left wall. When a slab end is less than 2 ft from the wall and nothing stands there, the app highlights the piece and asks to cover it. "Yes" extends the slab, the shutters below and the top unit above; the basin, stove and other units stay where they are. This also works on kitchens saved earlier. "Leave it open" is remembered (`k.gapl`, `k.gapr`); saying "extend the shutter to the wall" later still works.

Checked: `node check-draw.mjs` (146 passed), `node check-site.mjs` (202 passed), and a headless 393x720 browser run that reopened a saved kitchen. Not tested on a real iPhone.

## Projects (29 Dec 2026)

- One project is one home. It holds separate rooms (kitchen, dining, hall, bedrooms), each marked Working or Finished. Rooms made earlier can be brought in. Saved in `olive-draw-projects-v1`; each room keeps `proj`, `made`, `ok`.
- Project rooms are never dropped by the 30-drawing limit, which now applies only to rooms without a project.
- **Share this project** gives one link (`#p=`, compressed) that carries every room. This is how the measurements reach Claude, because they are saved only on the phone. Opening it on another phone makes a copy.
- **Purpose (Bright):** finish each area, place the areas together as the house, then ask Claude for a 3D walkthrough video. The live 3D is a working model for him. Customers get the finished video, not the interactive model.

Next: placing the finished rooms on one house plan with doors between them, then the walkthrough video with finished materials and lighting. Neither is built yet.

Checked: `node check-draw.mjs` (151 passed), `node check-site.mjs` (202 passed), and a headless 393x720 browser run of the project screens, including the project link. Not tested on a real iPhone.

## House plan (29 Dec 2026)

Bright: place the hall, then dining, then kitchen, as one structure. In a project, **Arrange the rooms** opens the plan (`house.js`; rules in `plan.js`).

- Choose the first room near the main door. For each next room, tap a + beside a placed room. Slide with the finger; it locks to walls and corners, and a room dropped over another moves beside it. **Turn** rotates it 90°.
- Mark a door by tapping the wall. Width 2' 6" to 4' 0", or **Fully open** between two rooms. A door cuts the wall of both rooms.
- **3D view** shows the whole house with its units and low walls. Saved in the project as `plan`; the project link carries it.
- Assumption: 4.5" is drawn between rooms. Room sizes are inside sizes. Real wall thickness is not asked.

Next: the walkthrough video, with real finishes and lighting.

Checked: `node check-draw.mjs` (187 passed), `node check-site.mjs` (202 passed), and a headless 393x720 browser run with four sample rooms. Not tested on a real iPhone.

## Partition wall (29 Dec 2026)

Type `partition`. The button is offered at every question in every room, and "add partition wall" works by voice. Draw the line, then it asks length (as drawn or said), thickness (4.5 or 9 inch) and height (2' 6" to 7' 0", or up to the ceiling when that is known). A wall drawn close to a slab or tall unit stands against it. Afterwards the app returns to the question he was on. It is not counted in sq.ft and shows in the house plan and house 3D.

Checked: `node check-draw.mjs` (205 passed), `node check-site.mjs` (202 passed), and a headless 393x720 browser run. Not tested on a real iPhone.

## Quotation from the project (29 Dec 2026)

- **Quotation** in a project lists every unit room by room with size, sq.ft and Option A (plywood) / Option B (prelam). `quote.js` turns units into lines, `quote-view.js` is the screen.
- **No rate or billing factor is in this repo.** The site is public. They arrive once through a private link (`#r=`), stay in the phone's storage (`olive-draw-rates-v1`), and are never put in the project link.
- Box units are charged on panel area, so their sq.ft is an estimate marked **check** until he confirms or corrects it. The correction is kept with the project (`quote`) and asked again if the size changes. Shutter-only items are charged on the front area.
- Below the wash basin is charged as shutters only. Dishwasher and chimney widths are left out. A concrete loft is shutters only. Fridge space, partition walls, doors and windows are listed as not charged.
- **Bedroom loft:** after a wardrobe it asks if the concrete slab is already there. Yes: only shutters, wall to wall. No: full loft box above the wardrobe. "Loft shutters" is offered in every room.
- The customer PDF is made by Claude from the project link with the quotation skill.

Base units are charged on the full clear height below the slab (corrected 30 Dec, see below).

Checked: `node check-draw.mjs` (221 passed), `node check-site.mjs` (202 passed), and a headless 393x720 browser run with a sample home. Not tested on a real iPhone.

## Move (30 Dec 2026)

**Move** in the toolbar: tap a unit and slide it, in the plan or in 3D (`move.js`). The free length on each side is drawn beside it. The orange one is the active side: typing or saying "2 feet" sets it exactly; **Other side**, **Touch here** and **Middle** are one tap. Units lock to neighbours and corners and never go through each other. A wall unit can be taken to another wall; a partition or island moves both ways. A top unit, basin, stove or loft goes with the unit that carries it. A slab joined at a corner does not move. The question he was on is kept.

Checked: `node check-draw.mjs` (244 passed), `node check-site.mjs` (202 passed), and a headless 393x720 browser run. Not tested on a real iPhone.

## TV wall (30 Dec 2026)

Bright's design, floor to ceiling (`tv.js`). The first version, louver on the panel itself, was wrong and is removed.

| Part | Size |
|---|---|
| Gap above the floor (skirting) | 4" |
| Base box, as wide as the TV unit | 1' 0" high, 1' 4" deep |
| Wood panelling | from the box up to the lintel |
| Ledge | 10" below the lintel, 1" thick, 9" out from the wall |
| Between the ledge and the lintel | 9", same mica as the TV panelling |
| PVC louver or header panel | from the lintel to the ceiling, about 3' 0" |
| Side display boxes, in some | beside the panelling, inside the TV width |

It asks width, lintel height, display boxes, louver or header, and its height. Parts are separate items (`rp`, `on` the base box), are rebuilt when a size changes, and move together. A TV unit made earlier is offered this design once.

Bright corrected the ledge place on 30 Dec; saved TV walls take it when the page opens. With display boxes, the piece above the ledge is its own part (`band`) across the full width. Assumptions to confirm: the ledge comes out 9"; display boxes are 12" deep and stop under the ledge.

## Mica (30 Dec 2026)

**Switched off the same day.** Bright: no need to ask mica while drawing; finishes are chosen when the 3D video is made. `state.mica` is 0 in the app. Mica already chosen is kept. What follows describes the code that remains.

When a unit is finished the app asks its mica (`mica.js`): "Same" as one already used, 15 general colours, or a typed brand and number. Every part of the TV wall is asked separately; both sides of a kitchen slab together. The colour shows in 3D; colour and number go into the list and the quotation. The colours are not a brand's catalogue. The question is on only in the app (`state.mica`), so rule tests run without it.

Checked: `node check-draw.mjs` (266 passed), `node check-site.mjs` (202 passed), and a headless 393x720 browser run. Not tested on a real iPhone.

## Height below the slab (30 Dec 2026)

Bright: 2' 6" is the base clearance; the slab, about 4 to 5 inches, comes above it. The app had treated his 2' 6" as the slab top and charged 2' 2". Now `h` of a base unit is the clear height below the slab and `sl` is the slab thickness on top (4", or say "slab thickness 5 inches"). The question is "Height below the slab?", per side. 3D, top view and tap positions use both; the quotation and list use only the clear height.

Saved kitchens are read once by `clearHeight`: a height of 2' 8" or more was the slab top, so 4" is taken off; a smaller one is kept as the clear height.

Checked: `node check-draw.mjs` (272 passed), `node check-site.mjs` (202 passed), and a headless 393x720 browser run. Not tested on a real iPhone.

## Customised kitchens: his choice comes first (30 Dec 2026)

Bright said "S corner" for a 2' 2" place beside a corner that already had one, and the app refused. Now an S corner is taken in the place being asked: 1' 6" door and dummy, at the end nearest the corner (`own:1` on the section, so the corner rules do not remove it). It is also a button for every place of 1' 3" or more. If a normal corner place is still free, saying "S corner" uses that first. Other units are accepted in a corner too: they stand in the part that can open and the hidden part is closed.

Checked: `node check-draw.mjs` (279 passed), `node check-site.mjs` (202 passed), and a headless 393x720 browser run of his U-shaped case. Not tested on a real iPhone.

## Joints between slabs (30 Dec 2026)

- **2" dummy on both sides of every joint**, also where slabs have different heights or there is no room for the S corner door. The hidden piece behind the other slab is closed by itself with that dummy and is no longer asked.
- **Slabs never lie over each other** (`noOverlap` in `stretch.js`): one ends at the front of the other. The higher slab gives way; at equal height, the later one. Units that stood in the overlapping piece are shortened or removed. This runs after every change and when a saved kitchen opens, so the overlapping length is no longer charged twice.

Checked: `node check-draw.mjs` (287 passed), `node check-site.mjs` (202 passed), and a headless 393x720 browser run of a U kitchen with a higher third slab. Not tested on a real iPhone.

## The joint reads as one piece (30 Dec 2026)

Bright saw a second strip beside the 2" dummy on the wash basin side. Causes: doors were drawn 1.7" inside the slab edge, an outline of the measured box crossed the strip, and the gap between doors was light. In drawn kitchens (`sl` set) the doors are now in line with the slab edge, the outline is not drawn, and door gaps are thin dark lines. A closed piece under 9" beside shutters joins the doors (`oneDoor`); the corner dummies stay. No measured size changes from the drawing correction.

Checked: `node check-draw.mjs` (288 passed), `node check-site.mjs` (202 passed), and a render from the angle of his screenshot. Not tested on a real iPhone.

## Exactly one dummy per side (30 Dec 2026)

- A corner place used without the S corner (shutters, closed panel, any unit) always ends at the 2" dummy; the dummy and the hidden part behind the other slab are one automatic closed piece (`s:2`).
- A customised S corner beside a corner dummy has no dummy of its own (`dm:0`); its door comes up to the corner dummy and may be wider than 1' 6" (up to 2' 2").
- Saved kitchens are corrected when they open.

Checked: `node check-draw.mjs` (292 passed), `node check-site.mjs` (202 passed), and a render from the angle of his screenshot. Not tested on a real iPhone.

## The corner is a normal place (30 Dec 2026)

Bright: the corner asked only for an S corner; he wanted cutlery, thali and oil pull-out there, 3 ft from the corner, with the balance going to the other units.

- The part hidden behind the other slab and the 2" dummy are closed automatically on every corner (`s:2`), before anything is chosen. Zones no longer reserve an 18" S corner door.
- The place beside the corner ("Beside this corner, 3' 0"") takes any unit. S corner is one of the choices. Widths run from the corner outward; the rest is asked next.
- "Our usual system" still puts the S corner on the side with the hidden part.
- Saved S corners keep their door; the hidden part becomes the automatic closed piece.

Checked: `node check-draw.mjs` (306 passed), `node check-site.mjs` (202 passed), and one tap-through in a phone-size headless browser. Not tested on a real iPhone.

## Oil pull-out: left or right is always asked (30 Dec 2026)

- Whenever an oil pull-out comes beside a cutlery + thali unit (button, voice or "Our usual system"), it is placed and then asked: left or right side of cutlery + thali (`os:1` on the part until answered; left and right as seen facing the unit). Saying the side in the same sentence skips the question.
- Tapping either unit later offers "Oil on the left/right".

Checked: `node check-draw.mjs` (321 passed), `node check-site.mjs` (202 passed), and one tap-through in a phone-size headless browser. Not tested on a real iPhone.

## Walls are optional (30 Dec 2026)

- Bright: an open kitchen has no walls (one slab is an island facing the dining), so only the units matter. In 3D a wall is now shown only behind something that hangs on it (top unit, loft, TV wall). `r.wl` = `all` or `none` overrides this: "Show walls / Hide walls" button at the bottom left, or by voice ("remove the walls", "open kitchen", "show the walls").
- House plan: after tapping a wall there is "No wall here", which opens that whole side (`noWall`).

Checked: `node check-draw.mjs` (324 passed), `node check-site.mjs` (202 passed), and the room button and typed words in a phone-size headless browser. "No wall here" was checked only in the Node test. Not tested on a real iPhone.

## Top boxes: free space above the slab, and own height for a box (30 Dec 2026)

- Bright: the clearance between slab and top boxes is 25 or 30 inches depending on the kitchen, but a corner box needs no free space, so its height must be adjustable.
- After height and depth, "Free space from the slab to the top boxes?" is asked (`gp` on the top unit, one level line, from the higher slab). Before this the 3D used an assumed 57" from the floor.
- A box in the corner is then asked its own free space: same as the others, down to the slab, 6/12/18 or any size; "box height 4 feet" also works. Any other box: tap it, "Height of this box". Stored as `gp` and `dn` on the part; its top stays in line.
- Quotation charges such a box as its own line with its own height.

Checked: `node check-draw.mjs` (335 draw checks passed), `node check-site.mjs` (202 passed), and one tap-through in a phone-size headless browser. Not tested on a real iPhone.

## Moving the whole floor on the screen (30 Dec 2026)

- "Slide" (bottom right, on/off): one finger slides the whole view and does not grab units or the basin. In the top view, and beside the units in Move mode, one finger slides without it. Two fingers still zoom and slide.
- "Fit": brings the whole room back into the screen from the present side. Also by voice: "fit", "full floor". Both are hidden while the pen is on.

Checked: `node check-draw.mjs` (335 passed), `node check-site.mjs` (202 passed), and simulated finger touches in a phone-size headless browser (turn, slide, fit, Move mode, top view). Not tested on a real iPhone.

## Rice basket (30 Dec 2026)

- New unit below the slab, 2 ft wide unless he says another size (`rice`). Drawn as one deep pull-out front with a handle; this look is an assumption. Not part of "Our usual system".

Checked: `node check-draw.mjs` (345 passed), `node check-site.mjs` (202 passed), and one tap and reload in a phone-size headless browser. Not tested on a real iPhone.

## Pull-out sizes (30 Dec 2026)

- Pan pull-out: 1 ft (`pan`, new unit). Oil pull-out: 10 inches to 1 ft; in a 34 to 36 inch place the oil gives way first and cutlery + thali keeps 2 ft. Rice basket: 2 ft or 18 inches, asked when both fit; 18 inches by itself in a shorter place.
- Tap an oil pull-out or rice basket to switch its size ("Make it 10 inches"). The nearest shutters or drawers on that stretch take or give the difference, else the free place beside it.

Checked: `node check-draw.mjs` (360 passed), `node check-site.mjs` (202 passed), and one tap-through in a phone-size headless browser. Not tested on a real iPhone.

## Nothing goes past the floor (30 Dec 2026)

- The pen line stops at the floor edge. After every answer `inside()` keeps each unit on the floor: it slides back in when it fits, and only a unit longer or deeper than the floor ends at the edge, with a message giving both sizes. It is never cut silently.
- "room 14 by 8" at any question corrects the floor size; units keep their corner and an L still reaches the far wall.

Checked: `node check-draw.mjs` (386 passed), `node check-site.mjs` (202 passed), and drawing past the edge plus a 14 ft length in a 10 ft room in a phone-size headless browser. Not tested on a real iPhone.

## Display box, glass shutters and concealed lights (30 Dec 2026)

- Bright: the top boxes stop where a raised (42 inch) island begins, which leaves an empty end. `sideGap` asks to fill it: display box with glass shutters (`glass`, as wide as the island is deep), ordinary shutters, or leave it open. The display box is also in the list of top units. A slab at least 7 inches higher than the others gets no top boxes over itself.
- Masala boxes and display boxes have glass shutters with a concealed light inside. Every top box has a concealed LED strip below it, except a chimney and a box standing on the slab.
- Quotation: the display box is its own line (`kglass`, no rate yet). The LED length is listed under fittings and is not charged.

Checked: `node check-draw.mjs` (397 passed), `node check-site.mjs` (202 passed), and one tap-through and a render of a similar kitchen in a headless browser. Not tested on a real iPhone.

## Equal doors in the top boxes (30 Dec 2026)

- Bright: after the 2 ft display box, the shutters above the wash basin were a pair and a single narrow door. Shutters standing side by side in the top boxes are now one run with equal doors (`evenTop`), counted from the display box. A box with its own height and the hidden corner stay apart. Tap the run to choose another number of doors.
- Top boxes now end where the slab ends; before, a side starting at a corner stopped short by the difference in depth (12"). Saved kitchens are corrected on opening (`longTops`).
- When the top boxes run over a raised slab, the display box is offered there too.

Checked: `node check-draw.mjs` (408 passed), `node check-site.mjs` (202 passed), and one tap-through and a render of a similar kitchen in a headless browser. Not tested on a real iPhone.

## Single shutter (30 Dec 2026)

- New choice below the slab and in the top boxes: one door of 18 inches (`shutters` with `one:1`, `n:1`). It then asks "handle on the left or right side?", because that decides the way it opens: handle left opens to the right, handle right opens to the left (`hd`). The same question comes when any shutters are changed to one door. In a place under 24 inches the single shutter takes the whole place.
- A single shutter is not joined to the equal doors beside it. Tap any one-door unit, glass included, to change the handle side.

Checked: `node check-draw.mjs` (423 passed), `node check-site.mjs` (202 passed), one tap-through and a close render of the handles in a headless browser. Not tested on a real iPhone.

## The box above a raised slab is as wide as that slab (30 Dec 2026)

- Bright: a 1 ft shutter stood above a 42 inch slab that is 2 ft (or 1.5 ft) deep. The end box (`eb:1`) is now always exactly the slab's depth, glass or shutters by choice, and follows when that depth changes. The question also comes when a plate rack or masala box stands beside it; before, only plain shutters were recognised.
- The rest is shared from this box outward (`endFit`): plain shutters give way first, then plate rack and open boxes (not under 15"), masala boxes last (not under 12"). A chimney or a box with its own height never moves.
- A room opens without any unit selected.

Checked: `node check-draw.mjs` (438 passed), `node check-site.mjs` (202 passed), one tap-through and a render of his arrangement in a headless browser. Not tested on a real iPhone.

## Chimney 90 cm or 70 cm (30 Dec 2026)

- Bright: chimneys are 90 cm (most kitchens) or 70 cm. Above the stove there are two choices; "chimney" alone means 90 cm. The place kept is 3 ft for 90 cm and 2 ft 4 in for 70 cm (rounded up so that it goes in; assumption), centred on the stove. Units already beside it give way, and a strip under 9" joins its neighbour. It moves with the stove. Tap it to switch the size.
- Drawn as a hood with a duct, without a box around it.

Checked: `node check-draw.mjs` (453 passed), `node check-site.mjs` (202 passed), one tap-through and a render in a headless browser. Not tested on a real iPhone.

## Turning the floor (30 Dec 2026)

- "Turn" (bottom right; top right while the pen is on): the whole floor goes round on the screen, 45 degrees a tap in 3D and a quarter turn in the top view. Only the view turns; sizes, walls and left/right of units stay. It switches Slide off, so one finger turns the 3D again. By voice: "rotate the floor", "turn the floor left".

Checked: `node check-draw.mjs` (453 passed), `node check-site.mjs` (202 passed), and simulated finger touches in a phone-size headless browser, including drawing on a turned floor. Not tested on a real iPhone.

## Each slab by itself (30 Dec 2026)

- Bright: every slab must be selectable by itself, and its size reducible also after 2 or 3 units are placed. Tap the top or edge of a slab (in the top view, anywhere on it): "This slab: length, depth, height. What to change?" (`slab.js`, `state.slab`). Also "Change a slab size" in the list and by voice ("reduce the slab size", then "reduce 1 foot", "8 feet", "depth 18 inches", "cut on the left"). A tap on a unit below still changes the unit.
- Length: the free end is cut; when both or neither end meets another slab he is asked left or right. Plain shutters give way first, then drawers and open units down to a least width; tandem and wicker keep 2 ft. A unit that cannot fit is named and removed only after "Yes". The wash basin, stove and chimney are never cut: he is told the least length. Top boxes that end at the same place are cut too.
- Depth and height change only that slab. The bin deletes only the selected slab with its top boxes; without a selected slab it still deletes the whole L or U.

Checked: `node check-draw.mjs` (6259 passed, including 154 slab cuts on four kitchen shapes), `node check-site.mjs` (202 passed), and simulated finger taps in a phone-size headless browser. Not tested on a real iPhone.

## Deleting one box, pantry unit, box unit (30 Dec 2026)

- Bright: deleting a box or a single door in the top unit deleted the whole top unit. The bin now takes only the box that is chosen or being asked about (`bin`, `deletePart`). Doors side by side are one run, so he is asked: only this door, this box of 2 doors, or all; the other doors keep their width. A whole run of slabs or top boxes goes only after "This side only" or "All sides". The empty place is asked next, with "Keep it empty" (`none`: nothing drawn, no light, not charged).
- Pantry unit (`pantry`, old kitchens): only shelves, no shutters; the number of shelves is asked. "Pantry" used to mean a tall unit.
- Box unit (`boxunit`), stands near the pantry: open box below, closed box on top. The height of the open box is asked; the place beside the pantry is offered first. No usual sizes given by him yet.
- Quotation lines `pantry` and `boxunit` have no rate yet.

Checked: `node check-draw.mjs` (6300 passed), `node check-site.mjs` (202 passed), and one tap-through and a render in a headless browser. Not tested on a real iPhone.

## Every top box is a separate box (30 Dec 2026)

- Bright: the whole top unit was treated as one box. A stretch of shutters keeps equal doors but is now made of separate boxes of 2 doors, one of a single door when the count is odd (`ev:1`). Each can be tapped, changed, given its own height or doors (`fx:1`), or deleted; the others do not change. Long base shutters are split the same way (not below the wash basin). Saved kitchens are split on opening.
- "Tap what you want to delete": while the bin asks, one tap deletes that box, slab, unit or shape (`binTap`). This replaces the door question of the last version for boxes of 1 or 2 doors.

Checked: `node check-draw.mjs` (6753 passed), `node check-site.mjs` (202 passed), and simulated taps in a phone-size headless browser. Not tested on a real iPhone.

## Add button and wall box (30 Dec 2026)

- Bright: there should be an option at the side for adding a box, and marking with the pen should ask what to add. "+ Add" (right side, hidden while the pen is on) asks "What do you want to add?" (`add.js`, `state.add`); a marked shape now asks "What do you want to add here?". By voice: "add", "add a wall box".
- Wall box (`wallbox`), two types (`vt`): `c` closed shutters; `o` 1 ft open below with a 2 ft closed box above (`oh:12`, 3 ft in all). Then width, height (type c), depth and the free space above the slab, or the height from the floor where there is no slab. Its top can be put in line with the other boxes. LED strip below, as for every top box.
- The second type is also a choice for one place in the top boxes (`lowopen`): that box comes 1 ft lower.
- Quotation: charged with the kitchen boxes for the full height, the open part included (to be confirmed by him).

Checked: `node check-draw.mjs`, `node check-site.mjs` (202 passed), and one tap-through and a render in a headless browser. Not tested on a real iPhone.

## A finger only turns the view (30 Dec 2026)

- Bright: when he tried to rotate, everything moved. The wash basin and stove could always be dragged, and in Move mode any unit under the finger moved. Now one finger turns the 3D (slides in the top view). The basin or stove moves only while it is being asked (tap it first); a unit moves only after Move and a tap on that unit; other places still turn the view. A second finger lets go, so a pinch moves nothing.
- The stove and basin are found at the height of their own slab, not of the highest one, and not through what stands in front.

Checked: `node check-draw.mjs` (6785 passed), `node check-site.mjs` (202 passed), and simulated finger drags on every kind of thing in a phone-size headless browser. Not tested on a real iPhone.

## Version 51 - turn a unit, and the open box on the slab (31 Dec 2026)

Asked: "The wall unit is placed on the wall only, I can't rotate it" and "open boxes without shutters that fill the 25-inch gap, for kettle, mixie".

- **Turn this unit** (`turnUnit` in `move.js`): the unit faces the next side. It stays as near as possible to its place, its back goes to a wall when one is close, and it never goes into another unit at the same height or out of the room. If there is no place it says so. Offered first in the "what next" list, in every wall box question, in Move, and by voice ("turn it", "rotate this box"). Also for pantry, box unit, tall, crockery, fridge and other free units. Not for slabs, top boxes, lofts, TV and partition walls.
- A wall box drawn more than 26 inches from the wall stays where it was drawn. Nearer than that it goes to the wall.
- **Open box on the slab** (`vt:'g'`): no shutters. It stands on the slab and its height always follows the space up to the top box above it. If there is no top box above, 25 inches. Two ways: tap a top box and choose "Open box below it" (same width), or draw/add a wall box and choose "Open box on the slab". Refused over the wash basin or stove. In the quotation it is listed as an open box without shutters.

Checked: Node checks, and taps in a phone-size Chromium window. Not checked on a real iPhone.

## Version 52 - Hide units (31 Dec 2026)

Asked: "While drawing, one unit is hiding another unit. There should be an option to make all units invisible."

- **Hide units / Show units** button, with the pen on, in the top view and in 3D; also by voice ("hide all units", "show all units").
- Pen on: every placed unit is hidden and only its dashed outline stays on the floor. Pen off: the unit being asked or chosen stays, the others are hidden. A hidden unit cannot be tapped.
- Only the view changes. It is not saved, not shared, and nothing is deleted. Move and Delete show all units again, because they need a tap on a unit.
- A new wall box now stays visible in the top view while its type and size are asked.

Checked: Node checks, and finger drawing over a slab with units hidden in a phone-size Chromium window. Not checked on a real iPhone.

## Version 53 - wall box always on a wall; open box is its own choice (31 Dec 2026)

Asked: "I rotated the unit but there is a gap between the wall and the wall box; it should attach to the wall." "Remove the two types. Wall box is one option. Another option is an open box, without shutters, with various colours."

- A wall box or open box is **always fixed to a wall, no gap**. This replaces the version 51 rule that a box drawn away from the wall stays there. Drawn away from the walls, it goes to the nearer of the two walls in its line. Turned, it goes round the nearest corner and is fixed on that wall (`turnOnWall`, `fixToWall` in `move.js`). Rooms saved with a gap are corrected when opened.
- The question "which type?" is gone. **Wall box** = closed shutters. **Open box** = no shutters, 15 colours, asked after the sizes; "Change the colour" afterwards. Each can be changed into the other. Under top boxes the open box asks: on the slab (fills the space) or on the wall. The open box has no LED strip.
- Boxes already saved with the open part below still show as they were; the choice is no longer offered for a wall box. The top boxes still have their own "Open below, closed above".

Checked: Node checks, and taps in a phone-size Chromium window. Not checked on a real iPhone.

## Version 54 - the corner behind a pantry or tall unit (31 Dec 2026)

Asked: "The pantry is 2 feet, so the whole 2 feet of the slab behind it is dummy. Only apart from that we can distribute the shutters. Or an S corner to use that corner."

- A pantry, tall unit, box unit, fridge, crockery unit or wardrobe on the side wall that stands in front of the end of a slab makes that end a **dummy**, exactly as deep as the unit (`behind` in `stretch.js`; 24 inches until its depth is given). No extra 2 inches is added.
- What stood there is cut back. Shutters are shared out again from the unit's face (`shareOut`). A fitted unit that no longer fits is removed and the place is asked again.
- Move or delete the unit and the dummy follows or goes.
- **S corner at the pantry** (`useCorner`): an 18 inch S corner right beside the unit in place of the shutters there; the rest is shared out as shutters. When the place is still empty, the question "Beside this corner" offers the S corner as before.
- Kitchens saved earlier are corrected when opened. Top boxes are not changed by this.

Checked: Node checks at both corners with four kinds of units, and a phone-size Chromium window. Not checked on a real iPhone.

## Version 55 - 2 inches more beside a pantry (31 Dec 2026)

Asked whether the same 2 inch dummy as at a slab corner should come beside the pantry: "Yes". The dummy behind a pantry, tall unit, box unit, fridge, crockery unit or wardrobe is now its depth plus 2 inches (2 ft pantry: 2 ft 2 in). This replaces "no extra 2 inches" in version 54.

## Version 56 - empty places can be tapped; the rest beside a pantry is a door (31 Dec 2026)

Reported with pictures: empty places below the slab could not be filled. "From the stove side we distribute the units. What is remaining should be created here as a door."

- Cause: a tap on an empty place chose the whole slab, and the question then went to the first empty place on the basin side, not to the one he tapped.
- **Tap an empty place** (`tapGap`): that very place is asked. After the answer the next empty place of the same side is asked. "Draw the next one" also offers **Fill the empty places**.
- With a pantry or tall unit at one end, filling starts at the other end (`cuts`). When only the piece beside the pantry is left, 9 to 42 inches, it becomes a **door by itself** (`doorRest`): one door up to 21 inches, two above. Tap it to change it. Saved kitchens get this door when opened. A slab with no units yet is not filled by itself.

Checked: Node checks, and taps on the same empty places in a phone-size Chromium window. Not checked on a real iPhone.

## Version 57 - no 1 foot door: the shortage comes from the other units (31 Dec 2026)

Asked: "If only 1 feet is available we can't put a door, it looks awkward. Get the shortage of 6 or 8 inches from cutlery thali and the other units, 2 inches each. Cutlery thali and oil can be made in 34 inches; 32 and 30 also."

- A door narrower than **18 inches** below the slab is widened to 18 (`widen`). First the shutters beside it share their length again. Otherwise the shortage comes from the units beside it: up to 2 inches from each, cutlery + thali first, then more from the wide ones.
- Lowest widths, my reading of what he said: cutlery + thali 30 inches (a 2 ft one 22), oil and pan pull-out 10, baskets 22, rice basket 16. The S corner, the dummies and the shutters below the wash basin are never touched.
- When 18 cannot be reached, 15 to 18 is accepted. Below 15 no door is made and the place is asked.
- A single shutter or a number of doors that he chose himself is left alone.
- The piece beside a pantry becomes a door by itself up to 37 inches (was 42), so a 2 ft basket can still be chosen in a bigger place.
- The reply line says what was taken from which unit. Saved kitchens are corrected when opened.

Checked: Node checks on kitchens of 23 lengths with four sets of units, and a phone-size Chromium window. Not checked on a real iPhone.

## Version 58 - a place below 10 inches is shared, never asked (31 Dec 2026)

Reported with a picture: "For this 0' 8\", what should be placed?" No unit or shutter fits in 8 inches; it should be equally distributed to the other units there, the shutters under the wash basin too.

- When nothing bigger is left on that side, a gap below **10 inches** is shared in equal parts (`shareLittle`) by the S corner, cutlery + thali, baskets, drawers, shutters and the shutters below the basin. The basin does not move, so only the units on the same side of it take part.
- Oil and pan pull-outs grow only to 12 inches, an S corner to 24, a 2 ft unit to 27, a single door to 21. If nothing can grow, a closed panel fills it.
- The reply line says who got it. The basin shutters keep the new width (`g`) while the basin stays inside them. Bigger empty places are asked first. Saved kitchens are corrected when opened.

Checked: Node checks on 11 slab lengths, 3 basin places and 4 sets of units, and a phone-size Chromium window. Not checked on a real iPhone.

## Version 59 - the pan pull-out takes what a single door has too much (31 Dec 2026)

Asked: "The shutter is 1' 8½\", the pan pull-out left of it is 1 foot. Make the shutter 18 inches and increase the pan pull-out, so the pan goes in and out easily."

- A **single door** stays 18 inches when a pan pull-out stands on the same side of the basin. The rest goes to the pan pull-out, up to 18 inches (`panFirst`). Boxes with two doors and the shutters below the basin are not touched.
- In a small shared space (version 58) the pan pull-out can now also grow up to 18 inches, not 12.
- Tap the pan pull-out: **Make it 12 / 15 / 18 inches**. A size he chose himself is kept.
- Fault found here: with a unit chosen, a spoken or typed size ("make it 12 inches") changed the length of the whole slab. It is now the width of the chosen unit.

Checked: Node checks with his sizes, and a phone-size Chromium window. Not checked on a real iPhone.

## Version 60 - one door, one handle (31 Dec 2026)

Reported with a picture: between the single shutter and cutlery + thali there is a second handle, about 2 inches from the first.

- `tidyDoors`: a unit below 9 inches under the slab is removed, and of two units that lie over each other only one stays (the one he chose, else the wider). The place that becomes free goes to the units beside it. Runs when a kitchen is opened and after every answer.
- **Not reproduced exactly.** In 100,000 random saved layouts the old version could keep a door strip of 3 to 8 inches with its own handle when a kitchen was opened. A strip of 2 inches as in his picture did not come up. If he still sees it, his Share link is needed to look at the real data.

Checked: Node checks with a doubled door and with strips, and a phone-size Chromium window. Not checked on a real iPhone.

## Version 61 - two slabs in one place are one (31 Dec 2026)

The second handle was still there in his next picture. No line between the shutter and cutlery + thali showed the cause: a **second slab unit lying exactly over the first**, with its own door. Drawing over a slab and answering "Yes, same slab" made one. Rebuilt here, it looks the same as his picture.

- `oneSlab`: two slabs, or two rows of top boxes, on the same wall at the same place and height become one. The longer one stays with its units, basin and stove; when the other went further it becomes longer. Top boxes, corners and the chosen unit follow it. Runs when a kitchen is opened and after every change.
- An island in front of a wall slab, and slabs of different height, stay separate.
- Version 60 (thin strips) stays as a safety check; it was not the cause of this picture.

Checked: Node checks, and a phone-size Chromium window. Not checked on a real iPhone.

## Version 62 - single door or two doors: he chooses (31 Dec 2026)

Asked: "This box unit is only 2 feet, a single door is enough. The tall unit also. Or ask me: single door or double door. Let me choose."

- Wall box, box unit, tall unit and crockery unit up to 2 feet have **one door** until he says otherwise (`unitDoors`).
- From 21 to 30 inches wide the tool **asks**: single door or two doors (`leafAsk`). For a single door it then asks the handle side. Wider units get their doors without a question.
- **Change the doors** is in the list of every such unit. When the width changes, the question comes again.
- The measurement list and the 3D follow the choice. Top boxes and the shutters below the slab are not changed by this: there he taps the box and chooses the number.

Checked: Node checks for the three units, and a phone-size Chromium window. Not checked on a real iPhone.

## Version 63 - pantry with doors; each unit its own colour (31 Dec 2026)

Asked: "For the pantry unit we have to put the door. Highlight it in a different colour, because for the 3D walkthrough Claude should easily identify each and every unit and should ask for developing each and every 3D model."

- The pantry has doors with the shelves inside. Up to 2 feet one door until he chooses; 21 to 30 inches: single or two doors, then the handle side; wider: two or more. This replaces "only shelves, no shutters" of version 39. When the pantry is tapped its doors turn clear so the shelves are seen.
- Colours (`UNITCOL` in `parse.js`): below the slab green, top boxes cream, pantry mustard yellow, tall unit blue, box unit brick red, wall box violet, crockery unit teal. The open box has the colour he chose. They only tell the units apart; they are not the finish. The measurement list has one line with this key.
- How to use it for the video: `docs/WALKTHROUGH.md`.

Checked: Node checks, and a phone-size Chromium window. Not checked on a real iPhone.

## Version 64 - change the depth too (31 Dec 2026)

Reported with a picture: the wall box has "Change its width" and "Change its height" but no "Change its depth".

- Wall box and open box: **Change its depth** added. An open box that fills the space on the slab has width and depth; its height follows the space.
- Pantry, tall unit, box unit and crockery unit had none of the three. They now have width, height and depth. A new height of a box unit asks the open part again; the dummy behind a pantry follows its new depth.

Checked: Node checks on six units, and a phone-size Chromium window. Not checked on a real iPhone.

## Version 65 - a long wall box is a row: masala box, plate box, shutters (31 Dec 2026)

Asked with a picture of a 9 ft wall box: "It placed shutters uniformly, but in this wall box I will be adding a masala box and the wash basin plate box. That should be there."

- A closed wall box longer than 3 feet above the slab becomes a **row of top boxes** (`longRows`), and each part is asked: shutters, single shutter, masala boxes, plate box, display box, open, oven. Place, width, height, depth and space above the slab stay. Its colour is then cream like the top boxes. Saved ones change when the kitchen is opened.
- **Plate box above the wash basin** is the first choice while that place is free: straight above the basin, as wide as the basin shutters below, 2 to 3 feet. "Plate rack" is now called "Plate box" and is drawn with steel racks, plates and tumblers behind glass doors.
- A wall box up to 3 feet stays one box; **Masala, plate or glass box** in its list opens the same choice.
- A wall box that starts over the slab of the other wall (in the corner) now asks its free space from the slab, not from the floor.

Checked: Node checks, and a phone-size Chromium window. Not checked on a real iPhone.

## Version 66 - the quotation shows the drawing; structural boxes (31 Dec 2026)

Asked: "In the quotation I didn't know which measurement is for what. When I click it should go to the drawing and show the unit, or the quotation itself should carry the drawing. Tall unit, pantry: what we provide is the structural box. For the pantry add 3 shelves in the square feet, for the tall unit only the box, no shelves. Only cutlery, thali and oil pull-out we provide."

- Every line has a **picture** (`shot.js`): that unit in colour with an orange outline, everything else grey and see-through. A line for a part (basin shutters, masala boxes, display box) marks only that part. Tap: a big picture, then **Show it in the drawing** opens the room at that unit; the button on top says Quotation and goes back. Each line also tells the wall, and "wide × high" (× deep).
- **Structural box** (`structure` in `quote.js`), panels in sq.ft: 2 sides + top and bottom + back + door. Pantry: + its shelves (3, no longer asked; "Change the shelves" stays). Tall unit: no shelves. Box unit: three boards, door only on the closed part. The sum is shown when the line is tapped. The billing factor is not used for these three.
- **We provide:** cutlery and thali tandem, oil pull-out. **Customer provides:** wicker and rice baskets, pan pull-out and S corner fittings, plate rack, chimney, and what goes inside the pantry and tall unit. "Gas area should be provided by the customer" was dictated; read as the baskets and fittings.
- The quotation PDF made from the project link must carry the same picture beside each item.

Checked: Node checks (2 × 7 × 2 ft: pantry 76, tall unit 64 sq.ft), and a phone-size Chromium window. Not checked on a real iPhone.

## Version 67 - the quotation says exactly where an item is (31 Dec 2026)

Asked with a picture of "Kitchen base unit 2, back wall": "This item, exactly where is it?" The small picture was washed out by a partition in front, and the number said nothing.

- Names tell the side: "Below the slab, wash basin side / stove side / island", "Top boxes, stove side", "Shutters under the wash basin".
- Each card has a larger picture and a **floor map** from above: the item orange, Stove and Basin written in.
- "Has:" lists the units in that line with their widths.
- In the picture, partitions and units on other sides that would stand in front are left out.

Checked: Node checks, and a phone-size Chromium window. Not checked on a real iPhone.

## Version 68 - box with shutters, or only shutters (31 Dec 2026)

Asked: "We place shutters in the box area and also in the panel area, like under the wash basin. If the box calculation comes there it will go huge. For shutter placement you have to ask me: box shutter or panel area shutter."

- Each time shutters are placed below the slab or in the top boxes, the tool asks: **Box with shutters** or **Only shutters** (`boxAsk`, part flag `so`: 0 box, 1 only shutters, missing = not said yet). Several places filled in one go are one question. Doors that come by themselves are asked too. Shutters under the wash basin stay only shutters.
- Quotation: only shutters are their own line at the "Kitchen shutters only" rate on width × height; the box line has the rest. Doors with different answers are not joined when the lengths are shared again.
- Afterwards: tap the shutters, "Make it only shutters" / "Make it a box with shutters", or change it in the quotation when the line is open.
- Tall unit, pantry, box unit, crockery and wall box: "Make it only shutters" in their list; then no structural box is counted.
- Kitchens saved before this keep box with shutters until he changes it.

Checked: Node checks, and a phone-size Chromium window. Not checked on a real iPhone.

## Version 69 - the corner dummy is not charged (31 Dec 2026)

Reported with a picture of the L corner beside the wash basin: "It is made as only shutters, but it is calculating the depth in the corner and making it box rate."

- The dummy at a corner, or behind a pantry or tall unit, is left out of the box line and of its picture. A slab that has only shutters and a dummy gets no box line. The page says "Not charged: corner dummy 2' 2\", ... side".
- Exception, my reading: with an **S corner** beside it the box goes into the corner, so that depth stays in the box.

Checked: Node checks, and old against new in a phone-size Chromium window. Not checked on a real iPhone.

## Version 70 - corner depth and the shelf behind only shutters (31 Dec 2026)

Asked: "For S corner also consider the depth as box. If I place a shutter with the box, that also. In only shutters there is a shelf inside; calculate that shelf alone. A 1.5 feet shutter, 1.5 feet depth: that area."

- The corner depth is **box** when an S corner or a shutter with its box stands beside it. Beside only shutters it is a dummy and not charged. Beside a pull-out or basket also not charged (he did not speak of these).
- **Only shutters** have a second line, "Shelf inside": width × depth, one shelf, 1.5 ft deep, or the unit's own depth when that is less (top boxes 1 ft). It is charged as board at the kitchen box rate per sq.ft, without the box factor (my reading; the rate was asked). Same for a tall unit, box unit, crockery or wall box made only shutters.
- Shutters under the wash basin have no shelf line (asked).

Checked: Node checks with his example (3.75 + 2.25 sq.ft), and a phone-size Chromium window. Not checked on a real iPhone.

Confirmed by him (31 Dec 2026): the shelf behind only shutters is charged at the kitchen box rate per sq.ft; there is no shelf under the wash basin. Version 70 already does both.

## Version 71 - glass shutters cost more (31 Dec 2026)

Asked: "Why is the masala box taken as 3 into 2, 6? We put the box there, with a glass shutter. For a glass shutter the rate should be higher, because we cut it by CNC and put the glass."

- Masala, plate and display boxes have two lines: the **plywood box** at the kitchen box rate, without its front (factor minus 1), and the **glass shutter with CNC** on its front at its own rate ("Glass shutter with CNC" in Rates). The old flat masala and display box rates are no longer used.
- 3 × 2 ft: box 19.8 sq.ft and glass shutter 6 sq.ft. Until he gives the glass rate it shows "no rate" and is not in the total. No rate is written in this public repo.
- The plate box is counted with glass because it is drawn with glass doors; he has not said yet what he gives there.

Checked: Node checks with 3 × 2 ft, and a phone-size Chromium window. Not checked on a real iPhone.

## Version 72 - plate rack without glass, in its own colour (31 Dec 2026)

Asked: "For the plate rack above the wash basin no need of glass, just colour it to easily identify as plate rack when we develop the 3D walkthrough."

- The plate box is now called **Plate rack**. It has plain shutters, coloured **pink** (`PLATE` in `parse.js`), used by no other unit. The text with the project link says "Plate rack = pink". The colour is only for identification, not the finish.
- Quotation: one line, plywood box + HDHMR shutter at the kitchen box rate, like the other top boxes. The CNC glass rate is now only for the masala and display boxes. The steel rack inside is listed as given by the customer.
- He gave the glass shutter rate; it went to his phone through a private `#r=` link, not into this repo.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 73 - the corner beside the S corner is charged (31 Dec 2026)

Asked: "In this S corner space, from the left side it is 10.5 feet, you calculated 8 or 8.5 feet. That corner you did not calculate."

- Cause: where two slabs meet, the corner is drawn as part of one slab. The rule "corner depth is box beside an S corner or a shutter with box" looked only inside that same slab. With the S corner on the other slab, the corner was taken as a dummy and nobody was charged for it.
- `corners()` in `quote.js` looks from the end of each slab into the corner of the other one. An S corner or a shutter with box there takes the corner (the depth of the slab it lies in), once, in its own line: "corner inside 2' 0"". It is marked orange in the picture and on the map.
- Only shutters or a pull-out on both sides: still a dummy, listed under "Not charged".

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 74 - plate rack open below, tall unit and pantry at the base unit rate (31 Dec 2026)

Asked: "In the plate rack there will be no bottom sheet, for the water to drain. For the tall unit and pantry calculate with the kitchen base unit rate. No shelves in the tall unit, 3 shelves in the pantry, 20 inches deep when it is 2 feet deep."

- Plate rack: the bottom board (width × depth) is taken off the sq.ft, shown in its sheet, and left out in the 3D. Example 3 ft wide × 1 ft deep: 3 sq.ft less.
- Tall unit and pantry use the kitchen box rate on their real panel area (no factor). Their own rows in Rates are gone.
- Pantry shelves: `PSHELF` = 20 inches deep, or the depth of the unit when that is less. 2 × 7 × 2 ft: tall unit 64 sq.ft, pantry 64 + 10 = 74 sq.ft.
- These units now ask for their depth in the quotation when it is missing.
- The box unit still has its own rate row; he has not said its rate.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 75 - pergola partition on the partition wall (31 Dec 2026)

Asked: "Above this partition wall we place a pergola partition, up to 7 feet lintel level. Above the lintel no need, because some roofs are 10 feet, some 11 feet."

- After a partition wall is ready the first choice is **Pergola partition on top** (`pg` on the partition = height from the floor, `LINTEL` = 84). It has the length and thickness of the wall and moves with it. Marked "Up to 7' 0"". Open above it; the roof height is not asked.
- By voice at any question: "pergola", "pergola 7 feet", "remove the pergola". Also "Change the pergola height".
- Drawn as standing wood slats, 1.5 inch wide and about 3 inches apart. This is only for the drawing: slat size, gap, direction and finish are not said yet.
- Quotation: "Pergola partition", length × height above the wall, own row in Rates, no rate yet. The brick wall is not charged.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 76 - entrance arch panel in wood (31 Dec 2026)

Asked: "Near this pergola panel we place an entrance arch panel in wood. There should be a default arch. When we grab it and set it, it should fit exactly to the available gap."

- New type `arch` (`arch.js`). One default design: wood panel with a round arched opening and a darker band around it.
- Offered after a partition wall ("Entrance arch, fits the 3' 0" gap"), in **Add** for every room, and by voice ("entrance arch").
- `archGaps`: the free gaps in line with a partition wall, then the open sides of the room. One gap beside a partition: it goes in at once. More: he taps the gap. On an open side longer than 5 feet it is 3 feet wide and its width is asked, with "Fill the gap".
- Width = the gap, thickness = the partition, height = the top of the pergola, otherwise 7 feet.
- Finger (Move): it jumps to the gap nearest to the finger and takes that size. When the partition or room changes, it fits again (`af`).
- A partition drawn by hand that stops less than 6 inches before the side is pushed to touch it when the arch is placed, and the app says so.
- Quotation: "Entrance arch", full width × height, own row in Rates, no rate yet.

Checked: Node checks and a phone-size Chromium window, with dragging. Not checked on a real iPhone.

## Version 77 - the entrance arch is straight (31 Dec 2026)

Asked: "Not like this kind of curved arch. I don't want curved arch."

- The default is a straight wood frame with square corners: 4 inch sides, 6 inch top, a thin darker line around the opening. The curve is removed; arches already placed change by themselves. Fitting, moving and the quotation are as in version 76.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 78 - entrance arch by running feet, 9 + 3 + 3 inch panel (31 Dec 2026)

He gave the rates of the pergola (per sq.ft) and the arch panel (per running foot) and said: "It is 1.25 feet wide, because we bend 3 inches on both sides and a 9 inch panel."

- Arch: running feet = height + width + height (7 + 3 + 7 = 17). `run` on the quotation line; the card and the sheet say "running feet". The panel width 1.25 feet is inside his rate.
- Drawn as 9 inches deep through the opening with a 3 inch face on both sides (`DEEP`, `BEND`), in the middle of the partition's line. Arches saved before change by themselves.
- Pergola: length × height, per sq.ft. The rates went to his phone by a private `#r=` link, not into this repo.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 79 - living hall: wall panelling and floor box (31 Dec 2026)

Asked: "In the living area hall we should provide a wall panelling, then a floor box."

- A room named living or hall starts with "What comes in this hall?": Wall panelling, Floor box, TV unit, and the others. No kitchen slab question. Both are also offered after every unit there, under Add, and by voice in every room except where the words mean something else.
- **Wall panelling** (`panel` with `wp`): tap the wall, width, height (lintel 7 feet, or to the ceiling when known). Charged as wall panelling, also when a TV unit is on that wall.
- **Floor box** (`floorbox`): "floor box" is taken as a low box on the floor against the wall. Width, height, depth; shutters or drawers (`fd`). Real panel area: 2 sides, top and bottom, back, front. Own row in Rates.
- When the box stands in front of the panelling it asks if the panelling also comes behind it. No: only that piece is left out (`nt`, `notch()`), in the 3D and in the sq.ft. Beside the box the panelling goes down to the floor.
- A choice that asks for a place turns the pen off, so a tap on the floor places the unit.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 80 - nothing covers the floor while he taps a place (31 Dec 2026)

Asked: "The caption is there. I need to tap exactly in that area. So the caption is blocking."

- When a place must be tapped, the yellow caption is not shown (the same question is below the drawing). This also holds for the wash basin and the stove.
- For a place on the floor, Add, Hide units, Show walls, Slide, Turn and Fit are hidden too, and the whole floor is brought back into view first. They return after the tap.

Checked: Node checks, and a tap 3 pixels inside the back wall in a phone-size Chromium window. Not checked on a real iPhone.

## Version 81 - after Add, the place is drawn with the pen (31 Dec 2026)

Asked: "When I click above this box it is placed somewhere else. After clicking Add wall box there should be a pen to draw. The area I draw, it should be placed like that."

- After choosing any unit that needs a place, the pen is on by itself. `drawFloor`: the line gives the wall, the start and the length. Ends within 6 inches of the end of a wall or of another unit lock to it, so a wall box drawn over a floor box gets the same place and length. Then "width? You drew 9' 0"", keep or say another; the start stays where he drew it.
- A tap still works. Wall box, open box, panelling, floor box and TV unit now come with their middle at the tapped place (before: at the start of the free wall). Tapped over a low unit: in the middle of it, and "same as the box there" is offered as the width. Tall unit, pantry and fridge still go against the end of the free place when only tapped.
- The pen goes off after the place is given. The arch is still tapped or fits by itself; the partition is drawn as before.

Checked: Node checks and a phone-size Chromium window, drawing over a floor box. Not checked on a real iPhone.

## Version 82 - the pen keeps the zoom, measurements are hidden while drawing (31 Dec 2026)

Asked: "Measurements are blocking, I can't draw. When I zoom in and select the pen, it zooms out."

- While the pen is on, the measurements of units and room are hidden. They return when it is off.
- `zoomed()`: when he is closer than the full view, the pen, a new question or a taller text below does not change the view. Fit, or 3D and back, shows the whole floor again.
- With the pen on, one finger draws and two fingers zoom and slide. A second finger cancels the line that was started, so a pinch never draws.
- Zoomed in, a line locks only to ends within 14 pixels, so it is more exact than the 6 inches of the full view.

Checked: Node checks, and pinch, slide and drawing by touch in a phone-size Chromium window. Not checked on a real iPhone.

## Version 83 - ledges on the wall panelling (31 Dec 2026)

Asked: "On wall panelling we should place ledges, like on the TV panel. While doing the wall panelling ask how many ledges or no ledge. We can go for 7 inch." (He first said 8 inch.)

- After the height it asks "How many ledges, or no ledge?": none, 1, 2, 3 or 4 (`lg`). Panelling made before is asked once when it is tapped.
- Ledges run the full length, 7 inches deep (`LEDGE`), with the light strip below as on the TV ledge. The top one is 10 inches below the top as on the TV wall, the others 18 inches lower each; closer when there is no room.
- "Change the ledge height" goes through them one by one; "Change the ledge depth" offers 7, 8, 9 and 6 inch; "Change the ledges" asks the number again. A new panelling height moves them with the top.
- Quotation: each ledge is its own line, length × depth, in the ledge row of Rates, shared with the TV ledge.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 84 - floor box handles at the top (31 Dec 2026)

Asked: "In the floor box the handles are placed just above the floor. That should be in top right."

- `doorsOn(…, up)`: a floor box has its handles at the top of the doors. A single or last odd door: top right. Two doors side by side: at the top where they meet, like the kitchen base units. Wall boxes keep them at the bottom.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 85 - floor box at the wardrobe rate (31 Dec 2026)

Asked: "The floor box gets the wardrobe rate."

- The floor box uses the wardrobe row of Rates on its real panel area (no wardrobe factor). Its own row is gone.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 86 - ledges by running feet (31 Dec 2026)

He gave the ledge rate per running foot.

- Every ledge, on the wall panelling and on the TV wall, is charged by its length. The row in Rates is "Ledge (TV and wall panelling), per running foot". The depth is shown but not counted.
- The rate went to his phone by a private `#r=` link, not into this repo.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 87 - floor boxes in a corner (31 Dec 2026)

Asked with a picture of two floor boxes in a corner: "Why three handles?" The 3 feet box had two doors, one of them hidden behind the box on the next wall; its handle still showed.

- `freeFront` in `parse.js`: the part of a floor box's front that no unit on the next wall covers. Doors or drawers are drawn only there; the covered part is a closed panel without a handle.
- A floor box with one door gets "Handle on the left side / right side".
- The sq.ft in the quotation is not changed: the full front is still counted. He has not said yet if the covered part should be taken off.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 88 - TV side display box: real box, shelves, shutter apart (31 Dec 2026)

Asked: "For the TV side display box calculate the box size and how many shelves. An open box has the plywood and prelam rate we already have, the same as the wardrobe. The glass shutter is different, the HDHMR shutter is different. Most of these carry glass shutters." He also gave the PVC louver rate per sq.ft.

- After the width it asks depth (12 inch usual), number of shelves, and the front: glass shutter, open, or HDHMR shutter (`sd`, `sn`, `sf` in `tv`; `df` on the display part). TV units made before are asked once when tapped; until then the box is open with 3 shelves.
- Quotation: "Side display box, left / right": 2 sides, top and bottom, back and shelves at the wardrobe rate. The shutter is its own line on the front: glass at the CNC glass rate, HDHMR at the shutter rate. The old display box row in Rates is gone.
- The wardrobe itself still uses its front and factor: its inside partitions and shelves are not drawn yet.
- The louver rate went to his phone by a private `#r=` link, not into this repo.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 89 - display box: glass or open, changed directly (31 Dec 2026)

Asked: "For the display box there should be an option, one with glass, one open box." (He said "glass shelf"; taken as glass shutter.)

- A finished TV unit with side boxes offers first "Display box: glass or open" and "Display box shelves" (`boxMore` in `tv.js`), with the present choice shown. Nothing else of the TV wall is asked again. Both side boxes change together.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 90 - wardrobe is only the box, L shape with one corner (31 Dec 2026)

Asked: "You just add the wardrobe. The shutters I will be calculating and adding. This is L-shaped, one corner, plan according to that. The L shape is a box, there is no frame in that. The door I will be adding."

- `ward.js`: a wardrobe in Draw mode is only the box (`wb`). Doors are not asked and not drawn. It asks height, depth (once for all sides) and the number of shelves (`sn`). Sections of about 3 feet are made by themselves; "Change the sections" sets them for one side (`ps`).
- L or U: the corner belongs to one side only and is counted once. No side panel and no partition stands where the two sides meet (`wardBox`). Shelves run through the corner.
- Quotation: each side of the L is a line with its real panels at the wardrobe rate: sides, top and bottom, back, partitions, shelves. The old front × factor is not used for it.
- "Add the shutters" (`wsh`) draws the doors on the free front only and adds a line "shutters" with its own row "Wardrobe shutters" in Rates, no rate yet. "Remove the shutters" takes them off.
- After choosing Wardrobe from a list, an L drawn with the pen becomes an L wardrobe. The concrete loft question goes along both sides.
- Wardrobes saved before lose their doors and ask the shelves once; until then 3 shelves are taken and the line says so.

Checked: Node checks and drawing an L in a phone-size Chromium window. Not checked on a real iPhone.

## Version 91: one shutter at a time

- `doors.js` and `doorsOf(r,it)` in `parse.js`: the shutters of a wardrobe (`wsh`) and of a floor box are single doors on the free front. Fields: `dh` (one `l`/`r` per shutter, the handle side), `dc` (number of shutters), `cl`/`cr` (2 inch dummy at the left/right end, 0 or 1).
- After "Add the shutters", and for a floor box: each end that is in a corner asks "2 inch dummy, or no dummy?", then the handles: in pairs, all left, all right, or one by one.
- Tapping a shutter chooses only that shutter (`ds`): handle left or right, the dummy for the shutter beside a corner, the number of shutters, or the whole unit.
- The dummy is inside the shutter area of the quotation; the area does not change.
- "No loft" and "concrete slab" now count for all sides of an L wardrobe.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 92: breadth of a wardrobe

- A finished wardrobe, dresser, study, shoe unit, pooja, shelf or bed has "Change its breadth" (`broadAsk`, transient `bq`). It offers only the free length on that wall and grows to the free side.
- A narrow unit (not much broader than deep) also has "Fix it on the back wall" and so on (`fixAct`, `turnUnit(s,id,to)`): for a unit drawn sideways by mistake. If it is under 18 inches the breadth is asked next. Under 18 inches these two come first in the list.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 93: floor box in every room, a drawn unit fills the gap

- "Floor box" is in the Add list of every room (kitchen too) and in the choices of a finished unit outside the kitchen. Bedrooms also have the TV unit and wall panelling in Add.
- `gapEnds`: a line or outline drawn in a gap beside other units fills it from end to end: from 40% of a gap up to 8 feet, 20% of one up to 4 feet, 70% of a longer one. Then the length is not asked. Otherwise an end within 14 inches of a unit goes to that unit. In `drawFloor` (a unit was chosen first) and in `addShapes` (pen first, not in the kitchen).

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 94: walk inside the house

- `/walk/` (`dist/walk/`): the arranged home at eye height, from the project link `#p=...`; the home stays in the link. "Walk inside" in the house plan opens it.
- `model.js`: every door, drawer, basket and pull-out carries `userData.leaf` (kind, place, size, handle side). `walk.js` joins the other boxes per unit and turns or slides each leaf by itself.
- Tour: hall, kitchen, dining, bedrooms; each unit is a step with name and size. Tap a door to open it, tap the floor or use the round pad to walk. A* over a 4 inch grid keeps the walk out of walls and units.
- "Finish" gives a colour to one unit (masala box, plate rack and display box have their own); kept on the phone; "Send finishes" shares the list. Until then the colours are only for the time being.
- Room heights are not measured, so the ceiling is drawn at 11 feet. Doors come from the plan; `plan.pass` is an open space between rooms. No doors marked (`openings`): the side with an arch, a pergola or an open kitchen is open, then every closed room gets a door, over a passage when there is a space of 2.5 to 9 feet between the rooms. Without `#p=` the page opens a home from this phone's drawings, so `/walk/` alone is a short link.

Checked: Node checks, a path between all steps of a real plan, and a phone-size Chromium window. Not checked on a real iPhone.

## Version 95: colour, design and handle of every unit in the walk

- "Change" at a unit in `/walk/`: Colour (15 micas, any other colour, slab tops), Design (plain, fluted, frame, line grooves, glass), Handle (short, long, knob, edge profile, none), the mica number, and "Same for whole room". Kept on the phone per unit as `room:unit[:part]` with `#d`, `#h`, `#n`; all in the "Send finishes" list.
- Wall and TV panelling take the designs too, except glass.

Checked: a phone-size Chromium window. Not checked on a real iPhone.

## Version 96: a house from the architect's plan

- `plan.ex` (`cleanEx` in `plan.js`): zones that are not furnished (stairs, passage, toilets, courtyard), windows, outside doors, railings and openings between zones, in plan inches. It travels in the project link and stays when the plan is edited. The first floor stands below the ground floor in the same plan (`up`: from this z on).
- `room.op`: the doors, windows and open sides of a room, drawn as frames in the room drawing. They are not units: no questions, no quotation.
- `/walk/` builds the real walls, windows with glass, shut outside doors, stairs, a courtyard open to the sky and railings. The two floors are joined by a jump, not by walking on the stairs. The storey is drawn at 11 feet.
- Finishes in the walk are now kept by project name, so they stay when a unit is added.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

Short project links: `#f=<file>.<key>` opens `dist/draw/plans/<file>.bin`, locked with AES-GCM; the key is only in the link. Long `#p=` links can be damaged by a chat app.

## Version 97: TV parts one by one, L shapes

- A tap on the TV unit chooses one part (`tsel` on the TV unit): base box, panelling, ledge, display box, louver or header. It can be deleted or changed by itself (`tapPart`, `dropPart`, `partAskTV` in `tv.js`). The bin deletes the chosen part; with none chosen it asks which one. `nb`: no base box, `np`: no panelling, `nl`: no ledge. A deleted base box is not in `layout`, so it is not drawn, charged or in the way, and the panelling ends on the floor box that stands there.
- "L floor box" and "L wardrobe" in Add (`want` = `Lfloorbox`, `Lwardrobe`): one pen stroke along two walls, or a corner and two lengths. The sides share height and depth; the far ends stay when the depth changes. The bin asks: this side only, or all sides.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

Version 98: the two sides of an L always meet in the corner (`meet`), also when the pen turned early or an outline was drawn. An L made before is closed when its room is opened (`closeL`).

Version 99: a floor box below a TV unit whose own base box is taken away is first shown ending with the TV unit, then asked: "Fit to the TV unit" or a size, counted from the wall corner (`fitAsk`, `fitTV` in `tv.js`; `tf` 1 fits and follows the TV unit, 0 his own size). Later: "Fit to the TV unit" or "Size below the TV" in its choices.

## Version 100: inside of an open box, and its shutters
- An open box now offers "Add shelves" (horizontal), "Add vertical partitions" and "Add shutters". Shelves can be the same in every section or different section by section.
- Shutters: glass, HDHMR, or open again. The handle question and the tap on one shutter work as on the floor box. With shutters it is named "Glass shutter box" or "Shutter box".
- One sentence also works: "2 shelves and 1 vertical partition", "glass shutter".
- Quotation: sides, top and bottom, back, partitions and shelves are counted once as panels. In rooms they go at the wardrobe / display box rate, in the kitchen at the kitchen box rate. Glass or HDHMR shutters are a line of their own.
- Fields: `os` shelves, `ov` partitions, `oc` shelves per section, `of` front (`g`, `h`). Code: `dist/draw/boxin.js`, `boxCells` in `parse.js`.

## Version 101: single shutter on one section of an open box
- "Single shutter" in the open box: choose the section (or tap it in the 3D), then glass, HDHMR or open, then the handle side. The other sections stay as they are. A box without partitions takes one shutter on its full front.
- Spoken: "last section glass shutter", "section 2 HDHMR shutter", "one glass shutter". A tapped section also takes its own number of shelves.
- Quotation: only that section is charged as a glass or HDHMR shutter, on a line of its own.
- Fields: `cf` front of each section (`o`, `g`, `h`), `ch` handle side of each.

## Version 102: TV unit over a window, glass centre below the TV
- "Extend the TV unit": up to the window, close 1, 2 or all window panels (a panel is about 2 feet, as drawn in the walk), or a spoken size. It stops before the next unit. Panelling, ledge, louver and the floor box that ended with the TV go along. Code: `dist/draw/tvwide.js`.
- Then the front of the box below is asked: glass centre with drawers left and right, glass centre with shutters left and right, all shutters, all drawers. Same under "Glass in the centre" of any floor box. One tapped shutter can be made glass, drawers or HDHMR.
- Quotation: the glass is taken out of the box front and has its own line at the glass shutter rate; the partitions beside the glass and the drawers are counted in the box.
- Field `fk` on a floor box: one letter for each section (`s`, `g`, `d`).

## Version 103: floating box
- A floor box offers "Make it a floating box": 8 inches clear from the floor, 1 foot high. Of an L he chooses only this side or the full L. The TV panelling above starts on top of the floating box. "Change the clearance" and "Put it on the floor" (its old height comes back).
- Spoken: "floating box with 8 inch clearance and 1 feet height".
- Fields: `fl`, `lift`, `fh`. Code: `dist/draw/float.js`.

## Version 104: vertical partitions at his own sizes
- "My own sizes" under the vertical partitions of an open box: each section from the left, one after another; what is left is the last section. In one sentence: "partition at 3 feet and 1.5 feet".
- A tapped section has "Width of this section"; the next section gives or takes the difference. "Section 2 width 2 feet" also works.
- Single shutters, shelves, quotation and walk take the real width of each section (`boxSecs` in `parse.js`). Field `cw`.

## Version 106: corner dummy of an open box for the TV ledge
- Where a ledge (TV unit or wall panelling) or a TV side display box on the next wall comes into an open box, that end of the box gets a closed dummy by itself: its depth and 2 inches more, so a shutter and its handle open free. 6 inch ledge: 8 inch dummy. It follows the ledge when the ledge depth changes.
- "Corner dummy" in the open box: by the ledge, no dummy, or his own size. Also spoken: "dummy 8 inches", "no dummy".
- The sections lie in the free part; with his own sizes the section beside the dummy gives the place. Quotation: the box without the dummy part, and the dummy as one closed board.
- `cornerLedge`, `boxDummies`, `inBox` in `parse.js`; fields `du`, `dl`, `dr`.

## Version 107: loft box
- "Loft box" in the Add list of every room, and spoken "add loft box": plywood box with shutters on any wall, also above boxes and a window. Asked: wall, length, bottom height (above the window, or on top of the boxes), height (up to the ceiling when it is known), depth. Each can be changed later.
- The free length stops at a wardrobe or panel that goes up to the ceiling. The ceiling is the room height, or else the top of the highest unit.
- A loft on a concrete slab is still "Loft shutters". Quotation: full loft box at the loft rate. Field `lb`; code `dist/draw/loftbox.js`.

## Version 108: strip light, false ceiling, arch in the wall, panelling wall by wall
- Loft box: LED strip light below it (`lt:0` takes it away). Named in the quotation with its length, without a rate.
- False ceiling (`ceil.js`): asked once after the loft box, in the Add list, or spoken "false ceiling 9 inches". 9 inches, 1 foot, or at the top of the loft box. Loft, wardrobe, louver and panelling that went up to the ceiling end there. Room fields `rh` roof, `fc` drop, `h` finished ceiling, `fn` not wanted. The walk shows it.
- Entrance arch: in a room with a plan it stands in the wall, in an opening of the plan (`wo:1`) or in a new opening where he draws or taps (`wo:2`). The walk cuts the wall there and closes it above the arch.
- "Wall panelling, wall by wall" (`panelwalk.js`): every free portion of the four walls is shown and asked, yes or no; below windows as well. Asked once by itself in a hall with three units or more (`pq`). The portion on show is a panel with `pt:1`, never saved as a real one.

## Version 109: looks from the client's pictures, sliding wardrobes, a link that adds to a home
- Room look `th`: `ivory` (fluted ivory, gold handles and glass frames, marble behind the TV with light on both sides, light in the open boxes) and `teak` (teak and cream). It stands in the walk wherever he has not chosen himself; `-` in the finishes is his own choice of plain.
- False ceiling in the walk: a border all round, the middle up at the roof, light behind the edge.
- Wardrobe `sd`: sliding shutters, two or three; `lk` A cream edge with wood centre, B wood edge with cream centre. Concrete loft `lt:1`: strip light below the slab.
- `#u=<file>.<key>`: adds to the home of the same name on the phone. Empty rooms take their units, a room he made keeps every unit and only takes the look; a bedroom he has drawn is left alone. The state before is kept under `olive-draw-before`, the finishes under `olive-walk-before`.

## Version 110: the room look in the drawing page as well
- `dist/site/look.js` holds the looks for the drawing page and the walk: mica colours, shutter design, gold, marble, light. The drawing page shows them on every unit of a room with `th`.
- "Room look" in the drawing page (also in the Add list, and spoken "room look"), and "Change" on a room in the walk: ivory with marble and gold, teak and cream, or plain colours. Places and sizes are never touched.

## Version 111
- Ivory look: the floor boxes and the floating box have plain shutters and drawers, not fluted. The wall panels stay fluted.

## Version 112
- Quotation: the glass shutter in the front of a floor or floating box is charged on its front area only.

## Version 113: L-shaped stairs and a double-height hall in a house from a plan

- `plan.ex.zones` has two more types. `high`: a hall two floors high; one can walk in it, its upper walls and ceiling take the size `u` of the space above. `flight`: one straight part of a stair (`d` the way up, `a` to `b` part of the storey, `k` steps), so an L stair is two flights and a landing. `at`: where the name of a zone is written (x, z, width).
- `void` with `u`: looking down from the first floor shows the tiled floor below. `railup` in `opens`: a railing at first-floor level seen from the ground floor. A window with `s:0` is a glass sliding door.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

## Version 114: turning steps, and a link that only corrects the house plan

- `wind` in `plan.ex.zones`: turning steps in the corner between two flights (`k` steps, `a` to `b` of the storey), round the corner x1 z0. Every step has its own underside, as a folded concrete stair.
- `plan.pu` in a `#u=` link: only the plan (stairs, windows, openings) of every project of that name is replaced. No unit is added, moved or removed.

Checked: Node checks and a phone-size Chromium window. Not checked on a real iPhone.

Version 115: a `#u=` link with `plan.pu` can also bring a room new: `plan.pk` holds, by room name, how the room looked in the last link (`roomSig`: type, wall, place, length). Only a room that still looks so is replaced; a room he changed himself stays and is named in the message. The state before is kept under `olive-draw-before`.

Version 116: `gg` on a slab: glass partitions standing on it (`at` along the slab, `h` above it), between the wash basin and the stove. Drawn only; not in the quotation, no rate was given.

Version 117: a chimney that stands alone on the wall has no side board.

Version 118: `cr` on a top unit with a chimney, for example [25, 30]: the right height above the slab in inches, chosen for that home. When the chimney stands higher or lower, the walk shows a yellow caution sign with a red measure line beside it, and stops at the chimney. At the right height the sign is gone.

**Back sheet in a wall box with an open part (version 119).** `bs:'#rrggbb'` on a `wallbox` with `vt:'o'` draws a laminate sheet on the back of the open part, a strip light at its top and, when the open part is more than 16 inches high, a mixie and a kettle to show the size. Only a plan sets it; there is no button for it.

**Caution sign near a wall end (version 120).** When the wall left of the chimney is shorter than 55 inches, the yellow sign becomes smaller so that it is not cut at the wall end.

**Closed side of a concrete loft (version 121).** `se:'l'`, `'r'` or `'lr'` on a `loft` with `rc:1` draws a side sheet where the loft is open at its end. Only a plan sets it. The calculation says that this side is not counted.

## Version 122

- TV unit → "Ivory and wood TV design": ivory panel lifted off the wall with a light behind it, a wood louver strip down to the floor, open lit shelves on the right, a wood top and 3 drawers. "Our usual TV design" goes back. Works in Draw, in the walk and in the quotation lines (`it.pz`).
- Wall box with a mirror on its door (`it.mr`), floor box with a closed dummy at its far end (`it.cd`).
- An update link (`#u=`) without extra plan data now leaves the plan's extras as they are, and clears the old walk colours of a TV unit that got the new design.

## Version 123

- Ivory and wood TV design: the base box now has 3 glass shutters with light inside. "TV box: drawers" brings the 3 drawers back (`it.pd`). The louver strip stops at the base box, nothing below it.

## Version 124

- Ivory and wood TV design: only the centre of the base box is a glass shutter, the left and right are drawers (`pzF`). Buttons: "TV box: centre glass", "all drawers", "all glass" (`it.pd` none, 1, 2).

## Version 125

- Ivory and wood TV design: a PVC louver above it, in the same brown as the louver strip ("PVC louver on top", then its height). An update link can also bring the false ceiling height of a room (`fc`), when the room has none.

## Version 126

- "Ivory and wood" is now "Marble and louver TV design": an ivory marble panel with gold veins in front of a brown louver, light around it, a wall light, lit shelves, ivory drawers and a glass centre. It changes only the look: base box, ledge, lintel, display box and louver keep the sizes he gave, and the ledge stays.

## Version 127

- Marble and louver TV design: the marble runs over the whole width of the panelling. No louver and no wall light at the side; the louver shows only above and below the marble and above the ledge.

## Version 128

- Marble and louver TV design: between the ledge and the lintel a plain wood panel that stands forward, in the wood of the TV box top. The PVC louver starts at the lintel, pasted on the wall, and an LED strip on the step lights it from below.

## Version 129

- Wall panelling → "Half-round design": ivory panel, half-round wood with light around it, a light line, a louver, and shelves one left, one right. In a corner the wider panel gets the half-round wood and the other one the louver, with the middle shelf going around the corner (`it.cz` 1, 2; 3 = both on one panel). "Plain wall panelling" goes back.
- New mica "TV wood", the wood of the TV box top.
- A unit whose place was drawn or tapped keeps that place after the room is opened again (before, some answers could push it to the end of the wall).

## Version 130

- "TV wood" is the first TV wood again (g#b98450), on the TV unit, the half-round design and the mica list. Rooms saved with the version 129 colour change by themselves.
- Half-round design of the wall panelling: no lights.

## Version 131

- Pergola → "Pergola with shelf box": wood posts left and right, in the middle a 9 inch deep box with a leaf panel above and below and 3 shelves, slats with light behind two of them (`it.pf`). "Turn the shelves" opens it to the other side (`it.pfs`), "Plain pergola" goes back. Size, wall and height stay.

## Version 132

- "TV wood" is now a red-brown oak with its own grain (`oakDraw`, drawn by us, no picture file). Everything that had the TV wood takes it by itself, also in saved rooms.

## Version 133

- The earlier TV woods change to the TV wood of today also in rooms that were already saved on the phone (`newWood`), in Draw and in the walk. The grain covers the whole half-round panel in Draw.

## Version 134

- Pergola → "Pergola with shelves" (`it.pf` 2): one 9 inch deep frame in line with the entrance arch, broad posts, a shelf on the left, an open box for plants, two shelves on the right, small spot lights. The arch shows its own mica in Draw.
- LED light fades smoothly in Draw and in the walk; Draw has soft reflections on the materials.

## Realistic view (`/real/`)

- A link `/real/#v=<file>.<key>` opens rooms that were rendered with real light, seen all around (drag to look, two fingers to zoom, a button per room). The round pictures and their list lie locked in `dist/draw/plans/`, the same way as the other links. No sizes, no rates. They are made outside of this repository from the 3D of the walk, so a change in Draw does not change them: they are rendered again when the design is final.
- `/draw/#w=<file>.<key>` joins a realistic view to the home of the same name on that phone (`realview.js`, `olive-real-1`). Then "Realistic view" stands on the project page, in the rooms that are in it, and in the walk; Back leads to where he was. (Version 135)
- "Realistic view" now stands in every project (project page, rooms, walk on his phone). When the pictures of the home or the room are not made yet, it gives a ready message with the project link to send to Claude (`realAsk` in `app.js`). `#m=<home>&r=<room>` opens this from the walk. How the pictures are made: `scripts/realistic/README.md`. (Version 136)
- One finger turns the room all round everywhere (one swipe = 360 degrees): in 3D, and from the top view, which then becomes the 3D. Only Pen (draws), Slide, and Move in the plan use the finger for something else. A lost finger-up of the phone no longer blocks the turning. (Version 137)
- Room look "Beige gloss and wood" (`gloss` in `look.js`): every shutter high gloss beige, every board that is not a shutter (sides, open boxes, inside of the basket unit) in the red-brown oak. The builder marks those boards with `userData.op`. A `#u=` link with `plan.lk={room:look}` changes only the look of that room: every unit stays. (Version 138)
- Loft on a concrete slab: the doors start at the bottom of the slab (lintel level, 84) and cover its 4 inch edge; the slab is drawn behind them. `lift` is that bottom line. (Version 139)
- `r.hl`: a handleless room ("Handles" on the room card). Doors, drawers and loft doors get no handle but an edge cut at 45 degrees behind; only the glass display (crockery), the tall unit and the pantry keep a handle (`gripless` in `parse.js`).
- The walk takes its roof height from the measured ceiling of the rooms (`r.h` without a false ceiling), else 11 ft. A `#u=` link with `plan.up={room:{h,hl,loft:[…]}}` adds this to a room he already has; a top box that reaches into the loft comes down to it (`roomUp`).
- L-shaped loft: the second loft starts where the first one ends; `xl` lets its slab go on into the corner, `bw` puts a plain wall behind it on an open side. Pantry with a microwave space: `mw:{a,h}` (doors up to a, open for h, doors above); "Microwave space in the middle" on the pantry card. (Version 140)
