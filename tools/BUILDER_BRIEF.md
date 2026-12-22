# Brief for a zone builder

You build one zone of "The Lamp and the Tithe", a browser 3D action game (dark, quiet, sad, a little strange; vampire-survivors crowds with souls-like bosses and lore). Repo: `this folder`.

Read first: `3d/zones/README.md` (the whole API), `STORY.md` (your zone, recurring characters, bosses table, gear sets), `tools/blender/kit.py` (all of it). For how zones 1 and 2 are written, look at `ZONES`, `KINDS`, `ITEMS` and `bossAtk` in `3d/index.html`.

## You may only write to
- `3d/zones/zN.js` (your zone), `3d/models/zN/`, `tools/blender/zN/` (your Blender scripts), `tools/shots/zN/` (pictures, test scripts; not in git)
Everything else is shared with other builders working right now: do not edit it, and do not run git commands that change anything (no add, commit, stash, checkout). If the engine or kit has a bug or lacks something, work around it in your own files and list it in your final report with the exact fix.

## Models: made in Blender by script, no paid services
`"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P tools/blender/zN/name.py -- draft` (about 20 s) while shaping; leave out `draft` for the final (1 to 3 min; the graphics card is shared through a lock, so it may wait). Then open `tools/blender/out/name_sheet.png` (front, side, back) and judge it honestly.

The owner is picky and has rejected earlier hand-made models as "bad", "too boxy" and "ugly". So:
- Start from a strong, readable silhouette seen from above at an angle (the game camera looks down about 50 degrees; a mob is about 80 px tall on screen). One bold idea per creature. Exaggerate it.
- Organic bodies: many overlapping `blob` and `tube` pieces run through `fuse`, then `sculpt`, `dent`, `shape`. Limbs must overlap the torso deeply. Cloth is `lathe` or `from_data` sheets with `folds`, ragged hems, thickness. No plain boxes, cylinders or balls left visible as such.
- Faces: hollow sockets with glowing eyes, or a mask, or wax running over a face. Never an empty black hole.
- Layer detail: 2 to 4 materials with real color contrast, straps, chains, stitches, drips, worn edges. Light accents with `glow`.
- Work through at least 3 rounds per creature: draft, look, name three things that are wrong, fix, repeat. Compare with `3d/models` heroes of zones 1 and 2 in a game screenshot; yours stand next to them.
- Budget: small enemies 5-7k triangles, 512-1024 texture; elites 8-10k; bosses 12-14k, 1024 texture; props 300-2500, 512 texture. Whole zone folder under 9 MB.
- Original designs only.

You need: every new small enemy and elite, all 3 bosses, 2-3 big solid props (`cols`), 2-4 small scattered props (`decor`), and optionally a wall and floor tile. Model names must start with `zN` letters to be unique (example `z3hound`).

## Play it
The server at http://localhost:8768 is already running: do not start or stop it. Do not use browser tools. Use `node tools/play.mjs tools/shots/zN/test.js tools/shots/zN/shot` (read its header) and look at the pictures. Check, with real play through `run`:
1. `go(N-1)` works, no page errors, the zone looks rich and different from the others, readable, not too dark.
2. Every enemy and boss: `look(...)`, walking, each attack with its warning, kneeling. Feet do not slide much, nothing is stuck in the floor.
3. Every boss move can be dodged on foot or with a dash, and can hit someone who stands still. Boss fights last about 60 to 120 seconds for a player with zone-level gifts.
4. Sparing and killing both work; drops, gear sets and lairs work; chests are reachable (not inside a solid).
5. Try to cheat: stand behind a column, stand on an altar, kite forever, dash through walls. Fix what breaks.
6. Speed: time `L.step` and `draw` with 40 enemies; step under 2 ms, draw calls reasonable, light count unchanged.
Only kill processes you started yourself.

## Add your own ideas
The owner said: "I'm open to everything you can think of that I didn't think of, keep it fun and the same direction." Give your zone at least: one hazard or toy that belongs only there, one person, stall, shrine or secret to interact with (`spot` + `ask`), and one surprise. Keep it understandable without a manual: a short `hint` the first time.

## Agreed names (other builders rely on them)
Enemy kinds: z3 `hound`; z4 `gardener`, elite `ashchoir`; z5 `chained`, elite `penitent`; z6 `soldier`, elite `bannerman`; z7 uses `hound gardener chained soldier` and the elites above (list their model files, like `z3/z3hound`, in its `models`), plus its own.
Model files for those: `z3/z3hound z4/z4gardener z4/z4ashchoir z5/z5chained z5/z5penitent z6/z6soldier z6/z6banner`.
Story flags in `G.S.flags`: `wrenNotes` (number of Wren's notes found, zones 1-6), `wrenLamp` true if her lamp was relit in zone 4, `wren` 'spared' or 'killed' in zone 6, `toll` (light paid to the Price-Taker), `tally` (times the Tallyman was dealt with). `G.S.spared0` true if the Snuffer was spared in zone 1.
Every zone 1-6 places one note by Sister Wren (a scratched stone, `G.spot`, add 1 to `wrenNotes` once per run using a flag like `note3`), more cheerful early, worse later.

## Report
Finish with: what is in the zone, the files, each thing you tested and what happened, what you are not happy with, and engine or kit bugs. Say plainly what you did not test. Keep it under 500 words.
