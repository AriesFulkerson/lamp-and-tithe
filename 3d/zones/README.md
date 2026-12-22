# How to build a zone

One file, `3d/zones/zN.js`, plus Blender models in `3d/models/zN/`. Zone files only register things through `LTZ` (its code is at the top of `../index.html`). The rules of the game run on a flat map in pixels: `WW` 4400 wide, `WH` 3000 tall, y grows toward the camera. `U` = 40 pixels is one 3D unit. The player's radius is 13 px, walks 190 px/s and is about 1.75 units tall.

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
  chests:[[x,y,'itemId'], ...4],     // real map pixels. Keep 150+ px from walls
  altars:[[x,y], ...8],              // optional; the default is 8 spread out. Altar 0 is where you arrive
  lore:['line', ['line', G=>condition], ...],
  cols:{m:['z3 model name',...], h:[1.6,2.6], n:60, r:[20,34], gap:170},   // solid things you can't walk through, scattered by a fixed seed
  solids:[{x,y,r,m:'modelName',h:3,ry:0}],                 // solid things at chosen places
  decor:[{m:'modelName', n:60, h:[.4,.8], keep:60}],       // not solid; scattered. All of these are drawn as instances, so 60 is cheap
  wall:'modelName',                  // optional border wall model (its long side is x)
  tiles:'modelName' | false,         // floor tile model (square, flat, top is up), or false to show only the painted ground
  ground(f,W,H,r){...},              // paint the ground: f = 2D canvas context in map pixels, r() = seeded random. Painted over the default bricks, so fill first
  enter(G){}, night(G,n){}, step(G,dt){},                  // enter: when you arrive (also after a load). step: every frame of play
  build(G3,group){},                 // once per visit: your own 3D things, add them to group
  draw(G3,t,dt){},                   // every drawn frame
  map(c,k,ox,oy){},                  // optional extra marks on the minimap
  bossEnd(G,how){ return true }      // optional: take over what happens after the last boss (true = handled)
})
```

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
Enemy fields: `x y r hp max k ph(own phase) born cd broken(>0 = beaten and fleeing) hit agro roam mark sz`. Put your own state on `e`. A beaten enemy (health under 35%) flees for 3 seconds: letting it go is mercy, killing it is a kill. Don't break that.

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
Bosses kneel for 9 seconds at 35% health: strike or spare. Boss skeleton motions: Walking, Cast, Kneel, Slam (hands hit the floor), Charge, Roar.

## G, the game API

State: `G.S` (`S.p` player `{x,y,light,face,dash,inv}`, `S.en` enemies, `S.lamps`, `S.night`, `S.phase` 'calm'|'night', `S.t`), `G.S.zs` = your zone's own state, emptied on every visit, `G.S.flags` = saved with the run (story choices). `G.WW G.WH G.U G.TAU G.GODS`.
- `G.hurt(d,quiet)` hurts the player (quiet = drain, no hit flash). `G.hurtEnemy(e,d,by)`. `G.heal(n)`.
- `G.spawn(kind,{x,y},mark?)`: returns the enemy. `G.bolt(x,y,angle,speed,dmg,'r,g,b',life=2.5)`: enemy shot. `G.shot(...)`: the player's side.
- `G.area({x,y,r,t:1,dmg:12,c:'#ff6a4a',shape?,then(G){}})`: a warned area that lands after t seconds. The best tool for hazards and boss attacks. `en:20` also hurts enemies in it.
- `G.fire(x,y,seconds)` ground fire. `G.fx(x,y,color,count,speed)` sparks. `G.ring(x,y,r,color)`. `G.word(x,y,text,color)`. `G.say(text,seconds)`. `G.shake(.3)`. `G.buzz(ms,strong,weak)`. `G.snd(freq,seconds,'sine',volume,toFreq)`.
- `G.drop(x,y,god,count)` currency: 0 blood, 1 tears, 2 daring. `G.ember(x,y,light)`. `G.give(itemId)`. `G.pay(god,n)` returns false if they can't.
- `G.spot({id,x,y,r:70,label:'talk',use(G,spot){}})`: something you press F / LB / tap on. Call it in `enter`. `G.unspot(id)`.
- `G.ask(title,text,[{b:'Bold choice',t:'what it does',off:false,fn(G){}}])`: a menu that pauses the game and works on controller and touch.
- `G.D(a,b)`, `G.rnd(a,b)`, `G.clamp`, `G.push(o)` keeps out of walls and columns, `G.near(r)` = enemies within r of the player, `G.setN(set)` pieces worn, `G.lv()` difficulty level, `G.glow(lamp)`, `G.tier(lamp)` -1 turned, 0, 1 devoted, `G.favor(lamp,v,'word')`.

## Gear and set effects

```js
LTZ.set('apprentice',['Chandler\'s Apprentice','per piece text','All three: text.']);
LTZ.item('achood',{n:'..',slot:'hood'|'cloak'|'gloves',set:'apprentice',z:2,d:'one line of story', col:'#c89a50'});   // z = zone index; col = the dye on the hero
LTZ.mod('lampCost',(G,v)=>v-2*G.setN('apprentice'));
LTZ.on('kill',(G,e,by)=>{...});
```
Numbers you can change with `mod`: `lampCost maxLight dealt(v,e,by) taken(v,quiet) speed rate(seconds between shots) dashCd dashT drain lampHeal favor(v,lamp) glow ember knock dusk`.
Events for `on`: `kill(e,by) spare(e) hurt(d) dash shot(shot) hit(shot,e) plant(lamp) night(n) dawn enter(zone) step(dt) flare build(G3,group) draw(G3,t,dt)`. The last two run in every zone, for things that travel.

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
