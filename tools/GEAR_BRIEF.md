# Brief for a gear builder

You make the real 3D clothes for two gear sets (six pieces: hood, cloak, gloves, twice) of "The Lamp and the Tithe", a dark, quiet, sad, slightly strange browser action game. Until now these sets only tinted the hero, and the owner said: "none of the new gear is visible". Your job is that putting on ONE piece visibly changes him, from the normal game camera.

Read first: `tools/blender/gear.py` (the clothing kit), `tools/blender/kit.py` (all of it), your sets' names and lore in `3d/zones/zN.js` (search `LTZ.item(`; zone 2's are `ITEMS` in `3d/index.html`), `tools/GEAR_BRIEF.md` to the end. `tools/shots/gear/t_sheet.png` shows the hero in plain test pieces: a man with a CANDLE FOR A HEAD (wax drips over his face, small flame-shaped wick), wide short robe, belt with keys, lantern staff in his right hand, book hanging from his left.

## You may only write to
`tools/blender/gear/` (one script per item, named by item id), `3d/models/gear/<item id>.js` (written by the kit), `tools/shots/gear/` (pictures, not in git). Only touch your own items' files. Other builders work next to you: do not edit shared files, do not run git commands that change anything, do not start or stop servers, do not use browser tools, do not use paid services. If the kit has a bug, work around it in your script and report the exact fix. No personal paths in scripts.

## How
1. Script -> `"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P tools/blender/gear/ID.py -- draft` from the repo folder. Look at `tools/blender/out/ID_sheet.png`. Blender runs share one graphics card lock, so they may wait. Run your independent pieces side by side (at most 2 Blenders at a time).
2. In the game: `node tools/gear_look.mjs tools/shots/gear/ID hoodId cloakId glovesId` ("-" for an empty slot, about 20 s) -> `..._sheet.png`: front, side, back, running, attacking, and the real game camera (last picture, the one that matters most).
3. Draft and final overwrite the same game file. The LAST run of every piece must be without `draft`.

## What good looks like
The owner is picky; they rejected earlier work as "bad", "too boxy" and "the hood is ugly". They want gear that looks "progressively more bad ass but still fits the art style".
- The camera looks steeply down. What reads is: the top of the head, the shoulders, the cloak's back and hem, and color blocks. Give each set one bold idea that changes the OUTLINE (a tall crown of rays, a huge upside-down flower, wings, a cage, big shoulder pieces, a long torn hem). Exaggerate it. A set must be recognizable at 90 pixels tall.
- Follow the item's name, lore line and `col`. Use 2 to 4 materials with real contrast (cloth, metal, wax, leather), plus trim, stitches, straps, charms, wear. A little `glow` where the lore allows it.
- Hoods: he is a candle keeper. Let the candle, wax or eyes show through somehow (flame through a crown, wax running out under a helm, glowing eyes behind a visor). Never an empty black hole for a face. If the hood really replaces his head use `done(hide='hood')` and give it a face of its own.
- Cloaks: cover shoulders and back down toward the hem, thick cloth with folds, ragged or shaped hem, a readable shoulder line. The arms swing forward and the legs run: use `wear(o, CLOAK)` for the long parts so they do not follow the arms, and `wear(o)` for tight parts. Keep hems above z .05 and keep the front open enough that the belt or something interesting shows. Do not block the staff (right hand) or the book (left hand).
- Gloves: start from `shell(...,'arms'|'hands',...)` with `wear`; the fingers curl into closed fists in the game, so nothing stiff over the fingers. Big cuffs, bracers and knuckle pieces are what reads: bind those stiffly to `RightForeArm` / `RightHand`. Make one side, `mirror()` it, and bind the copy to the Left bones.
- No plain boxes, balls or cylinders left visible as such. No holes, no body poking through, nothing floating, in every one of the six pictures.
- Each piece also has to look right alone and mixed with another set.
- Budget per piece: 1500 to 3500 triangles, texture 512 (1024 only for a big cloak that needs it), file under 450 KB. No new lights.
- At least 2 honest rounds per piece: look, name what is wrong, fix, repeat. Compare the two sets side by side: they must not look alike.

## Report (under 250 words)
Each piece's one idea, final file size, which pictures you looked at, what you are not happy with, kit bugs. Say plainly what you did not check. Leave the final set pictures as `tools/shots/gear/SETNAME_sheet.png`.
