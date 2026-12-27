/* Zone 7, the Hearth: a crater of black glass around the cold sun. The end of the road.
   Three gods' light runs in the cracks. The ember beats: a ring of light crosses the crater, and the glow of a Wick holds it back.
   Story state it reads: S.spared0 (the Snuffer), flags.wren, wrenNotes, toll, tally. State it keeps in S.flags: fed [3] (thirds of the ember),
   peace (his offer), torn / signed (the ledger), sat, wlit, hearth ('kill'|'spare' once the last boss is down),
   end [3] (gods whose Wick has burned bright here at the end), small [3] and small2 (the small sun),
   way (lanterns lit on the road), mem (the six memories), ash and hands (the ones before you), nest, bit. */
(()=>{
const ZI=6,SUN=228,ARENA=880,REACH=3400,TAU=Math.PI*2;let CX=0,CY=0;                  // the sun: where it is, its size, the clearing around it, how far its beat carries
const C=['#ff5a34','#8fd0ff','#ffcf3a'],RGB=['255,95,60','150,215,255','240,205,50'],NM=['Vael','Ysme','Korr'];
const here=G=>G.S&&G.S.zone===ZI,fl=G=>G.S.flags,D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const lead=G=>G.S.night>=7?-1:(G.S.night-1)%3;                                  // whose night it is; -1 = all three
const land=(G,shape,dmg,o)=>G.area({shape,t:.02,dmg,...o});                      // an attack that was already shown lands now
const sd=G=>1+G.lv()*.03;                                                       // the same growth the engine gives areas and bolts
/* the Wick whose glow you stand in. One of god g first, because it is the one the beat feeds */
const lit=(G,o,g)=>{let b=null;for(const l of G.S.lamps)if(D(l,o)<G.glow(l)&&(!b||l.g===g))b=l;return b};
const boss=G=>G.S.en.find(e=>e.k==='boss'&&!e.gone);
const FOLK={him:[0,0],book:[0,0],lan:[0,0]},HAND=[0,0];                            // filled in by arrange

/* ---------------------------------------------------------------- the Wicks of the First Lamplighter, and one new enemy */
/* he kindles what is left of the ones before you. Beaten, each of them can take your flame instead of his.
   Yours: it was a Lamplighter once, so it shoots when you shoot */
const ashWick={style:'shoot',dmg:8,cd:.34,range:360,reach:430,flame:1.95,hint:'It was a Lamplighter once. When you shoot, it shoots with you.',start(G,w){w.vig=0},
 atk(G,w,e,dm){if(!(G.S.p.cd>0)){w.cd=.06;return}const a=w.fa,b=G.shot(w.x+Math.cos(a)*14,w.y+Math.sin(a)*14,a,500,G.wickHit(w,e,dm),RGB[w.g],.85);b.by='lamp';b.burn=w.g===0;G.fx(b.x,b.y,C[w.g],3,90)}};
[0,1,2].forEach(g=>LTZ.kind('z7ash'+g,{hp:95,sp:[62,78,66][g],dmg:0,r:15,em:10,model:'z7echo',h:1.95,name:'His Wick, '+NM[g]+"'s",wick:ashWick,
 hint:['He kindles too. Beat what he wakes, then put your own flame in it.',"Ysme's Wick mends him. Beat it, or make it yours.","Korr's Wick makes your steps heavy when it is close."][g],
 look(G3,v,e){if(e.wk)return;const f=G3.flame3(C[g],.95),h=G3.sprite(C[g],2.8,.6);f.position.y=2.12;h.position.y=2.1;
  const d=G3.flat(new G3.T.MeshBasicMaterial({map:G3.halo,color:C[g],transparent:true,opacity:.5,depthWrite:false,blending:G3.T.AdditiveBlending}),.04);const s=[2.4,3.2,4.3][g];d.scale.set(s,s,1);v.add(f,h,d);v.u.his=[f,h,d]},
 pose(v,e,o,w){w.body.rotation.x=e.vig?.28:.08;w.body.rotation.z=.06*Math.sin(e.ph*1.4);w.body.position.y=.05*Math.abs(Math.sin(e.ph*1.4));
  if(e.vig)v.rotation.y=Math.atan2(o.p.x-e.x,o.p.y-e.y);if(w.his){for(const q of w.his)q.visible=!o.br;w.his[0].scale.y=.95*(1+.15*Math.sin(o.t*12+e.ph))}},
 ai(G,e,dt,o){if(e.vig)return true;const p=G.S.p,d=D(p,e);e.lt=(e.lt??1.6)-dt;
  /* his melt too */
  if((e.wax=(e.wax??32)-dt)<=0){e.gone=true;G.fx(e.x,e.y,'#cdb5ac',20,90);G.word(e.x,e.y-20,'gone out','#cdb5ac');return true}
  if(g===0){if(d<270&&G.sees(e,p))o.sp=0;if(e.lt<=0){e.lt=1.7;if(d<460&&G.sees(e,p))G.bolt(e.x,e.y,Math.atan2(p.y-e.y,p.x-e.x),225,9,RGB[0])}}
  if(g===1){const b=boss(G);if(b){if(D(b,e)<150)o.sp=0;else{o.tx=b.x;o.ty=b.y}if(!(b.broken>0)&&D(b,e)<235){b.hp=Math.min(b.max*(b.fp>2?.42:b.fp>1?.74:1),b.hp+b.max*.006*dt);if(e.lt<=0){e.lt=.6;G.fx(b.x,b.y,C[1],5,80);G.fx(e.x,e.y,C[1],4,60)}}}}
  if(g===2){if(d<90)o.sp=0;if(d<175)G.S.zs.slow=G.S.t+.15}},
 die(G,e,how){if(how!=='kindle'||e.vig)return;G.word(e.x,e.y-44,'yours now','#fff0c9');const b=boss(G);if(b&&b.fp&&!b.chn&&!(b.turn>0)&&!(b.broken>0)&&!b.wait){b.stun=Math.max(b.stun||0,G.S.t+1.3);G.ring(b.x,b.y,120,'#ffd28a')}
  if(!G.S.seen.z7took){G.S.seen.z7took=1;G.say('It lets go of his flame and takes yours. He stops, and looks at his hand.',5)}}}));

/* a Splinter keeps its own color, whatever flame you put on it. Every third blow that light gets out, as it did when it died */
const splash=(G,w,x,y,dm)=>{const g=w.gd??w.g,r=g===w.g?112:84;G.area({x,y,r,t:.45,mine:1,quiet:true,c:C[g],then(G){G.ring(x,y,r,C[g]);G.fx(x,y,C[g],16,170);G.snd([170,560,110][g],.25,'triangle',.04,[80,840,60][g]);
 if(g===1&&Math.hypot(G.S.p.x-x,G.S.p.y-y)<r+45)G.heal(4);
 for(const e of[...G.S.en]){if(e.gone||e.broken>0||e.roam&&!e.agro||Math.hypot(e.x-x,e.y-y)>r+e.r)continue;if(g===2&&e.k!=='boss')e.stun=Math.max(e.stun||0,G.S.t+1.3);if(g===0)e.burnT=G.S.t+2;const q=G.wickHit(w,e,dm*(g===0?1.8:.9));if(q>0)G.hurtEnemy(e,q,'lamp');if(G.mode!=='play')return}}})};
LTZ.kind('z7splinter',{hp:36,sp:112,dmg:10,r:15,em:5,model:'z7splinter',h:1.35,walk:1.5,near:24,name:'Splinter',
 hint:'Splinters of the sun. When you kill one its light gets out: red burns, blue heals, gold stuns. You and them.',
 wick:{sp:185,dmg:13,cd:.62,flame:1.35,hint:'A Splinter keeps its own color. Every third blow it lets it out: red burns, blue heals you, gold stuns.',
  atk(G,w,e,dm){const q=G.wickHit(w,e,dm*.8);w.last3=dm;if(q>0)G.hurtEnemy(e,q,'lamp');G.fx(e.x,e.y,C[w.gd??w.g],5,110);if(w.n3=(w.n3||0)+1,w.n3>2){w.n3=0;splash(G,w,e.x,e.y,dm)}},
  end(G,w,how){if(how==='free'||how==='snuff')splash(G,w,w.x,w.y,w.last3||13*(1+G.lv()*.11))}},
 look(G3,v,e){e.gd=e.gd??(e.wk?e.g:Math.random()*3|0);const s=G3.sprite(C[e.gd],1.9,.85);s.position.set(0,.62,.12);v.add(s)},
 ai(G,e,dt,o){e.gd=e.gd??(Math.random()*3|0);o.sp*=Math.sin(e.ph*1.15)>-.25?1.45:.2},                             // it scuttles, stops, scuttles
 die(G,e,how){if(how!=='kill')return;const g=e.gd||0,x=e.x,y=e.y,P=()=>Math.hypot(G.S.p.x-x,G.S.p.y-y),near=(q,r)=>!q.gone&&q.k!=='boss'&&Math.hypot(q.x-x,q.y-y)<r;
  if(g===0)G.area({x,y,r:78,t:.8,dmg:11,en:26+5*G.lv(),c:C[0]});
  if(g===1)G.area({x,y,r:72,t:.8,c:C[1],then(G){if(P()<78)G.heal(7);for(const q of G.S.en)if(near(q,80)&&!q.broken)q.hp=Math.min(q.max,q.hp+q.max*.3)}});
  if(g===2)G.area({x,y,r:92,t:.8,c:C[2],then(G){for(const q of G.S.en)if(near(q,100))q.stun=G.S.t+1.6;if(P()<92)G.S.zs.slow=G.S.t+1.2}})}});

/* ---------------------------------------------------------------- gear */
LTZ.set('sunwoven',['Sun-Woven','Your Wicks hit and heal 12% harder and burn down 5% slower per piece',"All three: Vael's Wicks hit half again as hard, Ysme's heal half again as fast, and the glow of Korr's takes a quarter off every blow."]);
LTZ.set('unlit',['Unlit','+6% damage per piece while no Wick shines on you, and for 8 seconds after you snuff one','All three: the dark does not drain you, and that damage grows by another 20%.']);
LTZ.item('sunhood',{n:'Sun-Woven Hood',slot:'hood',set:'sunwoven',z:ZI,d:'Cloth from a loom that only worked at noon.',col:'#e8b45a'});
LTZ.item('sunmantle',{n:'Sun-Woven Mantle',slot:'cloak',set:'sunwoven',z:ZI,d:'Three threads, three colors. From far enough away it is one.',col:'#f0c070'});
LTZ.item('sungloves',{n:'Sun-Woven Gloves',slot:'gloves',set:'sunwoven',z:ZI,d:'Made for whoever had to touch the sun to wind it.',col:'#d99a4a'});
LTZ.item('unhood',{n:'Unlit Hood',slot:'hood',set:'unlit',z:ZI,d:'It has never been near a lamp. It sees well enough.',col:'#4a4460'});
LTZ.item('unshroud',{n:'Unlit Shroud',slot:'cloak',set:'unlit',z:ZI,d:'The Gloam moves aside for it, the way one old friend does for another.',col:'#332e48'});
LTZ.item('emberg',{n:'Ember Gloves',slot:'gloves',set:'unlit',z:ZI,d:'The palms are burnt through. Someone held on for as long as it took.',col:'#7a3a2a'});
const dark=G=>{const q=(G.S.z7dark||0)-G.S.t;return q>0&&q<=8||!G.S.lamps.some(l=>D(l,G.S.p)<G.glow(l))};
LTZ.on('wickEnd',(G,w,how)=>{if(how==='snuff'&&G.setN('unlit')){G.S.z7dark=G.S.t+8;G.word(G.S.p.x,G.S.p.y-50,'unlit','#b9a4e8')}});
LTZ.mod('glow',(G,v,l)=>v*(here(G)&&l&&l.g===lead(G)?1.2:1));
LTZ.mod('burn',(G,v,w)=>here(G)&&G.S.zs.after?0:v*(1-.05*G.setN('sunwoven'))*(here(G)&&w.g===lead(G)?.75:1)*(here(G)&&fl(G).small2?.8:1));
LTZ.mod('wickDmg',(G,v,w)=>v*(w.g===0&&G.setN('sunwoven')>2?1.5:1)*(here(G)&&w.g===0&&lead(G)===0?1.5:1));
LTZ.mod('lampHeal',(G,v)=>v*(1+.12*G.setN('sunwoven'))*(G.setN('sunwoven')>2?1.5:1)*(here(G)&&lead(G)===1?1.4:1));
LTZ.mod('dealt',(G,v,e,by)=>{if(by==='lamp')v*=1+.12*G.setN('sunwoven');
 const u=G.setN('unlit');if(u&&by!=='lamp'&&dark(G))v*=1+.06*u+(u>2?.2:0);if(here(G)&&fl(G).fed?.[0])v*=1.1;return v});
LTZ.mod('taken',(G,v,quiet)=>{if(!quiet&&G.setN('sunwoven')>2&&G.S.lamps.some(l=>l.g===2&&D(l,G.S.p)<G.glow(l)))v*=.75;if(here(G)&&fl(G).fed?.[2])v*=.9;return v});
LTZ.mod('drain',(G,v)=>G.setN('unlit')>2?0:here(G)&&fl(G).fed?.[1]?v*.5:v);
/* every god is louder here: the one whose night it is swings hardest */
LTZ.mod('favor',(G,v,l)=>{if(!here(G))return v;const s=lead(G);if(s<0)return v*(v>0?1.6:1.3);return v>0?v*(l.g===s?2:1.1):v*(l.g===s?.6:1.5)});
LTZ.mod('speed',(G,v)=>here(G)&&G.S.zs.slow>G.S.t?v*.62:v);

/* ---------------------------------------------------------------- optional boss 1: the Snuffer in ash, or the Ledger */
const SNUFFER={n:'The Snuffer, Returned',model:'snuffer',h:4.7,sz:.95,hp:21000,walk:1.2,sum:'shade',n2:2,every:9,ring:10,c:'255,150,90',
 at:[0,0],col:'#ff8a4a',drop:'emberg',found:'The ash beside the chair stands up. It remembers you.',falls:'He comes apart quietly. The gloves are still warm.',base:['charge'],
 kneel:'The ash kneels, as it did before. Strike it down, or let it go this time.',
 look(G3,v){const a=G3.sprite('#ff7a32',2.6,.5),b=G3.sprite('#ff5a1f',1.1,.9);a.position.set(0,2.6,.3);b.position.set(0,2.9,.5);v.add(a,b);v.u.ash=[a,b]},
 pose(v,e,o,w){for(const m of w.mats){m.color.setRGB(.75,.72,.82);if(!(e.hit>0))m.emissive.setRGB(.34+.1*Math.sin(o.t*3),.13,.06)}const k=1+.12*Math.sin(o.t*5);w.ash[1].scale.set(1.1*k,1.1*k,1)},
 tick(G,e,dt){e.av=(e.av||0)-dt;if(e.av<=0){e.av=.12;G.fx(e.x+G.rnd(-40,40),e.y+G.rnd(-30,30),Math.random()<.3?'#ff8a4a':'#77707f',1,40)}
  if(e.atk?.m?.id==='hush'&&!G.S.seen.z7hush&&G.S.lamps.some(l=>D(l,e)<225)){G.S.seen.z7hush=1;G.say('He is reaching for their flames. Snuff one near him before he does, and it goes off in his hands.',7)}},
 moves:[
  /* he reaches for their flames. A Wick you snuff yourself, close to him and in time, goes off in his hands */
  {id:'hush',min:0,max:250,wind:1.25,cd:[1.6,2.6],w:2,anim:'Slam',tele:e=>[{circle:[e.x,e.y,225]}],
   run(G,e){land(G,{circle:[e.x,e.y,225]},24,{r:225,c:'#ff8a4a'});G.shake(.5);for(const l of[...G.S.lamps])if(D(l,e)<225+l.r){G.ring(l.x,l.y,90,'#77707f');G.hurtWick(l,34,'hushed')}}},
  {id:'bell',min:0,max:520,wind:.7,cd:[2.2,3.2],w:1.5,anim:'Cast',tele:e=>[{circle:[e.x,e.y,90]}],
   run(G,e){G.snd(520,1.6,'sine',.09,500);[[0,130,.65],[130,260,1.15],[260,390,1.65],[390,520,2.15]].forEach(([a,b,t])=>G.area({shape:{ring:[e.x,e.y,a,b]},t,dmg:20,c:'#ffb27a',quiet:true}))}},
  {id:'behind',min:170,max:900,wind:.55,cd:[1.4,2.4],w:2.5,anim:'Cast',tele:e=>[{circle:[e.x,e.y,60]}],
   run(G,e){const p=G.S.p,a=Math.random()*TAU;G.fx(e.x,e.y,'#8a8494',40,220);let b=a;for(let i=0;i<12;i++){b=a+i*TAU/12;const x=p.x+Math.cos(b)*135,y=p.y+Math.sin(b)*135;if(G.clear(x,y)>62&&G.sees(p,{x,y},10))break}[e.x,e.y]=G.snap(p.x+Math.cos(b)*135,p.y+Math.sin(b)*135,60);G.fx(e.x,e.y,'#8a8494',40,220);G.snd(160,.5,'sine',.07,420);
    const q=Math.atan2(p.y-e.y,p.x-e.x);e.stun=G.S.t+.9;G.area({shape:{cone:[e.x,e.y,q,260,.75]},t:.9,dmg:24,c:'#ff8a4a'})}},
  {id:'cinders',p2:1,min:0,max:700,wind:1.1,cd:[2,3],w:1.5,anim:'Roar',aim:true,tele:(e,A)=>[0,1,2,3,4,5,6,7].map(i=>({line:[e.x,e.y,i*TAU/8+A.a,560,24]})),
   run(G,e,A){for(let i=0;i<8;i++){const a=i*TAU/8+A.a;land(G,{line:[e.x,e.y,a,560,24]},18,{quiet:i>0,c:'#ff6a26'});for(let k=1;k<5;k++)burn(G,e.x+Math.cos(a)*k*115,e.y+Math.sin(a)*k*115,2.2)}}}],
 hurt(G,e,d){return e.broken>0?d*3:e.open>G.S.t?d*1.4:d}};
LTZ.on('wickEnd',(G,w,how)=>{if(!here(G))return;const b=boss(G);if(!b||b.broken>0)return;
 if(how==='snuff'&&b.b?.n===SNUFFER.n&&b.atk?.m?.id==='hush'&&D(w,b)<270){b.atk=null;b.acd=1.2;b.stun=G.S.t+2.4;b.open=G.S.t+3;G.word(b.x,b.y-90,'burned his hand','#ffd28a');G.ring(b.x,b.y,240,'#ff8a4a');G.fx(b.x,b.y,'#ff8a4a',40,260);G.shake(.4);G.snd(520,.8,'square',.05,130)}
 if(how==='free'&&b.b?.n===LEDGER.n&&D(w,b)<700){G.S.zs.debt=0;G.word(b.x,b.y-90,'struck out','#cfe6ff');G.fx(b.x,b.y,'#f0dcb0',40,280);G.ring(b.x,b.y,180,'#cfe6ff');if(!b.chn)b.stun=G.S.t+1.4;G.hurtEnemy(b,b.max*.02,'lamp');
  if(!G.S.seen.z7free){G.S.seen.z7free=1;G.say('One of them burned all the way down and owes nothing. The book loses its place.',5)}}});

const LEDGER={n:"The Tallyman's Ledger",model:'z7ledger',h:5,sz:1,hp:21000,walk:1.4,sum:'z7splinter',n2:1,every:9,ring:0,
 at:[0,0],col:'#ffcf8a',drop:'emberg',found:'Every page in the crater lifts at once. The book wants you to settle.',falls:'The debt is struck out. Between the last pages, a pair of gloves, still warm.',base:[],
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
  /* it bills every Wick you keep. Stand clear of them */
  {id:'audit',min:0,max:900,wind:1.15,cd:[1.8,2.6],w:1.7,anim:'Cast',if:G=>G.S.lamps.length>0,tele:()=>LTZ.api.S.lamps.map(l=>({circle:[l.x,l.y,66]})),
   run(G){for(const l of[...G.S.lamps]){land(G,{circle:[l.x,l.y,66]},14,{r:66,c:'#ffcf5a'});G.hurtWick(l,24,'billed')}if(!G.S.seen.z7bill){G.S.seen.z7bill=1;G.say('It bills your Wicks. Only the ones that burn all the way down are free of it.',6)}}},
  {id:'storm',p2:1,min:0,max:600,wind:1.1,cd:[2.4,3.4],w:1.8,anim:'Roar',tele:e=>[{circle:[e.x,e.y,150]}],run(){},dur:3.4,
   chan(G,e,dt){const p=G.S.p,a=Math.atan2(p.y-e.y,p.x-e.x),d=D(e,p);if(d>40){e.x+=Math.cos(a)*158*dt;e.y+=Math.sin(a)*158*dt;hold(G,e)}e.sw=(e.sw||0)-dt;if(e.sw<=0){e.sw=.28;G.ring(e.x,e.y,150,'#ffe2b0');G.fx(e.x,e.y,'#f0dcb0',10,320);if(d<150+p.r)G.hurt(12*sd(G))}}}],
 hurt(G,e,d){return e.broken>0?d*3:d}};
LTZ.on('hurt',G=>{if(!here(G))return;const b=boss(G);if(b&&b.b?.n===LEDGER.n&&(G.S.zs.debt||0)<6){G.S.zs.debt=(G.S.zs.debt||0)+1;G.word(b.x,b.y-70,'interest','#ffcf8a')}});

/* ---------------------------------------------------------------- optional boss 2: all three gods in one body */
/* turning beams, shared by the Flame and the First Lamplighter */
const spin=(G,e,dt,o)=>{const z=G.S.zs;e.ra=(e.ra||0)+dt*o.v*(e.rs||1);z.rays=[];for(let i=0;i<3;i++)z.rays.push({x:e.x,y:e.y,a:e.ra+i*TAU/3,len:o.len,w:20,c:i});
 for(const r of z.rays)if(G.inShape({line:[r.x,r.y,r.a,r.len,r.w]},G.S.p,6)){G.hurt(o.dmg*sd(G));break}};
const FLAME={n:'The Three-Faced Flame',model:'z7flame',h:5.2,sz:1,hp:23000,walk:1.3,sum:'z7splinter',n2:1,every:7,ring:9,c:'255,200,120',
 at:[0,0],col:'#ffd8a0',drop:'sunmantle',found:'Three faces turn toward you, one after another. None of them blink.',falls:'For a moment they agree on something. Then there is only a mantle on the glass.',base:[],
 kneel:'Three heads bow. Strike them down, or let them go back to being apart.',
 look(G3,v){v.u.ax=new G3.T.Vector3(0,1,0);const h=G3.sprite('#ffb070',4.6,.45);h.position.y=3.9;v.add(h);v.u.hal=h;v.u.hm=C.map(c=>G3.haloMat(c,.6))},
 /* a face that is about to act stops to listen when its own god's Wick is close: more warning, and it is open while it listens */
 tick(G,e){const A=e.atk,g=A?.m?.g;if(!(g<3)||A.ls)return;const w=G.S.lamps.find(l=>l.g===g&&D(l,e)<290);if(!w)return;A.ls=1;A.t+=.6;A.T+=.6;e.open=G.S.t+A.t+.5;G.word(e.x,e.y-110,NM[g]+' is listening',C[g]);G.ring(e.x,e.y,150,C[g]);G.ring(w.x,w.y,70,C[g]);G.snd([240,480,180][g],.6,'sine',.05);
  if(!G.S.seen.z7ls){G.S.seen.z7ls=1;G.say("Each face listens for its own god's Wick. While it listens, it forgets to guard itself.",6)}},
 /* the ring of faces turns so that the god who is about to act looks at you */
 pose(v,e,o,w){const g=e.atk?.m?.g??e.chn?.m.g??e.face??0;e.face=g===3?0:g;if(g===3)w.fa=(w.fa||0)+o.dt*7;else{let q=-e.face*TAU/3-(w.fa||0);q=Math.atan2(Math.sin(q),Math.cos(q));w.fa=(w.fa||0)+q*Math.min(1,o.dt*7)}w.R.bone.Crown.quaternion.setFromAxisAngle(w.ax,w.fa);w.hal.material=w.hm[e.face]},
 moves:[
  {id:'burn',g:0,min:0,max:430,wind:1,cd:[1.4,2.4],w:2,anim:'Slam',aim:true,tele:(e,A)=>[{cone:[e.x,e.y,A.a,440,.46]}],
   run(G,e,A){land(G,{cone:[e.x,e.y,A.a,440,.46]},24,{c:C[0]});G.shake(.4);for(let k=1;k<5;k++)for(const s of[-.22,.22])burn(G,e.x+Math.cos(A.a+s)*k*95,e.y+Math.sin(A.a+s)*k*95,2.6)}},
  {id:'keep',g:1,min:0,max:520,wind:1.6,cd:[1.4,2.4],w:1.6,anim:'Cast',tele:e=>[{ring:[e.x,e.y,150,500]}],
   run(G,e){land(G,{ring:[e.x,e.y,150,500]},24,{r:500,c:C[1]});if(!e.said){e.said=1;G.say('Ysme keeps what stays close.',3)}}},
  {id:'weight',g:2,min:0,max:900,wind:.9,cd:[1.6,2.6],w:2,anim:'Cast',aim:true,tele:(e,A)=>[{circle:[A.x,A.y,108]}],
   run(G,e,A){const hit=(G,x,y,n)=>G.area({x,y,r:108,t:n===3?.02:.78,dmg:22,c:C[2],then(G){G.shake(.3);if(n>1&&boss(G)){const p=G.S.p;hit(G,p.x,p.y,n-1)}}});hit(G,A.x,A.y,3)}},
  {id:'verdict',g:3,p2:1,min:0,max:900,wind:1.3,cd:[3,4],w:1.8,anim:'Roar',tele:e=>[0,1,2].map(i=>({line:[e.x,e.y,(e.ra||0)+i*TAU/3,620,22]})),
   run(G,e){e.rs=Math.random()<.5?1:-1},dur:4.6,chan(G,e,dt){spin(G,e,dt,{v:.52,len:620,dmg:15})}}],
 hurt(G,e,d){return e.broken>0?d*3:e.open>G.S.t?d*1.6:d}};

/* ---------------------------------------------------------------- the First Lamplighter: your own tricks, then all three gods */
const HIS=/^z7ash/,hisOf=G=>G.S.en.filter(e=>!e.gone&&!e.vig&&!(e.broken>0)&&HIS.test(e.k));
const fallen=(G,e)=>G.S.en.find(q=>q.broken>0&&!q.gone&&q.k!=='boss'&&!q.vig&&!HIS.test(q.k)&&!q.el&&!G.KINDS[q.k].noWick&&!G.KINDS[q.k].elite&&D(q,e)<430);
const fan=(e,a)=>(e.fp>2?[-.76,-.38,0,.38,.76]:e.fp>1?[-.36,0,.36]:[0]).map(o=>a+o);
const callT=(G,e)=>{let b=null,bd=620;for(const w of G.S.lamps){const d=D(w,e);if(d<bd&&d>e.r+30&&G.sees(w,e)){bd=d;b=w}}return b};
const FIRST={n:'The First Lamplighter',model:'z7first',h:6.1,sz:.95,hp:26000,walk:1.3,sum:'shade',n2:2,every:11,ring:9,c:'255,215,150',base:[],
 arrive:'Someone very old is standing at the sun. He is carrying a lamp exactly like yours. He can wait.',
 kneel:'The First Lamplighter kneels. He holds out the lamp. Strike him down, or wait, and let him put it down himself.',
 spared:'He sets his lamp on the glass and sits beside it. "Then you keep the books," he says. He sounds relieved.',
 killed:'He goes out from the top down, like any candle. The last thing to go is the hand that wrote the ledger.',
 look(G3,v){const T=G3.T,h=G3.sprite('#ffcf8a',5.2,.4);h.position.set(0,4.3,-.4);v.add(h);v.u.q=[new T.Quaternion(),new T.Quaternion(),new T.Quaternion(),new T.Euler()]},
 /* the staff has its own bone: keep it upright whatever the hand does */
 pose(v,e,o,w){const b=w.R.bone.Staff,[a,c,l,E]=w.q;if(e.reroar){e.reroar=0;w.roared=0}if(!b)return;const k=o.br?.9:e.atk?.k==='slam'?.5:e.chn?.m.id==='step'?.8:.08;w.sl=(w.sl??k)+(k-(w.sl??k))*Math.min(1,o.dt*6);
  v.updateMatrixWorld(true);b.parent.getWorldQuaternion(a);v.getWorldQuaternion(c);E.set(w.sl,0,0);l.setFromEuler(E);b.quaternion.copy(a.invert().multiply(c).multiply(l))},
 tick(G,e,dt){if(!e.fp){e.fp=1;if(fl(G).signed)e.hp=e.max*=1.15}
  const d=Math.hypot(e.x-CX,e.y-CY),m=SUN+e.r*.8;if(d<m&&d>0){e.x=CX+(e.x-CX)/d*m;e.y=CY+(e.y-CY)/d*m}
  const p=G.S.p,z=G.S.zs;if(e.fp>1){e.oa=(e.oa||0)+dt*1.5;z.orbs=[0,1,2].map(i=>({x:e.x+Math.cos(e.oa+i*TAU/3)*128,y:e.y+Math.sin(e.oa+i*TAU/3)*128,c:i}));for(const o of z.orbs)if(D(o,p)<26)G.hurt(9*sd(G))}
  /* his three tricks with Wicks each pick out their target as they begin, and keep it still */
  const A=e.atk,id=A?.m?.id;z.thread=null;
  if(id==='kindle'&&!A.on){A.on=1;A.q=fallen(G,e)}
  if(id==='pinch'){A.q=A.q||hisOf(G).sort((a,b)=>D(a,p)-D(b,p))[0];if(A.q)A.q.stun=G.S.t+.2}
  if(id==='call'){if(!A.w){const w=A.w=callT(G,e);if(w){A.wx=w.x;A.wy=w.y;A.L={line:[e.x,e.y,Math.atan2(w.y-e.y,w.x-e.x),D(w,e),20]};G.area({shape:A.L,t:A.t,mine:1,quiet:true,c:'#ffe2a8'});G.word(w.x,w.y-46,'he calls it',C[w.g]);G.snd(330,1.2,'sine',.06,165);
     if(!G.S.seen.z7call){G.S.seen.z7call=1;G.say('He is calling your Wick away. Stand in the thread to keep it.',5)}}}
   else{const L=A.L.line;z.thread=A.th=A.th||{x:L[0],y:L[1],a:L[2],len:L[3],w:9,c:A.w.g};A.w.x=A.wx;A.w.y=A.wy;A.w.tg=null;A.fx=(A.fx||0)-dt;if(A.fx<=0){A.fx=.09;const k=Math.random();G.fx(A.wx+(e.x-A.wx)*k,A.wy+(e.y-A.wy)*k,C[A.w.g],2,40)}}}},
 moves:[
  {id:'step',min:110,max:760,wind:.8,cd:[1.3,2.2],w:2,anim:'Charge',aim:true,tele:(e,A)=>[{line:[e.x,e.y,A.a,350,40]}],run(G,e,A){e.ds={n:e.fp||1,a:A.a,t:.36,w:0,hit:0}},dur:9,
   chan(G,e,dt){const s=e.ds,p=G.S.p;if(!s){e.chn.t=0;return}
    if(s.w>0){s.w-=dt;if(s.w<=0){s.t=.36;s.hit=0;G.snd(300,.14,'sine',.06,120)}return}
    s.t-=dt;e.x+=Math.cos(s.a)*930*dt;e.y+=Math.sin(s.a)*930*dt;if(hold(G,e)&&!G.sees(e,{x:e.x+Math.cos(s.a)*40,y:e.y+Math.sin(s.a)*40},50))s.t=0;s.f=(s.f||0)-dt;if(s.f<=0){s.f=.05;G.fx(e.x,e.y,'#ffd28a',6,120);if(e.fp>1)G.fire(e.x,e.y,2)}
    if(!s.hit&&D(e,p)<e.r+p.r+6){s.hit=1;G.hurt(22*sd(G))}
    if(s.t<=0){if(--s.n>0){s.a=Math.atan2(p.y-e.y,p.x-e.x);s.w=.62;G.area({shape:{line:[e.x,e.y,s.a,350,40]},t:.62,dmg:0,quiet:true})}else{e.ds=null;e.chn.t=0}}}},
  {id:'lance',min:0,max:820,wind:1,cd:[1.4,2.4],w:2,anim:'Cast',aim:true,tele:(e,A)=>fan(e,A.a).map(a=>({line:[e.x,e.y,a,900,26]})),
   run(G,e,A){fan(e,A.a).forEach((a,i)=>{land(G,{line:[e.x,e.y,a,900,26]},22,{quiet:i>0,c:'#fff2c0'});G.S.beams.push({x:e.x,y:e.y,a,len:900,w:26,t:.34,T:.34})});G.snd(880,.25,'sine',.06,1760)}},
  {id:'flare',min:0,max:290,wind:1.3,cd:[1.8,2.8],w:2.4,anim:'Roar',tele:e=>[{circle:[e.x,e.y,300]}],
   run(G,e){land(G,{circle:[e.x,e.y,300]},26,{r:300,c:'#ffd28a'});for(const r of[300,210,120])G.ring(e.x,e.y,r,'#ffd28a');G.fx(e.x,e.y,'#ffd28a',50,400);G.shake(.5);G.snd(160,1,'sawtooth',.08,640)}},
  /* he kindles, as you do: one of the beaten if there is one, else someone out of the ash */
  {id:'kindle',min:0,max:900,wind:.8,cd:[.8,1.6],w:2.6,anim:'Slam',if:(G,e)=>hisOf(G).length<Math.min(3,e.fp||1),tele:(e,A)=>[{circle:A.q&&!A.q.gone?[A.q.x,A.q.y,40]:[e.x,e.y+70,36]}],
   run(G,e,A){const have=hisOf(G).map(q=>+q.k.slice(-1)),g=[0,2,1].find(g=>!have.includes(g));if(g==null)return;const t=A.q&&!A.q.gone&&A.q.broken>0?A.q:null,at=t?[t.x,t.y]:G.snap(e.x,e.y+80,24),q=G.spawn('z7ash'+g,{x:at[0],y:at[1]});if(!q)return;if(t)t.gone=true;q.x=at[0];q.y=at[1];G.push(q);G.ring(q.x,q.y,155,C[g]);G.fx(q.x,q.y,C[g],24,180);if(t)G.word(q.x,q.y-40,'his now',C[g]);G.snd(330,.3,'triangle',.08,500)}},
  /* he snuffs one of his own, and it bursts. Beat it or take it first and nothing happens */
  {id:'pinch',min:0,max:900,wind:1.25,cd:[1.4,2.2],w:1.7,anim:'Cast',if:(G,e)=>e.fp>1&&hisOf(G).some(q=>D(q,G.S.p)<330&&q.born>5),tele:(e,A)=>A.q&&!A.q.gone&&!(A.q.broken>0)?[{circle:[A.q.x,A.q.y,140]}]:[],
   run(G,e,A){const q=A.q;if(!q||q.gone||q.broken>0)return;q.gone=true;const g=+q.k.slice(-1);land(G,{circle:[q.x,q.y,140]},24,{r:140,c:C[g]});G.shake(.35);G.fx(q.x,q.y,C[g],36,280);G.snd(90,.5,'square',.08,40)}},
  /* he calls one of yours. Stand in the thread and it stays, and he loses his footing */
  {id:'call',min:0,max:900,wind:1.7,cd:[1.4,2.2],w:1.7,anim:'Cast',if:(G,e)=>!!callT(G,e),
   run(G,e,A){const w=A.w;if(!w||!G.S.lamps.includes(w))return;if(G.inShape(A.L,G.S.p,10)){G.word(G.S.p.x,G.S.p.y-40,'it stays','#fff0c9');G.favor(w,10,'kept');e.stun=G.S.t+1.8;G.ring(G.S.p.x,G.S.p.y,130,C[w.g]);G.snd(440,.6,'sine',.08,880)}
    else{G.fx(w.x,w.y,C[w.g],26,200);G.snd(240,.6,'sine',.07,90);G.hurtWick(w,42,'called')}}},
  {id:'comet',min:0,max:900,wind:.7,cd:[1.6,2.4],w:1.6,anim:'Cast',
   run(G,e){const p=G.S.p,n=e.fp>1?9:6;for(let i=0;i<n;i++){let a,r,k=0;do{a=Math.random()*TAU;r=i?60+Math.random()*250:0}while(i&&k++<8&&G.clear(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r)<10);G.area({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r,r:66,t:.95+i*.14,dmg:18,c:e.fp>2?C[i%3]:'#ffb04d',sky:1})}}},
  {id:'schism',min:0,max:620,wind:.6,cd:[2.6,3.4],w:2.4,anim:'Slam',if:(G,e)=>e.fp>2,tele:e=>[{circle:[e.x,e.y,90]}],
   run(G,e){const a0=Math.random()*TAU,x=e.x,y=e.y;e.stun=G.S.t+2.2;const go=(G,n)=>[0,1,2].forEach(i=>G.area({shape:{cone:[x,y,a0+n*TAU/6+i*TAU/3,600,.5]},t:n?.8:.95,dmg:22,c:C[i],quiet:i>0,then:i||n>1?undefined:G=>{G.shake(.35);go(G,n+1)}}));go(G,0);
    if(!e.sc){e.sc=1;G.say('He sets the three of them against each other, and against you.',4)}}},
  {id:'dawn',min:0,max:900,wind:1.2,cd:[3,4],w:1.6,anim:'Roar',if:(G,e)=>e.fp>2,tele:e=>[0,1,2].map(i=>({line:[e.x,e.y,(e.ra||0)+i*TAU/3,680,22]})),
   run(G,e){e.rs=Math.random()<.5?1:-1},dur:4.2,chan(G,e,dt){spin(G,e,dt,{v:.5,len:680,dmg:15})}}],
 hurt(G,e,d){if(e.turn>0||e.wait)return 0;if(e.broken>0)return d*3;const hp=e.hp-d;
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
/* gods whose Wick has burned bright at the end: counted when he falls, and from then on. What was counted stays counted */
const heard=G=>{const f=fl(G);return f.end||(f.end=[0,0,0])};
function listen(G){const E=heard(G);let n=0;for(const l of G.S.lamps)if(G.tier(l)>0&&!E[l.g]){E[l.g]=1;n++;if(G.S.zs.after){G.ring(l.x,l.y,190,C[l.g]);G.say(E.every(Boolean)?'All three are listening. Touch the ember.':NM[l.g]+' is listening now.',5)}}return n}
const lantern=G=>G.S.gear.g>=0?G.S.gear.g:G.S.gp.indexOf(Math.max(...G.S.gp));
function choose(G){listen(G);const dv=heard(G),n=dv.filter(Boolean).length,own=lantern(G),L=[],go=k=>()=>begin(LTZ.api,k);
 if(n===3)L.push({b:'The Whole Sun',t:'All three are listening. Hold them together, and do not let go.',fn:go('whole')});
 ['vael','ysme','korr'].forEach((k,g)=>{if(g===own||dv[g])L.push({b:END[k][0],t:['Light it with the burning.','Light it with the warmth.','Light it with the weight.'][g],fn:go(k)})});
 if(G.S.spared0&&fl(G).peace)L.push({b:"The Snuffer's Peace",t:'Let the ember go out, and everything with it.',fn:go('peace')});
 if(n<3)L.push({b:'Three flames, one sun',t:'A Wick of each god must have burned bright here. So far: '+n+' of 3'+(n?' ('+dv.map((q,g)=>q?NM[g]:'').filter(Boolean).join(', ')+')':'')+'. Those who kneel in the ash will take your flame.',off:true});
 L.push({b:'Not yet',t:'Kindle, give light, say what you have to say. The ember will wait for your hand.',fn(G){G.say(n<3?'They kneel by the sun. Put a flame in one, then give it light until it burns bright. Nothing melts here now.':'Nothing hunts you now. Touch the ember when you are ready.',8)}});
 G.ask('Whose flame?','The sun is cold and very close. The ember in your lantern is pulling so hard that its chain is straight. What you carry is enough. It only needs to know what to be.',L)}
function begin(G,k){const z=G.S.zs;G.S.spots=[];const L=G.S.lamps.map(l=>({x:l.x,y:l.y,g:l.g,on:G.tier(l)>0}));/* one who was heard and is gone answers from the edge of the light */[0,1,2].forEach(g=>{if(!L.some(l=>l.on&&l.g===g)){const a=(g*120+30)*Math.PI/180;L.push({x:CX+Math.cos(a)*600,y:CY+Math.sin(a)*600,g,on:true})}});z.fin={k,t:0,L};G.S.p.inv=99;G.snd(k==='peace'?200:110,4,'sine',.1,k==='peace'?40:440);G.say(k==='whole'?'Three voices say no. You hold on.':k==='peace'?'You open your hand.':NM[END[k][2]]+' leans in to look.',6)}
/* no more night: nothing hunts you, and the altars only warm you now */
/* three of the ones before you kneel by the sun, to be kindled. While a god is still unheard there is always one */
const VIG=[140,90,40];
function kneelers(G,dt){const z=G.S.zs,E=heard(G),K=G.S.en;for(const e of K){e.broken=4.2;e.safe=1;e.stun=0}
 const need=E.filter(q=>!q).length-G.S.lamps.filter((l,i,L)=>!E[l.g]&&L.findIndex(q=>q.g===l.g)===i).length;if(K.length>=need){z.vt=1.2;return}
 if((z.vt=(z.vt??.8)-dt)>0)return;z.vt=.8;const i=[0,1,2].find(i=>!K.some(e=>e.vig===i+1)),a=VIG[i]*Math.PI/180,at=G.snap(CX+Math.cos(a)*(i===1?520:460),CY+Math.sin(a)*(i===1?520:460),20),e=G.spawn('z7ash'+i,{x:at[0],y:at[1]});if(!e)return;e.x=at[0];e.y=at[1];e.vig=i+1;e.broken=4.2;e.safe=1;G.fx(e.x,e.y,'#8a8494',30,140);G.ring(e.x,e.y,90,'#cdb8ff')}
function after(G){const z=G.S.zs;z.after=1;z.askT=z.askT??4.5;for(const n of NEST)G.unspot('nest'+n.i);G.unspot('small');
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
 G.spot({id:'lan',x:FOLK.lan[0],y:FOLK.lan[1],r:66,label:'look at the lantern',h:1.7,use:wrens});finds(G);if(!fl(G).small2&&SMALL)G.spot({id:'small',x:SMALL.x,y:SMALL.y+40,r:62,name:'The small sun',label:'knock on the glass',h:2.4,use:knock})}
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

/* ---------------------------------------------------------------- the land. Everything here is worked out from the map, once per map */
const RND=(M,a,b)=>M.rr(a,b),faceSun=(x,y)=>Math.atan2(CX-x,CY-y),ringRy=(x,y)=>{const a=Math.atan2(y-CY,x-CX);return Math.atan2(-Math.cos(a),-Math.sin(a))};
let SMALL=null,WAY=[],TRACK=[],MEM=[],NEST=[],ASH=[],BITS=[],RIBS=[],DRESS={};
/* six memories, the nearest to where you arrive first. god = whose coin it leaves */
const MEMO=[
 {n:'The Cloister, remembered',c:'#ff9a5a',t:'Broken columns and three urns, set down on the glass just as you left them. The ash in the urns is still warm. This is where you opened your eyes.',d:'The flame takes. For a moment the ash smells of home.'},
 {n:'The Choir, remembered',c:'#8fd0ff',t:'Pews in rows, and a bell with no rope. The floor is dry here. You can still hear water.',d:'The flame takes. Somewhere under the glass, one low note.'},
 {n:'The Market, remembered',c:'#ffcf6a',t:'A stall with nothing left on it but candle ends. Someone has written a price on the counter, crossed it out, and written it again.',d:'The flame takes. No one asks you what it cost.'},
 {n:'The Orchard, remembered',c:'#dfe9ff',t:'White trees, rooted in glass. Nothing is caught in the branches now. You look anyway.',d:'The flame takes. Nothing comes to it. That is a good sign.'},
 {n:'The Forge, remembered',c:'#ff7a3a',t:'An anvil and a heap of chain. Every link was made by someone who thought it would help.',d:'The flame takes. The chain is only iron.'},
 {n:'The Vigil, remembered',c:'#ff5a4a',t:'Stakes and swords, all pointing outward. They were ready for an enemy from anywhere but here.',d:'The flame takes. No one salutes it. No one has to.'}];
/* small things to read in the plain clearings, by theme */
const READ=[
 ['read the scratches',['Under the lanterns, in many hands: "Here." "Here." "Here is far enough."','One lantern has a child\'s drawing of the sun on it. It has a face, and it is smiling.','The oldest lantern has worn a hollow in the glass, the way a sleeper wears a bed.']],
 ['pick up a page',['The page says: "Paid." It does not say what, or by whom.','A list of names in small neat figures. Yours is the only one not crossed out.','Blank on both sides. Someone kept it anyway, folded small.']],
 ['put your ear to the wave',['The wax ran this far on the day it fell, and then remembered it was cold.','Inside the wave, very faint, a crowd draws its breath.','There are fingerprints in the wax, all the way along. Someone tried to hold it back.']],
 ['stand in the circle',['The glass teeth lean in to listen. You have nothing to say to them.','In here the wind stops. You can hear your own ember.','Someone swept this circle clean, not long ago.']],
 ['look into the glass',['Under the surface, a street. A woman is hanging out washing. The light on her is yellow.','Your face, and behind it a sky so blue that you turn around to look.','A beach, a long way down. The tide is halfway in.']]];
function arrange(M){
 const c=M.sites.sun[0];CX=Math.round(c.x);CY=Math.round(c.y);PATHS=null;SMALL=null;WAY=[];TRACK=[];MEM=[];NEST=[];ASH=[];BITS=[];RIBS=[];DRESS={};
 HAND[0]=CX;HAND[1]=CY+262;const spot=(k,deg,d)=>{const a=deg*Math.PI/180;FOLK[k][0]=Math.round(CX+Math.cos(a)*d);FOLK[k][1]=Math.round(CY+Math.sin(a)*d)};spot('him',141,650);spot('book',39,650);spot('lan',78,ARENA-150);
 /* the lair of the west sleeper belongs to whichever of the two is there */
 SNUFFER.at=LEDGER.at=M.lairs[0];
 M.solid({x:CX,y:CY,r:SUN,m:'z7sun',h:4.3,ry:0});
 /* the ribs stand behind and beside the sun, never between it and your eye */
 [[-90,5],[-67,4.7],[-113,4.7],[-44,4.4],[-136,4.4],[-21,3.9],[-159,3.9],[2,3.3],[178,3.3],[24,2.2],[156,2.2]].forEach(([d,h],i)=>{const a=d*Math.PI/180,q={x:Math.round(CX+Math.cos(a)*740),y:Math.round(CY+Math.sin(a)*725),r:34,m:'z7fang',h,ry:Math.PI/2-a};M.solid(q);if(i<6)RIBS.push(q)});
 M.keep.push([CX,CY,ARENA+30]);for(const k in FOLK)M.marks.push([FOLK[k][0],FOLK[k][1],k]);M.marks.push([HAND[0],HAND[1]+30,'the ember']);
 const dress=(m,x,y,h,ry)=>{if(M.clear(x,y)>12)(DRESS[m]=DRESS[m]||[]).push({x,y,h,ry:ry??M.r()*TAU})};
 const stand=(m,x,y,h,r,ry)=>{if(M.clear(x,y)<r+22||M.solids.some(q=>Math.hypot(q.x-x,q.y-y)<q.r+r+34))return false;M.solid({x,y,r,m,h,ry:ry??M.r()*TAU});return true};
 const long=(m,x,y,h,r,ry,offs)=>{const C=Math.cos(ry),s=-Math.sin(ry),P=offs.map(q=>[x+C*q,y+s*q]);if(!P.every(p=>M.clear(p[0],p[1])>r+16&&!M.solids.some(q=>Math.hypot(q.x-p[0],q.y-p[1])<q.r+r+34)))return false;for(const p of P)M.solid({x:p[0],y:p[1],r,hide:true});M.solid({x,y,r,m,h,ry});return true};
 const pol=(q,deg,d)=>[q.x+Math.cos(deg*Math.PI/180)*d,q.y+Math.sin(deg*Math.PI/180)*d];

 /* the pilgrims' way: the shortest road from where you arrive to the sun, with a lantern put down every few steps */
 const s0=M.nodes[0],dist=new Map([[s0,0]]),from=new Map(),todo=new Set(M.nodes);
 while(todo.size){let a=null;for(const q of todo)if(dist.has(q)&&(!a||dist.get(q)<dist.get(a)))a=q;if(!a)break;todo.delete(a);for(const L of M.links){const b=L.a===a?L.b:L.b===a?L.a:null;if(!b||b.dead)continue;const d=dist.get(a)+Math.hypot(a.x-b.x,a.y-b.y);if(d<(dist.get(b)??1e9)){dist.set(b,d);from.set(b,[a,L])}}}
 for(let q=c;from.has(q);){const[a,L]=from.get(q);const P=L.a===a?L.pts:[...L.pts].reverse();TRACK.unshift(...P.slice(0,-1));q=a}TRACK.push([c.x,c.y]);
 {let acc=120,side=1;for(let i=1;i<TRACK.length;i++){const[ax,ay]=TRACK[i-1],[bx,by]=TRACK[i],d=Math.hypot(bx-ax,by-ay)||1,ux=(bx-ax)/d,uy=(by-ay)/d;for(;acc<d;acc+=215){let x=ax+ux*acc,y=ay+uy*acc;if(Math.hypot(x-CX,y-CY)<ARENA-60||Math.hypot(x-s0.x,y-s0.y)<150)continue;side=-side;for(const o of[72,55,40,20]){const X=x-uy*o*side,Y=y+ux*o*side;if(M.clear(X,Y)>24&&!M.solids.some(q=>Math.hypot(q.x-X,q.y-Y)<q.r+30)){WAY.push({x:X,y:Y,i:WAY.length,ry:M.r()*TAU});M.keep.push([X,Y,34]);M.marks.push([X,Y,'way']);break}}}acc-=d}}

 /* the six memories, in the order of the road */
 const at=[...M.sites.mem].sort((a,b)=>(dist.get(a)??1e9)-(dist.get(b)??1e9));
 at.forEach((q,i)=>{const m={x:q.x,y:q.y-14,i,r:q.r};MEM.push(m);M.keep.push([q.x,q.y,q.r-10]);M.marks.push([m.x,m.y+40,'memory '+i]);const S=(m,deg,d,h,r,ry)=>{const[x,y]=pol(q,deg,d);return stand(m,x,y,h,r,ry)},D2=(m,deg,d,h,ry)=>{const[x,y]=pol(q,deg,d);dress(m,x,y,h,ry)},B=(m,deg,d,h,r,ry,o)=>{const[x,y]=pol(q,deg,d);return long(m,x,y,h,r,ry,o)};
  if(i===0){S('column',-150,175,2.9,24);S('column',-108,180,2.2,24);S('column',-65,178,3.1,24);S('column',-25,175,1.7,24);S('z1urn',-88,120,.95,15);S('z1urn',165,150,.8,14);S('z1urn',22,150,.9,15);for(let k=0;k<5;k++)D2('z7chip',RND(M,0,360),RND(M,70,190),.2)}
  if(i===1){S('z2bell',-90,165,2,36,.4);for(const[g,d]of[[-162,150],[-18,150],[152,165],[28,165]])B('z2pew',g,d,1.05,20,g>90||g<-90?.12:-.12,[-26,0,26])}
  if(i===2){B('z3stall',-90,160,2.3,24,0,[-24,24]);S('z3crate',-152,165,.75,24,.4);S('z3crate',-28,168,.62,20,1.1);for(const[g,d,h]of[[-115,105,.5],[-62,108,.42],[160,150,.55],[20,150,.45],[-135,135,.35],[100,170,.4]])D2('z3candles',g,d,h)}
  if(i===3){S('z4tree3',-140,170,3.7,22);S('z4tree3',-92,185,4.3,24);S('z4tree3',-42,172,3.4,22);S('z4tree3',178,185,2.6,20);for(let k=0;k<14;k++)D2('z4tuft',RND(M,0,360),RND(M,80,205),RND(M,.22,.45))}
  if(i===4){S('z5pillar',-125,180,2.9,26);S('z5pillar',-55,180,2.9,26);B('z5anvil',-90,130,1.05,20,0,[-12,12]);S('z5chains',172,160,.42,26);S('z5chains',10,165,.36,24)}
  if(i===5){S('z6standard',-90,170,3.4,18,0);for(const g of[-150,-30,170,12])S('z6stakes',g,172,1.15,28,-g*Math.PI/180);for(let k=0;k<7;k++)D2('z6sword',RND(M,0,360),RND(M,85,200),RND(M,1,1.35));for(let k=0;k<4;k++)D2('z6helm',RND(M,0,360),RND(M,80,190),.36)}});

 /* the ones before you: a file of ash people, all walking toward the sun */
 (M.sites.ash||[]).forEach((q,i)=>{M.keep.push([q.x,q.y,q.r-20]);const a=Math.atan2(CY-q.y,CX-q.x),C=Math.cos(a),s=Math.sin(a),L=[];for(let k=0;k<9;k++){const f=130-k*42+RND(M,-8,8),o=k?(k%2?1:-1)*RND(M,34,74):0,x=q.x+C*f-s*o,y=q.y+s*f+C*o;if(stand('z7echo',x,y,k?RND(M,1.6,1.95):1.95,12,Math.PI/2-a+RND(M,-.2,.2)))L.push([x,y])}
  const h=L[0]||[q.x,q.y];ASH.push({x:h[0]+C*38,y:h[1]+s*38,i,n:L.length});M.marks.push([h[0]+C*44,h[1]+s*44,'the ones before you'])});

 /* splinter nests: a lump of sun crust in a ring of teeth. Break it and what was asleep in it gets out */
 (M.sites.nest||[]).forEach((q,i)=>{M.keep.push([q.x,q.y,q.r-10]);M.solid({x:q.x,y:q.y-16,r:40,m:'z7clus',h:2.7,ry:M.r()*TAU});for(let k=0;k<7;k++){const[x,y]=pol(q,k*360/7+12,q.r-52);stand('z7fang',x,y,y<q.y?RND(M,1.7,2.5):RND(M,.9,1.2),17,Math.atan2(q.x-x,q.y-y)+Math.PI)}
  NEST.push({x:q.x,y:q.y+52,i});M.marks.push([q.x,q.y+58,'nest '+i])});

 /* the plain clearings, each with its own small theme and something to read */
 const rooms=M.nodes.filter(n=>n.kind==='room');
 /* one of them holds the small sun: the first wide one on your way that is not right by the start */
 const sm=rooms.filter(q=>q.r>=215&&dist.has(q)&&dist.get(q)>1100&&!M.solids.some(o=>Math.hypot(o.x-q.x,o.y-q.y)<o.r+190)).sort((a,b)=>dist.get(a)-dist.get(b))[0];
 if(sm){const b=[[0,-150],[1,-30],[2,90]].map(([g,a])=>{const[x,y]=pol(sm,a,138);return{x,y,g}});if(b.every(o=>M.clear(o.x,o.y)>34)){SMALL={x:sm.x,y:sm.y,b};M.solid({x:sm.x,y:sm.y,r:32,m:'z7clus',h:2,ry:M.r()*TAU});M.keep.push([sm.x,sm.y,185]);M.marks.push([sm.x,sm.y+62,'the small sun']);for(const o of b){(DRESS.z7lan=DRESS.z7lan||[]).push({x:o.x,y:o.y,h:1.35,ry:.4});M.marks.push([o.x,o.y+20,'cold lantern '+o.g])}}}
 const seen=[0,0,0,0,0];rooms.forEach((q,i)=>{if(SMALL&&q===sm)return;const k=i%5,R=q.r,toSun=Math.atan2(CY-q.y,CX-q.x)*180/Math.PI,n=seen[k]++;let x=q.x,y=q.y;
  if(k===0)for(let j=0;j<20;j++){const[a,b]=pol(q,j*137.5,22+j*R/26);if(M.clear(a,b)>20)dress('z7lan',a,b,RND(M,.6,1.05))}
  if(k===1){for(let j=0;j<24;j++){const[a,b]=pol(q,j*31,18+j*R/30);dress('z7leaf',a,b,RND(M,.1,.17))}}
  if(k===2){for(const g of[-34,0,34]){const[a,b]=pol(q,toSun+180+g,R*.72);long('z7wave',a,b,RND(M,2.5,3.3),30,ringRy(a,b),[-40,0,40])}[x,y]=pol(q,toSun+180,R*.72-62)}
  if(k===3)for(let j=0;j<7;j++){const[a,b]=pol(q,j*360/7+20,Math.min(R*.68,165));stand('z7fang',a,b,b<q.y?RND(M,2,3):RND(M,.9,1.3),20,Math.atan2(q.x-a,q.y-b)+Math.PI)}
  if(k===4)for(const[g,d,h,r]of[[toSun+150,.66,2.6,36],[toSun+205,.7,1.8,28],[toSun+100,.74,1.3,22],[toSun+260,.72,1.5,24]]){const[a,b]=pol(q,g,R*d);stand('z7clus',a,b,h,r)}
  if(M.clear(x,y)<20||M.solids.some(s=>Math.hypot(s.x-x,s.y-y)<s.r+16))return;M.keep.push([x,y,60]);BITS.push({x,y,k,n:n%3,i});M.marks.push([x,y,'something to read'])});

 /* the wax waves: rings around the sun, frozen on the day it fell */
 let left=70;for(let R=ARENA+330;R<7600&&left>0;R+=520){const n=Math.floor(TAU*R/430),o=M.r()*TAU;for(let j=0;j<n&&left>0;j++){const a=o+j*TAU/n+RND(M,-.1,.1)*900/R,x=CX+Math.cos(a)*R,y=CY+Math.sin(a)*R;if(x<120||y<120||x>M.W-120||y>M.H-120||M.clear(x,y)<95)continue;const h=RND(M,1.7,2.7),w=h*18;if(M.long('z7wave',x,y,ringRy(x,y),h,Math.max(28,h*11),[-w*.75,0,w*.75],70))left--}}
}
/* a tooth, a wave or a wall between you and the sun keeps its light off you */
function shade(G,p){const d=Math.hypot(CX-p.x,CY-p.y)||1,ux=(CX-p.x)/d,uy=(CY-p.y)/d;for(let t=18;t<150&&t<d-SUN;t+=18){const x=p.x+ux*t,y=p.y+uy*t;if(G.clear(x,y)<0)return true;for(const c of G.M.cols(x,y))if(c.r<SUN&&Math.hypot(c.x-x,c.y-y)<c.r+5)return true}return false}
const hold=(G,e)=>G.M.pushOut(e,Math.min(e.r*.8,64)),burn=(G,x,y,t)=>{if(G.clear(x,y)>8)G.fire(x,y,t)};

/* ---------------------------------------------------------------- things to find on the way */
function finds(G){const f=fl(G);
 for(const m of MEM)G.spot({id:'mem'+m.i,x:m.x,y:m.y+26,r:78,name:MEMO[m.i].n,label:f.mem?.[m.i]?'remember':'look at the lantern',h:1.8,use:G=>memory(G,m)});
 for(const a of ASH)G.spot({id:'ash'+a.i,x:a.x,y:a.y,r:72,label:'look at its face',h:2.4,use:G=>before(G,a)});
 for(const n of NEST)if(!f.nest?.[n.i])G.spot({id:'nest'+n.i,x:n.x,y:n.y,r:72,label:'break the crust',h:1.9,use:G=>nest(G,n)});
 for(const b of BITS)G.spot({id:'bit'+b.i,x:b.x,y:b.y,r:64,label:READ[b.k][0],h:1.3,mark:false,use(G){const f=fl(G),B=f.bit||(f.bit={});G.say(READ[b.k][1][b.n],6);if(!B[b.i]){B[b.i]=1;G.heal(8)}}})}
function memory(G,m){const f=fl(G),Q=f.mem||(f.mem={}),on=Q[m.i],q=MEMO[m.i];
 G.ask(q.n,q.t,[{b:on?'It is burning':'Light the lantern',t:on?'':'Costs 10 of your light.',off:!!on||G.S.p.light<20,fn(G){Q[m.i]=1;G.S.p.light-=10;G.fx(m.x,m.y,q.c,30,170);G.ring(m.x,m.y,200,q.c);G.snd(196*[1,1.125,1.2,1.5,1.6,2][m.i],1.6,'sine',.08);G.drop(m.x,m.y+40,m.i%3,12);
   const s=G.S.spots.find(s=>s.id==='mem'+m.i);if(s)s.label='remember';const n=Object.keys(Q).length;
   if(n>5){G.shard();G.S.p.light=G.maxL();G.say('Six lanterns. At the sun, six fires stand up at the feet of the glass teeth, one for each place that let you go.',8)}else G.say(q.d,5);G.save()}},{b:'Go on',t:''}])}
function before(G,a){const f=fl(G),Q=f.ash||(f.ash={}),did=Q[a.i],n=Math.max(1,(G.S.wake||1)-1);
 G.ask('The ones before you','A figure of ash, one hand held out for a lantern that is gone. The face is yours, more or less. '+(n===1?'Someone else woke before you, and got this far.':n+' others woke before you. Some of them got this far.'),did?[{b:'Stand with them a while',t:did==='lit'?'The hand is still warm.':'The hand is empty.'}]:[
  {b:'Put light in its hand',t:'Costs 15 of your light. It may remember you.',off:G.S.p.light<30,fn(G){Q[a.i]='lit';f.hands=(f.hands||0)+1;G.S.p.light-=15;G.fx(a.x,a.y,'#ff9a5a',30,120);G.snd(220,1.4,'sine',.07,330);G.save();G.say('The fingers close. Ash does not do that.',5)}},
  {b:'Take what it carried',t:'14 daring, in a small bag.',fn(G){Q[a.i]='took';G.S.cur[2]+=14;G.fx(a.x,a.y,'#8a8494',30,120);G.snd(150,.6,'sine',.06,90);G.save();G.say('The hand stays open.',4)}},{b:'Leave it',t:''}])}
function nest(G,n){const z=G.S.zs;if(z.nest&&z.nest.L.some(e=>!e.gone&&G.S.en.includes(e)))return G.say('Not while its splinters are awake.',3);
 G.unspot('nest'+n.i);z.nest={n,L:[]};G.shake(.35);G.snd(90,.6,'square',.07,40);G.fx(n.x,n.y-40,'#ffd28a',50,300);G.ring(n.x,n.y-60,190,'#ffd28a');for(let i=0;i<5;i++){const a=i*TAU/5+.3,q=G.snap(n.x+Math.cos(a)*105,n.y-55+Math.sin(a)*105,18),e=G.spawn('z7splinter',{x:q[0],y:q[1]});if(e){e.gd=i%3;z.nest.L.push(e)}}G.say('It was only sleeping.',4)}
/* the small sun: someone built one to practice on. Three cold lanterns stand round it, one for each god, and only a Wick can light them */
function knock(G){const z=G.S.zs;if(G.S.en.some(e=>!e.gone&&e.knk))return G.say('What was asleep in it is still awake.',3);if(z.knT>G.S.t&&z.knT-G.S.t<=12)return G.say('Quiet, for now. Listen again in a while.',3);z.knT=G.S.t+12;
 G.shake(.2);G.snd(200,.5,'triangle',.07,90);G.fx(SMALL.x,SMALL.y,'#ffd28a',26,220);for(let i=0;i<2;i++){const q=G.snap(SMALL.x+(i?70:-70),SMALL.y+75,18),e=G.spawn('z7splinter',{x:q[0],y:q[1]});if(e){e.x=q[0];e.y=q[1];e.knk=1}}G.say('Two splinters shake loose. Beat one, and it could carry a flame to the lanterns.',5)}
function smallSun(G){const S=G.S,f=fl(G),p=S.p;if(!SMALL||f.small2||Math.abs(p.x-SMALL.x)>700||Math.abs(p.y-SMALL.y)>700)return;const Q=f.small||(f.small=[0,0,0]);
 if(!S.seen.z7small&&D(p,SMALL)<330){S.seen.z7small=1;G.say('Someone built a small sun, to practice. Its three lanterns are cold: red, blue and gold. Walk a Wick of that god up to one.',8)}
 for(const b of SMALL.b)if(!Q[b.g])for(const w of S.lamps)if(w.g===b.g&&D(w,b)<105){Q[b.g]=1;G.fx(b.x,b.y,C[b.g],34,200);G.ring(b.x,b.y,150,C[b.g]);G.snd([262,392,330][b.g],1.4,'sine',.08);G.favor(w,20,'lit');
  if(Q.every(Boolean)){f.small2=1;G.unspot('small');p.light=G.maxL();for(let g=0;g<3;g++)G.drop(SMALL.x,SMALL.y+50,g,14);G.shard();G.ring(SMALL.x,SMALL.y,300,'#fff0c9');G.shake(.3);G.say('It rises, no higher than your lantern, and stays. Your Wicks burn down a fifth slower in the crater now.',8)}
  else G.say(NM[b.g]+"'s lantern takes light, and keeps it. "+(3-Q.filter(Boolean).length===2?'Two are':'One is')+' still cold.',5);G.save();break}}
/* every frame, for what is near you */
function road(G,dt){const S=G.S,z=S.zs,p=S.p,f=fl(G),W=f.way||(f.way={});smallSun(G);
 for(const w of WAY)if(!W[w.i]&&Math.abs(w.x-p.x)<115&&Math.abs(w.y-p.y)<115){W[w.i]=1;p.light=Math.min(G.maxL(),p.light+3);const n=Object.keys(W).length;G.fx(w.x,w.y,'#ffc46a',7,70);G.snd(262*2**([0,2,3,7,9,12][n%6]/12),.8,'sine',.03);
  if(!S.seen.z7way){S.seen.z7way=1;G.say('The put-down lanterns take light as you pass. They lead one way.',6)}
  else if(n===WAY.length){for(let g=0;g<3;g++)G.drop(w.x,w.y,g,10);p.light=G.maxL();G.say('The whole road is lit, from the way in to the sun. No one has done that before.',7)}}
 if(!S.seen.z7sun&&D(p,{x:CX,y:CY})<ARENA){S.seen.z7sun=1;G.snd(55,3,'sine',.12,82);G.say('There it is. Smaller than you were told, and still too big to look at.',7)}
 if(f.hands>0&&p.light<24&&S.en.some(e=>!e.gone&&D(e,p)<600)){f.hands--;G.heal(45);p.inv=Math.max(p.inv,1);G.ring(p.x,p.y,170,'#ff9a5a');G.fx(p.x,p.y,'#8a8494',40,200);G.say('A hand of ash steadies your lantern.',5)}
 const q=z.nest;if(q&&q.L.length){if(q.L.every(e=>e.gone)){z.nest=null;(f.nest||(f.nest={}))[q.n.i]=1;for(let g=0;g<3;g++)G.drop(q.n.x,q.n.y,g,9);G.ember(q.n.x,q.n.y,25);G.snd(330,.6,'triangle',.06,660);G.say('The crust gives up what it was keeping.',4);G.save()}
  else if(!q.L.some(e=>S.en.includes(e))){z.nest=null;const n=q.n;G.spot({id:'nest'+n.i,x:n.x,y:n.y,r:72,label:'break the crust',h:1.9,use:G=>nest(G,n)})}}}
/* the First Lamplighter does not hunt. He waits at the sun, and goes back there if you walk away */
function vigil(G,e,dt){const S=G.S,p=S.p,d=Math.hypot(p.x-CX,p.y-CY);if(e.broken>0||e.turn>0)return;
 const sit=()=>{e.wait=1;e.atk=e.chn=e.ds=null;S.zs.rays=[];S.zs.orbs=[]};if(!e.placed){e.placed=1;if(d>ARENA+150)sit()}else if(!e.wait&&d>ARENA+700){sit();G.say('He does not follow. He goes back to the sun to wait.',5)}
 if(!e.wait)return;if(d<ARENA-70){e.wait=0;e.stun=0;e.acd=1.6;G.ring(e.x,e.y,260,'#ffd28a');G.snd(98,1.4,'sine',.1,196);G.say('"You kept me waiting," he says. He does not sound angry.',5);return}
 e.x=CX;e.y=CY+SUN+120;e.stun=S.t+.4;e.lost=0;e.hp=Math.min(e.max*(e.fp>2?.42:e.fp>1?.74:1),e.hp+e.max*.02*dt)}

/* ---------------------------------------------------------------- the cracks: one seeded set of paths, painted on the ground and glowing over it */
let PATHS=null;
function paths(M){if(PATHS)return PATHS;let s=4242;const r=()=>(s=(s*16807)%2147483647)/2147483647,out=[];
 const walk=(g,x,y,a,w,n)=>{const p=[[x,y]];for(let i=0;i<n;i++){const b=a+(r()-.5)*1.7,L=16+r()*46;a+=(r()-.5)*.34;x+=Math.cos(b)*L;y+=Math.sin(b)*L*.95;p.push([x,y]);if(x<20||y<20||x>M.W-20||y>M.H-20)break;if(w>1.6&&r()<.13)walk(g,x,y,a+(r()<.5?-1:1)*(.5+r()*.8),w*.55*(1-i/n*.5),6+r()*14|0)}out.push({g,p,w})};
 for(let g=0;g<3;g++)for(let i=0;i<6;i++){const a=-.5+g*TAU/3-(i+.5)*TAU/18;walk(i===1?(g+1)%3:i===3?(g+2)%3:g,CX+Math.cos(a)*225,CY+Math.sin(a)*225,a,i%2?4:7,i%2?60:125)}
 for(let i=0;i<90;i++)walk(r()*3|0,r()*M.W,r()*M.H,r()*TAU,2.4,7+r()*14|0);return PATHS=out}
/* a crack thins out toward its end, and swells and pinches on the way */
const line=(f,p,w)=>{const n=p.length;for(let i=1;i<n;i++){f.lineWidth=Math.max(1.2,w*(1-.8*i/n)*(.7+.45*Math.sin(i*2.3+p[0][0])));f.beginPath();f.moveTo(p[i-1][0],p[i-1][1]);f.lineTo(p[i][0],p[i][1]);f.stroke()}};
function ground(f,W,H,r,M){const g=f.createRadialGradient(CX,CY,150,CX,CY,5600);g.addColorStop(0,'#43353c');g.addColorStop(.17,'#332e3b');g.addColorStop(.5,'#2b2a36');g.addColorStop(1,'#25242f');f.fillStyle=g;f.fillRect(0,0,W,H);
 const T=['rgba(120,120,140,','rgba(8,6,12,','rgba(90,92,115,','rgba(6,5,10,','rgba(130,112,112,'],open=(x,y)=>M.clear(x,y)>-70;
 /* broken plates, frozen ripples around the sun, bright curved chips */
 for(let i=0;i<8800;i++){const x=r()*W,y=r()*H,n=4+(r()*3|0),q=40+r()*130,a0=r()*TAU,c=T[r()*5|0]+(.05+r()*.13)+')';if(!open(x,y))continue;f.fillStyle=c;f.beginPath();for(let k=0;k<n;k++){const a=a0+k*TAU/n+r()*.5,d=q*(.5+r()*.6);f.lineTo(x+Math.cos(a)*d*1.3,y+Math.sin(a)*d)}f.closePath();f.fill()}
 /* rings of ash: what the sun breathed out, lying where it settled */
 f.lineCap='round';for(let R=ARENA+170;R<8200;R+=520)for(let k=0;k<26;k++){const a=r()*TAU,L=(.2+r()*.6)*1400/R;f.strokeStyle='rgba(178,166,176,'+(.025+r()*.05)+')';f.lineWidth=30+r()*110;f.beginPath();f.arc(CX,CY,R+(r()-.5)*190,a,a+L);f.stroke()}
 for(let i=0;i<150;i++){const R=260+i*52+r()*20,n=5+R/300|0;for(let k=0;k<n;k++){const a=r()*TAU,L=(.15+r()*.5)*Math.min(1,1300/R);f.strokeStyle=r()<.5?'rgba(210,190,220,'+(.05+r()*.12)+')':'rgba(12,8,20,'+(.12+r()*.2)+')';f.lineWidth=2+r()*8;f.beginPath();f.arc(CX,CY,R,a,a+L);f.stroke()}}
 for(let i=0;i<2200;i++){const x=r()*W,y=r()*H,L=20+r()*90,a=r()*TAU;f.strokeStyle='rgba(235,220,245,'+(.08+r()*.2)+')';f.lineWidth=1.5+r()*2;f.beginPath();f.arc(x,y,L,a,a+.3+r()*.9);f.stroke()}
 /* light that fell in straight lines and stayed: long pale rays out of the sun */
 for(let i=0;i<64;i++){const a=(i+r()*.6)*TAU/64,R0=330+r()*160,R1=820+r()*r()*2600,w=.004+r()*.012;f.fillStyle='rgba(255,226,196,'+(.03+r()*.06)+')';f.beginPath();f.moveTo(CX+Math.cos(a-w*2)*R0,CY+Math.sin(a-w*2)*R0);f.lineTo(CX+Math.cos(a)*R1,CY+Math.sin(a)*R1);f.lineTo(CX+Math.cos(a+w*2)*R0,CY+Math.sin(a+w*2)*R0);f.fill()}
 /* the road: worn pale by everyone who came this way, and their footprints, all going one way */
 const tread=(P,k)=>{f.lineJoin='round';for(const[w,o]of[[120,.05],[70,.07],[34,.07]]){f.strokeStyle='rgba(205,186,180,'+o*k+')';f.lineWidth=w;f.beginPath();P.forEach(p=>f.lineTo(p[0],p[1]));f.stroke()}
  let acc=0,side=1;for(let i=1;i<P.length;i++){const[ax,ay]=P[i-1],[bx,by]=P[i],d=Math.hypot(bx-ax,by-ay)||1,ux=(bx-ax)/d,uy=(by-ay)/d;for(;acc<d;acc+=17){side=-side;const o=side*7+(r()-.5)*34;f.fillStyle='rgba(14,9,16,'+(.2+r()*.3)*k+')';f.beginPath();f.ellipse(ax+ux*acc-uy*o,ay+uy*acc+ux*o,7,3,Math.atan2(uy,ux)+(r()-.5)*.3,0,TAU);f.fill()}acc-=d}};
 tread(TRACK,1);for(const L of M.links)if((L.a.id==='sun'||L.b.id==='sun'))tread(L.b.id==='sun'?L.pts:[...L.pts].reverse(),.55);
 for(const m of MEM)echoFloor(f,m,r);
 for(const c of paths(M)){f.lineJoin='round';f.strokeStyle='rgba(8,5,12,.6)';line(f,c.p,c.w*3.4+4);f.strokeStyle=['#7a2f22','#3f6a88','#80621f'][c.g];line(f,c.p,c.w+.6)}
 /* the great clearing: three worn circles, one for each voice */
 [[590,.16],[606,.1],[ARENA-70,.12]].forEach(([R,o])=>{f.strokeStyle='rgba(255,224,190,'+o+')';f.lineWidth=5;f.beginPath();f.arc(CX,CY,R,0,TAU);f.stroke()});
 const s=f.createRadialGradient(CX,CY,180,CX,CY,420);s.addColorStop(0,'rgba(12,6,10,.95)');s.addColorStop(1,'rgba(12,6,10,0)');f.fillStyle=s;f.fillRect(CX-430,CY-430,860,860)}
/* under each memory the glass remembers the floor of that place too, fading at the edge */
function echoFloor(f,m,r){const R=m.r-8,fade=(x,y)=>Math.max(0,1-(Math.hypot(x-m.x,y-m.y)/R)**3),q=(x,y,w,h,a,c,o)=>{const k=fade(x,y)*o;if(k<=.01)return;f.globalAlpha=k;f.fillStyle=c;f.save();f.translate(x,y);f.rotate(a);f.fillRect(-w/2,-h/2,w,h);f.restore()};
 f.save();if(m.i===0)for(let y=-R,n=0;y<R;y+=30,n++)for(let x=-R-(n%2)*25;x<R;x+=52)if(r()>.08)q(m.x+x,m.y+y,48,27,0,['#8a5d52','#93665a','#7d5350','#9c7060'][r()*4|0],.75);
 if(m.i===1){for(let y=-R;y<R;y+=58)for(let x=-R;x<R;x+=58)q(m.x+x,m.y+y,54,54,0,['#3d5a68','#46636f','#35505e'][r()*3|0],.7);f.lineWidth=2;for(let k=0;k<16;k++){f.globalAlpha=.25;f.strokeStyle='#a8dcf0';f.beginPath();const a=r()*TAU,d=r()*R*.75;f.ellipse(m.x+Math.cos(a)*d,m.y+Math.sin(a)*d,12+r()*26,8+r()*14,0,0,TAU);f.stroke()}}
 if(m.i===2)for(let y=-R;y<R;y+=24)for(let x=-R-r()*80;x<R;x+=122)q(m.x+x,m.y+y,118,21,0,['#7a5230','#8a6038','#6c4729'][r()*3|0],.75);
 if(m.i===3)for(let k=0;k<520;k++){const a=r()*TAU,d=Math.sqrt(r())*R,w=5+r()*20,x=m.x+Math.cos(a)*d,y=m.y+Math.sin(a)*d;f.globalAlpha=fade(x,y)*(w<11?.5:.14);f.fillStyle=['#c9d2dc','#aab6c6','#dfe4ea'][r()*3|0];f.beginPath();f.ellipse(x,y,w,w*(w<11?.45:.8),r()*3,0,TAU);f.fill()}
 if(m.i===4){for(let y=-R;y<R;y+=62)for(let x=-R;x<R;x+=62){q(m.x+x,m.y+y,59,59,0,['#4a3b36','#55433b','#403431'][r()*3|0],.85);q(m.x+x,m.y+y,44,3,0,'#c8622a',.45);q(m.x+x,m.y+y,3,44,0,'#c8622a',.3)}}
 if(m.i===5)for(let k=0;k<260;k++){const a=r()*TAU,d=Math.sqrt(r())*R;q(m.x+Math.cos(a)*d,m.y+Math.sin(a)*d,50+r()*70,7+r()*14,.25+(r()-.5)*.35,['#6e2f28','#5a2623','#7d3d2f','#43201f'][r()*4|0],.5)}
 f.restore()}
let crackTex=null,crackOf=null;
/* light in the cracks, one color channel per god. Black inside the walls, so nothing glows through them */
function crackMap(T,M,coarse){if(crackTex&&crackOf===M)return crackTex;crackTex?.dispose();crackOf=M;const W=coarse?2048:4096,H=Math.round(W*M.H/M.W),c=document.createElement('canvas');c.width=W;c.height=H;const f=c.getContext('2d');f.fillStyle='#000';f.fillRect(0,0,W,H);f.setTransform(W/M.W,0,0,H/M.H,0,0);f.globalCompositeOperation='lighter';f.lineCap=f.lineJoin='round';
 for(const p of paths(M))for(const[m,a]of[[13,.016],[9,.022],[6,.03],[3.6,.05],[1.7,.28],[.7,.9]]){f.strokeStyle='rgba('+[0,1,2].map(i=>i===p.g?255:0)+','+a+')';line(f,p.p,p.w*m+1.2)}
 crackTex=new T.CanvasTexture(c);crackTex.anisotropy=8;return crackTex}
let maskTex=null,maskOf=null;
function openMap(T,M){if(maskTex&&maskOf===M)return maskTex;maskTex?.dispose();maskOf=M;const d=new Uint8Array(M.NX*M.NY*4);for(let k=0;k<M.f.length;k++)d[k*4]=d[k*4+3]=Math.max(0,Math.min(255,M.f[k]*9+30));maskTex=new T.DataTexture(d,M.NX,M.NY);maskTex.magFilter=maskTex.minFilter=T.LinearFilter;maskTex.needsUpdate=true;return maskTex}

/* ---------------------------------------------------------------- 3D: built once per visit */
let V=null;
/* which optional boss sleeps in the west. Done in build too, because the pillar of light is made right after it */
const pick=S=>{Z.lairs[0]=S&&S.spared0?LEDGER:SNUFFER};
function build(G3,group){const T=G3.T,U=40,S=G3.S,M=G3.M,x=CX/U,z=CY/U;pick(S);V={T,sp:[]};
 V.u={map:{value:crackMap(T,M,G3.coarse)},mask:{value:openMap(T,M)},uO:{value:new T.Vector2(x,z)},uT:{value:0},uS:{value:new T.Vector3(.6,.6,.6)},uR:{value:-9},uC:{value:new T.Color('#fff')},uW:{value:0},uD:{value:1},c0:{value:new T.Color(C[0])},c1:{value:new T.Color(C[1])},c2:{value:new T.Color(C[2])}};
 /* one sheet over the ground: light in the cracks (a color channel per god), the beat's ring, and the last sunrise spreading out */
 const WA=window.WATER;if(WA){WA.ready(T);Object.assign(V.u,WA.u)}
 const m=new T.ShaderMaterial({uniforms:V.u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 vU;varying vec2 vP;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:(WA?WA.glsl:'')+`uniform sampler2D map,mask;uniform vec2 uO;uniform float uT,uR,uW,uD;uniform vec3 uS,uC,c0,c1,c2;varying vec2 vU;varying vec2 vP;
void main(){vec3 m=texture2D(map,vU).rgb;float d=distance(vP,uO),op=texture2D(mask,vec2(vU.x,1.-vU.y)).r;
 vec3 p=.62+.38*sin(vec3(d*.42-uT*1.5,d*.42-uT*1.5+2.1,d*.42-uT*1.5+4.2));
 float q=d-uR,b=(exp(-q*q*6.)*.9+step(q,0.)*exp(min(q,0.)*.9)*.22)*step(0.,uR);
 float w=(1.-smoothstep(uW-6.,uW,d))*step(.01,uW);vec3 s=uS*(p*.85+b*3.+w*1.4);
 vec3 c=(m.r*c0*s.x+m.g*c1*s.y+m.b*c2*s.z)*(1.+.8*exp(-d*.09))*uD+uC*b;${WA?`
 /* the black glass is polished: it holds a faint picture of what stands on it, broken where the plates tilt */
 vec2 cell=floor(vP*.55+wa_ns(vP*.8)*1.2),tl=vec2(wa_h(cell),wa_h(cell+7.))-.5;vec3 vw=normalize(cameraPosition-vec3(vP.x,0.,vP.y));float fr=pow(1.-vw.y,3.),worn=.55+.45*wa_ns(vP*.6+4.);
 c+=wa_mirror(vec3(vP.x,.02,vP.y),tl*.012+(vec2(wa_ns(vP*5.),wa_ns(vP*5.+9.))-.5)*.006).rgb*(.42+fr*.8)*(1.+wa_lin)*worn*uD;`:''}c*=op;gl_FragColor=vec4(c,1.);
 #include <encodings_fragment>
}`});
 const pl=new T.Mesh(new T.PlaneGeometry(M.W/U,M.H/U),m);pl.rotation.x=-Math.PI/2;pl.position.set(M.W/U/2,.035,M.H/U/2);pl.renderOrder=-1;group.add(pl);WA?.pool({group,y:()=>.02,wet:()=>true,floor:true,rings:false,thrown:0,net:false,slow:true,still:false,from:2});
 /* the ember's own light: a glow for each god's third, a slow heart, and the shell that lights at the end */
 const own=(c,s,o)=>{const q=G3.sprite(c,s,o);q.material=q.material.clone();return q};
 C.forEach((c,g)=>{const a=-.5+g*TAU/3-TAU/6,s=own(c,9,.5);s.position.set(x+Math.cos(a)*3.6,2.2,z+Math.sin(a)*3.6);group.add(s);V.sp.push(s)});
 V.heart=own('#ffb27a',15,.3);V.heart.material.depthTest=false;V.heart.position.set(x,3,z);group.add(V.heart);
 V.shell=new T.Mesh(new T.SphereGeometry(1,40,20,0,TAU,0,Math.PI/2),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));V.shell.scale.set(5.35,3.6,5.35);V.shell.position.set(x,0,z);V.shell.visible=false;
 V.pil=own('#ffe0b0',1,.5);V.pil.position.set(x,10,z);V.pil.visible=false;V.pil.material.depthTest=false;group.add(V.shell,V.pil);
 /* lights that already exist: the ending only turns them up or down */
 G3.scene.traverse(o=>{if(o.isHemisphereLight)V.hemi=o;if(o.isDirectionalLight)V.moon=V.moon||o});V.bg0=new T.Color(Z.bg);V.c=new T.Color();V.c2=new T.Color();
 const put=(n,h,[a,b],ry=0)=>{const q=G3.prop(n,h);if(q){q.position.set(a/U,0,b/U);q.rotation.y=ry;group.add(q)}return q},face=([a,b])=>Math.atan2(CX-a,CY-b);
 put('z7book',1.25,FOLK.book,-.5);const bg=G3.sprite('#ffcf8a',2.6,.4);bg.position.set(FOLK.book[0]/U,1.3,FOLK.book[1]/U);group.add(bg);
 put('z7lan',1.25,FOLK.lan,.6);V.lf=G3.flame3('#ffc46a',.42);V.lf.position.set(FOLK.lan[0]/U+.12,.62,FOLK.lan[1]/U);V.lg=G3.sprite('#ffc46a',3.4,.6);V.lg.position.copy(V.lf.position);group.add(V.lf,V.lg);
 /* the Warden, sitting on the glass, or only his chair */
 if(S?.spared0&&window.loadRig&&window.MODELS?.snuffer)try{const R=loadRig(T,MODELS.snuffer,3.5),c=R.clips.Kneel,tr=c.tracks.find(q=>q.name==='Hips.position');let ti=c.duration,lo=1e9;if(tr)for(let i=0;i<tr.times.length;i++)if(tr.values[i*3+1]<lo){lo=tr.values[i*3+1];ti=tr.times[i]}
   R.act.Kneel.play();R.mixer.update(ti);R.root.position.set(FOLK.him[0]/U,0,FOLK.him[1]/U);R.root.rotation.y=.55;if(!R.mat.userData.glow){R.mat.emissiveMap=R.mat.map;R.mat.emissive=new T.Color(.2,.2,.2)}group.add(R.root)}catch(e){console.error('the Warden could not sit down',e)}
 else put('z7chair',2.3,FOLK.him,face(FOLK.him));
 for(const m in DRESS)if(window.MODELS?.[m])group.add(G3.many(m,DRESS[m],false));
 if(SMALL){for(const b of SMALL.b){const d=G3.flat(new T.MeshBasicMaterial({map:G3.halo,color:C[b.g],transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending}),.05);d.scale.set(2.2,2.2,1);d.position.x=b.x/U;d.position.z=b.y/U;const q=G3.sprite(C[b.g],1.9,.8);q.position.set(b.x/U,.75,b.y/U);group.add(d,q)}
  V.small=own('#ffd8a0',5,.5);V.small.position.set(SMALL.x/U,2,SMALL.y/U);V.small.material.depthTest=false;V.orb=new T.Mesh(new T.SphereGeometry(.42,20,14),G3.basic('#ffe6b8'));V.orb.visible=false;group.add(V.small,V.orb)}
 group.add(G3.many('z7lan',[...WAY.map(w=>({x:w.x,y:w.y,h:.95,ry:w.ry})),...MEM.map(m=>({x:m.x,y:m.y,h:1.5,ry:.5}))],true));
 if(!rayP)make(G3)}
/* pools are shared by every visit, so they are made once */
let rayP=null,orbP,echoP,chipP,litP,dimP;const lits=[],dims=[],MF=MEMO.map(()=>({})),RF=MEMO.map(()=>({}));
function make(G3){const T=G3.T;rayP=[0,1,2].map(g=>G3.pool(()=>{const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:C[g],transparent:true,opacity:.75,depthWrite:false,blending:T.AdditiveBlending}));m.frustumCulled=false;return m}));
 orbP=G3.pool(()=>{const g=G3.flame3('#ffb04d',.75);g.sp=G3.sprite('#ffc46a',1.9,.8);g.add(g.sp);return g});
 echoP=G3.pool(()=>{const g=G3.prop('z7echo',1.95)||new T.Group(),s=G3.sprite('#ff7a32',2.2,.5);s.position.y=.9;g.add(s);return g});
 litP=G3.pool(()=>{const g=new T.Group();g.f=G3.flame3('#ffc46a',.3);g.s=G3.sprite('#ffc46a',1,.8);g.d=G3.flat(new T.MeshBasicMaterial({map:G3.halo,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending}),.045);g.s.renderOrder=-1;g.add(g.f,g.s,g.d);return g});dimP=G3.pool(()=>G3.sprite('#cdb8ff',1.8,.5));
 chipP=G3.pool(()=>G3.prop('z7chip',.7)||new T.Group())}
