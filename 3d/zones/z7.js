/* Zone 7, the Hearth: a crater of black glass around the cold sun. The end of the road.
   Three gods' light runs in the cracks. The ember beats: a ring of light crosses the crater, and lamps hold it back.
   Story state it reads: S.spared0 (the Snuffer), flags.wren, wrenNotes, toll, tally. State it keeps in S.flags: fed [3] (thirds of the ember),
   peace (his offer), torn / signed (the ledger), sat, wlit, hearth ('kill'|'spare' once the last boss is down). */
(()=>{
const ZI=6,CX=2200,CY=1500,SUN=228,TAU=Math.PI*2;
const C=['#ff5a34','#8fd0ff','#ffcf3a'],RGB=['255,95,60','150,215,255','240,205,50'],NM=['Vael','Ysme','Korr'];
const here=G=>G.S&&G.S.zone===ZI,fl=G=>G.S.flags,D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const lead=G=>G.S.night>=7?-1:(G.S.night-1)%3;                                  // whose night it is; -1 = all three
const land=(G,shape,dmg,o)=>G.area({shape,t:.02,dmg,...o});                      // an attack that was already shown lands now
const sd=G=>1+G.lv()*.03;                                                       // the same growth the engine gives areas and bolts
const lit=(G,o)=>G.S.lamps.find(l=>G.tier(l)>=0&&D(l,o)<G.glow(l));
const boss=G=>G.S.en.find(e=>e.k==='boss'&&!e.gone);
const FOLK={him:[1640,1960],book:[2780,1950],lan:[2470,2400]},HAND=[CX,CY+262];

/* ---------------------------------------------------------------- the lamps of the First Lamplighter, and one new enemy */
[0,1,2].forEach(g=>LTZ.kind('z7lamp'+g,{hp:70,sp:0,dmg:0,r:18,em:10,model:['vael','ysme','korr'][g],h:2.5,name:NM[g]+"'s lamp, his",
 hint:'He plants lamps too. Break them.',
 look(G3,v){const f=G3.flame3(C[g],1.1),y=[1.68,1.7,2.24][g];f.position.y=y;const h=G3.sprite(C[g],3.4,.6);h.position.y=y;
  const d=G3.flat(new G3.T.MeshBasicMaterial({map:G3.halo,color:C[g],transparent:true,opacity:.5,depthWrite:false,blending:G3.T.AdditiveBlending}),.04);const s=[3,5.8,5.2][g];d.scale.set(s,s,1);v.add(f,h,d);v.u.lf=f},
 pose(v,e,o,w){w.body.position.y=0;w.body.rotation.z=0;if(w.lf)w.lf.scale.y=1.1*(1+.15*Math.sin(o.t*12+e.ph))},
 ai(G,e,dt){const p=G.S.p;e.ax=e.ax??e.x;e.ay=e.ay??e.y;e.x=e.ax;e.y=e.ay;e.lt=(e.lt??1.6)-dt;
  if(g===0&&e.lt<=0){e.lt=1.7;if(D(p,e)<460)G.bolt(e.x,e.y,Math.atan2(p.y-e.y,p.x-e.x),225,9,RGB[0])}
  if(g===1){const b=boss(G);if(b&&!(b.broken>0)&&D(b,e)<235){b.hp=Math.min(b.max*(b.fp>2?.9:1),b.hp+b.max*.006*dt);if(e.lt<=0){e.lt=.6;G.fx(b.x,b.y,C[1],5,80)}}}
  if(g===2&&D(p,e)<210)G.S.zs.slow=G.S.t+.15;
  return true},
 hurt(G,e,d){e.lh=(e.lh??e.max)-d;e.hp=Math.max(e.max*.36,e.lh);e.hit=.12;
  if(e.lh<=0&&!e.gone){e.gone=true;G.fx(e.x,e.y,C[g],26,200);G.ring(e.x,e.y,150,C[g]);G.ember(e.x,e.y,10);G.snd(260,.4,'sine',.06,80);G.word(e.x,e.y-40,'broken',C[g])}return 0}}));

LTZ.kind('z7splinter',{hp:36,sp:112,dmg:10,r:15,em:5,model:'z7splinter',h:1.35,walk:1.5,near:24,name:'Splinter',
 hint:'Splinters of the sun. When you kill one its light gets out: red burns, blue heals, gold stuns. You and them.',
 look(G3,v,e){e.gd=e.gd??(Math.random()*3|0);const s=G3.sprite(C[e.gd],1.9,.85);s.position.set(0,.62,.12);v.add(s)},
 ai(G,e,dt,o){o.sp*=Math.sin(e.ph*1.15)>-.25?1.45:.2},                             // it scuttles, stops, scuttles
 die(G,e,how){if(how!=='kill')return;const g=e.gd||0,x=e.x,y=e.y,P=()=>Math.hypot(G.S.p.x-x,G.S.p.y-y),near=(q,r)=>!q.gone&&q.k!=='boss'&&Math.hypot(q.x-x,q.y-y)<r;
  if(g===0)G.area({x,y,r:78,t:.8,dmg:11,en:26+5*G.lv(),c:C[0]});
  if(g===1)G.area({x,y,r:72,t:.8,c:C[1],then(G){if(P()<78)G.heal(7);for(const q of G.S.en)if(near(q,80)&&!q.broken)q.hp=Math.min(q.max,q.hp+q.max*.3)}});
  if(g===2)G.area({x,y,r:92,t:.8,c:C[2],then(G){for(const q of G.S.en)if(near(q,100))q.stun=G.S.t+1.6;if(P()<92)G.S.zs.slow=G.S.t+1.2}})}});

/* ---------------------------------------------------------------- gear */
LTZ.set('sunwoven',['Sun-Woven','Your lamps shine 4% farther and work 12% harder per piece',"All three: Vael's lamps hit half again as hard, Ysme's heal half again as fast, and Korr's glow takes a quarter off every blow."]);
LTZ.set('unlit',['Unlit','+6% damage per piece where no lamp shines','All three: the dark does not drain you, and you hit 20% harder where no lamp shines.']);
LTZ.item('sunhood',{n:'Sun-Woven Hood',slot:'hood',set:'sunwoven',z:ZI,d:'Cloth from a loom that only worked at noon.',col:'#e8b45a'});
LTZ.item('sunmantle',{n:'Sun-Woven Mantle',slot:'cloak',set:'sunwoven',z:ZI,d:'Three threads, three colors. From far enough away it is one.',col:'#f0c070'});
LTZ.item('sungloves',{n:'Sun-Woven Gloves',slot:'gloves',set:'sunwoven',z:ZI,d:'Made for whoever had to touch the sun to wind it.',col:'#d99a4a'});
LTZ.item('unhood',{n:'Unlit Hood',slot:'hood',set:'unlit',z:ZI,d:'It has never been near a lamp. It sees well enough.',col:'#4a4460'});
LTZ.item('unshroud',{n:'Unlit Shroud',slot:'cloak',set:'unlit',z:ZI,d:'The Gloam moves aside for it, the way one old friend does for another.',col:'#332e48'});
LTZ.item('emberg',{n:'Ember Gloves',slot:'gloves',set:'unlit',z:ZI,d:'The palms are burnt through. Someone held on for as long as it took.',col:'#7a3a2a'});
const dark=G=>!G.S.lamps.some(l=>D(l,G.S.p)<G.glow(l));
LTZ.mod('glow',(G,v,l)=>v*(1+.04*G.setN('sunwoven'))*(here(G)&&l&&l.g===lead(G)?1.2:1));
LTZ.mod('lampHeal',(G,v)=>v*(1+.12*G.setN('sunwoven'))*(G.setN('sunwoven')>2?1.5:1)*(here(G)&&lead(G)===1?1.4:1));
LTZ.mod('dealt',(G,v,e,by)=>{if(by==='lamp')v*=(1+.12*G.setN('sunwoven'))*(G.setN('sunwoven')>2?1.5:1)*(here(G)&&lead(G)===0?1.5:1);
 const u=G.setN('unlit');if(u&&by!=='lamp'&&dark(G))v*=1+.06*u+(u>2?.2:0);if(here(G)&&fl(G).fed?.[0])v*=1.1;return v});
LTZ.mod('taken',(G,v,quiet)=>{if(!quiet&&G.setN('sunwoven')>2&&G.S.lamps.some(l=>l.g===2&&G.tier(l)>=0&&D(l,G.S.p)<G.glow(l)))v*=.75;if(here(G)&&fl(G).fed?.[2])v*=.9;return v});
LTZ.mod('drain',(G,v)=>G.setN('unlit')>2?0:here(G)&&fl(G).fed?.[1]?v*.5:v);
/* every god is louder here: the one whose night it is swings hardest */
LTZ.mod('favor',(G,v,l)=>{if(!here(G))return v;const s=lead(G);if(s<0)return v*(v>0?1.6:1.3);return v>0?v*(l.g===s?2:1.1):v*(l.g===s?.6:1.5)});
LTZ.mod('speed',(G,v)=>here(G)&&G.S.zs.slow>G.S.t?v*.62:v);

/* ---------------------------------------------------------------- optional boss 1: the Snuffer in ash, or the Ledger */
const SNUFFER={n:'The Snuffer, Returned',model:'snuffer',h:4.7,sz:.95,hp:21000,walk:1.2,sum:'shade',n2:2,every:9,ring:10,c:'255,150,90',
 at:[960,1000],col:'#ff8a4a',drop:'emberg',found:'The ash beside the chair stands up. It remembers you.',falls:'He comes apart quietly. The gloves are still warm.',base:['charge'],
 kneel:'The ash kneels, as it did before. Strike it down, or let it go this time.',
 look(G3,v){const a=G3.sprite('#ff7a32',2.6,.5),b=G3.sprite('#ff5a1f',1.1,.9);a.position.set(0,2.6,.3);b.position.set(0,2.9,.5);v.add(a,b);v.u.ash=[a,b]},
 pose(v,e,o,w){for(const m of w.mats){m.color.setRGB(.75,.72,.82);if(!(e.hit>0))m.emissive.setRGB(.34+.1*Math.sin(o.t*3),.13,.06)}const k=1+.12*Math.sin(o.t*5);w.ash[1].scale.set(1.1*k,1.1*k,1)},
 tick(G,e,dt){e.av=(e.av||0)-dt;if(e.av<=0){e.av=.12;G.fx(e.x+G.rnd(-40,40),e.y+G.rnd(-30,30),Math.random()<.3?'#ff8a4a':'#77707f',1,40)}},
 moves:[
  {id:'hush',min:0,max:250,wind:1.05,cd:[1.6,2.6],w:2,anim:'Slam',tele:e=>[{circle:[e.x,e.y,225]}],
   run(G,e){land(G,{circle:[e.x,e.y,225]},24,{r:225,c:'#ff8a4a'});G.shake(.5);for(const l of G.S.lamps)if(!l.sh&&D(l,e)<330){G.favor(l,-18,'snuffed');G.ring(l.x,l.y,90,'#77707f')}}},
  {id:'bell',min:0,max:520,wind:.7,cd:[2.2,3.2],w:1.5,anim:'Cast',tele:e=>[{circle:[e.x,e.y,90]}],
   run(G,e){G.snd(520,1.6,'sine',.09,500);[[0,130,.65],[130,260,1.15],[260,390,1.65],[390,520,2.15]].forEach(([a,b,t])=>G.area({shape:{ring:[e.x,e.y,a,b]},t,dmg:20,c:'#ffb27a',quiet:true}))}},
  {id:'behind',min:170,max:900,wind:.55,cd:[1.4,2.4],w:2.5,anim:'Cast',tele:e=>[{circle:[e.x,e.y,60]}],
   run(G,e){const p=G.S.p,a=Math.random()*TAU;G.fx(e.x,e.y,'#8a8494',40,220);e.x=G.clamp(p.x+Math.cos(a)*135,90,G.WW-90);e.y=G.clamp(p.y+Math.sin(a)*135,90,G.WH-90);G.fx(e.x,e.y,'#8a8494',40,220);G.snd(160,.5,'sine',.07,420);
    const q=Math.atan2(p.y-e.y,p.x-e.x);e.stun=G.S.t+.9;G.area({shape:{cone:[e.x,e.y,q,260,.75]},t:.9,dmg:24,c:'#ff8a4a'})}},
  {id:'cinders',p2:1,min:0,max:700,wind:1.1,cd:[2,3],w:1.5,anim:'Roar',aim:true,tele:(e,A)=>[0,1,2,3,4,5,6,7].map(i=>({line:[e.x,e.y,i*TAU/8+A.a,560,24]})),
   run(G,e,A){for(let i=0;i<8;i++){const a=i*TAU/8+A.a;land(G,{line:[e.x,e.y,a,560,24]},18,{quiet:i>0,c:'#ff6a26'});for(let k=1;k<5;k++)G.fire(e.x+Math.cos(a)*k*115,e.y+Math.sin(a)*k*115,2.2)}}}],
 hurt(G,e,d){return e.broken>0?d*3:d}};

const LEDGER={n:"The Tallyman's Ledger",model:'z7ledger',h:5,sz:1,hp:21000,walk:1.4,sum:'z7splinter',n2:1,every:9,ring:0,
 at:[960,1000],col:'#ffcf8a',drop:'emberg',found:'Every page in the crater lifts at once. The book wants you to settle.',falls:'The debt is struck out. Between the last pages, a pair of gloves, still warm.',base:[],
 kneel:'The Ledger closes on itself. Burn it, or let it blow away.',
 pose(v,e,o,w){const k=e.broken>0?.15:e.chn?3.2:1;w.wa=(w.wa||0)+o.dt*2.1*k;const B=w.R.bone;B.W0.rotation.y=w.wa*1.3;B.W1.rotation.y=-w.wa*.9;B.W2.rotation.y=w.wa;v.position.y=.1+.1*Math.sin(o.t*2)},
 tick(G,e,dt){e.av=(e.av||0)-dt;if(e.av<=0){e.av=.14;G.fx(e.x+G.rnd(-60,60),e.y+G.rnd(-40,40),Math.random()<.2?'#ffcf5a':'#e8d3a4',1,130)}},
 moves:[
  {id:'fan',min:0,max:620,wind:.8,cd:[1.4,2.2],w:2,anim:'Cast',aim:true,tele:(e,A)=>[{cone:[e.x,e.y,A.a,440,.62]}],
   run(G,e,A){const n=9+Math.min(6,G.S.zs.debt||0);for(let i=0;i<n;i++)G.bolt(e.x,e.y,A.a+(i/(n-1)-.5)*1.24,215,11,'255,225,170',2.8);G.snd(700,.3,'triangle',.05,200)}},
  {id:'ruled',min:0,max:900,wind:.5,cd:[2.4,3.2],w:1.6,anim:'Slam',tele:e=>[{circle:[e.x,e.y,70]}],
   run(G){const c='#ff7a5a',across=G=>{const p=G.S.p;for(let j=-2;j<=2;j++)G.area({shape:{line:[p.x-560,p.y+j*165,0,1120,34]},t:1,dmg:20,c,quiet:j!==0})},p=G.S.p;
    for(let i=-2;i<=2;i++)G.area({shape:{line:[p.x+i*165,p.y-470,Math.PI/2,940,34]},t:1.05,dmg:20,c,quiet:i!==0,then:i?undefined:across})}},
  {id:'debt',min:0,max:800,wind:1,cd:[1.8,2.6],w:1.6,anim:'Cast',aim:true,tele:(e,A)=>[{circle:[A.x,A.y,92]}],
   run(G,e,A){G.word(A.x,A.y-30,'owed','#ffcf8a');const hit=(G,x,y,n)=>G.area({x,y,r:92,t:n===3?.02:.72,dmg:20,c:'#ffcf5a',then(G){if(n>1&&boss(G))hit(G,G.S.p.x,G.S.p.y,n-1)}});hit(G,A.x,A.y,3)}},
  {id:'storm',p2:1,min:0,max:600,wind:1.1,cd:[2.4,3.4],w:1.8,anim:'Roar',tele:e=>[{circle:[e.x,e.y,150]}],run(){},dur:3.4,
   chan(G,e,dt){const p=G.S.p,a=Math.atan2(p.y-e.y,p.x-e.x),d=D(e,p);if(d>40){e.x+=Math.cos(a)*158*dt;e.y+=Math.sin(a)*158*dt}e.sw=(e.sw||0)-dt;if(e.sw<=0){e.sw=.28;G.ring(e.x,e.y,150,'#ffe2b0');G.fx(e.x,e.y,'#f0dcb0',10,320);if(d<150+p.r)G.hurt(12*sd(G))}}}],
 hurt(G,e,d){return e.broken>0?d*3:d}};
LTZ.on('hurt',G=>{if(!here(G))return;const b=boss(G);if(b&&b.b?.n===LEDGER.n&&(G.S.zs.debt||0)<6){G.S.zs.debt=(G.S.zs.debt||0)+1;G.word(b.x,b.y-70,'interest','#ffcf8a')}});

/* ---------------------------------------------------------------- optional boss 2: all three gods in one body */
/* turning beams, shared by the Flame and the First Lamplighter */
const spin=(G,e,dt,o)=>{const z=G.S.zs;e.ra=(e.ra||0)+dt*o.v*(e.rs||1);z.rays=[];for(let i=0;i<3;i++)z.rays.push({x:e.x,y:e.y,a:e.ra+i*TAU/3,len:o.len,w:20,c:i});
 for(const r of z.rays)if(G.inShape({line:[r.x,r.y,r.a,r.len,r.w]},G.S.p,6)){G.hurt(o.dmg*sd(G));break}};
const FLAME={n:'The Three-Faced Flame',model:'z7flame',h:5.2,sz:1,hp:23000,walk:1.3,sum:null,every:7,ring:9,c:'255,200,120',
 at:[3440,1000],col:'#ffd8a0',drop:'sunmantle',found:'Three faces turn toward you, one after another. None of them blink.',falls:'For a moment they agree on something. Then there is only a mantle on the glass.',base:[],
 kneel:'Three heads bow. Strike them down, or let them go back to being apart.',
 look(G3,v){v.u.ax=new G3.T.Vector3(0,1,0);const h=G3.sprite('#ffb070',4.6,.45);h.position.y=3.9;v.add(h);v.u.hal=h;v.u.hm=C.map(c=>G3.haloMat(c,.6))},
 /* the ring of faces turns so that the god who is about to act looks at you */
 pose(v,e,o,w){const g=e.atk?.m?.g??e.chn?.m.g??e.face??0;e.face=g===3?0:g;if(g===3)w.fa=(w.fa||0)+o.dt*7;else{let q=-e.face*TAU/3-(w.fa||0);q=Math.atan2(Math.sin(q),Math.cos(q));w.fa=(w.fa||0)+q*Math.min(1,o.dt*7)}w.R.bone.Crown.quaternion.setFromAxisAngle(w.ax,w.fa);w.hal.material=w.hm[e.face]},
 moves:[
  {id:'burn',g:0,min:0,max:430,wind:1,cd:[1.4,2.4],w:2,anim:'Slam',aim:true,tele:(e,A)=>[{cone:[e.x,e.y,A.a,440,.46]}],
   run(G,e,A){land(G,{cone:[e.x,e.y,A.a,440,.46]},24,{c:C[0]});G.shake(.4);for(let k=1;k<5;k++)for(const s of[-.22,.22])G.fire(e.x+Math.cos(A.a+s)*k*95,e.y+Math.sin(A.a+s)*k*95,2.6)}},
  {id:'keep',g:1,min:0,max:520,wind:1.6,cd:[1.4,2.4],w:1.6,anim:'Cast',tele:e=>[{ring:[e.x,e.y,150,500]}],
   run(G,e){land(G,{ring:[e.x,e.y,150,500]},24,{r:500,c:C[1]});if(!e.said){e.said=1;G.say('Ysme keeps what stays close.',3)}}},
  {id:'weight',g:2,min:0,max:900,wind:.9,cd:[1.6,2.6],w:2,anim:'Cast',aim:true,tele:(e,A)=>[{circle:[A.x,A.y,108]}],
   run(G,e,A){const hit=(G,x,y,n)=>G.area({x,y,r:108,t:n===3?.02:.78,dmg:22,c:C[2],then(G){G.shake(.3);if(n>1&&boss(G)){const p=G.S.p;hit(G,p.x,p.y,n-1)}}});hit(G,A.x,A.y,3)}},
  {id:'verdict',g:3,p2:1,min:0,max:900,wind:1.3,cd:[3,4],w:1.8,anim:'Roar',tele:e=>[0,1,2].map(i=>({line:[e.x,e.y,(e.ra||0)+i*TAU/3,620,22]})),
   run(G,e){e.rs=Math.random()<.5?1:-1},dur:4.6,chan(G,e,dt){spin(G,e,dt,{v:.52,len:620,dmg:15})}}],
 hurt(G,e,d){return e.broken>0?d*3:d}};

/* ---------------------------------------------------------------- the First Lamplighter: your own tricks, then all three gods */
const lampsOf=G=>G.S.en.filter(e=>!e.gone&&/^z7lamp/.test(e.k));
const fan=(e,a)=>(e.fp>2?[-.76,-.38,0,.38,.76]:e.fp>1?[-.36,0,.36]:[0]).map(o=>a+o);
const FIRST={n:'The First Lamplighter',model:'z7first',h:6.1,sz:.95,hp:26000,walk:1.3,sum:'shade',n2:2,every:11,ring:9,c:'255,215,150',base:[],
 arrive:'Someone very old is walking down the glass. He is carrying a lamp exactly like yours.',
 kneel:'The First Lamplighter kneels. He holds out the lamp. Strike him down, or wait, and let him put it down himself.',
 spared:'He sets his lamp on the glass and sits beside it. "Then you keep the books," he says. He sounds relieved.',
 killed:'He goes out from the top down, like any candle. The last thing to go is the hand that wrote the ledger.',
 look(G3,v){const T=G3.T,h=G3.sprite('#ffcf8a',5.2,.4);h.position.set(0,4.3,-.4);v.add(h);v.u.q=[new T.Quaternion(),new T.Quaternion(),new T.Quaternion(),new T.Euler()]},
 /* the staff has its own bone: keep it upright whatever the hand does */
 pose(v,e,o,w){const b=w.R.bone.Staff,[a,c,l,E]=w.q;if(e.reroar){e.reroar=0;w.roared=0}if(!b)return;const k=o.br?.9:e.atk?.k==='slam'?.5:e.chn?.m.id==='step'?.8:.08;w.sl=(w.sl??k)+(k-(w.sl??k))*Math.min(1,o.dt*6);
  v.updateMatrixWorld(true);b.parent.getWorldQuaternion(a);v.getWorldQuaternion(c);E.set(w.sl,0,0);l.setFromEuler(E);b.quaternion.copy(a.invert().multiply(c).multiply(l))},
 tick(G,e,dt){if(!e.fp){e.fp=1;if(fl(G).signed)e.hp=e.max*=1.15}
  const d=Math.hypot(e.x-CX,e.y-CY),m=SUN+e.r*.8;if(d<m&&d>0){e.x=CX+(e.x-CX)/d*m;e.y=CY+(e.y-CY)/d*m}
  const p=G.S.p,z=G.S.zs;if(e.fp>1){e.oa=(e.oa||0)+dt*1.5;z.orbs=[0,1,2].map(i=>({x:e.x+Math.cos(e.oa+i*TAU/3)*128,y:e.y+Math.sin(e.oa+i*TAU/3)*128,c:i}));for(const o of z.orbs)if(D(o,p)<26)G.hurt(9*sd(G))}},
 moves:[
  {id:'step',min:110,max:760,wind:.8,cd:[1.3,2.2],w:2,anim:'Charge',aim:true,tele:(e,A)=>[{line:[e.x,e.y,A.a,350,40]}],run(G,e,A){e.ds={n:e.fp||1,a:A.a,t:.36,w:0,hit:0}},dur:9,
   chan(G,e,dt){const s=e.ds,p=G.S.p;if(!s){e.chn.t=0;return}
    if(s.w>0){s.w-=dt;if(s.w<=0){s.t=.36;s.hit=0;G.snd(300,.14,'sine',.06,120)}return}
    s.t-=dt;e.x=G.clamp(e.x+Math.cos(s.a)*930*dt,60,G.WW-60);e.y=G.clamp(e.y+Math.sin(s.a)*930*dt,60,G.WH-60);s.f=(s.f||0)-dt;if(s.f<=0){s.f=.05;G.fx(e.x,e.y,'#ffd28a',6,120);if(e.fp>1)G.fire(e.x,e.y,2)}
    if(!s.hit&&D(e,p)<e.r+p.r+6){s.hit=1;G.hurt(22*sd(G))}
    if(s.t<=0){if(--s.n>0){s.a=Math.atan2(p.y-e.y,p.x-e.x);s.w=.62;G.area({shape:{line:[e.x,e.y,s.a,350,40]},t:.62,dmg:0,quiet:true})}else{e.ds=null;e.chn.t=0}}}},
  {id:'lance',min:0,max:820,wind:1,cd:[1.4,2.4],w:2,anim:'Cast',aim:true,tele:(e,A)=>fan(e,A.a).map(a=>({line:[e.x,e.y,a,900,26]})),
   run(G,e,A){fan(e,A.a).forEach((a,i)=>{land(G,{line:[e.x,e.y,a,900,26]},22,{quiet:i>0,c:'#fff2c0'});G.S.beams.push({x:e.x,y:e.y,a,len:900,w:26,t:.34,T:.34})});G.snd(880,.25,'sine',.06,1760)}},
  {id:'flare',min:0,max:290,wind:1.3,cd:[1.8,2.8],w:2.4,anim:'Roar',tele:e=>[{circle:[e.x,e.y,300]}],
   run(G,e){land(G,{circle:[e.x,e.y,300]},26,{r:300,c:'#ffd28a'});for(const r of[300,210,120])G.ring(e.x,e.y,r,'#ffd28a');G.fx(e.x,e.y,'#ffd28a',50,400);G.shake(.5);G.snd(160,1,'sawtooth',.08,640)}},
  {id:'lamp',min:0,max:900,wind:.7,cd:[.8,1.6],w:2.6,anim:'Slam',if:(G,e)=>lampsOf(G).length<Math.min(3,e.fp||1),tele:e=>[{circle:[e.x,e.y+70,36]}],
   run(G,e){const have=lampsOf(G).map(q=>+q.k.slice(-1)),g=[0,2,1].find(g=>!have.includes(g));if(g==null)return;const q=G.spawn('z7lamp'+g,{x:e.x,y:e.y+70});if(q){const o={x:e.x,y:e.y+80,r:18};G.push(o);q.x=q.ax=o.x;q.y=q.ay=o.y;G.ring(q.x,q.y,155,C[g])}}},
  {id:'comet',min:0,max:900,wind:.7,cd:[1.6,2.4],w:1.6,anim:'Cast',
   run(G,e){const p=G.S.p,n=e.fp>1?9:6;for(let i=0;i<n;i++){const a=Math.random()*TAU,r=i?60+Math.random()*250:0;G.area({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r,r:66,t:.95+i*.14,dmg:18,c:e.fp>2?C[i%3]:'#ffb04d',sky:1})}}},
  {id:'schism',min:0,max:620,wind:.6,cd:[2.6,3.4],w:2.4,anim:'Slam',if:(G,e)=>e.fp>2,tele:e=>[{circle:[e.x,e.y,90]}],
   run(G,e){const a0=Math.random()*TAU,x=e.x,y=e.y;e.stun=G.S.t+2.2;const go=(G,n)=>[0,1,2].forEach(i=>G.area({shape:{cone:[x,y,a0+n*TAU/6+i*TAU/3,600,.5]},t:n?.8:.95,dmg:22,c:C[i],quiet:i>0,then:i||n>1?undefined:G=>{G.shake(.35);go(G,n+1)}}));go(G,0);
    if(!e.sc){e.sc=1;G.say('He sets the three of them against each other, and against you.',4)}}},
  {id:'dawn',min:0,max:900,wind:1.2,cd:[3,4],w:1.6,anim:'Roar',if:(G,e)=>e.fp>2,tele:e=>[0,1,2].map(i=>({line:[e.x,e.y,(e.ra||0)+i*TAU/3,680,22]})),
   run(G,e){e.rs=Math.random()<.5?1:-1},dur:4.2,chan(G,e,dt){spin(G,e,dt,{v:.5,len:680,dmg:15})}}],
 hurt(G,e,d){if(e.turn>0)return 0;if(e.broken>0)return d*3;const hp=e.hp-d;
  if(e.fp===1&&hp<e.max*.74){e.fp=2;G.say(fl(G).torn?'He looks for your page and finds the torn edge.':'He turns to your page. Your own steps come back for you.',5);G.ring(e.x,e.y,220,'#ffd28a');G.shake(.4);G.snd(90,1,'sawtooth',.08,50)}
  if((e.fp||1)<3&&hp<=e.max*.42){e.hp=e.max*.42;e.fp=3;e.turn=3.2;e.p2=1;e.reroar=1;e.atk=e.chn=e.ds=null;e.stun=G.S.t+3.2;G.S.warn=[];G.S.bolts=[];G.S.zs.rays=[];G.say('He opens his mouth and swallows all three flames.',5);G.shake(.7);G.snd(60,2.4,'sawtooth',.1,240);return 0}
  return d}};

/* ---------------------------------------------------------------- the endings */
const END={
 vael:["Vael's Sun",'It catches all at once, and it is hungry. Morning comes up red over the Vigil, and both armies cheer, because now they can see each other. The light never fails again. Neither does the war. Some nights people miss the dark, and do not say so.',0],
 ysme:["Ysme's Sun",'It is a small sun, and very kind. The snow stops falling on the Orchard. Children are born who have never been cold. Nothing grows past the last white tree, and in time no one asks what is out there. It is warm, they say. It is enough.',1],
 korr:["Korr's Sun",'It rises white and does not flicker, and it never will. Roads hold. Walls hold. People learn to sleep with their arms over their eyes. No one freezes. No one weeps, either. You asked for something that could not break, and you were heard.',2],
 peace:["The Snuffer's Peace",'You open your hand. It takes a long time to go out. The gods call you by every name you have had, and then they stop. The old Warden sits down beside you on the glass. "There," he says. No one is cold any more. No one is anything. It is very quiet, and he does not let go of your hand.',3],
 whole:['The Whole Sun','You hold them together, and they burn you, and you do not let go. Then there are not three of them. It goes up slowly, like a lamp being hung back on its hook. Ash turns to snow, and snow to rain. In the Cloister, someone who was about to wake sleeps on instead. There is no tithe today. There is no one left to pay it to.',4]};
const WREN={spared:' At the edge of the crater a woman with a lantern that says W looks at the light for a while. Then, out of habit, she kneels and lights one more. The first lamp of the new day. Nobody asks her for anything.',killed:' At the edge of the crater a lantern with a W scratched in it stands where you left it. The sun gets into the glass, and for a moment it looks lit.'};
const devoted=G=>[0,1,2].map(g=>G.S.lamps.some(l=>l.g===g&&G.tier(l)>0));
const lantern=G=>G.S.gear.g>=0?G.S.gear.g:G.S.gp.indexOf(Math.max(...G.S.gp));
function choose(G){const dv=devoted(G),n=dv.filter(Boolean).length,own=lantern(G),L=[],go=k=>()=>begin(LTZ.api,k);
 if(n===3)L.push({b:'The Whole Sun',t:'All three are listening. Hold them together, and do not let go.',fn:go('whole')});
 ['vael','ysme','korr'].forEach((k,g)=>{if(g===own||dv[g])L.push({b:END[k][0],t:['Light it with the burning.','Light it with the warmth.','Light it with the weight.'][g],fn:go(k)})});
 if(G.S.spared0&&fl(G).peace)L.push({b:"The Snuffer's Peace",t:'Let the ember go out, and everything with it.',fn:go('peace')});
 if(n<3)L.push({b:'Three flames, one sun',t:'All three gods must have a devoted lamp here, at the same moment. Now: '+n+' of 3.',off:true});
 L.push({b:'Not yet',t:'Plant, tithe, say what you have to say. The ember will wait for your hand.',fn(G){if(!G.S.zs.told){G.S.zs.told=1;G.say('Nothing hunts you now. Touch the ember when you are ready.',7)}}});
 G.ask('Whose flame?','The sun is cold and very close. The ember in your lantern is pulling so hard that its chain is straight. What you carry is enough. It only needs to know what to be.',L)}
function begin(G,k){const z=G.S.zs;G.S.spots=[];z.fin={k,t:0,L:G.S.lamps.map(l=>({x:l.x,y:l.y,g:l.g,on:G.tier(l)>0}))};G.S.p.inv=99;G.snd(k==='peace'?200:110,4,'sine',.1,k==='peace'?40:440);G.say(k==='whole'?'Three voices say no. You hold on.':k==='peace'?'You open your hand.':NM[END[k][2]]+' leans in to look.',6)}
/* no more night: nothing hunts you, and the altars only warm you now */
function after(G){const z=G.S.zs;z.after=1;z.askT=z.askT??4.5;
 Z.altars.forEach((a,i)=>G.spot({id:'alt'+i,x:a[0],y:a[1],r:116,label:'warm your hands',mark:false,use(G){G.S.p.light=G.maxL();G.ring(a[0],a[1],150,'#ffd28a');G.say('The altar is only warm now. No one is keeping count.',4)}}))}

/* ---------------------------------------------------------------- people and things on the glass */
const BUFF=['You hit 10% harder in the crater.','The dark drains you half as fast in the crater.','You take 10% less damage in the crater.'];
function touch(G){const f=fl(G);if(G.S.zs.fin)return;if(G.S.zs.after)return choose(G);const fed=f.fed||(f.fed=[0,0,0]),pay=['blood','tears','daring'];
 const wake=g=>G=>{if(!G.pay(g,40))return;f.fed[g]=1;G.fx(CX,CY+200,C[g],50,320);G.ring(CX,CY,420,C[g]);G.shake(.3);G.snd([130,196,98][g],2,'sine',.1,[260,392,196][g]);
  if(f.fed.every(Boolean)){G.S.p.light=G.maxL();G.S.flare=100;G.say('For one breath it is whole. Your lantern fills to the brim.',6)}else G.say(['Somewhere under the crust, something catches.','Under your hand, it is no longer quite cold.','The crust creaks, and holds.'][g],5);G.save()};
 G.ask('The ember','It is the size of a house, and cold as a church. There is a hollow in the crust, worn smooth, just wide enough for a hand.'+(fed.every(Boolean)?' Something inside is awake now. It knows whose hand this is.':''),
  [...[0,1,2].map(g=>({b:fed[g]?NM[g]+"'s third is awake":'Wake '+NM[g]+"'s third",t:fed[g]?BUFF[g]:'Give 40 '+pay[g]+'. '+BUFF[g],off:!!fed[g]||G.S.cur[g]<40,fn:wake(g)})),{b:'Take your hand away',t:''}])}
function meet(G){const S=G.S;
 G.spot({id:'hand',x:HAND[0],y:HAND[1],r:64,label:'touch the ember',h:1.9,use:touch});
 G.spot({id:'him',x:FOLK.him[0],y:FOLK.him[1]+20,r:88,name:S.spared0?'Warden Aldous':'',label:S.spared0?'sit with him':'look at the chair',h:S.spared0?3:2.6,use:S.spared0?warden:chair});
 G.spot({id:'book',x:FOLK.book[0],y:FOLK.book[1],r:84,label:'read the ledger',h:1.9,use:book});
 G.spot({id:'lan',x:FOLK.lan[0],y:FOLK.lan[1],r:66,label:'look at the lantern',h:1.7,use:wrens})}
function warden(G){const f=fl(G),offer=G=>G.ask('His offer','"There is one more way to end a fire. You stop feeding it. No gods, no tithe, no dark that wants something from you. When it is time I will sit with you, and you will not be alone for it."',[
  {b:'Say yes',t:'When you touch the ember at the end, you may let it go out.',fn(G){f.peace=1;G.save();G.say('He nods, as if you had handed him something heavy.',5)}},
  {b:'Say no',t:'He does not argue. He has done enough arguing.',fn(G){f.peace=0;G.save();G.say('"Good," he says, after a while. "I hoped someone would."',5)}}]);
 G.ask('Warden Aldous','He is sitting on the glass, waiting. "I was wrong," he says. "Not about the gods. About you."',[
  {b:f.peace?'Talk about the offer again':'Ask what he would do',t:f.peace?'You said yes. You can still change your mind.':'He has had a long time to think about it.',fn:offer},
  {b:'Sit with him a while',t:f.sat?'There is room.':'He moves over. You get your breath back.',fn(G){if(!f.sat){f.sat=1;G.S.p.light=G.maxL();G.save()}G.say(G.S.night>=7?'"He will use your own tricks," he says. "He thinks they are his."':'You watch the cold sun together. It is not a bad view.',6)}},
  {b:'Stand up',t:''}])}
function chair(G){const f=fl(G);G.ask('An empty chair','It is set at the edge of the crater, facing the sun. The cushion still keeps a shape.',[
  {b:'Sit down',t:f.sat?'It is only a chair.':'Just for a moment.',fn(G){if(!f.sat){f.sat=1;G.S.p.light=G.maxL();G.save();G.say('It is a good place to watch from. He would have liked to know how it ends.',6)}else G.say('You have somewhere to be.',3)}},{b:'Leave it',t:''}])}
function book(G){const f=fl(G),S=G.S;let t='Every page has your name on it, in a different hand. The newest line is still wet. It says: '+S.kills+' ended, '+S.spared+' let go'+(f.toll?', '+Math.round(f.toll)+' light paid at the Market':'')+'.';
 if(f.tally)t+=' Next to it, in small neat figures: '+f.tally+(f.tally===1?' visit':' visits')+' with the Tallyman, and a line drawn underneath.';
 G.ask('The ledger',t,[
  {b:f.torn?'Your page is gone':'Tear out your page',t:f.torn?'The edge is ragged. Good.':'Costs 25 tears. The last man you meet will not be able to call your own steps against you.',off:!!f.torn||S.cur[1]<25,fn(G){if(!G.pay(1,25))return;f.torn=1;G.fx(FOLK.book[0],FOLK.book[1],'#f0dcb0',30,220);G.save();G.say('It comes out easily. All the other names stay.',5)}},
  {b:f.signed?'You have signed':'Sign it',t:f.signed?'He will want it back.':'Take 40 blood, 40 tears and 40 daring on credit. The one who keeps the books will come for you stronger.',off:!!f.signed,fn(G){f.signed=1;for(let g=0;g<3;g++)S.cur[g]+=40;G.save();G.snd(196,.8,'sine',.08,98);G.say('The ink takes your name before you finish writing it.',5)}},
  {b:'Close it',t:'It opens again by itself.'}])}
function wrens(G){const f=fl(G),w=f.wren,n=f.wrenNotes||0,at=FOLK.lan;
 const t=w==='spared'?'A lantern with a W scratched in the base. It is lit, and warm, and there are fresh footprints going around the rim. Under it, a note: "You took your time. I will wait up there where it is dry. Go on."'
  :w==='killed'?'A lantern with a W scratched in the base. It is out. You carried it down here yourself. You do not remember deciding to.'
  :n?'A lantern with a W scratched in the base, half sunk in the glass. The last scratch on the stone beside it is not a word. It is an arrow, pointing at the sun.':'A lantern, half sunk in the glass. Someone got this far and set it down carefully.';
 const warm={b:'Warm your hands',t:f.wlit?'Still warm.':'She left it burning for you.',fn(G){if(!f.wlit){f.wlit=1;G.save();G.S.p.light=Math.min(G.maxL(),G.S.p.light+60)}G.say('It smells of rain, somehow.',4)}};
 const light={b:f.wlit?'It is burning':'Light it',t:f.wlit?'':'Costs 10 of your light. It will not help you.',off:!!f.wlit||G.S.p.light<20,fn(G){f.wlit=1;G.S.p.light-=10;G.fx(at[0],at[1],'#ffd28a',20,120);G.save();G.say(w==='killed'?'It burns. It does not forgive you. It burns.':'It catches. Now two of you made it.',6)}};
 G.ask("Someone's lantern",t,[w==='spared'?warm:light,{b:'Go on',t:''}])}

/* ---------------------------------------------------------------- the cracks: one seeded set of paths, painted on the ground and glowing over it */
let PATHS=null;
function paths(){if(PATHS)return PATHS;let s=4242;const r=()=>(s=(s*16807)%2147483647)/2147483647,out=[];
 const walk=(g,x,y,a,w,n)=>{const p=[[x,y]];for(let i=0;i<n;i++){const b=a+(r()-.5)*1.7,L=16+r()*46;a+=(r()-.5)*.34;x+=Math.cos(b)*L;y+=Math.sin(b)*L*.95;p.push([x,y]);if(x<20||y<20||x>4380||y>2980)break;if(w>1.6&&r()<.13)walk(g,x,y,a+(r()<.5?-1:1)*(.5+r()*.8),w*.55*(1-i/n*.5),6+r()*14|0)}out.push({g,p,w})};
 for(let g=0;g<3;g++)for(let i=0;i<6;i++){const a=-.5+g*TAU/3-(i+.5)*TAU/18;walk(i===1?(g+1)%3:i===3?(g+2)%3:g,CX+Math.cos(a)*225,CY+Math.sin(a)*225,a,i%2?3.4:6,i%2?46:84)}
 for(let i=0;i<34;i++)walk(r()*3|0,r()*4400,r()*3000,r()*TAU,2,6+r()*12|0);return PATHS=out}
/* a crack thins out toward its end, and swells and pinches on the way */
const line=(f,p,w)=>{const n=p.length;for(let i=1;i<n;i++){f.lineWidth=Math.max(1.2,w*(1-.8*i/n)*(.7+.45*Math.sin(i*2.3+p[0][0])));f.beginPath();f.moveTo(p[i-1][0],p[i-1][1]);f.lineTo(p[i][0],p[i][1]);f.stroke()}};
function ground(f,W,H,r){const g=f.createRadialGradient(CX,CY,150,CX,CY,2500);g.addColorStop(0,'#40343c');g.addColorStop(.16,'#312d3a');g.addColorStop(.5,'#2b2a36');g.addColorStop(1,'#26252e');f.fillStyle=g;f.fillRect(0,0,W,H);
 const T=['rgba(120,120,140,','rgba(8,6,12,','rgba(90,92,115,','rgba(6,5,10,','rgba(130,112,112,'];
 /* broken plates, frozen ripples around the sun, bright curved chips */
 for(let i=0;i<2100;i++){const x=r()*W,y=r()*H,n=4+(r()*3|0),q=40+r()*130,a0=r()*TAU;f.fillStyle=T[r()*5|0]+(.05+r()*.13)+')';f.beginPath();for(let k=0;k<n;k++){const a=a0+k*TAU/n+r()*.5,d=q*(.5+r()*.6);f.lineTo(x+Math.cos(a)*d*1.3,y+Math.sin(a)*d)}f.closePath();f.fill()}
 f.lineCap='round';for(let i=0;i<54;i++){const R=260+i*44+r()*20;for(let k=0;k<7;k++){const a=r()*TAU,L=.15+r()*.5;f.strokeStyle=r()<.5?'rgba(210,190,220,'+(.05+r()*.12)+')':'rgba(12,8,20,'+(.12+r()*.2)+')';f.lineWidth=2+r()*8;f.beginPath();f.ellipse(CX,CY,R,R*.95,0,a,a+L);f.stroke()}}
 for(let i=0;i<620;i++){const x=r()*W,y=r()*H,L=20+r()*90,a=r()*TAU;f.strokeStyle='rgba(235,220,245,'+(.08+r()*.2)+')';f.lineWidth=1.5+r()*2;f.beginPath();f.arc(x,y,L,a,a+.3+r()*.9);f.stroke()}
 for(const c of paths()){f.lineJoin='round';f.strokeStyle='rgba(8,5,12,.6)';line(f,c.p,c.w*3.4+4);f.strokeStyle=['#7a2f22','#3f6a88','#80621f'][c.g];line(f,c.p,c.w+.6)}
 const s=f.createRadialGradient(CX,CY,180,CX,CY,420);s.addColorStop(0,'rgba(12,6,10,.95)');s.addColorStop(1,'rgba(12,6,10,0)');f.fillStyle=s;f.fillRect(CX-430,CY-430,860,860)}
let crackTex=null;
function crackMap(T){if(crackTex)return crackTex;const c=document.createElement('canvas');c.width=2048;c.height=1396;const f=c.getContext('2d');f.fillStyle='#000';f.fillRect(0,0,2048,1396);f.setTransform(2048/4400,0,0,1396/3000,0,0);f.globalCompositeOperation='lighter';f.lineCap=f.lineJoin='round';
 for(const p of paths())for(const[m,a]of[[13,.016],[9,.022],[6,.03],[3.6,.05],[1.7,.28],[.7,.9]]){f.strokeStyle='rgba('+[0,1,2].map(i=>i===p.g?255:0)+','+a+')';line(f,p.p,p.w*m+1.2)}
 crackTex=new T.CanvasTexture(c);crackTex.anisotropy=8;return crackTex}

/* ---------------------------------------------------------------- 3D: built once per visit */
let V=null;
/* which optional boss sleeps in the west. Done in build too, because the pillar of light is made right after it */
const pick=S=>{Z.lairs[0]=S&&S.spared0?LEDGER:SNUFFER};
function build(G3,group){const T=G3.T,U=40,S=G3.S,x=CX/U,z=CY/U;pick(S);V={T,sp:[]};
 V.u={map:{value:crackMap(T)},uT:{value:0},uS:{value:new T.Vector3(.6,.6,.6)},uR:{value:-9},uC:{value:new T.Color('#fff')},uW:{value:0},uD:{value:1},c0:{value:new T.Color(C[0])},c1:{value:new T.Color(C[1])},c2:{value:new T.Color(C[2])}};
 /* one sheet over the ground: light in the cracks (a color channel per god), the beat's ring, and the last sunrise spreading out */
 const m=new T.ShaderMaterial({uniforms:V.u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 vU;varying vec2 vP;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform sampler2D map;uniform float uT,uR,uW,uD;uniform vec3 uS,uC,c0,c1,c2;varying vec2 vU;varying vec2 vP;
void main(){vec3 m=texture2D(map,vU).rgb;float d=distance(vP,vec2(${x.toFixed(2)},${z.toFixed(2)}));
 vec3 p=.62+.38*sin(vec3(d*.42-uT*1.5,d*.42-uT*1.5+2.1,d*.42-uT*1.5+4.2));
 float q=d-uR,b=(exp(-q*q*6.)*.9+step(q,0.)*exp(min(q,0.)*.9)*.22)*step(0.,uR);
 float w=(1.-smoothstep(uW-6.,uW,d))*step(.01,uW);vec3 s=uS*(p*.85+b*3.+w*1.4);
 vec3 c=(m.r*c0*s.x+m.g*c1*s.y+m.b*c2*s.z)*(1.+.8*exp(-d*.09))*uD+uC*b;gl_FragColor=vec4(c,1.);
 #include <encodings_fragment>
}`});
 const pl=new T.Mesh(new T.PlaneGeometry(110,75),m);pl.rotation.x=-Math.PI/2;pl.position.set(55,.035,37.5);pl.renderOrder=-1;group.add(pl);
 /* the ember's own light: a glow for each god's third, a slow heart, and the shell that lights at the end */
 const own=(c,s,o)=>{const q=G3.sprite(c,s,o);q.material=q.material.clone();return q};
 C.forEach((c,g)=>{const a=-.5+g*TAU/3-TAU/6,s=own(c,9,.5);s.position.set(x+Math.cos(a)*3.6,2.2,z+Math.sin(a)*3.6);group.add(s);V.sp.push(s)});
 V.heart=own('#ffb27a',15,.3);V.heart.position.set(x,3,z);group.add(V.heart);
 V.shell=new T.Mesh(new T.SphereGeometry(1,40,20,0,TAU,0,Math.PI/2),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));V.shell.scale.set(5.35,3.6,5.35);V.shell.position.set(x,0,z);V.shell.visible=false;
 V.pil=own('#ffe0b0',1,.5);V.pil.position.set(x,10,z);V.pil.visible=false;group.add(V.shell,V.pil);
 /* lights that already exist: the ending only turns them up or down */
 G3.scene.traverse(o=>{if(o.isHemisphereLight)V.hemi=o;if(o.isDirectionalLight)V.moon=V.moon||o});V.bg0=new T.Color(Z.bg);V.c=new T.Color();V.c2=new T.Color();
 const put=(n,h,[a,b],ry=0)=>{const q=G3.prop(n,h);if(q){q.position.set(a/U,0,b/U);q.rotation.y=ry;group.add(q)}return q},face=([a,b])=>Math.atan2(CX-a,CY-b);
 put('z7book',1.25,FOLK.book,-.5);const bg=G3.sprite('#ffcf8a',2.6,.4);bg.position.set(FOLK.book[0]/U,1.3,FOLK.book[1]/U);group.add(bg);
 put('z7lan',1.25,FOLK.lan,.6);V.lf=G3.flame3('#ffc46a',.42);V.lf.position.set(FOLK.lan[0]/U+.12,.62,FOLK.lan[1]/U);V.lg=G3.sprite('#ffc46a',3.4,.6);V.lg.position.copy(V.lf.position);group.add(V.lf,V.lg);
 /* the Warden, sitting on the glass, or only his chair */
 if(S?.spared0&&window.loadRig&&window.MODELS?.snuffer)try{const R=loadRig(T,MODELS.snuffer,3.5),c=R.clips.Kneel,tr=c.tracks.find(q=>q.name==='Hips.position');let ti=c.duration,lo=1e9;if(tr)for(let i=0;i<tr.times.length;i++)if(tr.values[i*3+1]<lo){lo=tr.values[i*3+1];ti=tr.times[i]}
   R.act.Kneel.play();R.mixer.update(ti);R.root.position.set(FOLK.him[0]/U,0,FOLK.him[1]/U);R.root.rotation.y=.55;if(!R.mat.userData.glow){R.mat.emissiveMap=R.mat.map;R.mat.emissive=new T.Color(.2,.2,.2)}group.add(R.root)}catch(e){console.error('the Warden could not sit down',e)}
 else put('z7chair',2.3,FOLK.him,face(FOLK.him));
 if(!rayP)make(G3)}
/* pools are shared by every visit, so they are made once */
let rayP=null,orbP,echoP,chipP;
function make(G3){const T=G3.T;rayP=[0,1,2].map(g=>G3.pool(()=>{const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:C[g],transparent:true,opacity:.75,depthWrite:false,blending:T.AdditiveBlending}));m.frustumCulled=false;return m}));
 orbP=G3.pool(()=>{const g=G3.flame3('#ffb04d',.75);g.sp=G3.sprite('#ffc46a',1.9,.8);g.add(g.sp);return g});
 echoP=G3.pool(()=>{const g=G3.prop('z7echo',1.95)||new T.Group(),s=G3.sprite('#ff7a32',2.2,.5);s.position.y=.9;g.add(s);return g});
 chipP=G3.pool(()=>G3.prop('z7chip',.7)||new T.Group())}
const RISE=Array.from({length:26},(_,i)=>({a:i*2.4,r:5.4+(i*7%11)*.55,v:.35+(i*5%7)*.12,s:i}));
const beam=(m,r,h,y,w)=>{m.position.set((r.x+Math.cos(r.a)*r.len/2)/40,h,(r.y+Math.sin(r.a)*r.len/2)/40);m.rotation.set(0,-r.a,0);m.scale.set(Math.max(.01,r.len/40),y,w)};
function draw(G3,t,dt){if(!V||!G3.S)return;const S=G3.S,z=S.zs||{},f=S.flags||{},s=S.night>=7?-1:(S.night-1)%3,F=z.fin,u=V.u;
 if(F&&LTZ.api.mode==='end')F.t+=dt;const k=F?Math.min(1,F.t/6):0,e=k*k*(3-2*k),peace=F?.k==='peace',whole=F?.k==='whole',fg=F?END[F.k][2]:-1;u.uT.value=t;
 for(let g=0;g<3;g++){const fed=f.fed?.[g]?1:0,on=(s<0||s===g?1:.34)+fed*.35,want=!F?on:whole||fg===g?1.25:on*(1-e),c='xyz'[g];u.uS.value[c]+=(want-u.uS.value[c])*Math.min(1,dt*2);
  const q=V.sp[g],v=u.uS.value[c],w=8+fed*2.5+Math.sin(t*.9+g)*.5;q.material.opacity=v*(.24+.05*Math.sin(t*1.3+g*2))+(fed&&!peace?.12:0);q.scale.set(w,w,1)}
 const B=z.beat;u.uR.value=B?.r>0?B.r/40:-9;if(B)u.uC.value.set(C[B.g]).multiplyScalar(B.r>0?Math.max(.25,1-B.r/3400):1);
 const wind=B&&B.t<1.7&&!B.r?Math.abs(Math.sin((1.7-B.t)*4.2)):0,up=F&&!peace?e:0,hw=14+wind*5+up*30;V.heart.material.opacity=(.17+.05*Math.sin(t*1.1)+wind*.4)*(peace?1-e:1)+up*.7;V.heart.scale.set(hw,hw,1);
 V.lf.visible=V.lg.visible=!!(f.wlit||f.wren==='spared')&&!(peace&&k>.6);V.lf.scale.y=.42*(1+.12*Math.sin(t*11));
 const rays=whole?F.L.filter(l=>l.on).map(l=>({x:l.x,y:l.y,c:l.g,a:Math.atan2(CY-l.y,CX-l.x),len:D(l,{x:CX,y:CY})*Math.min(1,F.t/1.6)})):z.rays||[];
 for(let g=0;g<3;g++)rayP[g](rays.filter(r=>r.c===g),(m,r)=>whole?beam(m,r,1.7,.22+.1*Math.sin(t*17+g),.22+.1*Math.sin(t*17+g)):beam(m,r,1,.3+.08*Math.sin(t*30),r.w/20*(.85+.15*Math.sin(t*23+g))));
 orbP(z.orbs||[],(m,o)=>{m.position.set(o.x/40,.9,o.y/40);m.outer.material.color.set(C[o.c]);m.sp.material=G3.haloMat(C[o.c],.8)});
 echoP(z.echo?[z.echo]:[],(m,o)=>{m.position.set(o.x/40,0,o.y/40);m.rotation.y=o.a;m.rotation.z=.05*Math.sin(t*9)});
 /* the end: the crater lights, or goes out */
 V.shell.visible=V.pil.visible=!!F&&!peace;u.uD.value=peace?1-e:1;u.uW.value=up*62;
 if(peace){V.hemi.intensity=Z.hemi[2]*(1-e*.9);V.moon.intensity=Z.moon[1]*(1-e*.8);G3.scene.background.copy(V.bg0).multiplyScalar(1-e)}
 else if(F){V.c.set(whole?'#ffe9c0':C[fg]);if(whole&&k<.7)V.c.lerp(V.c2.set(C[Math.floor(t*(3+k*9))%3]),1-k/.7);
  V.shell.material.color.copy(V.c);V.shell.material.opacity=e*.95;V.shell.position.y=whole?Math.min(9,Math.max(0,F.t-4.5)**2*.1):0;V.pil.material.color.copy(V.c);V.pil.material.opacity=e*.6;V.pil.scale.set(6+e*12,30*e+1,1);
  V.hemi.intensity=Z.hemi[2]+e*(whole?1.15:.75);V.hemi.color.copy(V.c);V.moon.intensity=Z.moon[1]+e*(whole?1.3:.9);V.moon.color.copy(V.c);G3.scene.background.copy(V.bg0).lerp(V.c2.set(whole?'#8a6a58':['#5a1a10','#2a4a60','#8a7a50'][fg]),e)}
 chipP(F&&!peace&&!G3.calm?RISE:[],(m,r)=>{const h=Math.max(0,F.t-1-r.s*.06)*r.v*1.6;m.position.set(CX/40+Math.cos(r.a+F.t*.12)*r.r,h,CY/40+Math.sin(r.a+F.t*.12)*r.r);m.rotation.set(h*.5,r.s+F.t*.4,h*.3)})}

/* ---------------------------------------------------------------- every frame of play */
function step(G,dt){const S=G.S,z=S.zs,p=S.p,f=fl(G);
 for(const[q,m]of[[FOLK.book,46],[FOLK.him,40]]){const d=Math.hypot(p.x-q[0],p.y-q[1]);if(d<m&&d>0){p.x=q[0]+(p.x-q[0])/d*m;p.y=q[1]+(p.y-q[1])/d*m}}
 if(z.fin){z.fin.t+=dt;p.inv=9;p.light=Math.max(p.light,20);S.sch=0;S.calm=0;S.clear=0;S.queue=[];S.en=[];S.warn=[];if(z.fin.k==='whole')for(const l of S.lamps)l.fav=100;
  if(z.fin.t>7.2){const q=END[z.fin.k];G.finish('won',q[0],q[1]+(z.fin.k==='whole'&&WREN[f.wren]||''))}return}
 if(z.after){S.phase='night';S.calm=0;S.clear=0;S.queue=[];z.rays=z.orbs=[];z.echo=null;z.beat.r=0;z.beat.t=9;for(const e of S.en)e.gone=true;S.en=[];S.bolts=[];p.light=Math.max(p.light,30);if(z.askT>0&&(z.askT-=dt)<=0)choose(G);return}
 const b=boss(G),first=b&&b.b?.n===FIRST.n?b:null;
 if(z.tell>0&&(z.tell-=dt)<=0){const s=lead(G);G.say(s<0?'All three of them are awake tonight. Every lamp swings hard.':'The ember leans toward '+NM[s]+' tonight. '+['Those lamps reach farther and bite deeper.','Those lamps reach farther and mend faster.','Those lamps reach farther and are easily pleased.'][s]+' The other two sulk.',7)}
 /* the ember beats: a ring of light crosses the crater. A lamp's glow holds it back, and a dash goes through it */
 const B=z.beat;if(p.dash>0)z.da=S.t;if(!B.r){B.t-=dt;if(B.t<1.7&&!B.w){B.w=1;const s=lead(G);B.g=s<0?(B.n=(B.n||0)+1)%3:s;G.snd(58,.5,'sine',.13,38);if(!S.seen.z7beat){S.seen.z7beat=1;G.say("The ember beats. Stand in a lamp's glow, or dash through the ring.",6)}}
  if(B.t<1&&B.w===1){B.w=2;G.snd(52,.6,'sine',.13,34)}if(B.t<=0){B.r=SUN;B.w=0;G.shake(.15);G.snd(74,1.2,'sine',.1,40)}}
 else{const r0=B.r;B.r+=300*dt;const o={x:CX,y:CY},hit=q=>{const d=D(q,o);return d>r0&&d<=B.r};
  if(hit(p)){const l=lit(G,p);if(l){G.word(p.x,p.y-34,'held',C[l.g]);G.favor(l,l.g===B.g?14:8,'held');p.light=Math.min(G.maxL(),p.light+5);G.ring(l.x,l.y,G.glow(l),C[l.g])}
   else if(p.inv>0||S.t-(z.da??-9)<.14)G.word(p.x,p.y-34,'through','#fff0c9');else{G.hurt([15,9,11][B.g]*sd(G));if(G.mode!=='play')return;if(B.g===2){const a=Math.atan2(p.y-CY,p.x-CX);p.x+=Math.cos(a)*120;p.y+=Math.sin(a)*120;G.push(p)}}}
  for(const e of[...S.en])if(!e.gone&&e.k!=='boss'&&!/^z7lamp/.test(e.k)&&!e.broken&&hit(e)){if(B.g===0){G.hurtEnemy(e,14+4*G.lv());if(G.mode!=='play')return}else if(B.g===1)e.hp=Math.min(e.max,e.hp+e.max*.3);else e.stun=S.t+1}
  if(B.r>2750){B.r=0;B.t=S.phase==='calm'?26:b?21:17}}
 /* the last fight: his third life, and your own footsteps */
 if(!first||first.broken>0){z.orbs=[];z.echo=null;z.path=null}else{
  if(first.turn>0){first.turn-=dt;first.hp=Math.min(first.max*.86,first.hp+first.max*.15*dt);if(Math.random()<.5)G.fx(first.x+G.rnd(-60,60),first.y+G.rnd(-60,60),C[Math.random()*3|0],2,160);if(first.turn<=0){G.ring(first.x,first.y,320,'#fff0c9');G.say('He burns in three colors.',3)}}
  if(first.fp>1&&!f.torn){const P=z.path||(z.path=[]);z.pt=(z.pt||0)-dt;if(z.pt<=0){z.pt=.1;P.push([p.x,p.y]);if(P.length>25)P.shift()}
   if(P.length>24){const q=P[0],n=P[1],k=1-z.pt/.1,o=z.echo||(z.echo={a:0});if(Math.hypot(n[0]-q[0],n[1]-q[1])>3)o.a=Math.atan2(n[0]-q[0],n[1]-q[1]);o.x=q[0]+(n[0]-q[0])*k;o.y=q[1]+(n[1]-q[1])*k;
    if(D(o,p)<24&&!(p.inv>0)&&!(p.dash>0)){G.word(p.x,p.y-34,'your own steps','#ff9a5a');G.hurt(9*sd(G))}}}}
 if(!b||!b.chn)z.rays=[]}

/* ---------------------------------------------------------------- the zone */
const ribs=[[-110,4.6],[-70,4.6],[-148,4.2],[-32,4.2],[-186,3.4],[6,3.4],[-222,2.3],[42,2.3]].map(([d,h])=>{const a=d*Math.PI/180;return{x:Math.round(CX+Math.cos(a)*655),y:Math.round(CY+Math.sin(a)*640),r:34,m:'z7fang',h,ry:Math.PI/2-a}});
const Z={n:'The Hearth',short:'Hearth',sub:'The bottom of the world, where the sun fell.',
 models:['z7/z7sun','z7/z7fang','z7/z7wave','z7/z7clus','z7/z7rim','z7/z7chip','z7/z7leaf','z7/z7lan','z7/z7chair','z7/z7book','z7/z7echo','z7/z7splinter','z7/z7ledger','z7/z7flame','z7/z7first',
  'z3/z3hound','z4/z4gardener','z4/z4ashchoir','z5/z5chained','z5/z5penitent','z6/z6soldier','z6/z6banner'],
 kinds:['z7lamp0','z7lamp1','z7lamp2'],
 bg:'#0a070e',tint:'#ffffff',moon:['#b9a4e8',.42],hemi:['#a894d8','#4a2a2c',.42],music:{root:73.4,scale:[0,2,3,7,9,10],beat:1.6,wave:'sine'},marks:.2,
 roster:{z7splinter:[1,3],hound:[1,2.4],soldier:[1,2.4],shade:[1,1.2],gardener:[2,1.2],chained:[2,2],husk:[3,1.3],spit:[3,1.2],moth:[4,1.2]},
 elites:{1:['bannerman'],2:['penitent'],3:['ashchoir','wick'],4:['bannerman','knight'],5:['thief','ashchoir'],6:['penitent','bannerman','ashchoir'],7:['penitent']},
 boss:FIRST,lairs:[SNUFFER,FLAME],
 altars:[[2200,2560],[700,520],[3700,520],[430,1700],[3970,1700],[1050,2560],[3350,2560],[2200,420]],
 chests:[[240,240,'sunhood'],[4160,240,'unhood'],[240,2760,'unshroud'],[4160,2760,'sungloves']],
 cols:{m:['z7wave','z7clus','z7clus','z7fang'],h:[1.7,2.9],n:58,r:[30,40],gap:210},
 solids:[{x:CX,y:CY,r:SUN,m:'z7sun',h:4.3,ry:0},...ribs],
 decor:[{m:'z7chip',n:150,h:[.25,.75],keep:70},{m:'z7leaf',n:46,h:[.10,.16],keep:80},{m:'z7lan',n:26,h:[.6,.95],keep:80}],
 wall:'z7rim',wallH:2.2,wallLen:2.8,tiles:false,ground,build,draw,step,
 enter(G){pick(G.S);const z=G.S.zs;z.beat={t:14,r:0,g:0};z.rays=[];z.orbs=[];meet(G);if(fl(G).hearth)after(G)},
 night(G){const z=G.S.zs;Object.assign(z,{tell:9.5,path:null,echo:null,debt:0,rays:[],orbs:[]});z.beat.r=0;z.beat.w=0;z.beat.t=16},
 bossEnd(G,how,e){const S=G.S;fl(G).hearth=how;for(const q of S.en)q.gone=true;S.queue=[];S.bolts=[];S.fires=[];S.warn=[];G.fx(e.x,e.y,'#ffe2b0',60,260);C.forEach((c,i)=>G.ring(e.x,e.y,140+i*110,c));G.shake(.6);S.p.light=G.maxL();S.p.inv=3;
  G.say(how==='kill'?FIRST.killed:FIRST.spared,7);S.zs.askT=5.5;after(G);G.save();return true},
 map(c,k,ox,oy){c.beginPath();c.arc(ox+CX*k,oy+CY*k,SUN*k,0,TAU);c.fillStyle='rgba(255,190,130,.55)';c.fill()},
 lore:["The Tallyman's ledger lies open on the glass. Every page has your name on it, in a different hand.",
  'The sun was not murdered. It came apart, and the pieces liked being gods.',
  'Your ember strains toward the cold sun like a dog toward home.',
  ['He is sitting on the glass, waiting. "I was wrong," he says. "Not about the gods. About you."',G=>!!G.S.spared0],
  ['His empty chair is set at the edge of the crater, facing the sun.',G=>!G.S.spared0],
  'The three gods whisper together, for the first time, all at once. They are begging.',
  'Ledger, last page: "The arithmetic was never simple."',
  'The glass here was sand once. A beach, someone says. No one can tell you what a beach was for.',
  'None of the lanterns in the glass are broken. Every one of them was put down.',
  ['Under the ember, on the side no one sees, a name is scratched, and under it another, and another. The last one is yours.',G=>G.S.night>5],
  ["A line of small, neat footprints goes once around the crater and up the far side. They are Wren's. They do not hurry.",G=>fl(G).wren==='spared'],
  ['The glass by the rim has a lantern in it with a W on the base. You keep finding reasons not to go that way.',G=>fl(G).wren==='killed']]};
LTZ.zone(ZI,Z);
/* devoted lamps say one thing each, here, where they can hear one another */
const SAY=['Vael, very close: "Not with them. With me. We could be so bright."','Ysme, very close: "You must be tired. Let it be me, and sleep."','Korr, very close: "They will let go. I will not."'];
LTZ.on('step',G=>{if(!here(G)||G.S.t<(G.S.zs.wt||0))return;G.S.zs.wt=G.S.t+.5;const s=G.S.seen;for(const l of G.S.lamps)if(G.tier(l)>0&&!l.sh&&!s['z7w'+l.g]&&(l.dvt||0)>4){s['z7w'+l.g]=1;G.say(SAY[l.g],6);G.snd([120,240,90][l.g],1.6,'sine',.06,[110,250,86][l.g]);return}});
})();
