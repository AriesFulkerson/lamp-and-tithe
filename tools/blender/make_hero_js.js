// Packs hero_body.json (from hero_game.py) into 3d/models/hero-blender.js, reusing the old hero's bones and motions.
// Run from tools/blender:  node make_hero_js.js
const fs=require('fs');global.window={};require('../../3d/models/lamplighter.js');const old=window.MODELS.hero;
const nb=JSON.parse(fs.readFileSync('hero_body.json','utf8'));
const p=Buffer.from(nb.pos,'base64'),f=new Float32Array(p.buffer,p.byteOffset,p.length/4);
let top=0;for(let i=1;i<f.length;i+=3)top=Math.max(top,f[i]);
// the candle's top center (for the game's flame): middle of the highest points
let cx=0,cz=0,n=0;for(let i=0;i<f.length;i+=3)if(f[i+1]>top-.012){cx+=f[i];cz+=f[i+2];n++}
// one spare vertex (in no triangle) at the old model's top keeps the game's height scaling exactly as before
const add=(s,b)=>Buffer.concat([Buffer.from(s,'base64'),b]).toString('base64');
nb.pos=add(nb.pos,Buffer.from(new Float32Array([0,1.9,0]).buffer));nb.nor=add(nb.nor,Buffer.from(new Int16Array([0,32767,0]).buffer));
nb.uv=add(nb.uv,Buffer.from(new Float32Array([0,0]).buffer));nb.ji=add(nb.ji,Buffer.from([4,0,0,0]));nb.jw=add(nb.jw,Buffer.from([255,0,0,0]));
const m={pos:nb.pos,nor:nb.nor,uv:nb.uv,ji:nb.ji,jw:nb.jw,idx:nb.idx,bones:old.bones,inv:old.inv,clips:old.clips,map:nb.map,wick:[+(cx/n).toFixed(4),+top.toFixed(4),+(cz/n).toFixed(4)]};
fs.writeFileSync('../../3d/models/hero-blender.js','/* The Lamplighter built in Blender (tools/blender: lamplighter.py, hero_game.py, make_hero_js.js) on the same skeleton and motions as the Meshy hero */\n(window.MODELS=window.MODELS||{}).hero='+JSON.stringify(m)+';\n');
console.log('wick',m.wick,'bytes',fs.statSync('../../3d/models/hero-blender.js').size);