/* glows close to the ground: without the depth test, or the ground would cut them off in a straight line */
const glowM={};function glowMat(G3,c){return glowM[c]||(glowM[c]=new G3.T.SpriteMaterial({map:G3.halo,color:c,transparent:true,opacity:.5,depthWrite:false,depthTest:false,blending:G3.T.AdditiveBlending}))}
const RISE=Array.from({length:26},(_,i)=>({a:i*2.4,r:5.4+(i*7%11)*.55,v:.35+(i*5%7)*.12,s:i}));
const beam=(m,r,h,y,w)=>{m.position.set((r.x+Math.cos(r.a)*r.len/2)/40,h,(r.y+Math.sin(r.a)*r.len/2)/40);m.rotation.set(0,-r.a,0);m.scale.set(Math.max(.01,r.len/40),y,w)};
function draw(G3,t,dt){if(!V||!G3.S)return;const S=G3.S,z=S.zs||{},f=S.flags||{},s=S.night>=7?-1:(S.night-1)%3,F=z.fin,u=V.u;
 if(F&&LTZ.api.mode==='end')F.t+=dt;const k=F?Math.min(1,F.t/6):0,e=k*k*(3-2*k),peace=F?.k==='peace',whole=F?.k==='whole',fg=F?END[F.k][2]:-1;u.uT.value=t;
 for(let g=0;g<3;g++){const fed=f.fed?.[g]?1:0,on=(s<0||s===g?1:.34)+fed*.35,want=!F?on:whole||fg===g?1.25:on*(1-e),c='xyz'[g];u.uS.value[c]+=(want-u.uS.value[c])*Math.min(1,dt*2);
  const q=V.sp[g],v=u.uS.value[c],w=8+fed*2.5+Math.sin(t*.9+g)*.5;q.material.opacity=v*(.24+.05*Math.sin(t*1.3+g*2))+(fed&&!peace?.12:0);q.scale.set(w,w,1)}
 const B=z.beat;u.uR.value=B?.r>0?B.r/40:-9;if(B)u.uC.value.set(C[B.g]).multiplyScalar(B.r>0?Math.sqrt(Math.max(0,1-B.r/REACH)):1);
 const wind=B&&B.t<1.7&&!B.r?Math.abs(Math.sin((1.7-B.t)*4.2)):0,up=F&&!peace?e:0,hw=14+wind*5+up*30;V.heart.material.opacity=(.17+.05*Math.sin(t*1.1)+wind*.4)*(peace?1-e:1)+up*.7;V.heart.scale.set(hw,hw,1);
 V.lf.visible=V.lg.visible=!!(f.wlit||f.wren==='spared')&&!(peace&&k>.6);V.lf.scale.y=.42*(1+.12*Math.sin(t*11));
 const rays=whole?F.L.filter(l=>l.on).map(l=>({x:l.x,y:l.y,c:l.g,a:Math.atan2(CY-l.y,CX-l.x),len:D(l,{x:CX,y:CY})*Math.min(1,F.t/1.6)})):z.thread?[...(z.rays||[]),z.thread]:z.rays||[];
 for(let g=0;g<3;g++)rayP[g](rays.filter(r=>r.c===g),(m,r)=>whole?beam(m,r,1.7,.22+.1*Math.sin(t*17+g),.22+.1*Math.sin(t*17+g)):beam(m,r,1,.3+.08*Math.sin(t*30),r.w/20*(.85+.15*Math.sin(t*23+g))));
 orbP(z.orbs||[],(m,o)=>{m.position.set(o.x/40,.9,o.y/40);m.outer.material.color.set(C[o.c]);m.sp.material=G3.haloMat(C[o.c],.8)});
 echoP(z.echo?[z.echo]:[],(m,o)=>{m.position.set(o.x/40,0,o.y/40);m.rotation.y=o.a;m.rotation.z=.05*Math.sin(t*9)});
 /* lanterns near you: lit ones burn, the next ones on the road only glimmer */
 {lits.length=dims.length=0;const p=S.p,W=f.way||{},Q=f.mem||{},dead=peace&&k>.6;if(!dead){for(const w of WAY)if(Math.abs(w.x-p.x)<1100&&Math.abs(w.y-p.y)<1000){w.h=1;w.s=.88;w.c='#ff8f32';(W[w.i]?lits:dims).push(w)}
   for(const m of MEM)if(Math.abs(m.x-p.x)<1100&&Math.abs(m.y-p.y)<1000){const q=MF[m.i];q.x=m.x;q.y=m.y+3;q.i=m.i;q.h=1.45;q.s=.75;q.c=MEMO[m.i].c;(Q[m.i]?lits:dims).push(q)}
   if(SMALL&&f.small&&Math.abs(SMALL.x-p.x)<1200&&Math.abs(SMALL.y-p.y)<1100)for(const b of SMALL.b)if(f.small[b.g]){b.i=b.g;b.h=1.3;b.s=1.15;b.c=C[b.g];lits.push(b)}
   if(Object.keys(Q).length>5&&Math.abs(CX-p.x)<1900&&Math.abs(CY-p.y)<1800)RIBS.forEach((b,i)=>{const q=RF[i];const d=Math.hypot(CX-b.x,CY-b.y);q.x=b.x+(CX-b.x)/d*54;q.y=b.y+(CY-b.y)/d*54;q.i=i;q.h=.36;q.s=1.5;q.c=MEMO[i].c;lits.push(q)})}
  litP(lits,(m,o)=>{m.position.set(o.x/40,o.h,o.y/40);const j=o.s*(1+.14*Math.sin(t*11+o.i*2.1));m.f.scale.set(o.s,j,o.s);m.f.outer.material.color.set(o.c);m.s.material=glowMat(G3,o.c);m.s.scale.setScalar(o.s*4.6);m.d.position.y=.045-o.h;m.d.material.color.set(o.c);m.d.scale.setScalar(o.s*5)});
  dimP(dims,(m,o)=>{m.position.set(o.x/40,o.h,o.y/40);m.scale.setScalar(1.9+.5*Math.sin(t*1.7-o.i*.7))})}
 if(V.small){const n=f.small?f.small.filter(Boolean).length:0,q=f.small2?7.5+.6*Math.sin(t*1.3):2+n*1.1;V.small.scale.set(q,q,1);V.orb.visible=!!f.small2&&!(peace&&k>.6);V.orb.position.set(SMALL.x/40,2.55+.12*Math.sin(t*1.3),SMALL.y/40);V.small.material.opacity=(f.small2?.75:.18+.12*n)*(peace?1-e:1)}
 /* the end: the crater lights, or goes out */
 V.shell.visible=V.pil.visible=!!F&&!peace;u.uD.value=peace?1-e:1;u.uW.value=up*62;
 if(peace){V.hemi.intensity=Z.hemi[2]*(1-e*.9);V.moon.intensity=Z.moon[1]*(1-e*.8);G3.scene.background.copy(V.bg0).multiplyScalar(1-e)}
 else if(F){V.c.set(whole?'#ffe9c0':C[fg]);if(whole&&k<.7)V.c.lerp(V.c2.set(C[Math.floor(t*(3+k*9))%3]),1-k/.7);
  V.shell.material.color.copy(V.c);V.shell.material.opacity=e*.95;V.shell.position.y=whole?Math.min(9,Math.max(0,F.t-4.5)**2*.1):0;V.pil.material.color.copy(V.c);V.pil.material.opacity=e*.42;V.pil.scale.set(6+e*12,30*e+1,1);
  V.hemi.intensity=Z.hemi[2]+e*(whole?1.15:.75);V.hemi.color.copy(V.c);V.moon.intensity=Z.moon[1]+e*(whole?1.3:.9);V.moon.color.copy(V.c);G3.scene.background.copy(V.bg0).lerp(V.c2.set(whole?'#8a6a58':['#5a1a10','#2a4a60','#8a7a50'][fg]),e)}
 chipP(F&&!peace&&!G3.calm?RISE:[],(m,r)=>{const h=Math.max(0,F.t-1-r.s*.06)*r.v*1.6;m.position.set(CX/40+Math.cos(r.a+F.t*.12)*r.r,h,CY/40+Math.sin(r.a+F.t*.12)*r.r);m.rotation.set(h*.5,r.s+F.t*.4,h*.3)})}

