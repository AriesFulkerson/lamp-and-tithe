/* The thirteen of the dark, one body each, shared by the opening film (intro.js) and the starting screen, so nothing is built twice.
   index.html calls: CASTING(api) once; on the title cam(t) after the camera is set, stage(t) just before the picture is taken, off() when play begins.
   No light is ever added here: the scene's own lamp lights are borrowed, because a new light would rebuild every shader. */
window.CASTING=g=>{
const{T,U,eye,calm,lite}=g,V=(...a)=>new T.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),PI=Math.PI;
const mk=(k,o={})=>({k,x:0,y:0,r:20,hp:9,max:9,born:9,hit:0,ph:0,broken:0,sz:1,cd:9,wait:9,sum:9,fa:PI/2,...o});
const small={shade:mk('shade'),spit:mk('spit'),moth:mk('moth'),husk:mk('husk'),thief:mk('thief',{sz:1.1}),wick:mk('wick',{sz:1.45}),knight:mk('knight',{sz:1.15}),shade2:mk('shade')};
/* name, size, the color behind it, what it does when its name is said */
const BIG=[['The Ashen Abbot',.85,'#b9a9d9','cast'],['The Kiln-Mother',.9,'#ff7a32','roar'],['The Bellringer',1.05,'#e0b860',''],['The Hollow Organist',.9,'#9a86ff','cast'],['The Drowned Cantor',1,'#5fc6de','roar'],['The Snuffer',1,'#ff4a5c','']];
const big=BIG.map(([n,sz],i)=>mk('boss',{n,sz,r:44})),all=[...Object.values(small),...big];all.forEach((e,i)=>e.ph=i*1.7);
/* stand somebody at x,z (game units), already facing the place at tx,tz. still: 0..1 holds the walk at that moment and only breathes */
function put(e,x,z,tx,tz,still=null){e.x=x*U;e.y=z*U;e.still=still;e.atk=null;e.sum=9;const v=g.views.get(e);if(v){v.rotation.y=Math.atan2(tx-x,tz-z);v.u.px=null;v.u.spd=0}}
const away=(e,A)=>put(e,A.x+(all.indexOf(e)-6)*.8,A.z+17,A.x,A.z+30,.3);
/* where they wait behind the altar. [who, x, z, moment of the walk] */
const ROW=[[big[0],-3.1,-4.1,.12],[big[1],3.3,-4.2,.62],[big[2],-4.7,-6.2,.6],[big[3],5.4,-4.9,.1],[big[4],-1.2,-6.3,.35],[big[5],1.1,-5.2,.85],
 [small.husk,-3.3,-1.5,.1],[small.knight,3.6,-1.5,.6],[small.shade,-2,-1.9,.2],[small.spit,2.2,-1.9,.5],[small.wick,4.7,.1,.3],[small.thief,2.75,1.2,.7],[small.moth,1.5,-1.1,.5],[small.shade2,4.7,-2.6,.6]];
/* on a tall phone screen they stand closer together and deeper */
function tableau(A,px,pz){const k=cl(innerWidth/innerHeight/1.3,.5,1);for(const[e,x,z,s]of ROW)put(e,A.x+x*k,A.z+(z<0?z*(2-k):z*(k*2-1)),px,pz,s)}
const hero=A=>{const k=cl(innerWidth/innerHeight/1.3,.55,1);return{x:A.x-1.75*k,z:A.z+2.7,face:1.62}};
const lit=(l,x,y,z,c,i,d)=>{if(!l)return;l.color.set(c);l.position.set(x,y,z);l.intensity=i;l.distance=d;if(l.castShadow)l.shadow.needsUpdate=true};
/* the altar's own fire falls on them, and cold light comes from behind. k = how far it has come up */
function light(A,t,k){const L=g.lamps,f=calm?1:1+Math.sin(t*7)*.05+Math.sin(t*19)*.03;lit(L[2],A.x+.1,2.5,A.z-.9,'#ff9a55',k*2.7*f,9.5);lit(L[1],A.x+.6,4.6,A.z-7.6,'#6f86ff',k*2.4,9);return L}
const F={all,small,big,BIG,put,away,tableau,hero,light,lit,on:false};
/* ---------- the starting screen ---------- */
F.title=()=>{const S=g.S(),a=g.M().altars[0],A=F.A={x:a[0]/U,z:a[1]/U},h=hero(A);S.en=all;S.lamps=[];S.done['A0-0']=1;S.p.x=h.x*U;S.p.y=h.z*U;S.p.face=h.face;tableau(A,h.x,h.z);F.next=4;F.who=5};
/* his idle motion turns right round and hides his face: here he only glances toward the altar */
const idle=()=>g.pose?.H?.act?.Idle_3;
F.cam=t=>{const A=F.A;if(!A)return;F.on=true;const I=idle();if(I){I.timeScale=0;I.time=.36+(calm?0:.3*Math.sin(t*.4))}const W=innerWidth,H=innerHeight,tall=W<H,s=calm?0:Math.sin(t*.13);
 /* the picture is moved out from under the menu: to the right of it, or above it on an upright phone */
 if(tall)eye.setViewOffset(W,H,0,H*.24,W,H);else eye.setViewOffset(W,H,-W*.19,0,W,H);
 eye.position.set(A.x-.5+s*.7,tall?2.3:1.75,A.z+(tall?10.4:11));eye.lookAt(A.x+(tall?0:.1)+s*.15,tall?1.75:1.7,A.z-1);const f=tall?44:38;if(eye.fov!==f){eye.fov=f;eye.updateProjectionMatrix()}eye.updateMatrixWorld();
 g.focus.set(A.x,0,A.z);g.chunks(A.x*U,A.z*U)};
F.stage=t=>{const A=F.A;if(!A)return;const S=g.S(),L=light(A,t,1),al=g.altar();lit(L[0],A.x-.4,2.6,A.z+5.6,'#ffb765',.75,7);if(al)al.b.visible=al.d.visible=false;
 /* now and then one of the six stirs */
 if(!calm&&t>F.next){F.next=t+5.5;F.who=(F.who+1)%6;big[F.who].sum=1}for(const e of big)if(e.sum<9&&t>F.next-5.2)e.sum=9};
F.off=()=>{if(!F.on)return;F.on=false;const I=idle();if(I)I.timeScale=1;if(eye.view?.enabled)eye.clearViewOffset();eye.fov=38;eye.updateProjectionMatrix();const al=g.altar();if(al)al.d.visible=true};
return F};
