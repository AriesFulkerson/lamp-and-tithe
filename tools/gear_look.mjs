// Pictures of the hero wearing gear, in the real game.   node tools/gear_look.mjs outPrefix hoodId cloakId glovesId      ("-" = nothing in that slot)
// Saves outPrefix_sheet.png: front, side, back, running, attacking and the normal game camera. Needs the server on port 8768. Takes about 20 seconds.
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import path from 'node:path'; import os from 'node:os';
const [, , out, hood, cloak, gloves, zone = '0'] = process.argv, q = x => x && x !== '-' ? `'${x}'` : 'null', f = path.join(os.tmpdir(), 'gl' + process.pid + '.js');
fs.writeFileSync(f, `await go(${zone},1);const S=L.S,T=THREE,R=L.R3,o0=R.render.bind(R),W=420,H=560,sheet=document.createElement('canvas');sheet.width=W*3;sheet.height=H*2;const X=sheet.getContext('2d');
document.getElementById('zcard').style.display='none';S.en=[];S.dusk=9999;S.p.x+=330;S.p.y+=300;S.eq={hood:${q(hood)},cloak:${q(cloak)},gloves:${q(gloves)}};const G=L.hp.H.gear;
for(let n=0;n<60;n++){G.kit(S.eq);if(Object.values(S.eq).every(i=>!i||MODELS['g_'+i]))break;await wait(100)}G.kit(S.eq);await wait(500);window.VIEW=null;const cam=new T.PerspectiveCamera(30,W/H,.1,60);
R.render=(s,c)=>{if(!window.VIEW||c!==L.eye)return o0(s,c);const p=L.hp.H.root.parent.position,a=VIEW[0];cam.position.set(p.x+Math.sin(a)*VIEW[1],VIEW[2],p.z+Math.cos(a)*VIEW[1]);cam.lookAt(p.x,VIEW[3],p.z);o0(s,cam)};
const mv=(n,o)=>{for(let i=0;i<n;i++){S.en=[];S.p.light=100;L.step(1/60,{x:0,y:0,fire:false,ang:Math.PI/2,...o});L.draw(60+i/60,1/60)}};
const snap=(i,v,n,o)=>{window.VIEW=null;mv(n,o);window.VIEW=v;L.draw(70+i,.0001);const c=R.domElement;let w=c.width,h=c.height;if(v)X.drawImage(c,0,0,w,h,(i%3)*W,(i/3|0)*H,W,H);else{const r=.36,sw=h*r*W/H,sh=h*r;X.drawImage(c,w/2-sw/2,h/2-sh/2-h*.03,sw,sh,(i%3)*W,(i/3|0)*H,W,H)}};
snap(0,[.35,4.4,1.9,.95],40);snap(1,[1.75,4.4,1.7,.95],2);snap(2,[Math.PI-.4,4.4,2.1,.95],2);snap(3,[-.9,4.4,2,.95],14,{y:1});snap(4,[.35,4.4,2.6,.95],5,{fire:true});snap(5,null,30);
R.render=o0;document.body.append(sheet);sheet.style.cssText='position:fixed;left:0;top:0;height:100vh;width:auto;max-width:none;z-index:2147483647';await wait(100);return 'pieces shown: '+(L.hp.H.root.children.concat(L.hp.H.skin.parent.children).filter((o,i,a)=>a.indexOf(o)===i&&o.isSkinnedMesh&&o.visible).length-1)
//SHOT sheet
`);
fs.mkdirSync(path.dirname(out), { recursive: true }); const r = spawnSync('node', [path.join(import.meta.dirname, 'play.mjs'), f, out], { encoding: 'utf8' }); console.log(r.stdout + r.stderr); fs.rmSync(f);
