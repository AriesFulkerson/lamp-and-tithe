# How to build a zone

One file, `3d/zones/zN.js`, plus Blender models in `3d/models/zN/`. Zone files only register things through `LTZ` (its code is at the top of `../index.html`). The rules of the game run on a flat map in pixels: `WW` 9200 wide, `WH` 6300 tall, y grows toward the camera. `U` = 40 pixels is one 3D unit. The player's radius is 13 px, walks 190 px/s and is about 1.75 units tall.

`G` is the game API. Every callback gets it as its first argument (it is also `LTZ.api` once the game has started).

## Zone

```js
LTZ.zone(2, {                       // zone 3 of the story = index 2
  n:'The Tallow Market', short:'Tallow Market', sub:'one line for the title card',
  models:['z3/hound','z3/stall'],   // files in 3d/models without .js; loaded only when the zone is entered. A changed file: 'z3/hound.js?v=2'
  bg:'#120b06', tint:'#ffdca0',     // background; tint multiplies floor, walls and columns
  moon:['#ffcf8a',.16], hemi:['#8f7fc0','#3a1c2a',.17],   // light color and strength
  music:{root:110, scale:[0,2,3,7,8], beat:1.1, wave:'triangle'},  // quiet generated music
  roster:{hound:[1,3], shade:[1,3], spit:[2,2]},           // kind:[first night, weight]
  elites:{1:['knight'],2:['pricer'], ... 7:[...]},         // elites per night
  marks:.2,                          // optional chance that an enemy is marked
  boss:{...}, lairs:[{...},{...}],   // see Bosses. The two lairs are the optional bosses
  chests:[[0,0,'itemId'], ...4],     // only the item matters: the map decides where they stand
  altNames:['Altar of the Urns', ...8], // optional names for the travel menu. Altar 0 is where you arrive. Never give x,y: the map decides
  land:{...},                        // the shape of the map and the places on it: see The land
  void:'#0a0508',                    // optional color inside the walls (default: bg)
  lore:['line', ['line', G=>condition], ...],
  cols:{m:['z3 model name',...], h:[1.6,2.6], n:60, r:[20,34], gap:170},   // solid things you can't walk through, scattered by a fixed seed
  decor:[{m:'modelName', n:60, h:[.4,.8], keep:60}],       // not solid; scattered (n is multiplied by 2.2 for the big map). hug:true = against walls and columns. in:'wall' = inside the solid ground, deep:[26,130] px in, for tree lines, rooftops, rock
  wall:'modelName',                  // optional border wall model (its long side is x)
  tiles:'modelName' | false,         // floor tile model (square, flat, top is up), or false to show only the painted ground
  ground(f,W,H,r,M){...},            // paint the ground: f = 2D canvas context in map pixels, r() = seeded random, M = the map. The game darkens the inside of the walls afterwards. Painted over the default bricks, so fill first
  enter(G){}, night(G,n){}, step(G,dt){},                  // enter: when you arrive (also after a load). step: every frame of play
  build(G3,group){},                 // once per visit: your own 3D things, add them to group
  draw(G3,t,dt){},                   // every drawn frame
  map(c,k,ox,oy){},                  // optional extra marks on the minimap
  bossEnd(G,how){ return true }      // optional: take over what happens after the last boss (true = handled)
})
```

## The land (maps are built from a seed; nothing has a fixed place)

`3d/maps.js` makes a new map for every run: clearings for the 8 altars, 2 lairs, 4 chests, your own set pieces and some plain rooms, joined by paths, with solid ground between. Lairs and chests are dead ends. The same seed gives the same map, so a run keeps its maps. **No x,y written in a zone file is allowed any more**: everything asks the map `M`.

