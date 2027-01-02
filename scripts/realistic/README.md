# Realistic view: how to make it for a home

Standing rule (2 Jan 2027): every new project gets the realistic view of **every room**, opened by the "Realistic view" button inside the same project (Draw: project page and rooms; walk). Never as a separate page link only.

Needs `pip install bpy playwright pillow numpy` (Blender as a module, CPU is enough). About 17 minutes a room on 2 cores, so run it in the background, one room after the other.

1. Get the project link (`/draw/#p=…`) from him: the button copies it with a message. Keep it in a work folder outside the repo; it is the customer's.
2. `python3 -m http.server 8980 -d dist &` and `export WORK=<work folder>`
3. `python3 scripts/realistic/dump.py '<project link or project.json>'` — the exact 3D of the walk: geometry, sizes, colours.
4. `python3 scripts/realistic/room.py "<Room>" --fast` (1 minute) for each room. Look at it: standing place, light, colours, black or missing faces. Correct with `--at x,y,z --look x,y,z --exp n`. Do not change the design or the sizes.
5. `python3 scripts/realistic/room.py "<Room>"`, then `python3 scripts/realistic/join.py <Room_name>` (spaces become `_`).
6. `HOMENAME='<exact project name>' DATE='2 Jan 2027' node scripts/realistic/pack.mjs dist/draw/plans $WORK/reallink.json 'Hall=<file>_pano.jpg:0:72' 'Kitchen=…'` — locks the pictures and prints `#v=<file>.<key>`. All rooms go into one call. Keep `reallink.json`, so the link stays the same when a room is made again.
7. Push, wait for Pages, then give him ONE link: `/draw/?v=<n>#w=<file>.<key>`. Tapped once in the browser where he draws, it joins the view to his project. The key and the customer's name never go into the repo, commit messages or docs.

After a change in the design the pictures must be made again: tell him so, and make only the changed rooms.