/* ---------------------------------------------------------------- every frame of play */
function step(G,dt){const S=G.S,z=S.zs,p=S.p,f=fl(G);
 for(const[q,m]of[[FOLK.book,46],[FOLK.him,40]]){const d=Math.hypot(p.x-q[0],p.y-q[1]);if(d<m&&d>0){p.x=q[0]+(p.x-q[0])/d*m;p.y=q[1]+(p.y-q[1])/d*m}}
 if(z.fin){z.fin.t+=dt;p.inv=9;p.light=Math.max(p.light,20);S.calm=0;S.clear=0;S.queue=[];S.en=[];S.warn=[];if(z.fin.k!=='peace')for(const l of S.lamps)l.fav=100;else if(z.fin.t>3.6)for(const l of[...S.lamps])G.endWick(l,'gift',1);
  if(z.fin.t>7.2){const q=END[z.fin.k];G.finish('won',q[0],q[1]+(z.fin.k==='whole'&&WREN[f.wren]||''))}return}
 if(z.after){S.phase='night';S.calm=0;S.clear=0;S.queue=[];z.rays=z.orbs=[];z.echo=null;z.beat.r=0;z.beat.t=9;for(const e of S.en)if(!e.vig)e.gone=true;S.en=S.en.filter(e=>e.vig&&!e.gone);S.bolts=[];p.light=Math.max(p.light,30);
  /* nothing melts, and light goes to the ones that are not bright yet */
  for(const l of S.lamps)l.fav=G.tier(l)>0?100:Math.min(l.fav,88);if(listen(G))G.save();kneelers(G,dt);if(z.askT>0&&(z.askT-=dt)<=0)choose(G);return}
 const b=boss(G),first=b&&b.b?.n===FIRST.n?b:null;road(G,dt);if(first)vigil(G,first,dt);
 if(S.night>=7&&S.phase==='calm'&&!f.hearth&&!S.seen.z7last){S.seen.z7last=1;G.say('Tonight is the last night. He will be waiting at the sun. Keep your Wicks burning bright. They will be asked for.',9)}
 if(z.tell>0&&(z.tell-=dt)<=0){const s=lead(G);G.say(s<0?'All three of them are awake tonight. Every Wick is easily pleased, and easily hurt.':'The ember leans toward '+NM[s]+' tonight. '+['Vael\'s Wicks last longer tonight and bite deeper.','Ysme\'s Wicks last longer tonight and mend faster.','Korr\'s Wicks last longer tonight and are quick to brighten.'][s]+' The other two sulk.',7)}
 /* the ember beats: a ring of light crosses the crater. A Wick's glow holds it back, at the cost of some wax unless the beat is its own god's. A dash goes through it */
 const B=z.beat;if(p.dash>0)z.da=S.t;const far=D(p,{x:CX,y:CY}),near=far<REACH+300,vol=G.clamp(1.15-far/REACH,.12,1);if(!B.r){B.t-=dt;if(B.t<1.7&&!B.w){B.w=1;const s=lead(G);B.g=s<0?(B.n=(B.n||0)+1)%3:s;if(near)G.snd(58,.5,'sine',.13*vol,38);if(near&&!S.seen.z7beat){S.seen.z7beat=1;G.say("The ember beats. A Wick's glow holds the ring back, and one of the same color drinks it. Or dash through, or hide behind something solid.",8)}}
  if(B.t<1&&B.w===1){B.w=2;if(near)G.snd(52,.6,'sine',.13*vol,34)}if(B.t<=0){B.r=SUN;B.w=0;if(near){if(far<1400)G.shake(.15);G.snd(74,1.2,'sine',.1*vol,40)}}}
 else{const r0=B.r;B.r+=300*dt;const o={x:CX,y:CY},hit=q=>{const d=D(q,o);return d>r0&&d<=B.r};
  if(hit(p)){const l=lit(G,p,B.g);if(l){G.word(p.x,p.y-34,'held',C[l.g]);p.light=Math.min(G.maxL(),p.light+5);G.ring(l.x,l.y,G.glow(l),C[l.g]);if(l.g===B.g)G.favor(l,14,'fed');else{G.hurtWick(l,11);if(G.mode!=='play')return}}
   else if(shade(G,p))G.word(p.x,p.y-34,'sheltered','#b9a4e8');else if(p.inv>0||S.t-(z.da??-9)<.14)G.word(p.x,p.y-34,'through','#fff0c9');else{G.hurt([15,9,11][B.g]*sd(G));if(G.mode!=='play')return;if(B.g===2){const a=Math.atan2(p.y-CY,p.x-CX),q=Math.max(0,Math.min(120,G.reach(p.x,p.y,a,140)-15));p.x+=Math.cos(a)*q;p.y+=Math.sin(a)*q;G.push(p)}}}
  for(const e of[...S.en])if(!e.gone&&e.k!=='boss'&&!HIS.test(e.k)&&!e.broken&&hit(e)){if(B.g===0){G.hurtEnemy(e,14+4*G.lv());if(G.mode!=='play')return}else if(B.g===1)e.hp=Math.min(e.max,e.hp+e.max*.3);else e.stun=S.t+1}
  if(B.r>REACH){B.r=0;B.t=S.phase==='calm'?26:b?21:17}}
 /* the last fight: his third life, and your own footsteps */
 if(!first||first.broken>0||first.wait){z.orbs=[];z.echo=null;z.path=null;z.thread=null}else{
  if(first.turn>0){first.turn-=dt;first.lost=0;first.hp=Math.min(first.max*.6,first.hp+first.max*.06*dt);if(Math.random()<.5)G.fx(first.x+G.rnd(-60,60),first.y+G.rnd(-60,60),C[Math.random()*3|0],2,160);if(first.turn<=0){G.ring(first.x,first.y,320,'#fff0c9');G.say('He burns in three colors.',3)}}
  if(first.fp>1&&!f.torn){const P=z.path||(z.path=[]);z.pt=(z.pt||0)-dt;if(z.pt<=0){z.pt=.1;P.push([p.x,p.y]);if(P.length>25)P.shift()}
   if(P.length>24){const q=P[0],n=P[1],k=1-z.pt/.1,o=z.echo||(z.echo={a:0});if(Math.hypot(n[0]-q[0],n[1]-q[1])>3)o.a=Math.atan2(n[0]-q[0],n[1]-q[1]);o.x=q[0]+(n[0]-q[0])*k;o.y=q[1]+(n[1]-q[1])*k;
    if(D(o,p)<24&&!(p.inv>0)&&!(p.dash>0)){G.word(p.x,p.y-34,'your own steps','#ff9a5a');G.hurt(9*sd(G))}}}}
 if(!b||!b.chn)z.rays=[]}