```js
land:{ room:'blob'|'round'|'rect', path:'wind'|'bend'|'straight',   // shape of clearings and of the ways between them. rect + bend = halls and courts
  half:[120,185],       // half width of the paths in px. Not under 100: the biggest boss must fit
  loops:.4,             // 0..1 how many extra ways around. low = maze-like, high = open
  rooms:20, roomR:[200,340],       // plain clearings
  walk:.5,              // share of the map that is open ground (.4 tight, .6 very open)
  rough:26,             // how ragged the walls are (not for rect)
  startR:300, altarR:215, lairR:350, chestR:125,
  sites:[{id:'bell', n:5, r:220, far:1500, near:4000, dead:false, shape:'round', maybe:true}],   // your set pieces: n of them, clearing radius r, optional distance from the start; dead = a dead end; maybe = the map may leave it out
  arrange(M){ ... } }   // called while a map is made: put your solid things down, and work out every position you need
```
`arrange` may run several times (each new map, and again if something was out of reach) and also outside the browser, so: reset all your own position lists and caches at its top, use only `M.r()` / `M.rr(a,b)` for chance (never Math.random), and don't touch LTZ.api, THREE or the DOM in it. Only one map is alive at a time, so module variables set in `arrange` are always right for the current map. Afterwards the same map is `G.M`, `G3.M` and the last argument of `ground`.

What `M` has: `W H`, `altars [[x,y]..8]`, `lairs [[x,y],[x,y]]`, `chests [[x,y]..4]`, `sites.bell = [{x,y,r,a}..]` (`a` = for dead ends the direction of the way in, else random; rect rooms also have `w h` half sizes), `nodes` (every clearing; `.kind` altar lair chest site room, `.start`), `links` (every path: `{a,b,w,pts:[[x,y]..]}`).
- `M.clear(x,y)`: px to the nearest wall; below 0 = inside the wall. The most useful one. Capped at 170.
- `M.free(x,y,r,gap=60,wall=0)`: open ground, not on an altar, lair, chest or solid. `M.pick(r,{gap,wall,max,at:[x,y],within,away})` -> a random such `[x,y]` or null (`max`: at most this far from a wall; `away`: at least this far from the start).
- `M.solid({x,y,r,m:'model',h,ry})` a solid thing (`hide:true` = blocks but is not drawn). `M.long(model,x,y,ry,h,r,[offsets])` one long model with a row of circles; returns false if it does not fit.
- `M.keep.push([x,y,r])` keep a place free of later things. `M.marks.push([x,y,'name'])` the map is only accepted if the player can walk there: mark every place a quest, note or secret needs.
- `M.along(step)` points on the paths `{x,y,a,w}`; `M.walls(step,off)` points along the walls `{x,y,a}` with `a` facing away from the wall: for shelves, statues, benches, torches.
- In play: `G.clear(x,y)`, `G.sees(a,b,r)` straight line without a wall, `G.snap(x,y,r)` -> nearest open `[x,y]`, `G.reach(x,y,angle,len)` how far until a wall, `G.M.addSolid(o)` + `G.M.solids.push(o)` / `G.M.dropSolid(o)` for walls that come and go, `G.known(x,y)` has the player seen this place. `G.push(o)` also keeps out of walls. `G.COLS` = `M.solids`; for tests every frame use `G.M.cols(x,y)`, the few near a point.

Ordinary enemies find their way around walls by themselves. Your own movement, teleports, landing spots, charges and thrown things must respect walls: end a teleport with `G.snap`, a charge with `G.push` or `G.reach`, and place areas and summons on open ground. Attacks drawn on the floor may cross walls.

Drawing: use `G3.many(name,[{x,y,h,ry}],shadow)` for anything placed all over the map (cut into squares; only those near the player are drawn). `G3.inst` draws all of them all the time: only for a handful. Your own per-frame work must be about what is near the player (within ~1100 px), not the whole map. Text must not name a compass direction unless it is worked out from the map.

`map(c,k,ox,oy,known)`: only draw what `known(x,y)` says the player has seen.

**What makes it good:** something worth finding every 10 to 15 seconds of walking (190 px/s): a set piece, a prop with a story, a hazard, a secret, a small reward. Set pieces should be recognizable places, dressed as groups, with their solid props around the edge of the clearing and room to fight in the middle. Vary the rooms: use `M.nodes.filter(n=>n.kind==='room')` and give each a small theme.

Check: `node tools/maptest.mjs 60 N` (N = zone 1..7, `pic=folder` draws them) must say 60 of 60 good. To look and play: `node tools/play.mjs script.js out` (needs `node tools/serve.mjs` running), where `go(zone0,night,seed)` picks the map.

## Enemies

