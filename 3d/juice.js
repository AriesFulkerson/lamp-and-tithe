/* The Lamp and the Tithe: attack feedback (dev chat's file). Everything you see when a blow is thrown, lands, breaks or kills.
   The rules never read anything from here, so removing this file only removes looks.
     J.muzzle(x,y,h,ang,color)      a shot leaves the staff (or a lamp)
     J.swipe(x,y,ang)               a close-range blow
     J.hit(e,damage,by,color)       an enemy was hurt        (J.dir = direction of the blow, or null)
     J.wall(x,y,ang) J.block(x,y,ang)  a shot hit stone / was stopped by armor
     J.kneel(e) J.kill(e) J.spare(e)
     J.hurt(damage,source)          you were hurt
     J.tick(dt) J.draw(dt) J.flinch(view,e,dt) J.dying(dt,views) J.over(X,at,W,H,dt)
     J.stop                         seconds of slow time still owed (a big blow holds the moment)
   All sparks share five instanced meshes: five draw calls however busy it gets, no lights, no new shaders in play. */
window.juiceKit=function({T,U,scene,eye,calm,coarse,now}){
 const TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),half=coarse?.5:1;
 const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f(g);return new T.CanvasTexture(c)};
 const rad=(g,x,y,r,st)=>{const q=g.createRadialGradient(x,y,0,x,y,r);for(const[a,c]of st)q.addColorStop(a,`rgba(255,255,255,${c})`);g.fillStyle=q;g.fillRect(0,0,g.canvas.width,g.canvas.height)};
 const TX={
  glow:tex(64,64,g=>rad(g,32,32,32,[[0,1],[.3,.6],[.65,.15],[1,0]])),
  /* a ragged burst: uneven rays round a hot middle */
  star:tex(128,128,g=>{rad(g,64,64,40,[[0,1],[.35,.7],[1,0]]);g.globalCompositeOperation='lighter';const L=[62,34,50,28,60,38,46,30,56,26];L.forEach((l,i)=>{const a=i/L.length*TAU+.2*(i%3);g.save();g.translate(64,64);g.rotate(a);const q=g.createLinearGradient(0,0,l,0);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.moveTo(0,-7);g.lineTo(l,0);g.lineTo(0,7);g.fill();g.restore()})}),
  streak:tex(64,16,g=>{const q=g.createLinearGradient(0,0,64,0);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.75,'rgba(255,255,255,.9)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.moveTo(0,8);g.quadraticCurveTo(50,0,64,8);g.quadraticCurveTo(50,16,0,8);g.fill()}),
  /* a crescent, thick in the middle, for claws and close blows: it opens toward +x */
  arc:tex(128,128,g=>{for(let i=0;i<46;i++){const k=i/45,a=-1.15+2.3*k,w=Math.sin(k*Math.PI);g.strokeStyle=`rgba(255,255,255,${.25+.75*k})`;g.lineWidth=2+15*w;g.beginPath();g.arc(56,64,52-w*7,a,a+.075);g.stroke()}})};
 /* dark soot: the only layer that darkens, so a burst also reads on a bright floor */
 TX.soot=tex(64,64,g=>{for(const[x,y,q]of[[32,32,26],[22,26,17],[42,28,16],[30,42,17],[41,40,14]])rad(g,x,y,q,[[0,.55],[.6,.35],[1,0]])});
 const CAP={soot:90,glow:160,star:64,streak:320,arc:24},M={},P={soot:[],glow:[],star:[],streak:[],arc:[]},geo=new T.PlaneGeometry(1,1);
 for(const k in TX){const m=M[k]=new T.InstancedMesh(geo,new T.MeshBasicMaterial({map:TX[k],transparent:true,depthWrite:false,blending:k==='soot'?T.NormalBlending:T.AdditiveBlending,side:T.DoubleSide,fog:false,toneMapped:false}),CAP[k]);m.frustumCulled=false;m.renderOrder=k==='soot'?3:4;m.setColorAt(0,new T.Color(0,0,0));m.setMatrixAt(0,new T.Matrix4().makeScale(0,0,0));m.count=1;scene.add(m)}
 const cc={},col=c=>cc[c]||(cc[c]=new T.Color(/^\d/.test(c)?`rgb(${c})`:c));
 /* one spark. x,y,vx,vy in the game's flat units, h and vh in 3D units; s0..s1 size over its life; len stretches it; flat lays it on the floor */
 function put(k,o){const L=P[k];if(L.length>=CAP[k])L.shift();o.T=o.t;o.c=col(o.c);o.g=o.g||0;o.vx=o.vx||0;o.vy=o.vy||0;o.vh=o.vh||0;o.roll=o.roll??rnd(0,TAU);o.a=o.a??1;o.n=o.n??(o.h<.2&&o.flat?0:.9);/* n: how far toward the camera it is drawn, so the body it hits does not hide it */L.push(o)}
 function spray(x,y,h,ang,wide,n,c,sp,o={}){n=Math.ceil(n*half);for(let i=0;i<n;i++){const a=ang==null?rnd(0,TAU):ang+rnd(-wide,wide),v=rnd(.35,1)*sp;put('streak',{x,y,h:h+rnd(-.1,.1),vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(.4,3.2)*(o.up||1),g:8,drag:3,s0:rnd(.09,.16)*(o.s||1),s1:.03,len:.095,t:rnd(.18,.42)*(o.t||1),c})}}
 function soot(x,y,h,a,n,z){for(let i=0;i<Math.ceil(n*half);i++){const b=a==null?rnd(0,TAU):a+rnd(-.7,.7),v=rnd(30,120);put('soot',{x:x+Math.cos(b)*6,y:y+Math.sin(b)*6,h:h+rnd(-.1,.25),vx:Math.cos(b)*v,vy:Math.sin(b)*v,vh:rnd(.3,1.1),drag:4,s0:z*rnd(.9,1.4),s1:0,t:rnd(.3,.6),c:'#1d0b14',n:.5})}}
 const HOT='#fff3d2',J={dir:null,stop:0,nums:[],nOn:true,red:0,from:null};
 const big=e=>e.k==='boss',tall=e=>big(e)?2.1:clamp((e.r||14)/14,.7,2)*(e.sz>1.3?1.15:.85);

 J.muzzle=(x,y,h,ang,c)=>{put('star',{x,y,h,s0:1.15,s1:.4,t:.1,c:HOT});put('glow',{x:x+Math.cos(ang)*8,y:y+Math.sin(ang)*8,h,s0:.9,s1:.5,t:.13,c,a:.8});spray(x,y,h,ang,.5,4,c,330,{up:.4,t:.7})};
 J.swipe=(x,y,ang)=>{J.near=now().S.t;for(const[r,c,t,a]of[[3.5,'#ff6a1a',.26,1],[3,HOT,.18,1]])put('arc',{x:x+Math.cos(ang)*26,y:y+Math.sin(ang)*26,h:.9,s0:r*.65,s1:r,t,c,a,flat:1,roll:-ang});spray(x+Math.cos(ang)*34,y+Math.sin(ang)*34,.8,ang,.9,8,'#ffb04d',330)};
 J.wall=(x,y,ang)=>{put('glow',{x,y,h:.95,s0:.7,s1:.2,t:.12,c:'#ffc46a'});spray(x,y,.95,ang+Math.PI,.9,5,'#ffb867',190)};
 J.block=(x,y,ang)=>{put('star',{x,y,h:1.1,s0:.6,s1:1.7,t:.15,c:'#ffe6a8'});spray(x,y,1.1,ang+Math.PI,.7,9,'#fff0c8',300,{s:1.1})};

 function number(e,d,by){if(!J.nOn||d<.5)return;const k=by==='you'?0:by==='lamp'?1:2,n=J.nums.find(n=>n.e===e&&n.k===k&&n.age<.3);if(n){n.v+=d;n.age=Math.min(n.age,.05);n.pop=1;return}if(J.nums.length>40)J.nums.shift();J.nums.push({e,k,v:d,x:e.x+rnd(-9,9),y:e.y,h:tall(e)+.95,age:0,pop:1,sx:rnd(-16,16)})}
 J.hit=(e,d,by,c)=>{const S=now().S,p=S.p,a=J.dir??Math.atan2(e.y-p.y,e.x-p.x),h=big(e)?1.3:tall(e)*.62,x=e.x-Math.cos(a)*e.r*.6,y=e.y-Math.sin(a)*e.r*.6,q=clamp(d/20,.35,1.8);
  number(e,d,by);e.hb=2.4;if(e.lag==null)e.lag=e.hp;e.kx=Math.cos(a);e.ky=Math.sin(a);e.kt=1;e.kq=clamp(d/16,.4,1.4);
  if(e.fxT>S.t)return;e.fxT=S.t+.045;/* many blows in one instant share one burst */
  c=c||(by==='you'||!by?'#ffb04d':by==='lamp'?'#ff8a4a':'#ffe08a');if(d<4){spray(x,y,h,null,0,2,'#ff7a32',90);return}
  const z=J.near===S.t?.45:1;/* a close blow: the slash is the picture, the burst stays small */put('star',{x,y,h,s0:(.7*q+.4)*z,s1:(1.8*q+.5)*z,t:.13,c:HOT});put('glow',{x,y,h,s0:1.5*q*z,s1:.6*z,t:.16,c,a:.75*z});soot(x,y,h,a,2,.5*q+.2);spray(x,y,h,a,.75,6+5*q,c,340+110*q);spray(x,y,h,a+Math.PI,.5,2,HOT,160)};
 J.kneel=e=>{const x=e.x,y=e.y;for(let i=0;i<Math.ceil((big(e)?26:10)*half);i++){const a=rnd(0,TAU),r=e.r*rnd(.3,1.1);put('streak',{x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,h:rnd(.1,.6),vh:rnd(1.2,3),s0:.07,s1:.02,len:.16,t:rnd(.35,.7),c:'#cfe6ff'})}put('glow',{x,y,h:.6,s0:1.2,s1:big(e)?6:2.8,t:.3,c:'#a9c8ff',a:.7});if(big(e)||e.sz>1.3)J.stop=Math.max(J.stop,big(e)?.16:.07)};
 const melt=new Map();
 J.kill=e=>{const b=big(e),el=!b&&e.sz>1.3,q=b?2.6:el?1.6:1,h=tall(e)*.55,a=J.dir??0;if(melt.size<16)melt.set(e,{t:0,T:b?.9:el?.45:.3});
  put('star',{x:e.x,y:e.y,h,s0:1.3*q,s1:3.2*q,t:.17,c:HOT});put('glow',{x:e.x,y:e.y,h,s0:2.6*q,s1:.8*q,t:.28,c:'#ff6a3a'});put('glow',{x:e.x,y:e.y,h:.05,s0:1.1*q,s1:2.4*q,t:b?1.6:.8,c:'#c8301c',a:.8,flat:1});
  spray(e.x,e.y,h,null,0,12*q,'#ff9a4a',330*Math.sqrt(q),{s:1.25,t:1.3});spray(e.x,e.y,h,a,.6,5*q,'#ff4a3a',420,{s:1.3,t:1.2});
  soot(e.x,e.y,h,null,6*q,.8*Math.sqrt(q));
  for(let i=0;i<Math.ceil(4*q*half);i++)put('glow',{x:e.x+rnd(-10,10),y:e.y+rnd(-10,10),h:h+rnd(0,.3),vh:rnd(.7,1.7),vx:rnd(-20,20),vy:rnd(-20,20),s0:rnd(.25,.45)*Math.sqrt(q),s1:.05,t:rnd(.5,1),c:'#ff7a45',a:.6});
  if(b||el)J.stop=Math.max(J.stop,b?.22:.09)};
 J.spare=e=>{const x=e.bx??e.x,y=e.by??e.y,b=big(e);put('glow',{x:e.x,y:e.y,h:.6,s0:.6,s1:b?6:3,t:.5,c:'#9fd8ff',a:.8});for(let i=0;i<Math.ceil((b?30:12)*half);i++){const a=rnd(0,TAU),r=rnd(0,e.r*1.2);put('glow',{x:e.x+Math.cos(a)*r,y:e.y+Math.sin(a)*r,h:rnd(.1,.9),vh:rnd(1,2.6),s0:rnd(.12,.26),s1:.03,t:rnd(.6,1.3),c:i%3?'#a9e2ff':'#ffffff'})}};
 J.hurt=(d,src)=>{const p=now().S.p;J.red=Math.min(1,.45+d/40);J.from=src?{x:src.x,y:src.y,t:.7}:null;if(J.nOn){J.nums.push({you:1,k:3,v:d,x:p.x,y:p.y,h:2.1,age:0,pop:1,sx:0})}
  const a=src?Math.atan2(p.y-src.y,p.x-src.x):0;if(src&&src.r&&!src.vx){for(const[r,c]of[[2.1,'#ff3b3b'],[1.7,'#ffd0c0']])put('arc',{x:p.x-Math.cos(a)*10,y:p.y-Math.sin(a)*10,h:1,s0:r*.7,s1:r,t:.2,c,flat:1,roll:-a})}
  put('star',{x:p.x,y:p.y,h:.95,s0:.9,s1:2.4,t:.16,c:'#ff9a8a'});spray(p.x,p.y,.95,src?a:null,.8,10,'#ff6a5a',300)};
 /* a spitter glows at the mouth just before it spits */
 J.charge=(e,k)=>{if(Math.random()>.55*half+.2)return;const a=rnd(0,TAU);put('glow',{x:e.x+Math.cos(a)*14*(1-k),y:e.y+Math.sin(a)*14*(1-k),h:.9,s0:.25+.5*k,s1:.1,t:.1,c:'#ff5f92'})};

 /* the body jerks back from a blow and springs home; only the picture moves */
 J.flinch=(v,e,dt)=>{if(!(e.kt>0))return;e.kt=Math.max(0,e.kt-dt*6.5);if(calm)return;const k=Math.sin(e.kt*Math.PI*.9)*(e.kq||1),b=big(e)?.25:e.sz>1.3?.5:1;v.position.x+=e.kx*.24*k*b;v.position.z+=e.ky*.24*k*b;v.scale.x*=1+.13*k*b;v.scale.z*=1+.13*k*b;v.scale.y*=1-.15*k*b};
 /* the dead do not blink out: they flare and melt down like wax. Returns those still melting so their bodies are kept */
 J.dying=(dt,views)=>{for(const[e,m]of melt){const v=views.get(e);m.t+=dt;if(!v||m.t>=m.T){melt.delete(e);continue}const k=m.t/m.T,s0=m.s0||(m.s0=v.scale.clone());v.visible=true;v.scale.set(s0.x*(1+.55*k*k),s0.y*Math.max(.04,1-k*k*.96),s0.z*(1+.55*k*k));for(const q of v.u?.mats||[])q.emissive?.setRGB(1.5*(1-k),.62*(1-k),.25*(1-k))}return melt.keys()};
 J.clear=()=>{melt.clear();J.nums.length=0;J.stop=J.red=0;J.from=null;for(const k in P)P[k].length=0};
 J.tick=dt=>{for(const k in P){const L=P[k];let n=0;for(const o of L){o.t-=dt;if(o.t<=0)continue;const f=o.drag?Math.exp(-o.drag*dt):1;o.vx*=f;o.vy*=f;o.vh-=o.g*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.h=Math.max(.04,o.h+o.vh*dt);L[n++]=o}L.length=n}
  for(const n of J.nums){n.age+=dt;n.pop=Math.max(0,n.pop-dt*7)}J.nums=J.nums.filter(n=>n.age<(n.you?1:.75));J.red=Math.max(0,J.red-dt*1.9);if(J.from&&(J.from.t-=dt)<=0)J.from=null;
  for(const e of now().S.en){if(e.hb>0)e.hb-=dt;if(e.lag!=null){if(e.lag<e.hp)e.lag=e.hp;else if(e.hb<2.1)e.lag+=(e.hp-e.lag)*Math.min(1,dt*7)}}};
 const mt=new T.Matrix4(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),R=new T.Vector3(),UP=new T.Vector3(),C=new T.Color();
 J.draw=()=>{const er=J.red*(calm?.35:.62);if(er!==eo)edge.style.opacity=eo=er;R.setFromMatrixColumn(eye.matrixWorld,0);UP.setFromMatrixColumn(eye.matrixWorld,1);const B=new T.Vector3().setFromMatrixColumn(eye.matrixWorld,2);
  for(const k in P){const m=M[k];let n=0;for(const o of P[k]){const q=1-o.t/o.T,s=o.s0+(o.s1-o.s0)*(1-(1-q)*(1-q)),f=k==='soot'?1:o.a*Math.min(1,(1-q)*1.8);let sx=s,sy=s;
    if(o.flat){const c=Math.cos(o.roll),d=Math.sin(o.roll);X.set(c,0,-d);Y.set(-d,0,-c)}
    else if(o.len){X.set(o.vx/U,o.vh,o.vy/U);const v=X.length()||1;X.divideScalar(v);Y.crossVectors(B,X);if(Y.lengthSq()<1e-4)Y.copy(UP);Y.normalize();sx=s*1.5+v*o.len;sy=s*1.6}
    else{const c=Math.cos(o.roll),d=Math.sin(o.roll);X.copy(R).multiplyScalar(c).addScaledVector(UP,d);Y.copy(UP).multiplyScalar(c).addScaledVector(R,-d)}
    Z.crossVectors(X,Y);X.multiplyScalar(sx);Y.multiplyScalar(sy);mt.makeBasis(X,Y,Z).setPosition(o.x/U+B.x*o.n,o.h+B.y*o.n,o.y/U+B.z*o.n);m.setMatrixAt(n,mt);m.setColorAt(n++,C.copy(o.c).multiplyScalar(f))}
   if(!n){mt.makeScale(0,0,0);m.setMatrixAt(n++,mt)}m.count=n;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}};
 const NC=['#fff0c9','#ffa566','#ffd76a','#ff6a5a'];
 /* the red edge when you are hurt is a page layer that only fades: repainting it on the canvas each frame caused hitches */
 const edge=document.createElement('div');edge.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;will-change:opacity;background:radial-gradient(ellipse at center,rgba(190,20,30,0) 45%,rgba(190,20,30,.85) 115%)';document.getElementById('o')?.after(edge);let eo=0;
 /* flat labels over the 3D view: life bars of small enemies you just hurt, damage numbers, and where a blow on you came from */
 J.over=(G,at,W,H,BREAK,small)=>{const S=now().S;G.save();G.textAlign='center';G.lineJoin='round';
  for(const e of S.en){if(e.gone||e.hid||e.broken>0||!(e.hb>0)||big(e)||small(e))continue;const c=at(e.x,e.y,tall(e)*1.05+.75),w=38,x=c.x-w/2;G.globalAlpha=Math.min(1,e.hb*2);G.fillStyle='#14080f';G.fillRect(x-2,c.y-2,w+4,8);G.fillStyle='#fff0c9';G.fillRect(x,c.y,w*clamp((e.lag??e.hp)/e.max,0,1),4);G.fillStyle='#e2445f';G.fillRect(x,c.y,w*clamp(e.hp/e.max,0,1),4);G.fillStyle='#14080f';G.fillRect(x+w*BREAK,c.y-1,2,6)}
  for(const n of J.nums){const T0=n.you?1:.75,k=n.age/T0,c=at(n.x,n.y,n.h),v=Math.max(1,Math.round(n.v)),s=(n.you?24:n.k===2?15:clamp(15+Math.sqrt(v)*1.5,17,32))*(1+n.pop*(calm?0:.55))*(W<600?.85:1);G.globalAlpha=Math.min(1,(1-k)*2.6);G.font=`800 ${Math.round(s/3)*3}px "Alegreya Sans",sans-serif`;const x=c.x+n.sx*(1-(1-k)*(1-k)),y=c.y-34*(1-(1-k)*(1-k));G.lineWidth=5;G.strokeStyle='#14080f';const q=n.you?'-'+v:v;G.strokeText(q,x,y);G.fillStyle=NC[n.k];G.fillText(q,x,y)}
  if(J.from){const p=S.p,a=at(p.x,p.y,.8),b=at(J.from.x,J.from.y,.8),g=Math.atan2(b.y-a.y,b.x-a.x);G.globalAlpha=Math.min(1,J.from.t*2.5);for(const[w,c]of[[13,'#14080f'],[8,'#ff4a4a']]){G.lineWidth=w;G.lineCap='round';G.strokeStyle=c;G.beginPath();G.arc(a.x,a.y,78,g-.42,g+.42);G.stroke()}}
  G.restore()};
 J.count=()=>Object.fromEntries(Object.keys(P).map(k=>[k,P[k].length]));
 return J};
