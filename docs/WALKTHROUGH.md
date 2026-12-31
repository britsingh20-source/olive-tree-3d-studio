# From a finished kitchen to the 3D walkthrough

Bright finishes the rooms in Draw mode and sends the **project link** (or a room's 3D link). His rule (31 Dec 2026): identify each and every unit, and ask him about each one before its 3D model is developed.

1. Read the link, not a screenshot: `#p=` is unpacked by `unpackProject` in `dist/draw/project.js`, `#s=` is one room. It holds every unit with type, wall, position, width, height, depth, doors, handle side and its parts (cutlery + thali, oil, pan, S corner, shutters, dummy).
2. Write the list of units, room by room. Use the names and numbers of the measurement list. The colours in the picture are the key in `UNITCOL` (`dist/site/parse.js`): below the slab green, top boxes cream, pantry mustard yellow, tall unit blue, box unit brick red, wall box violet, crockery unit teal; the open box has his own colour. They are not finishes.
3. Ask about **one unit at a time**, in simple words, with a picture where only that unit is coloured and everything else is grey: finish (mica or laminate and its colour), handle, what is inside, open or closed in the video, lights. Give his earlier answer as the first choice when the same finish is likely.
4. Never guess a size or a finish. A unit with dashed lines has a size missing: ask for it first.
5. Build each unit after its answers, show it, then go to the next one. Make the walkthrough video when all are approved.

Customer names, rates and contact details never go into this public repo.