/* ---------------------------------------------------------------- the zone */
const Z={n:'The Hearth',short:'Hearth',sub:'The bottom of the world, where the sun fell.',
 models:['z7/z7sun','z7/z7fang','z7/z7wave','z7/z7clus','z7/z7rim','z7/z7chip','z7/z7leaf','z7/z7lan','z7/z7chair','z7/z7book','z7/z7echo','z7/z7splinter','z7/z7ledger','z7/z7flame','z7/z7first',
  'z3/z3hound','z4/z4gardener','z4/z4ashchoir','z5/z5chained','z5/z5penitent','z6/z6soldier','z6/z6banner',
  'z1/z1urn','z2/z2pew','z2/z2bell','z3/z3stall','z3/z3crate','z3/z3candles','z4/z4tree3','z4/z4tuft','z5/z5anvil','z5/z5chains','z5/z5pillar','z6/z6stakes','z6/z6sword','z6/z6helm','z6/z6standard'],
 kinds:['z7ash0','z7ash1','z7ash2'],
 bg:'#0a070e',tint:'#ffffff',moon:['#b9a4e8',.42],hemi:['#a894d8','#4a2a2c',.42],music:{root:73.4,scale:[0,2,3,7,9,10],beat:1.6,wave:'sine'},marks:.2,
 roster:{z7splinter:[1,3],hound:[1,2.4],soldier:[1,2.4],shade:[1,1.2],gardener:[2,1.2],chained:[2,2],husk:[3,1.3],spit:[3,1.2],moth:[4,1.2]},
 elites:{1:['bannerman'],2:['penitent'],3:['ashchoir','wick'],4:['bannerman','knight'],5:['thief','ashchoir'],6:['penitent','bannerman','ashchoir'],7:['penitent']},
 boss:FIRST,lairs:[SNUFFER,FLAME],
 altNames:['Altar of the Way Down','Altar of the Fallen Noon','Altar of the Cooled Wave','Altar of the Long Shadow','Altar of the Third Voice','Altar of the Black Glass','Altar of the Last Ash','Altar of the Open Hand'],
 land:{room:'round',path:'straight',half:[112,175],loops:.7,rooms:15,roomR:[200,300],walk:.44,rough:30,startR:300,altarR:215,lairR:360,chestR:125,
  sites:[{id:'sun',r:ARENA,far:4700},{id:'mem',n:6,r:235},{id:'ash',n:2,r:230,far:1200},{id:'nest',n:3,r:215,far:1300,maybe:true}],arrange},
 chests:[[0,0,'sunhood'],[0,0,'unhood'],[0,0,'unshroud'],[0,0,'sungloves']],
 cols:{m:['z7wave','z7clus','z7clus','z7fang'],h:[1.7,2.9],n:58,r:[30,40],gap:210},
 decor:[{m:'z7chip',n:150,h:[.25,.75],keep:70},{m:'z7leaf',n:46,h:[.10,.16],keep:80},{m:'z7lan',n:26,h:[.6,.95],keep:80}],
 wall:'z7rim',wallH:2.2,wallLen:2.8,tiles:false,ground,build,draw,step,
 enter(G){pick(G.S);const z=G.S.zs;z.beat={t:14,r:0,g:0};z.rays=[];z.orbs=[];meet(G);if(fl(G).hearth)after(G)},
 night(G){const z=G.S.zs;G.S.z7dark=0;Object.assign(z,{tell:9.5,path:null,echo:null,debt:0,rays:[],orbs:[]});z.beat.r=0;z.beat.w=0;z.beat.t=16},
 bossEnd(G,how,e){const S=G.S;fl(G).hearth=how;listen(G);for(const q of S.en)q.gone=true;S.queue=[];S.bolts=[];S.fires=[];S.warn=[];G.fx(e.x,e.y,'#ffe2b0',60,260);C.forEach((c,i)=>G.ring(e.x,e.y,140+i*110,c));G.shake(.6);S.p.light=G.maxL();S.p.inv=3;
  G.say(how==='kill'?FIRST.killed:FIRST.spared,7);S.zs.askT=5.5;after(G);G.save();return true},
 map(c,k,ox,oy,known){const S=LTZ.api.S,W=S.flags.way||{};c.fillStyle='rgba(255,190,110,.8)';for(const w of WAY)if(W[w.i]){c.beginPath();c.arc(ox+w.x*k,oy+w.y*k,1.3,0,TAU);c.fill()}
  if(SMALL&&known(SMALL.x,SMALL.y))for(const b of SMALL.b){c.fillStyle=C[b.g];c.globalAlpha=S.flags.small?.[b.g]?1:.55;c.beginPath();c.arc(ox+b.x*k,oy+b.y*k,2.2,0,TAU);c.fill();c.globalAlpha=1}
  c.fillStyle='rgba(255,190,110,.8)';
  /* on the last night you can feel where the sun is, seen or not */
  const x=ox+CX*k,y=oy+CY*k,w=c.canvas.width,h=c.canvas.height,feel=S.night>=7||S.flags.hearth;if(!feel&&!known(CX,CY+SUN+60)&&!known(CX,CY-SUN-60)&&!known(CX-SUN-60,CY)&&!known(CX+SUN+60,CY))return;
  c.fillStyle='rgba(255,190,130,.6)';c.beginPath();if(x>0&&y>0&&x<w&&y<h)c.arc(x,y,SUN*k,0,TAU);else c.arc(Math.max(6,Math.min(w-6,x)),Math.max(6,Math.min(h-6,y)),5,0,TAU);c.fill()},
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
/* Wicks that have burned bright for a while say one thing each, here, where they can hear one another */
const SAY=['Vael, very close: "Not with them. With me. We could be so bright."','Ysme, very close: "You must be tired. Let it be me, and sleep."','Korr, very close: "They will let go. I will not."'];
LTZ.on('step',G=>{if(!here(G)||G.S.t<(G.S.zs.wt||0))return;G.S.zs.wt=G.S.t+.5;const s=G.S.seen;for(const l of G.S.lamps)if(G.tier(l)>0&&!s['z7w'+l.g]&&(l.dvt||0)>4){s['z7w'+l.g]=1;G.say(SAY[l.g],6);G.snd([120,240,90][l.g],1.6,'sine',.06,[110,250,86][l.g]);return}});
})();
