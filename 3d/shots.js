/* The Lamp and the Tithe: projectiles (Model gen chat's file).
   SHOTS.make(T)      -> a Group for one pooled projectile (build once per pool slot).
   SHOTS.pose(g,s,o)  -> each frame, after the game sets g.position: s is the shot ({vx,vy,c,by,...}),
                         o = {bad: true for enemy bolts, t: game time in seconds}.
   Your fire (by:'you'): a white-hot teardrop of flame with a warm glow, sparks and a fading trail.
   Lamp fire (by:'lamp'): the same in the god's color.
   Enemy bolts: a dark thorned seed wrapped in a sick pink-violet glow, with a ragged trail.
   No lights and no per-frame materials: every material is made once and shared, so no shaders rebuild. */
(function(){
 let T=null,R=null;
 const TRAIL=6,SPARKS=4;
 function init(three){if(R)return;T=three;R={};
  const tex=(f)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');f(g);const t=new T.CanvasTexture(c);return t};
  /* soft round glow with a bright middle */
  R.glow=tex(g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.22,'rgba(255,255,255,.75)');q.addColorStop(.5,'rgba(255,255,255,.22)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)});
  /* a four-point star for sparks and the bright heart */
  R.star=tex(g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.15,'rgba(255,255,255,.6)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);
   g.globalCompositeOperation='lighter';for(const[w,h]of[[6,128],[128,6]]){const l=g.createLinearGradient(64-w/2,64-h/2,64+w/2,64+h/2);g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(64,64,w/2,h/2,0,0,Math.PI*2);g.fill()}});
  /* flame teardrop: round head at +z, tapering tail toward -z (the shot flies toward +z) */
  const pts=[];for(let i=0;i<=14;i++){const a=i/14,y=-1+a*1.35,r=a<.72?Math.pow(a/.72,1.6)*.5:Math.sqrt(Math.max(0,1-Math.pow((a-.72)/.28,2)))*.5;pts.push(new T.Vector2(Math.max(r,.001),y))}
  R.drop=new T.LatheGeometry(pts,12);R.drop.rotateX(Math.PI/2);
  R.heart=new T.SphereGeometry(.5,10,8);
  /* a thorned seed for enemy bolts */
  const ico=new T.IcosahedronGeometry(.5,0),p=ico.attributes.position;
  const thorn=new T.ConeGeometry(.12,.55,5);const parts=[new T.IcosahedronGeometry(.42,1)];
  for(let i=0;i<p.count;i+=3){const v=new T.Vector3(p.getX(i),p.getY(i),p.getZ(i)).normalize(),c=thorn.clone();c.translate(0,.55,0);c.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v));parts.push(c)}
  R.seed=merge(parts);
  R.mats={};}
 function merge(gs){let n=0;for(const g of gs)n+=(g.index?g.toNonIndexed():g).attributes.position.count;const pos=new Float32Array(n*3),nor=new Float32Array(n*3);let o=0;
  for(const g0 of gs){const g=g0.index?g0.toNonIndexed():g0;g.computeVertexNormals();pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);o+=g.attributes.position.count}
  const m=new T.BufferGeometry();m.setAttribute('position',new T.BufferAttribute(pos,3));m.setAttribute('normal',new T.BufferAttribute(nor,3));return m}
 /* shared, cached materials: one per color and use */
 function mat(key,make){return R.mats[key]||(R.mats[key]=make())}
 const add=(c,o,map)=>new T.SpriteMaterial({map,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false});
 function look(s,bad){
  const rgb=(s.c||'255,240,200').split(',').map(Number),you=s.by==='you';
  const base=new T.Color(rgb[0]/255,rgb[1]/255,rgb[2]/255);
  const key=(bad?'b':'g')+s.c;
  if(R.mats[key])return R.mats[key];
  let fire,hot,edge;
  if(bad){fire=new T.Color('#ff3d86').lerp(base,.35);hot=new T.Color('#ffd0e4');edge=new T.Color('#5a1a6e')}
  else if(you){fire=new T.Color('#ffb347');hot=new T.Color('#fff6dc');edge=new T.Color('#ff7a2a')}
  else{fire=base.clone();hot=base.clone().lerp(new T.Color(1,1,1),.3);edge=base.clone().multiplyScalar(.8)}
  const L={bad,
   drop:new T.MeshBasicMaterial({color:fire.clone().multiplyScalar(you?1:.92),transparent:true,opacity:.9,depthWrite:false}),
   inner:new T.MeshBasicMaterial({color:hot,transparent:true,opacity:.9,depthWrite:false}),
   seed:bad?new T.MeshStandardMaterial({color:'#1c0c1e',roughness:.45,metalness:.3,emissive:edge,emissiveIntensity:.9}):null,
   glow:add(fire,bad?.6:.45,R.glow),halo:add(edge,.2,R.glow),heart:add(hot,.85,R.star),
   trail:[...Array(TRAIL)].map((_,i)=>add(i<2?hot.clone().lerp(fire,.5):fire.clone().lerp(edge,i/TRAIL),(1-i/TRAIL)*.45,R.glow)),
   spark:add(hot,.9,R.star)};
  return R.mats[key]=L}
 function make(three){init(three);const g=new T.Group();
  const body=new T.Group();g.add(body);/* body turns to face the way the shot flies */
  const drop=new T.Mesh(R.drop,null),inner=new T.Mesh(R.drop,null),seed=new T.Mesh(R.seed,null);
  drop.scale.set(.2,.2,.46);inner.scale.set(.11,.11,.3);inner.position.z=.04;seed.scale.setScalar(.22);body.add(drop,inner,seed);
  const glow=new T.Sprite(),halo=new T.Sprite(),heart=new T.Sprite();glow.scale.setScalar(.95);halo.scale.setScalar(1.9);heart.scale.setScalar(.5);g.add(halo,glow,heart);
  const trail=[...Array(TRAIL)].map(()=>{const sp=new T.Sprite();g.add(sp);return sp});
  const sparks=[...Array(SPARKS)].map(()=>{const sp=new T.Sprite();sp.scale.setScalar(.14);g.add(sp);return sp});
  for(const o of[drop,inner,seed])o.renderOrder=2;
  g.u={body,drop,inner,seed,glow,halo,heart,trail,sparks,key:null,id:Math.random()*100};
  return g}
 function pose(g,s,o){const u=g.u,bad=!!(o&&o.bad),t=(o&&o.t)||0;
  const L=look(s,bad),k=(bad?'b':'g')+s.c;
  if(u.key!==k){u.key=k;u.drop.material=L.drop;u.inner.material=L.inner;u.drop.visible=u.inner.visible=!bad;u.seed.visible=bad;if(bad)u.seed.material=L.seed;
   u.glow.material=L.glow;u.halo.material=L.halo;u.heart.material=L.heart;u.trail.forEach((sp,i)=>sp.material=L.trail[i]);u.sparks.forEach(sp=>sp.material=L.spark)}
  const sp=Math.hypot(s.vx||0,s.vy||0)||1,dx=(s.vx||0)/sp,dz=(s.vy||0)/sp;
  u.body.rotation.y=Math.atan2(dx,dz);
  const ph=t*1+u.id,fl=1+.12*Math.sin(ph*31)+.08*Math.sin(ph*17.3);
  if(bad){u.seed.rotation.x=t*5+u.id;u.seed.rotation.z=t*3.7;u.seed.scale.setScalar(.22*(1+.06*Math.sin(ph*13)))}
  else{u.drop.scale.set(.2*fl,.2*fl,.46*(2-fl));u.inner.scale.set(.11,.11,.3*fl)}
  u.glow.scale.setScalar((bad?1:.8)*fl);u.halo.scale.setScalar(bad?1.9:1.5);u.heart.scale.setScalar((bad?.34:.36)*(1+.15*Math.sin(ph*23)));
  u.heart.material.rotation=bad?-t*2:t*1.5;
  /* trail: glows strung out behind, each a little smaller; enemy trails wobble */
  const len=Math.min(1.3,sp/40*.09);
  u.trail.forEach((q,i)=>{const f=(i+1)/TRAIL,w=bad?Math.sin(ph*9+i*1.7)*.06*f:Math.sin(ph*14+i)*.025*f;
   q.position.set(-dx*len*f+dz*w,(bad?0:.02*f),-dz*len*f-dx*w);q.scale.setScalar((bad?.7:.62)*(1-f*.72))});
  /* sparks: little stars shed around the head and left behind */
  u.sparks.forEach((q,i)=>{const a=ph*3+i*2.4,c=((t*2.5+i*.37+u.id)%1);
   q.position.set(-dx*len*c*.9+Math.cos(a)*.12*(1+c),Math.sin(a*1.3)*.1+c*.12,-dz*len*c*.9+Math.sin(a)*.12*(1+c));q.scale.setScalar(.16*(1-c))})}
 window.SHOTS={make,pose};
})();
