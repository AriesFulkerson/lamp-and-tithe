/* Meshy bodies for the foes and the arena pieces (Model gen chat).
   Needs three.js, rig.js and the packed models in models/ (shade, spitter, moth, husk, snuffer, column, wall, floor).
   const FOES=window.foeKit?foeKit(T):null;
   FOES.make(k)  -> a Group for foe kind k ('shade','spit','moth','husk','boss'), or null when its model is missing.
                    Its .u has fk:true, an empty paint list and a stand-in eyes object, so the old paint/eyes lines do no harm.
   FOES.pose(v,e,o) moves that body each frame. o={dt,t,br,boss,bob,p}: p is the player (pixels), br = broken.
   FOES.column(R,ht), FOES.wall(len), FOES.floor(w,d,tile) build the arena pieces (sizes in game units). */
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
 const H={shade:1.35,spit:2.3,moth:1.7,husk:2.1,boss:4.4},key={shade:'shade',spit:'spitter',moth:'moth',husk:'husk',boss:'snuffer'};
 function staff(){/* the Snuffer's candle-snuffer: a dark pole and a brass bell, made here because thin poles come out poorly from Meshy */
  const g=new T.Group(),brass=new T.MeshStandardMaterial({color:'#c9a04a',metalness:.75,roughness:.35,emissive:'#3a2a10',side:T.DoubleSide}),wood=new T.MeshStandardMaterial({color:'#3b2432',roughness:.7});
  const pole=new T.Mesh(new T.CylinderGeometry(.035,.04,2.6,10),wood);pole.position.y=.25;
  const pts=[[0,0],[.2,0],[.24,.04],[.22,.1],[.15,.22],[.09,.3],[.06,.36],[.045,.44],[0,.46]].map(a=>new T.Vector2(a[0],a[1]));
  const bell=new T.Mesh(new T.LatheGeometry(pts,18),brass);bell.position.y=1.3;
  const band=new T.Mesh(new T.TorusGeometry(.05,.015,8,16),brass);band.rotation.x=Math.PI/2;band.position.y=1.05;
  const cap=new T.Mesh(new T.SphereGeometry(.06,10,8),brass);cap.position.y=-1.07;
  for(const o of[pole,bell,band,cap]){o.castShadow=true;g.add(o)}g.mats=[brass,wood];return g}
 function make(k){const name=key[k];if(!name||!M[name])return null;const g=new T.Group(),u=g.u={k,fk:true,paint:[],eyes:new T.Object3D(),mats:[]};
  if(k==='husk'||k==='boss'){const R=loadRig(T,M[name],H[k]);R.mat.emissiveMap=R.mat.map;R.mat.emissive=new T.Color(.16,.16,.16);u.R=R;u.mats.push(R.mat);g.add(R.root);
   u.cur=null;u.play=(n,f=.25,once)=>{if(u.cur===n)return;const a=R.act[n];a.reset();a.setLoop(once?T.LoopOnce:T.LoopRepeat);a.clampWhenFinished=!!once;a.fadeIn(f).play();if(u.cur)R.act[u.cur].fadeOut(f);u.cur=n};u.play('Walking',0);
   if(k==='boss'){const st=staff();st.scale.setScalar(R.root.scale.x);g.add(st);u.st=st;u.hand=new T.Vector3();u.arm=new T.Vector3();
    /* legs and hips walk while the arms cast, so it never glides with stiff legs */
    const leg=n=>/^(Hips|(Left|Right)(UpLeg|Leg|Foot|ToeBase))\./.test(n),sub=(name,c,f)=>{const k=new T.AnimationClip(name,c.duration,c.tracks.filter(x=>f(x.name)));R.act[name]=R.mixer.clipAction(k);return R.act[name]};
    sub('WalkLegs',R.clips.Walking,leg);sub('CastUp',R.clips.Cast,n=>!leg(n));R.act.CastUp.setLoop(T.LoopOnce);R.act.CastUp.clampWhenFinished=true;R.act.Kneel.setLoop(T.LoopOnce);R.act.Kneel.clampWhenFinished=true;
    for(const n of['Walking','WalkLegs','CastUp','Kneel']){R.act[n].play();R.act[n].setEffectiveWeight(n==='Walking'?1:0)}u.wt={Walking:1,WalkLegs:0,CastUp:0,Kneel:0};u.cur='Walking';u.mats.push(...st.mats);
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
   else{w.body.position.y=e.k==='shade'?.25+o.bob*.1:.1+o.bob*.07;w.body.rotation.z=o.bob*.05;
    /* the Spitter rears back as it spits (cd jumps to 2.3 on each shot) */
    if(e.k==='spit'){const q=clamp01((e.cd-2.05)/.25);w.body.rotation.x=-Math.sin(q*Math.PI)*.25;w.body.scale.set(1+q*.06,1-q*.05,1+q*.06)}}
   return}
  const R=w.R,P=o.p,pd=Math.hypot(P.x-e.x,P.y-e.y);
  if(e.k==='husk'){if(br)w.play('Running',.2);else if(pd<e.r+(P.r||14)+30)w.play('Punch',.15);else w.play('Walking',.3);
   R.act.Walking.timeScale=clamp(w.spd/1.2,.4,1.6);R.act.Running.timeScale=1.1}
  else{/* boss: weights move toward the state's mix; Cast and Kneel restart when their state begins */
   const st=br?'Kneel':(e.sum<1.2||(w.cur==='Cast'&&R.act.CastUp.time<R.act.CastUp.getClip().duration-.05))?'Cast':'Walking';
   if(st!==w.cur){if(st==='Cast')R.act.CastUp.reset().play();if(st==='Kneel')R.act.Kneel.reset().play();w.cur=st}
   const goal=st==='Kneel'?{Kneel:1}:st==='Cast'?{WalkLegs:1,CastUp:1}:{Walking:1},f=Math.min(1,dt*6);
   for(const n in w.wt){w.wt[n]+=((goal[n]||0)-w.wt[n])*f;R.act[n].setEffectiveWeight(w.wt[n])}
   const ka=R.act.Kneel;if(st==='Kneel'&&w.kneelAt&&ka.time>=w.kneelAt){ka.time=w.kneelAt;ka.paused=true}else ka.paused=false;
   /* stride check: this walk covers about 1.2 game units a second at full speed */
   R.act.Walking.timeScale=R.act.WalkLegs.timeScale=clamp(w.spd/1.2,.3,1.4)}
  R.mixer.update(dt);
  /* the staff stays upright in the right hand: leaning forward a little, more while casting or kneeling */
  if(w.st){v.updateMatrixWorld(true);R.bone.RightHand.getWorldPosition(w.hand);R.bone.RightForeArm.getWorldPosition(w.arm);v.worldToLocal(w.hand);v.worldToLocal(w.arm);const fw=w.hand.clone().sub(w.arm),L=fw.length()||1;
   /* grip point: past the wrist, inside the closed fist */
   w.st.position.copy(w.hand).addScaledVector(fw,.42/L*R.root.scale.x*.35);const lean=br?.3:w.cur==='Cast'?.25:.1,side=clamp(-fw.x/L*.5,-.35,.35);w.lean=(w.lean??lean)+(lean-(w.lean??lean))*Math.min(1,dt*5);w.side=(w.side??side)+(side-(w.side??side))*Math.min(1,dt*8);w.st.rotation.set(w.lean,0,w.side)}
  /* a short flinch on a hit, laid over whatever motion is playing */
  if(w.fl>0&&R.bone.Spine)R.bone.Spine.rotateX(-w.fl*.25)}
 const clamp01=x=>x<0?0:x>1?1:x,clamp=(x,a,b)=>x<a?a:x>b?b:x;
 /* arena pieces */
 function column(R,ht){const S=still('column'),bb=geo('column').boundingBox,me=S.me;me.scale.set(R*2.2/(bb.max.x-bb.min.x),ht/(bb.max.y-bb.min.y),R*2.2/(bb.max.z-bb.min.z));me.position.y=-bb.min.y*me.scale.y;return me}
 function wall(len,ht=1.4){const S=still('wall'),bb=geo('wall').boundingBox,me=S.me,s=ht/(bb.max.y-bb.min.y);me.scale.set(len/(bb.max.x-bb.min.x),s,s);me.position.y=-bb.min.y*s;return me}
 function floor(w,d,tile=4){/* one instanced mesh of floor tiles, each turned a random quarter so the cracks don't repeat */
  const g=geo('floor'),bb=g.boundingBox,nx=Math.ceil(w/tile),nz=Math.ceil(d/tile),m=stdMat('floor',M.floor),me=new T.InstancedMesh(g,m,nx*nz),q=new T.Object3D(),s=tile/(bb.max.x-bb.min.x);
  let i=0;for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){q.position.set((a+.5)*tile,-bb.max.y*s*.6,(b+.5)*tile);q.rotation.set(0,((a*7+b*13)%4)*Math.PI/2,0);q.scale.set(s*1.03,s*.6,s*1.03);q.updateMatrix();me.setMatrixAt(i++,q.matrix)}
  me.receiveShadow=true;return me}
 return{make,pose,column,wall,floor,staff}}
