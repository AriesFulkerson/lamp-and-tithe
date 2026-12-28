/* Meshy bodies for the foes and the arena pieces (Model gen chat).
   Needs three.js, rig.js and the packed models in models/ (shade, spitter, moth, husk, snuffer, wick, knight, thief, column, wall, floor;
   bosses abbot, kiln, bellringer, organist, cantor; chest). A missing boss model falls back to the Snuffer's body.
   const FOES=window.foeKit?foeKit(T):null;
   FOES.make(k,e) -> a Group for foe kind k ('shade','spit','moth','husk','boss', elites 'wick','knight','thief'), or null when its model is missing.
                    For 'boss' pass the enemy (or its boss entry): its name picks the body (Abbot, Kiln-Mother, Bellringer, Organist, Cantor, else the Snuffer).
                    Only the Snuffer carries the snuffer staff. Bosses also read e.atk ({k:'slam'|'charge',t}), e.ch (charging) and e.p2 (fury: one roar).
                    Knight: .u.shield (shown by the game while the armor holds) and its own crown flames. Thief: pose moves the game's .u.carry lamp into its hand.
                    Its .u has fk:true, an empty paint list and a stand-in eyes object, so the old paint/eyes lines do no harm.
   FOES.pose(v,e,o) moves that body each frame. o={dt,t,br,boss,bob,p}: p is the player (pixels), br = broken.
   FOES.column(R,ht), FOES.wall(len), FOES.floor(w,d,tile) build the arena pieces (sizes in game units).
   FOES.chest() -> a Group 0.9 wide standing on y=0, front facing +z, or null without the model. Its .lid turns about the back hinge: lid.rotation.x=-1.9 is open. */
