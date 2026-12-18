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
 const geo=k=>{if(!geos[k]){const m=M[k],g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(buf(m.pos)),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(buf(m.nor)),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(buf(m.uv)),2));g.setIndex(new T.BufferAttribute(new Uint16Array(buf(m.idx)),1));g.computeBoundingBox();geos[k]=g}return geos[k]};
 const stdMat=(k,m)=>{const t=tex(k,m);return new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:new T.Color(.16,.16,.16),roughness:.8,metalness:0})};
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
 const BOSS={abbot:4.2,kiln:4,bellringer:4.2,organist:4.6,cantor:4.8},bossOf=x=>{const n=((x&&(x.b||x).n)||'').toLowerCase();return Object.keys(BOSS).find(b=>n.includes(b)&&M[b])};
 const H={shade:1.35,spit:2.3,moth:1.7,husk:2.1,boss:4.4,wick:1.35,knight:2.1,thief:1.6},key={shade:'shade',spit:'spitter',moth:'moth',husk:'husk',boss:'snuffer',wick:'wick',knight:'knight',thief:'thief'};
 /* a small candle flame: a glow card that always faces the camera */
 let flameTex;const flame=()=>{if(!flameTex){const c=document.createElement('canvas');c.width=32;c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(16,40,1,16,36,26);g.addColorStop(0,'rgba(255,250,220,1)');g.addColorStop(.3,'rgba(255,200,100,.9)');g.addColorStop(1,'rgba(255,120,30,0)');x.fillStyle=g;x.fillRect(0,0,32,64);flameTex=new T.CanvasTexture(c)}
  const s=new T.Sprite(new T.SpriteMaterial({map:flameTex,color:'#ffd08a',transparent:true,depthWrite:false,blending:T.AdditiveBlending}));return s};
 /* the Tallow Knight's tower shield: a slab of pale wax with a rim and drips (game units) */
 function shield(){const g=new T.Group(),wax=new T.MeshStandardMaterial({color:'#8a7650',roughness:.75,emissive:'#0e0a05'}),rim=new T.MeshStandardMaterial({color:'#7a6440',roughness:.7,emissive:'#0c0804'});
  const slab=new T.Mesh(new T.BoxGeometry(.95,1.35,.12,1,1,1),wax);const top=new T.Mesh(new T.CylinderGeometry(.475,.475,.12,16,1,false,-Math.PI/2,Math.PI),wax);top.rotation.x=Math.PI/2;top.position.y=.675;
  const band=new T.Mesh(new T.BoxGeometry(1.01,.1,.16),rim);band.position.y=.2;const boss=new T.Mesh(new T.SphereGeometry(.12,12,8),rim);boss.position.set(0,.45,.08);boss.scale.z=.6;g.add(slab,top,band,boss);
  for(const[x,l]of[[-.36,.22],[-.12,.34],[.15,.18],[.33,.28]]){const d=new T.Mesh(new T.CylinderGeometry(.035,.028,l,6),wax);d.position.set(x,-.675-l/2+.03,.05);const b=new T.Mesh(new T.SphereGeometry(.045,8,6),wax);b.position.set(x,-.675-l+.03,.05);g.add(d,b)}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.mats=[wax,rim];return g}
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
 function make(k,e){const bn=k==='boss'?bossOf(e):null,name=bn||key[k];if(!name||!M[name])return null;const g=new T.Group(),u=g.u={k,fk:true,paint:[],eyes:new T.Object3D(),mats:[]};
  if(k==='husk'||k==='boss'||k==='knight'||k==='thief'){const R=loadRig(T,M[name],bn?BOSS[bn]:H[k]);R.mat.emissiveMap=R.mat.map;R.mat.emissive=new T.Color(.16,.16,.16);u.R=R;u.mats.push(R.mat);g.add(R.root);
   if(R.act.Punch_Forward_with_Both_Fists)R.act.Punch=R.act.Punch_Forward_with_Both_Fists;
   u.cur=null;u.play=(n,f=.25,once)=>{if(u.cur===n)return;const a=R.act[n];a.reset();a.setLoop(once?T.LoopOnce:T.LoopRepeat);a.clampWhenFinished=!!once;a.fadeIn(f).play();if(u.cur)R.act[u.cur].fadeOut(f);u.cur=n};u.play(k==='thief'?'Running':'Walking',0);
   if(k==='knight'){/* the game shows u.shield while the armor holds and hides it once it melts */
    u.shield=shield();u.shield.scale.setScalar(.75);u.shield.position.set(.42,1.05,.62);u.shield.rotation.y=.3;g.add(u.shield);u.mats.push(...u.shield.mats);
    /* a flame on each candle of the crown, riding the neck bone so they move with the body */
    R.root.updateMatrixWorld(true);const nb=R.bone.Neck||R.bone.Spine2,s=R.root.scale.x;u.crown=tips(R).map(p=>{const f=flame();p.applyMatrix4(R.skin.matrixWorld);nb.worldToLocal(p);f.position.copy(p);f.position.y+=.07/s;f.scale.set(.13/s,.22/s,1);nb.add(f);return f})}
   if(k==='thief'){u.hand=new T.Vector3();u.top=null}
   if(k==='boss'){u.boss=name;if(name==='snuffer'){const st=staff();st.scale.setScalar(R.root.scale.x);g.add(st);u.st=st;u.hand=new T.Vector3();u.arm=new T.Vector3();u.mats.push(...st.mats)}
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
 const pale=new T.Color('#cfc6dc'),white=new T.Color(1,1,1),dim=new T.Color(.16,.16,.16),tmp=new T.Color();
 function pose(v,e,o){const w=v.u,dt=o.dt,br=o.br;
  /* a hit flashes the body white, a broken foe goes pale */
  const hit=e.hit>0?1:0;w.fl=Math.max(hit,(w.fl||0)-dt*8);
  for(const m of w.mats){if(!m.map){m.emissiveIntensity=1+w.fl*2;continue}m.color.copy(br?pale:white);m.emissive.copy(tmp.copy(dim).lerp(white,w.fl*.85+(br?.12:0)))}
  const x=v.position.x,z=v.position.z,sp=w.px==null?0:Math.hypot(x-w.px,z-w.pz)/Math.max(dt,1e-3);w.px=x;w.pz=z;w.spd=(w.spd||0)+(sp-(w.spd||0))*Math.min(1,dt*6);
  if(w.S){const S=w.S;S.u.uT.value=o.t+(e.ph||0);
   if(e.k==='moth'){w.body.position.y=1.1+o.bob*.16;S.u.uF.value=Math.sin(e.ph*3.2)*.75+.15;w.body.rotation.x=.12}
   else if(e.k==='wick'){/* floats; each gulp from a lamp swells the belly and tips the mouth down */
    const ate=(e.eat||0)>(w.ate??(e.eat||0))+1e-4;w.ate=e.eat||0;w.gulp=(w.gulp||0)+((ate?1:0)-(w.gulp||0))*Math.min(1,dt*5);const gp=w.gulp*(.5+.5*Math.sin(o.t*9));
    w.body.position.y=.3+o.bob*.1;w.body.rotation.z=o.bob*.05;w.body.rotation.x=w.gulp*.3;w.body.scale.set(1+gp*.07,1-gp*.04,1+gp*.07);
    if(w.belly)w.belly.position.set(0,w.body.position.y+H.wick*.42,H.wick*.36)}
   else{w.body.position.y=e.k==='shade'?.25+o.bob*.1:.1+o.bob*.07;w.body.rotation.z=o.bob*.05;
    /* the Spitter rears back as it spits (cd jumps to 2.3 on each shot) */
    if(e.k==='spit'){const q=clamp01((e.cd-2.05)/.25);w.body.rotation.x=-Math.sin(q*Math.PI)*.25;w.body.scale.set(1+q*.06,1-q*.05,1+q*.06)}}
   return}
  const R=w.R,P=o.p,pd=Math.hypot(P.x-e.x,P.y-e.y);
  if(e.k==='husk'){if(br)w.play('Running',.2);else if(pd<e.r+(P.r||14)+30)w.play('Punch',.15);else w.play('Walking',.3);
   R.act.Walking.timeScale=clamp(w.spd/1.2,.4,1.6);R.act.Running.timeScale=1.1}
  else if(e.k==='knight'){if(br)w.play('Running',.2);else if(pd<e.r*(e.sz||1)+(P.r||14)+30)w.play('Punch',.15);else w.play('Walking',.3);
   R.act.Walking.timeScale=clamp(w.spd/1.1,.4,1.5);R.act.Punch.timeScale=1.3;
   w.crown.forEach((f,i)=>{const q=.85+.25*Math.sin(o.t*13+i*2.1)+.1*Math.sin(o.t*29+i);f.scale.y=f.scale.x*1.7*q;f.material.opacity=br?.3:1})}
  else if(e.k==='thief'){w.play('Running',.2);R.act.Running.timeScale=clamp(w.spd/3.2,.6,1.5)}
  else{/* boss: weights move toward the state's mix; Cast and Kneel restart when their state begins */
   /* attacks (game's e.atk / e.ch): the slam's hands reach the floor (1.8 s into its motion) exactly when the wind-up ends,
      then it stays down 0.7 s; the charge crouches head-down slowly, then runs; fury (e.p2) roars once, arms thrown up */
   const A=R.act,ak=!br&&e.atk&&e.atk.k;w.slamT=Math.max(0,(w.slamT||0)-dt);w.roarT=Math.max(0,(w.roarT||0)-dt);
   if(A.Slam){if(ak==='slam'){if(w.ak!=='slam'){w.slam0=Math.max(.2,e.atk.t);A.Slam.reset().play();w.slamT=0}A.Slam.timeScale=0;A.Slam.time=1.8-Math.min(1,Math.max(0,e.atk.t/w.slam0))*1.6}
    else if(w.ak==='slam'&&!br){w.slamT=.7;A.Slam.time=1.8;A.Slam.timeScale=1}}
   if(A.Roar&&e.p2&&!w.roared&&!br){w.roared=1;w.roarT=2.4;A.Roar.reset().play();A.Roar.time=.3;A.Roar.timeScale=1.3}
   w.ak=ak;
   const st=br?'Kneel':A.Slam&&(ak==='slam'||w.slamT>0)?'Slam':A.Charge&&(e.ch>0||ak==='charge')?'Charge':w.roarT>0?'Roar':(e.sum<1.2||(w.cur==='Cast'&&R.act.CastUp.time<R.act.CastUp.getClip().duration-.05))?'Cast':'Walking';
   if(st!==w.cur){if(st==='Cast')R.act.CastUp.reset().play();if(st==='Kneel')R.act.Kneel.reset().play();if(st==='Charge')A.Charge.reset().play();w.cur=st}
   if(st==='Charge')A.Charge.timeScale=e.ch>0?1.4:.35;
   const goal=st==='Kneel'?{Kneel:1}:st==='Cast'?{WalkLegs:1,CastUp:1}:st==='Walking'?{Walking:1}:{[st]:1},f=Math.min(1,dt*(st==='Slam'||st==='Charge'?12:6));
   for(const n in w.wt){w.wt[n]+=((goal[n]||0)-w.wt[n])*f;R.act[n].setEffectiveWeight(w.wt[n])}
   const ka=R.act.Kneel;if(st==='Kneel'&&w.kneelAt&&ka.time>=w.kneelAt){ka.time=w.kneelAt;ka.paused=true}else ka.paused=false;
   /* stride check: this walk covers about 1.2 game units a second at full speed */
   R.act.Walking.timeScale=R.act.WalkLegs.timeScale=clamp(w.spd/1.2,.3,1.4)}
  R.mixer.update(dt);
  /* the thief runs with the stolen lamp (the game's w.carry) hanging from its right hand */
  if(w.hand&&w.carry){v.updateMatrixWorld(true);R.bone.RightHand.getWorldPosition(w.hand);v.worldToLocal(w.hand);
   if(w.carry!==w.top?.c){w.carry.rotation.set(0,0,0);w.carry.position.set(0,0,0);v.updateMatrixWorld(true);const b=new T.Box3().setFromObject(w.carry);w.top={c:w.carry,h:(b.max.y-v.getWorldPosition(new T.Vector3()).y)/v.scale.y}}
   w.carry.position.set(w.hand.x,w.hand.y-w.top.h*.92,w.hand.z+.05);w.carry.rotation.set(0,0,Math.sin(o.t*9)*.15)}
  if(w.shield){/* the shield rides with the stride */w.shield.position.y=.95+Math.abs(Math.sin(o.t*4))*.04*clamp(w.spd,0,1);w.shield.rotation.x=-.05}
  /* the staff stays upright in the right hand: leaning forward a little, more while casting or kneeling */
  if(w.st&&w.boss==='snuffer'){v.updateMatrixWorld(true);R.bone.RightHand.getWorldPosition(w.hand);R.bone.RightForeArm.getWorldPosition(w.arm);v.worldToLocal(w.hand);v.worldToLocal(w.arm);const fw=w.hand.clone().sub(w.arm),L=fw.length()||1;
   /* grip point: past the wrist, inside the closed fist */
   w.st.position.copy(w.hand).addScaledVector(fw,.42/L*R.root.scale.x*.35);const lean=br?.3:w.cur==='Cast'||w.cur==='Slam'?.25:w.cur==='Charge'?.6:.1,side=clamp(-fw.x/L*.5,-.35,.35);w.lean=(w.lean??lean)+(lean-(w.lean??lean))*Math.min(1,dt*5);w.side=(w.side??side)+(side-(w.side??side))*Math.min(1,dt*8);w.st.rotation.set(w.lean,0,w.side)}
  /* a short flinch on a hit, laid over whatever motion is playing */
  if(w.fl>0&&R.bone.Spine)R.bone.Spine.rotateX(-w.fl*.25)}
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
 function floor(w,d,tile=4){/* one instanced mesh of floor tiles, each turned a random quarter so the cracks don't repeat */
  const g=geo('floor'),bb=g.boundingBox,nx=Math.ceil(w/tile),nz=Math.ceil(d/tile),m=stdMat('floor',M.floor),me=new T.InstancedMesh(g,m,nx*nz),q=new T.Object3D(),s=tile/(bb.max.x-bb.min.x);
  let i=0;for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){q.position.set((a+.5)*tile,-bb.max.y*s*.6,(b+.5)*tile);q.rotation.set(0,((a*7+b*13)%4)*Math.PI/2,0);q.scale.set(s*1.03,s*.6,s*1.03);q.updateMatrix();me.setMatrixAt(i++,q.matrix)}
  me.receiveShadow=true;return me}
 return{make,pose,column,wall,floor,staff,chest}}