```js
LTZ.kind('hound',{hp:40,sp:150,dmg:9,r:15,em:5,   // health, speed px/s, damage, radius px, light it leaves. The game scales health and damage by zone
  model:'hound', h:1.2,          // MODELS name and height in units. No model file yet: base:'shade' (or husk, moth, spit) draws that body
  hover:.2,                      // optional, floats
  sway:'robe'|'flap'|null,       // only for models without a skeleton: robe = hem drifts, flap = parts past |x|>.09 beat like wings
  walk:1.2,                      // units per second the Walking motion covers at normal speed (tune until feet don't slide)
  near:30,                       // plays Punch when the player is this close
  elite:'Price-Taker', sz:1.2,   // elites only: the name over its head and the size factor
  hint:'Shown the first time one appears.',
  ai(G,e,dt,o){},                // every frame before it moves. o={tx,ty,sp,d,ux,uy}: change o.sp/o.tx/o.ty, or return true if you moved it yourself
  hurt(G,e,d,by){return d},      // change or block damage (0 blocks). by: 'you', 'lamp' or undefined
  die(G,e,how){},                // how: 'kill' or 'spare'
  touch(G,e){},                  // when it bites the player
  pose(v,e,o,w){},               // extra animation. v = its Group, w = v.u (w.R.bone.Head and so on), o={dt,t,br,bob,p}
  look(G3,v,e){}                 // once, when its body is made: add glows or props to v
})
```
Enemy fields: `x y r hp max k ph(own phase) born cd broken(>0 = beaten and fleeing) hit agro roam mark sz`. Put your own state on `e`. A beaten enemy (health under 35%) flees for 3 seconds: letting it go is mercy, killing it is a kill. Don't break that. Elites and bosses never give up: they fight to the last of their health (`brk(e)` in index.html is 0 for them), then kneel where they fell (4 s and 9 s) without running.

## Wicks (Kindling)