function foeKit(T){
 const M=window.MODELS||{},buf=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,texs={},geos={};
 const tex=(k,m)=>{if(!texs[k]){const x=new T.TextureLoader().load(m.map);x.encoding=T.sRGBEncoding;x.flipY=false;x.anisotropy=8;texs[k]=x}return texs[k]};
 /* still models (pack_static.py): positions are in a 1-unit box centred on 0 */
 const geo=k=>{if(!geos[k]){const m=M[k],g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(buf(m.pos)),3));g.setAttribute('normal',m.bones?new T.BufferAttribute(new Int16Array(buf(m.nor)),3,true):new T.BufferAttribute(new Float32Array(buf(m.nor)),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(buf(m.uv)),2));g.setIndex(new T.BufferAttribute(new Uint16Array(buf(m.idx)),1));g.computeBoundingBox();geos[k]=g}return geos[k]};
 const stdMat=(k,m)=>{const t=tex(k,m),q=new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:new T.Color(.16,.16,.16),roughness:.8,metalness:0});rigMaps(T,m,q);return q};
 /* enemies registered by the zone files: k -> {model,h,hover,sway,walk,near,pose} */
 const DEF={};const define=(k,d)=>{DEF[k]=d};const define0=(k,d)=>{const m=M[k==='spit'?'spitter':k];if(m&&m.bones)DEF[k]=d};
 /* the three basic foes with skeletons (3d/models/npc). clip() names the motion, or nothing for the usual walk, run and Punch */
 const stag=e=>e.broken>2.9?'Stagger':null,jab=(e,o,w,n,T)=>{/* a Wick's blow lasts .25 s in the rules; its motion is played to the end */if(!e.wk)return null;if(e.jab>(w.j0||0)+.01)w.jt=T;w.j0=e.jab||0;w.jt=Math.max(0,(w.jt||0)-o.dt);return w.jt>0?n:null};
 define0('shade',{h:1.4,hover:.2,walk:2.2,near:26,punch:1.25,sway:'robe',clip:(e,o,w)=>stag(e)||jab(e,o,w,'Punch',.8)});
 define0('moth',{h:.55,hover:1.1,walk:2.9,min:.8,near:22,punch:1.2,sway:'flap',clip:(e,o,w)=>stag(e)||jab(e,o,w,'Punch',.6)});
 define0('spit',{h:2.45,walk:1.5,near:-99,sway:'robe',clip:(e,o,w)=>{if(o.br)return stag(e);
  /* the throat fills for the last .45 s before a shot and the head is flung down exactly when the bolt leaves (Spit: .45 s in) */
  const A=w.R.act.Spit;let t=-1;if(e.wk){jab(e,o,w,'Spit',.8);if(w.jt>0)t=.45+.8-w.jt}else if(e.cd>1.5&&e.cd<=2.3)t=.45+2.3-e.cd;else if(e.cd<.45&&Math.hypot(o.p.x-e.x,o.p.y-e.y)<330)t=Math.min(.45,.45-e.cd);
  if(t<0||!A)return w.spd<.25?'Idle':null;A.timeScale=0;w.st0=t;return'Spit'}});
 /* a vertex bend shared by the body and its shadow: uT = time, uF = wing beat */
 const bend=(mat,code,u)=>{mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='uniform float uT;uniform float uF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+code)};mat.customProgramCacheKey=()=>code;return mat};
 /* robe hem: the lower body drifts like cloth (model units, y -.5 .. .5) */
 const SWAY='{float w=clamp((.15-position.y)/.65,0.,1.);w*=w;transformed.x+=sin(uT*2.3+position.y*9.+position.z*5.)*.03*w;transformed.z+=cos(uT*1.9+position.y*8.+position.x*5.)*.03*w;}';
 /* moth wings: everything past the body (|x|>.09) turns about a hinge at x=±.1, and the normals turn with it */
 const ROT='float sg=sign(position.x),ww=smoothstep(.09,.16,abs(position.x))*step(-.06,position.y),wa=sg*uF*ww,wc=cos(wa),ws=sin(wa);';
 const FLAP='{'+ROT+'vec2 q=transformed.xy-vec2(sg*.1,.02);transformed.xy=vec2(wc*q.x-ws*q.y,ws*q.x+wc*q.y)+vec2(sg*.1,.02);}';
 const FLAPN='{'+ROT+'objectNormal.xy=vec2(wc*objectNormal.x-ws*objectNormal.y,ws*objectNormal.x+wc*objectNormal.y);}';
 function still(k,code,codeN){const u={uT:{value:0},uF:{value:0}},m=stdMat(k,M[k]),me=new T.Mesh(geo(k),m);me.castShadow=me.receiveShadow=true;
  if(code){bend(m,code,u);if(codeN){const b=m.onBeforeCompile;m.onBeforeCompile=s=>{b(s);s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+codeN)}}
   me.customDepthMaterial=bend(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),code,u);me.customDistanceMaterial=bend(new T.MeshDistanceMaterial(),code,u)}
  return{me,m,u}}
 /* sizes in game units: the stand-ins were about this big */
 /* elites are drawn bigger by the game (e.sz: wick 1.45 and growing, knight 1.15, thief 1.1), so these are their sizes before that */
 /* bosses: model and height before the game's e.sz (Abbot .85, Kiln-Mother .9, Bellringer 1.05, Organist .9); the name decides */
 const BOSS={abbot:4.2,kiln:4,bellringer:4.6,organist:4.6,cantor:4.8},bossOf=x=>{const q=x&&(x.b||x);if(q?.model&&M[q.model])return q.model;const n=((x&&(x.b||x).n)||'').toLowerCase();return Object.keys(BOSS).find(b=>n.includes(b)&&M[b])};
 const H={shade:1.35,spit:2.3,moth:1.7,husk:2.1,boss:4.4,wick:1.35,knight:2.1,thief:1.6},key={shade:'shade',spit:'spitter',moth:'moth',husk:'husk',boss:'snuffer',wick:'wick',knight:'knight',thief:'thief'};
 /* a small candle flame: a glow card that always faces the camera */
 let flameTex;const flame=()=>{if(!flameTex){const c=document.createElement('canvas');c.width=32;c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(16,40,1,16,36,26);g.addColorStop(0,'rgba(255,250,220,1)');g.addColorStop(.3,'rgba(255,200,100,.9)');g.addColorStop(1,'rgba(255,120,30,0)');x.fillStyle=g;x.fillRect(0,0,32,64);flameTex=new T.CanvasTexture(c)}
  const s=new T.Sprite(new T.SpriteMaterial({map:flameTex,color:'#ffd08a',transparent:true,depthWrite:false,blending:T.AdditiveBlending}));return s};
 /* tips of the candles on the knight's crown, found once from the model: the highest point of each little cluster at the top */
 function tips(R){const p=R.skin.geometry.attributes.position,bb=R.skin.geometry.boundingBox,top=bb.max.y-(bb.max.y-bb.min.y)*.06,pts=[];
  for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<top)continue;const x=p.getX(i),z=p.getZ(i),c=pts.find(q=>Math.hypot(q.x-x,q.z-z)<(bb.max.y-bb.min.y)*.03);if(!c)pts.push(new T.Vector3(x,y,z));else if(y>c.y)c.set(x,y,z)}
  return pts.slice(0,8)}
 function staff(){/* the Snuffer's candle-snuffer: a dark pole and a brass bell, made here because thin poles come out poorly from Meshy */
  const g=new T.Group(),brass=new T.MeshStandardMaterial({color:'#c9a04a',metalness:.75,roughness:.35,emissive:'#3a2a10',side:T.DoubleSide}),wood=new T.MeshStandardMaterial({color:'#3b2432',roughness:.7});
  const pole=new T.Mesh(new T.CylinderGeometry(.035,.04,2.6,10),wood);pole.position.y=.25;
  const pts=[[0,0],[.2,0],[.24,.04],[.22,.1],[.15,.22],[.09,.3],[.06,.36],[.045,.44],[0,.46]].map(a=>new T.Vector2(a[0],a[1]));
  const bell=new T.Mesh(new T.LatheGeometry(pts,18),brass);bell.position.y=1.3;
  const band=new T.Mesh(new T.TorusGeometry(.05,.015,8,16),brass);band.rotation.x=Math.PI/2;band.position.y=1.05;
  const cap=new T.Mesh(new T.SphereGeometry(.06,10,8),brass);cap.position.y=-1.07;
  for(const o of[pole,bell,band,cap]){o.castShadow=true;g.add(o)}g.mats=[brass,wood];return g}
 function make(k,e){const df=DEF[k],bn=k==='boss'?bossOf(e):null,name=bn||key[k]||df?.model,bd=k==='boss'?(e?.b||e):null;if(!name||!M[name])return null;const g=new T.Group(),u=g.u={k,fk:true,paint:[],eyes:new T.Object3D(),mats:[]};
  if(df&&!M[name].bones){const S=still(name,...(df.sway==='robe'?[SWAY]:df.sway==='flap'?[FLAP,FLAPN]:[])),b=new T.Group(),bb=geo(name).boundingBox,s=df.h/(bb.max.y-bb.min.y);S.me.scale.setScalar(s);S.me.position.y=-bb.min.y*s;u.S=S;u.df=df;u.mats.push(S.m);b.add(S.me);g.add(b);u.body=b;return g}
  if(k==='husk'||k==='boss'||k==='knight'||k==='thief'||(k==='wick'&&M[name].bones)||df){const R=loadRig(T,M[name],bn?(BOSS[bn]||bd?.h||4.4):df?df.h:H[k]);if(!R.mat.userData.glow){R.mat.emissiveMap=R.mat.map;R.mat.emissive=new T.Color(.16,.16,.16)}u.R=R;u.df=df;u.walk=bn?bd?.walk||1.2:df?.walk||1.2;u.mats.push(R.mat);g.add(R.root);
   if(R.act.Punch_Forward_with_Both_Fists)R.act.Punch=R.act.Punch_Forward_with_Both_Fists;
   /* a hand-made skeleton may leave some motions out */
   {const any=R.clips.Walking||Object.values(R.clips)[0];for(const n of k==='boss'?['Walking','Cast','Kneel']:['Walking'])if(!R.clips[n]){R.clips[n]=any;const c=any.clone();c.name=n;R.act[n]=R.mixer.clipAction(c)}}
   u.cur=null;u.play=(n,f=.25,once)=>{if(u.cur===n)return;const a=R.act[n];if(!a)return;a.reset();a.setLoop(once?T.LoopOnce:T.LoopRepeat);a.clampWhenFinished=!!once;a.fadeIn(f).play();if(u.cur)R.act[u.cur].fadeOut(f);u.cur=n};u.play(k==='thief'?'Running':'Walking',0);if(df)return g;
   if(k==='knight'){
    /* the game shows u.shield while the wax armor holds: here that lights the whole body a warm wax amber instead of a prop */u.shield=new T.Object3D();g.add(u.shield);
    /* a flame on each candle of the crown, riding the neck bone so they move with the body */
    R.root.updateMatrixWorld(true);const nb=R.bone.Neck||R.bone.Spine2,s=R.root.scale.x;u.crown=tips(R).map(p=>{const f=flame();p.applyMatrix4(R.skin.matrixWorld);nb.worldToLocal(p);f.position.copy(p);f.position.y+=.07/s;f.scale.set(.13/s,.22/s,1);nb.add(f);return f})}
   if(k==='thief'){u.hand=new T.Vector3();u.top=null}
   if(k==='boss'){u.boss=name;/* the HD Snuffer (2026-12-19) holds his own modeled bell staff, so the code-made one is no longer added */
    /* legs and hips walk while the arms cast, so it never glides with stiff legs */
    const leg=n=>/^(Hips|(Left|Right)(UpLeg|Leg|Foot|ToeBase))\./.test(n),sub=(name,c,f)=>{const k=new T.AnimationClip(name,c.duration,c.tracks.filter(x=>f(x.name)));R.act[name]=R.mixer.clipAction(k);return R.act[name]};
    sub('WalkLegs',R.clips.Walking,leg);sub('CastUp',R.clips.Cast,n=>!leg(n));R.act.CastUp.setLoop(T.LoopOnce);R.act.CastUp.clampWhenFinished=true;R.act.Kneel.setLoop(T.LoopOnce);R.act.Kneel.clampWhenFinished=true;
    const all=['Walking','WalkLegs','CastUp','Kneel',...['Slam','Charge','Roar'].filter(n=>R.act[n])];
    for(const n of all){R.act[n].play();R.act[n].setEffectiveWeight(n==='Walking'?1:0)}u.wt=Object.fromEntries(all.map(n=>[n,n==='Walking'?1:0]));u.cur='Walking';
    /* the kneel goes down and back up: hold it at its lowest point */
    const c=R.clips.Kneel,tr=c&&c.tracks.find(x=>x.name==='Hips.position');if(tr){let lo=1e9,ti=0;for(let i=0;i<tr.times.length;i++)if(tr.values[i*3+1]<lo){lo=tr.values[i*3+1];ti=tr.times[i]}u.kneelAt=ti}}}
  else{const S=k==='moth'?still(name,FLAP,FLAPN):still(name,SWAY),b=new T.Group(),me=S.me;u.S=S;u.mats.push(S.m);b.add(me);g.add(b);u.body=b;
   const bb=geo(name).boundingBox,s=k==='moth'?H.moth/(bb.max.x-bb.min.x):H[k]/(bb.max.y-bb.min.y);me.scale.setScalar(s);
   me.position.y=k==='moth'?0:-bb.min.y*s}
  return g}
 const pale=new T.Color('#cfc6dc'),white=new T.Color(1,1,1),wax=new T.Color('#4a3010'),dim=new T.Color(.16,.16,.16),tmp=new T.Color();
 function pose(v,e,o){const w=v.u,dt=o.dt,br=o.br;
  /* a hit flashes the body white, a broken foe goes pale */
  const hit=e.hit>0?1:0;w.fl=Math.max(hit,(w.fl||0)-dt*8);
  for(const m of w.mats){if(m.userData.glow){m.color.copy(br?pale:white);const q=1+w.fl*5;m.emissive.setRGB(q,q,q);continue}if(!m.map){m.emissiveIntensity=1+w.fl*2;continue}m.color.copy(br?pale:white);tmp.copy(dim);if(w.shield){w.wx=(w.wx||0)+((w.shield.visible&&!br?1:0)-(w.wx||0))*Math.min(1,dt*4);tmp.lerp(wax,w.wx*(.8+.2*Math.sin((o.t||0)*3)))}m.emissive.copy(tmp.lerp(white,w.fl*.85+(br?.12:0)))}
  const x=e.wk?e.x/40:v.position.x,z=e.wk?e.y/40:v.position.z,sp=w.px==null?0:Math.hypot(x-w.px,z-w.pz)/Math.max(dt,1e-3);w.px=x;w.pz=z;w.spd=(w.spd||0)+(sp-(w.spd||0))*Math.min(1,dt*6);
  if(w.S){const S=w.S;S.u.uT.value=o.t+(e.ph||0);if(w.df){const d=w.df;w.body.position.y=(d.hover||0)+o.bob*(d.hover?.12:.03);w.body.rotation.z=o.bob*.05;S.u.uF.value=Math.sin(e.ph*3.2)*.75+.15;if(d.pose)try{d.pose(v,e,o,w)}catch(x){}return}
   if(e.k==='moth'){w.body.position.y=1.1+o.bob*.16;S.u.uF.value=Math.sin(e.ph*3.2)*.75+.15;w.body.rotation.x=.12}
   else if(e.k==='wick'){/* floats; each gulp from a lamp swells the belly and tips the mouth down */
    const ate=(e.eat||0)>(w.ate??(e.eat||0))+1e-4;w.ate=e.eat||0;w.gulp=(w.gulp||0)+((ate?1:0)-(w.gulp||0))*Math.min(1,dt*5);const gp=w.gulp*(.5+.5*Math.sin(o.t*9));
    w.body.position.y=.3+o.bob*.1;w.body.rotation.z=o.bob*.05;w.body.rotation.x=w.gulp*.3;w.body.scale.set(1+gp*.07,1-gp*.04,1+gp*.07);
    if(w.belly)w.belly.position.set(0,w.body.position.y+H.wick*.31,H.wick*.33)}
   else{w.body.position.y=e.k==='shade'?.25+o.bob*.1:.1+o.bob*.07;w.body.rotation.z=o.bob*.05;
    /* the Spitter rears back as it spits (cd jumps to 2.3 on each shot) */
    if(e.k==='spit'){const q=clamp01((e.cd-2.05)/.25);w.body.rotation.x=-Math.sin(q*Math.PI)*.25;w.body.scale.set(1+q*.06,1-q*.05,1+q*.06)}}
   return}
  const R=w.R,P=o.p,pd=Math.hypot(P.x-e.x,P.y-e.y);
  if(w.df){const d=w.df,A=R.act,run=A.Running&&(br||w.spd>w.walk*1.9);if(e.stun>0&&o.S&&e.stun>o.S.t)A[w.cur].timeScale=0;else{const cn=d.clip&&d.clip(e,o,w);if(cn&&A[cn]){w.play(cn,cn==='Spit'?.1:.2);if(cn==='Spit')A.Spit.time=w.st0}else if(!br&&A.Punch&&pd<e.r*(e.sz||1)+(P.r||14)+(d.near??30))w.play('Punch',.15);else w.play(run?'Running':'Walking',.25);if(A.Punch)A.Punch.timeScale=d.punch||1.3;A.Walking.timeScale=clamp(w.spd/w.walk,d.min||.35,2.2);if(A.Running)A.Running.timeScale=clamp(w.spd/(w.walk*2.4),.6,1.6)}v.position.y=(d.hover||0)+(d.hover?o.bob*.1:0)}
  else if(e.k==='husk'){if(br)w.play(e.broken>2.9&&R.act.Stagger?'Stagger':'Running',.2);else if(pd<e.r+(P.r||14)+30)w.play('Punch',.15);else w.play('Walking',.3);
   R.act.Walking.timeScale=clamp(w.spd/1.2,.4,1.6);R.act.Running.timeScale=1.1}
  else if(e.k==='knight'){if(br)w.play('Running',.2);else if(pd<e.r*(e.sz||1)+(P.r||14)+30)w.play('Punch',.15);else w.play('Walking',.3);
   R.act.Walking.timeScale=clamp(w.spd/1.1,.4,1.5);R.act.Punch.timeScale=1.3;
   w.crown.forEach((f,i)=>{const q=.85+.25*Math.sin(o.t*13+i*2.1)+.1*Math.sin(o.t*29+i);f.scale.y=f.scale.x*1.7*q;f.material.opacity=br?.3:1})}
  else if(e.k==='wick'){/* hangs just over the floor. Drinks at a lamp, bites at you, sags over its belly when broken. What it drank swells the belly */
   const ate=(e.eat||0)>(w.ate??(e.eat||0))+1e-4;w.ate=e.eat||0;w.gulp=ate?.35:Math.max(0,(w.gulp||0)-dt);
   if(br)w.play('Kneel',.18,true);else if(w.gulp>0)w.play('Drink',.25);else if(pd<e.r+(P.r||14)+26)w.play('Punch',.15);else w.play('Walking',.3);
   R.act.Walking.timeScale=clamp(w.spd/1.6,.6,1.7);v.position.y=br?0:.1+o.bob*.03;w.full=(w.full||0)+(Math.min(1,(e.eat||0)/40)-(w.full||0))*Math.min(1,dt*3)}
  else if(e.k==='thief'){const sl=w.spd<1.1&&R.act.Walking;/* slow: he sneaks */w.play(sl?'Walking':'Running',.2);if(sl)R.act.Walking.timeScale=clamp(w.spd/.34,.5,2);else R.act.Running.timeScale=clamp(w.spd/3.2,.6,1.5)}
  else{/* boss: weights move toward the state's mix; Cast and Kneel restart when their state begins */
   /* attacks (game's e.atk / e.ch): the slam's hands reach the floor (1.8 s into its motion) exactly when the wind-up ends,
      then it stays down 0.7 s; the charge crouches head-down slowly, then runs; fury (e.p2) roars once, arms thrown up */
   const A=R.act,ak=!br&&e.atk&&e.atk.k;w.slamT=Math.max(0,(w.slamT||0)-dt);w.roarT=Math.max(0,(w.roarT||0)-dt);
   if(A.Slam){if(ak==='slam'){if(w.ak!=='slam'){w.slam0=Math.max(.2,e.atk.t);A.Slam.reset().play();w.slamT=0}A.Slam.timeScale=0;A.Slam.time=1.8-Math.min(1,Math.max(0,e.atk.t/w.slam0))*1.6}
    else if(w.ak==='slam'&&!br){w.slamT=.7;A.Slam.time=1.8;A.Slam.timeScale=1}}
   if(A.Roar&&e.p2&&!w.roared&&!br){w.roared=1;w.roarT=2.4;A.Roar.reset().play();A.Roar.time=.3;A.Roar.timeScale=1.3}
   w.ak=ak;
   const st=br?'Kneel':e.chn?(A[cap(e.chn.m.anim)]&&e.chn.m.anim!=='Cast'?cap(e.chn.m.anim):'Cast'):ak==='cast'?'Cast':ak==='roar'&&A.Roar?'Roar':A.Slam&&(ak==='slam'||w.slamT>0)?'Slam':A.Charge&&(e.ch>0||ak==='charge')?'Charge':w.roarT>0?'Roar':(e.sum<1.2||(w.cur==='Cast'&&R.act.CastUp.time<R.act.CastUp.getClip().duration-.05))?'Cast':'Walking';
   if(st!==w.cur){if(st==='Cast')R.act.CastUp.reset().play();if(st==='Kneel')R.act.Kneel.reset().play();if(st==='Charge')A.Charge.reset().play();if(st==='Roar'&&w.roarT<=0){A.Roar.reset().play();A.Roar.time=.3;A.Roar.timeScale=1.6}w.cur=st}
   if(st==='Cast'&&e.chn&&R.act.CastUp.time>=R.act.CastUp.getClip().duration-.05)R.act.CastUp.reset().play();
   if(st==='Charge')A.Charge.timeScale=e.ch>0?1.4:.35;
   const goal=st==='Kneel'?{Kneel:1}:st==='Cast'?{WalkLegs:1,CastUp:1}:st==='Walking'?{Walking:1}:{[st]:1},f=Math.min(1,dt*(st==='Slam'||st==='Charge'?12:6));
   for(const n in w.wt){w.wt[n]+=((goal[n]||0)-w.wt[n])*f;R.act[n].setEffectiveWeight(w.wt[n])}
   const ka=R.act.Kneel;{const b=e.b;if(b?.pose)w.bpose=b.pose}if(st==='Kneel'&&w.kneelAt&&ka.time>=w.kneelAt){ka.time=w.kneelAt;ka.paused=true}else ka.paused=false;
   /* stride check: this walk covers about 1.2 game units a second at full speed */
   R.act.Walking.timeScale=R.act.WalkLegs.timeScale=clamp(w.spd/(w.walk||1.2),.3,1.6)}
  /* take back last frame's flinch: the mixer only rewrites a bone when its motion changes */if(w.fqOn){R.bone.Spine.quaternion.copy(w.fq);w.fqOn=0}
  /* somebody who only stands and waits (starting screen, opening film): one moment of the walk, held, breathing a little */if(e.still!=null)for(const n of['Walking','WalkLegs','Running']){const a=R.act[n];if(a){a.timeScale=0;a.time=Math.max(0,e.still+.022*Math.sin((o.t||0)*1.3+(e.ph0||(e.ph0=e.r+e.x))))*a.getClip().duration}}
  R.mixer.update(dt);if(e.k==='wick'&&R.bone.Belly){const B=R.bone,T1=R.act.Drink,q=w.cur==='Drink'?T1.time/T1.getClip().duration*18.85:0,g=(d,a)=>w.cur==='Drink'?1+a*Math.max(0,Math.sin(q-d))**2:1;
   w.sw=(w.sw||0)+((w.cur==='Drink'?1:0)-(w.sw||0))*Math.min(1,dt*6);const n=g(1.1,.3*w.sw);B.Neck2.scale.set(n,n,1);B.Maw.scale.set(1/n,1/n,1);const f=(1+.16*(w.full||0))*g(2.6,.06*w.sw)*(1+.012*Math.sin((o.t||0)*2.2+(e.ph||0)*.01));B.Belly.scale.setScalar(f);
   if(w.belly){v.updateMatrixWorld(true);B.Belly.getWorldPosition(w.belly.position);v.worldToLocal(w.belly.position);w.belly.position.z+=.36}}if(w.df?.pose)try{w.df.pose(v,e,o,w)}catch(x){if(!w.df.bad){w.df.bad=1;console.error('pose error',x)}}if(w.bpose)try{w.bpose(v,e,o,w)}catch(x){if(!w.bpose.bad){w.bpose.bad=1;console.error('pose error',x)}}
  /* the thief runs with the stolen lamp (the game's w.carry) hanging from its right hand */
  if(w.hand&&w.carry){v.updateMatrixWorld(true);R.bone.RightHand.getWorldPosition(w.hand);v.worldToLocal(w.hand);
   if(w.carry!==w.top?.c){w.carry.rotation.set(0,0,0);w.carry.position.set(0,0,0);v.updateMatrixWorld(true);const b=new T.Box3().setFromObject(w.carry);w.top={c:w.carry,h:(b.max.y-v.getWorldPosition(new T.Vector3()).y)/v.scale.y}}
   w.carry.position.set(w.hand.x,Math.max(.04,w.hand.y-w.top.h*.92),w.hand.z+.05);w.carry.rotation.set(0,0,Math.sin(o.t*9)*.15)}
  
  /* the staff stays upright in the right hand: leaning forward a little, more while casting or kneeling */
  if(w.st&&w.boss==='snuffer'){v.updateMatrixWorld(true);R.bone.RightHand.getWorldPosition(w.hand);R.bone.RightForeArm.getWorldPosition(w.arm);v.worldToLocal(w.hand);v.worldToLocal(w.arm);const fw=w.hand.clone().sub(w.arm),L=fw.length()||1;
   /* grip point: past the wrist, inside the closed fist */
   w.st.position.copy(w.hand).addScaledVector(fw,.42/L*R.root.scale.x*.35);const lean=br?.3:w.cur==='Cast'||w.cur==='Slam'?.25:w.cur==='Charge'?.6:.1,side=clamp(-fw.x/L*.5,-.35,.35);w.lean=(w.lean??lean)+(lean-(w.lean??lean))*Math.min(1,dt*5);w.side=(w.side??side)+(side-(w.side??side))*Math.min(1,dt*8);w.st.rotation.set(w.lean,0,w.side)}
  /* a short flinch on a hit, laid over whatever motion is playing */
  if(w.fl>0&&R.bone.Spine){(w.fq=w.fq||new T.Quaternion()).copy(R.bone.Spine.quaternion);w.fqOn=1;R.bone.Spine.rotateX(-w.fl*.25)}}
 const cap=n=>n?n[0].toUpperCase()+n.slice(1).toLowerCase():'';
 const clamp01=x=>x<0?0:x>1?1:x,clamp=(x,a,b)=>x<a?a:x>b?b:x;
 /* arena pieces */
 function column(R,ht){const S=still('column'),bb=geo('column').boundingBox,me=S.me;me.scale.set(R*2.2/(bb.max.x-bb.min.x),ht/(bb.max.y-bb.min.y),R*2.2/(bb.max.z-bb.min.z));me.position.y=-bb.min.y*me.scale.y;return me}
 function wall(len,ht=1.4){const S=still('wall'),bb=geo('wall').boundingBox,me=S.me,s=ht/(bb.max.y-bb.min.y);me.scale.set(len/(bb.max.x-bb.min.x),s,s);me.position.y=-bb.min.y*s;return me}
 /* the treasure chest: the lid is every triangle above the seam, hung from a hinge at the back of that seam */
 function chest(){if(!M.chest)return null;const G=geo('chest'),bb=G.boundingBox,p=G.attributes.position,ix=G.index.array,seam=bb.min.y+(bb.max.y-bb.min.y)*.545,lo=[],hi=[];
  for(let i=0;i<ix.length;i+=3){const y=(p.getY(ix[i])+p.getY(ix[i+1])+p.getY(ix[i+2]))/3;(y>seam?hi:lo).push(ix[i],ix[i+1],ix[i+2])}
  const part=a=>{const q=new T.BufferGeometry();for(const n of['position','normal','uv'])q.setAttribute(n,G.attributes[n]);q.setIndex(a);return q},m=stdMat('chest',M.chest),s=.9/(bb.max.x-bb.min.x);
  m.side=T.DoubleSide;const g=new T.Group(),body=new T.Mesh(part(lo),m),lidM=new T.Mesh(part(hi),m),lid=new T.Group();body.castShadow=lidM.castShadow=true;body.receiveShadow=true;
  body.scale.setScalar(s);body.position.y=-bb.min.y*s;lid.position.set(0,(seam-bb.min.y)*s,bb.min.z*s);lidM.scale.setScalar(s);lidM.position.set(0,-seam*s,-bb.min.z*s);lid.add(lidM);g.add(body,lid);g.lid=lid;g.mats=[m];return g}
 /* any still model by name: one standing on the floor, or many drawn at once (places in game pixels) */
 function prop(k,h){if(!M[k])return null;const S=still(k),bb=geo(k).boundingBox,s=h/(bb.max.y-bb.min.y),g=new T.Group();S.me.scale.setScalar(s);S.me.position.y=-bb.min.y*s;g.add(S.me);g.me=S.me;return g}
 const im={};function inst(k,list,shadow){const G=geo(k),bb=G.boundingBox,mt=im[k]||(im[k]=stdMat(k,M[k])),me=new T.InstancedMesh(G,mt,list.length),q=new T.Object3D(),H=bb.max.y-bb.min.y,Wd=bb.max.x-bb.min.x;
  list.forEach((o,i)=>{const s=o.h/H,sx=o.R?o.R*2.2/Wd:o.L?o.L/Wd:s,sz=o.R?o.R*2.2/(bb.max.z-bb.min.z):s;q.position.set(o.x/40,-bb.min.y*s+(o.lift||0),o.y/40);q.rotation.set(0,o.ry||0,0);q.scale.set(sx,s,sz);q.updateMatrix();me.setMatrixAt(i,q.matrix)});
  me.frustumCulled=false;me.castShadow=!!shadow;me.receiveShadow=true;return me}
 /* leaving a zone: give its pictures back to the graphics card. They load again by themselves if needed */
 function free(names){for(const k of names){const m=M[k];if(!m)continue;for(const t of[m._t,m._nmap,m._emap,texs[k]])t?.dispose?.();m._g?.dispose?.();geos[k]?.dispose?.();im[k]?.dispose?.()}}
 function floor(w,d,tile=4,fk='floor'){/* one instanced mesh of floor tiles, each turned a random quarter so the cracks don't repeat */
  const g=geo(fk),bb=g.boundingBox,nx=Math.ceil(w/tile),nz=Math.ceil(d/tile),m=stdMat(fk,M[fk]),out=new T.Group(),N=10,q=new T.Object3D(),s=tile/(bb.max.x-bb.min.x);
  /* in blocks of 10 by 10 tiles, so the graphics card skips the blocks that are off screen */
  for(let A=0;A<nx;A+=N)for(let B=0;B<nz;B+=N){const x1=Math.min(nx,A+N),z1=Math.min(nz,B+N),g2=new T.BufferGeometry();g2.index=g.index;for(const n in g.attributes)g2.setAttribute(n,g.attributes[n]);g2.boundingBox=bb;g2.boundingSphere=new T.Sphere(new T.Vector3((A+x1)/2*tile,0,(B+z1)/2*tile),Math.hypot(x1-A,z1-B)*tile/2+1);
   const me=new T.InstancedMesh(g2,m,(x1-A)*(z1-B));let i=0;for(let a=A;a<x1;a++)for(let b=B;b<z1;b++){q.position.set((a+.5)*tile,-bb.max.y*s*.6,(b+.5)*tile);q.rotation.set(0,((a*7+b*13)%4)*Math.PI/2,0);q.scale.set(s*1.03,s*.6,s*1.03);q.updateMatrix();me.setMatrixAt(i++,q.matrix)}
   me.receiveShadow=true;me.frustumCulled=true;out.add(me)}
  return out}
 return{make,pose,column,wall,floor,staff,chest,define,prop,inst,free}}