There are no planted lamps. An ordinary enemy brought under 35% health (an elite: 0) staggers (`e.broken` counts down from 4.2; above 2.9 it stands still, then it flees). Within 270 px the player presses a god's button and it gets up as a **Wick**: the same body, lit like wax, on the player's side. Wicks are `S.lamps`: `{g (0 Vael 1 Ysme 2 Korr), k (what it was), x,y,r,sz, fav (wax left 0..100, its life), zeal (0..100, bright from 40), el (elite), T (seconds it burns), tg (its target), fa (facing), ph, cd, born, jab}`. At most 3. They follow the player, fight what is near, and burn down over about 26 s of fighting (elites 46 s), slower in peace.
- Vael: roams far, burns, kills. Ysme: stays close, heals in its glow, never kills. Korr: draws enemies onto itself, slows them, hardens with every blow (`grit`).
- Ends (`how`): 'free' burned all the way down (tears; every 10 freed raise maximum light; the god's last act), 'snuff' by hand (hold E or LT: a blast by wax left, light, blood), 'eaten' by enemies, 'gift' (it saved the player, once a night).

A kind's own trick, all optional:
```js
wick:{ style:'melee'|'shoot'|'dart'|'guard', hint:'shown the first time',
  sp, dmg, cd, range, reach, life, blast:1.3, blastR:1.2, flame:1.9,   // flame = height of the flame on its head
  start(G,w){}, step(G,w,dt,e){},   // e = its target or null; return true if you moved it and struck yourself
  atk(G,w,e,dmg){},                 // instead of the plain blow; dmg is already scaled
  end(G,w,how){} }
noWick:true                         // on the kind: things, not creatures
```
`G.wickDmg(w,e,base)` scales a trick's plain damage. Deal damage only with `G.hurtEnemy(e, G.wickHit(w,e,dmg), 'lamp')`, so Ysme's never kill. `G.makeWick({k,x,y},god)`, `G.endWick(w,how,quiet)`, `G.hurtWick(w,d,'word')`, `G.favor(w,v,'word')`, `G.cap()`. `die` is also called with how = 'kindle'. `pose` and `look` get the Wick as `e`; after a load it has only the fields above.

## Bosses

`boss` and each of `lairs` are:
```js
{n:'The Chandler', model:'chandler', h:4.6, sz:1, hp:1700, walk:1.2,
 sum:'hound', n2:2, every:8, ring:12, c:'255,190,90',    // every N seconds: calls n2 of sum and throws a ring of bolts in color c (sum:null for none, ring:0 for none)
 at:[x,y], col:'#ffb04d', drop:'itemId', found:'..', falls:'..',  // lairs only
 arrive:'..', kneel:'..', spared:'..', killed:'..',               // last boss only
 base:['slam','charge'],         // which of the standard attacks it also uses ([] for none)
 moves:[{id:'pour', min:0, max:420, wind:1, cd:[2.5,4], w:2, anim:'Slam',   // distance range, seconds of warning, pause after, how likely, motion: Slam Charge Cast Roar
   tele:(e,A)=>[{circle:[A.x,A.y,120]}],    // the red warning on the floor: circle [x,y,r], line [x,y,angle,length,halfWidth], cone [x,y,angle,length,halfAngle], ring [x,y,r1,r2]
   aim:true,                                // keep turning toward the player until .3 s before the end
   run(G,e,A){},                            // the attack lands. A = {x,y (player's place at the start), a (angle), t}
   dur:1.5, chan(G,e,dt,A){} }],            // optional: keeps going for dur seconds
 tick(G,e,dt){}, phase2(G,e){},  // phase2 fires once at 60% health
 hurt(G,e,d,by){return d}}
```
Bosses kneel for 9 seconds when their health is gone: strike or spare. Boss skeleton motions: Walking, Cast, Kneel, Slam (hands hit the floor), Charge, Roar.

## G, the game API

State: `G.S` (`S.p` player `{x,y,light,face,dash,inv}`, `S.en` enemies, `S.lamps` your Wicks, `S.night`, `S.phase` 'calm'|'night', `S.t`), `G.S.zs` = your zone's own state, emptied on every visit, `G.S.flags` = saved with the run (story choices). `G.WW G.WH G.U G.TAU G.GODS`.
- `G.hurt(d,quiet)` hurts the player (quiet = drain, no hit flash). `G.hurtEnemy(e,d,by)`. `G.heal(n)`.
- `G.spawn(kind,{x,y},mark?)`: returns the enemy. `G.bolt(x,y,angle,speed,dmg,'r,g,b',life=2.5)`: enemy shot. `G.shot(...)`: the player's side.
- `G.area({x,y,r,t:1,dmg:12,c:'#ff6a4a',shape?,then(G){}})`: a warned area that lands after t seconds. The best tool for hazards and boss attacks. `en:20` also hurts enemies in it.
- `G.fire(x,y,seconds)` ground fire. `G.fx(x,y,color,count,speed)` sparks. `G.ring(x,y,r,color)`. `G.word(x,y,text,color)`. `G.say(text,seconds)`. `G.shake(.3)`. `G.buzz(ms,strong,weak)`. `G.snd(freq,seconds,'sine',volume,toFreq)`.
- `G.drop(x,y,god,count)` currency: 0 blood, 1 tears, 2 daring. `G.ember(x,y,light)`. `G.give(itemId)`. `G.pay(god,n)` returns false if they can't.
- `G.spot({id,x,y,r:70,label:'talk',use(G,spot){}})`: something you press F / LB / tap on. Call it in `enter`. `G.unspot(id)`.
- `G.ask(title,text,[{b:'Bold choice',t:'what it does',off:false,fn(G){}}])`: a menu that pauses the game and works on controller and touch.
- `G.D(a,b)`, `G.rnd(a,b)`, `G.clamp`, `G.push(o)` keeps out of walls and columns, `G.near(r)` = enemies within r of the player, `G.setN(set)` pieces worn, `G.lv()` difficulty level, `G.glow(lamp)`, `G.tier(wick)` 0 burning, 1 bright, `G.favor(lamp,v,'word')`.

## Gear and set effects

```js
LTZ.set('apprentice',['Chandler\'s Apprentice','per piece text','All three: text.']);
LTZ.item('achood',{n:'..',slot:'hood'|'cloak'|'gloves',set:'apprentice',z:2,d:'one line of story', col:'#c89a50'});   // z = zone index; col = the dye on the hero
LTZ.mod('lampCost',(G,v)=>v-2*G.setN('apprentice'));
LTZ.on('kill',(G,e,by)=>{...});
```
Numbers you can change with `mod`: `maxLight wicks(how many you can keep) burn(wax lost a second, wick) kindleCd(seconds between kindlings, 5) wickDmg(v,wick,e) dealt(v,e,by) taken(v,quiet) speed rate(seconds between shots) dashCd dashT drain lampHeal favor(v,lamp) glow ember knock dusk`.
Events for `on`: `kill(e,by) spare(e) hurt(d) dash shot(shot) hit(shot,e) kindle(wick) wickEnd(wick,how,quiet: true when they are only let go at a change of zone) night(n) dawn enter(zone) step(dt) flare build(G3,group) draw(G3,t,dt)`. The last two run in every zone, for things that travel.

## G3, for build and draw

`T` (three.js 0.147), `U`, `scene`, `halo` (soft glow texture), `sprite(color,size,opacity)` additive glow, `flat(material,y)` ground decal (scale .set(s,s,1)), `live3(color,size)` real fire, `flame3(color,size)` cheap flame, `basic(color)`, `prop(name,height)` a mesh of one of your models standing on the floor, `inst(name,[{x,y,h,ry}])` many of them in map pixels, `pool(make)` returns `(list,(mesh,item)=>{})` for things that come and go (make it once, at the top of build), `at` positions: divide pixels by U.

## Rules that keep the game fast and clean

1. **Never add, remove or hide a light.** Changing the number of lights makes every shader rebuild and freezes the game. Use glows (`sprite`), glow() parts in the model, or bright ground decals.
2. No new objects every frame. Use `pool`. Keep per-frame loops small.
3. Everything that hurts must be shown first: at least .6 s of warning, or a visible moving thing.
4. It must work with keyboard, controller and touch. Use `spot` and `ask`, never your own key handlers.
5. US spelling, plain words, no em dashes. Text is short. Tone: quiet, sad, a little strange. Nothing explains itself.
6. Original designs only. No names, looks or characters from other games.

Engine notes: `pose` runs after the skeleton's own motion, so turning a bone there sticks (`w.R.bone.Head.rotation.x += .3`). A circle in `solids` with `hide:true` blocks but is not drawn. Models that fail to load are retried three times.
`enter` runs after `build`, so a lair that depends on the story must also be chosen in `build`. `G.shard()` gives a lantern shard. Kneeling bosses only take damage from aimed shots.

## Levels

Every enemy killed, spared or kindled teaches the player (`learn` in index.html); a full bar is a level: one stat (`STATS`) and one upgrade. Levels offer abilities (`ABIL`, `EVO`), dawn offers gifts. For zone files: `G.learn(n)` teaches n, `G.stat('dmg')` reads a stat (dmg, rate, max, spd, def, wick), event `level` (G, new level) fires, and `LTZ.mod('xp', ...)` changes what is learned. Enemies grow with `fairLv()`, the level a steady player has by then, never with the player's own.

## Teaching (3d/teach.js)
`TEACH` runs a six-step practice at the first altar on a player's first run, then shows each later tip once. Finished lessons are kept in `localStorage['lt-taught']`. While `TE.on`, the night waits, altars can't start it, spots don't answer, and light can't fall below half. Name keys through `G.pb()` so the text fits the controller in hand.
A kneeling elite or boss can only be ended by an attack pressed after it knelt (`shot.f0 > e.knT`) or by `hurtEnemy(e, d, 'mercy')`. Holding the button, burns, Wicks and abilities never take the choice away.

## Graphics files
- `look.js`: the finished picture. The scene is drawn in linear light, then contact shadows, glow, the ACES film curve and grain are added once at the end. The picture's alpha is the glow mask: an opaque custom shader writes 1 (no glow) up to 2 (full glow). Set `material.lkRaw = true` to leave a see-through material alone.
- `surface.js`: PBR maps made from each model's picture (relief, roughness, metalness), procedural noise, rim light, and a small environment per zone for metal to reflect.
- `soft.js`: soft moon and candle shadows, and light glowing through wax, wings and thin edges.
- `water.js`: mirrors, rings and caustics. A zone names its water with `WATER.pool({...})` while it builds.
Every file is optional: without it the game falls back to the plainer look.
