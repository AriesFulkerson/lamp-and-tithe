/* The ability perks' own bodies (sculpted in tools/blender/wisp.py and perks.py). index.html decides what happens; this only shows it.
   PERKS.start(...) -> {draw(t,dt), fx(kind,x,y,r), warm(x,y)} or null when a model did not load (the game then draws its old simple shapes). */
window.PERKS={start({T,U,scene,sprite,calm,now}){
 const N='wisp pember pwheel pcomet pbell pnova plance pchain pshell pcinder'.split(' '),M=window.MODELS||{};if(!window.loadRig||N.some(n=>!M[n]))return null;
 const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,ease=q=>1-(1-q)*(1-q)*(1-q),UP=new T.Vector3(0,1,0),FALL=new T.Vector3(2.2,9,-1.5).normalize(),face=a=>Math.PI/2-a,fxs=[];
 /* one body: out (place, heading) > in (its own spin) > the rigged model at its true size */
 function body(n,o={}){const R=loadRig(T,M[n],1),g=new T.Group(),i=new T.Group();R.root.scale.setScalar(o.s||1);if(o.y)R.root.position.y=o.y;R.skin.castShadow=!!o.sh;R.skin.receiveShadow=!!o.sh;
  if(o.fade){R.mat.transparent=true}if(o.glow)R.mat.emissive.setScalar(o.glow);if(o.metal){R.mat.metalness=o.metal;R.mat.roughness=.42}i.add(R.root);g.add(i);if(o.halo){g.halo=sprite(...o.halo);g.add(g.halo)}g.R=R;g.i=i;scene.add(g);return g}
 const pool=(make,cap=99)=>{const a=[];const f=(list,up)=>{const n=Math.min(list.length,cap);for(let i=0;i<Math.max(n,a.length);i++){if(i>=n){a[i].visible=false;a[i].own=null;continue}if(!a[i])a[i]=make();a[i].visible=true;const fresh=a[i].own!==list[i];a[i].own=list[i];up(a[i],list[i],fresh)}};f.all=a;return f};
 const loop=(R,k,at=0)=>{const a=R.act[k];a.play();a.time=at*a.getClip().duration;return a},once=(R,k)=>{const a=R.act[k];a.reset();a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;a.play();return a};
 const wisps=pool(()=>{const g=body('wisp',{s:1.02,y:-.55,sh:1,glow:1.15,halo:['#8fd0ff',2.3,.42]}),R=g.R;g.idle=loop(R,'Idle',Math.random());g.fly=loop(R,'Walking',Math.random());g.fly.setEffectiveWeight(0);g.cast=R.act.Cast;g.cast.setLoop(T.LoopOnce,1);g.k=0;return g}),
  embers=pool(()=>{const g=body('pember',{s:1.05,glow:1.1,halo:['#ffb052',1.7,.5]});loop(g.R,'Idle',Math.random());return g}),
  wheels=pool(()=>body('pwheel',{s:.92,glow:1.15,metal:.5,halo:['#ff9a3c',2.7,.42]})),
  comets=pool(()=>{const g=body('pcomet',{s:1.05,glow:1.15,halo:['#ffb85c',2.8,.6]});loop(g.R,'Idle',Math.random());return g}),
  lances=pool(()=>body('plance',{s:1.05,glow:1.2,metal:.35,fade:1,halo:['#fff0c0',2.4,.6]})),
  shells=pool(()=>{const g=body('pshell',{s:.86,fade:1,glow:1});loop(g.R,'Idle');return g}),
  novas=pool(()=>body('pnova',{fade:1,glow:.62}),4),bells=pool(()=>body('pbell',{s:1.02,y:-1.1,fade:1,metal:.55,glow:1.1,halo:['#ffe0a0',3,.4]}),2),
  cinders=pool(()=>body('pcinder',{fade:1,glow:1.15}),12),breaks=pool(()=>body('pshell',{s:.86,fade:1,glow:1}),2);
 /* chain links are plain copies of one shape, drawn together */
 const LINK=.36,cR=loadRig(T,M.pchain,1);cR.mat.emissive.setScalar(1.2);const links=new T.InstancedMesh(cR.skin.geometry,cR.mat,160);links.frustumCulled=false;links.count=0;links.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(links);
 const m4=new T.Matrix4(),q4=new T.Quaternion(),e3=new T.Euler(),v3=new T.Vector3(),s3=new T.Vector3();
 const LIFE={nova:.62,bell:1.65,cinder:.55,shell:.7};
 function fx(k,x,y,r=100){if(fxs.length>40)fxs.shift();fxs.push({k,x,y,r,t:0,T:LIFE[k]})}
 const has=id=>now().has(id);let last=0,warming=0;
 function draw(t,dt){const{S,mode}=now(),p=S.p,go=mode==='pause'||mode==='level'?0:Math.min(dt,.05),on=mode!=='title'||warming;last+=go;
  for(let i=fxs.length;i--;)if((fxs[i].t+=go)>=fxs[i].T||!on)fxs.splice(i,1);
  const kind=k=>fxs.filter(f=>f.k===k);
  wisps(on?S.wisps||[]:[],(m,w)=>{const ev=has('ev_wisp'),x=w.x/U,z=w.y/U,px=m.px??x,pz=m.pz??z,vx=(x-px)/Math.max(go,.001),vz=(z-pz)/Math.max(go,.001),v=go?Math.hypot(vx,vz):0;m.px=x;m.pz=z;
   m.v=(m.v||0)+((go?Math.min(v,9):m.v||0)-(m.v||0))*Math.min(1,go*8);if(w.sh!==undefined&&w.sh!==m.sh){m.sh=w.sh;m.cast.reset();m.cast.timeScale=ev?1.7:1.15;m.cast.setEffectiveWeight(1);m.cast.fadeIn(.05);m.cast.play();m.aim=.55}
   m.aim=Math.max(0,(m.aim||0)-go);const to=face(m.aim>0?w.fa:m.v>.7?Math.atan2(vz,vx):p.face||0);if(m.ry===undefined)m.ry=to;let d=(to-m.ry)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;m.ry+=d*Math.min(1,go*(m.aim>0?16:7));
   m.k+=(clamp(m.v/3.2,0,1)-m.k)*Math.min(1,go*7);const c=m.cast.isRunning()?clamp((m.cast.getClip().duration-m.cast.time)*7,0,1):0;m.fly.setEffectiveWeight(m.k*(1-c));m.idle.setEffectiveWeight((1-m.k)*(1-c));m.cast.setEffectiveWeight(c);
   m.position.set(x,1.12+(calm?0:Math.sin(t*2.6+w.ph)*.1),z);m.rotation.y=m.ry;const s=ev?1.14:1;m.scale.setScalar(s);m.halo.position.y=.18;m.R.mat.emissive.setScalar((ev?1.6:1.15)+m.aim*1.1);m.R.mixer.update(go)});
  embers(on?(S.orbs||[]).filter(o=>!o.k):[],(m,o)=>{const a=Math.atan2(o.y-p.y,o.x-p.x);m.position.set(o.x/U,.92+(calm?0:Math.sin(t*3+a)*.06),o.y/U);m.rotation.y=-a;m.i.rotation.z=t*2.2+a;m.scale.setScalar(has('ev_orbit')?1.28:1);m.R.mixer.update(go)});
  wheels(on?S.discs||[]:[],(m,o,fresh)=>{if(fresh)m.sc=.2;m.sc=Math.min(1,m.sc+go*7);m.position.set(o.x/U,.85,o.y/U);m.rotation.set(.16*Math.sin(t*5),0,.16*Math.cos(t*5));m.i.rotation.y=-last*17;m.scale.setScalar(m.sc)});
  comets(on?(S.warn||[]).filter(w=>w.sky):[],(m,w)=>{const k=w.t/w.T;m.position.set(w.x/U+k*2.2,.3+k*9,w.y/U-k*1.5);m.quaternion.setFromUnitVectors(UP,FALL);m.i.rotation.y=last*6;m.scale.setScalar(clamp((w.r||60)/60,.8,1.5));m.R.mixer.update(go)});
  lances(on?(S.beams||[]).filter(b=>b.k==='lance'):[],(m,b)=>{const q=1-b.t/b.T,r=1.3+(q*.75+q*q*.25)*Math.min(9,Math.max(1,b.len/U-2.4));m.position.set(b.x/U+Math.cos(b.a)*r,1.12,b.y/U+Math.sin(b.a)*r);m.rotation.y=face(b.a);m.i.rotation.z=q*9;m.R.mat.opacity=clamp((1-q)*5,0,1);m.scale.setScalar(1.15+b.w*.014)});
  let n=0;if(on)for(const b of S.beams||[])if(b.k==='arc'){const q=b.t/b.T,L=b.len/U,c=Math.max(1,Math.round(L/LINK)),st=L/c,s=st/LINK*(.55+.45*Math.min(1,q*2.2));for(let i=0;i<c&&n<160;i++){const f=(i+.5)*st,sag=Math.sin((i+.5)/c*Math.PI)*.22*(1-q*.5);
    e3.set(0,face(b.a),i%2*Math.PI/2+last*3,'YXZ');m4.compose(v3.set(b.x/U+Math.cos(b.a)*f,1-sag,b.y/U+Math.sin(b.a)*f),q4.setFromEuler(e3),s3.set(s,s,st/LINK));links.setMatrixAt(n++,m4)}}
  links.count=n;links.visible=n>0;if(n)links.instanceMatrix.needsUpdate=true;
  shells(on&&S.shell&&mode!=='end'?[S]:[],(m,o,fresh)=>{if(fresh)m.sc=0;m.sc=Math.min(1,m.sc+go*2.6);m.position.set(p.x/U,.02,p.y/U);m.rotation.y=last*.5;const s=1.5-.5*ease(m.sc);m.scale.set(s,.35+.65*ease(m.sc),s);m.R.mat.opacity=.9*m.sc;m.R.mixer.update(go)});
  const play=(m,f,fresh,k,y=0)=>{if(fresh)once(m.R,k).timeScale=1;m.R.mixer.setTime(Math.min(f.t,m.R.act[k].getClip().duration));m.position.set(f.x/U,y,f.y/U)};
  novas(kind('nova'),(m,f,fr)=>{play(m,f,fr,'Burst',.04);if(fr)m.i.rotation.y=Math.random()*TAU;const q=f.t/f.T,s=f.r/U;m.scale.set(s*(.35+.65*ease(Math.min(1,q*2.2))),s*.62*(1-q*.6),s*(.35+.65*ease(Math.min(1,q*2.2))));m.R.mat.opacity=.72*clamp((1-q)*2.1,0,1)});
  bells(kind('bell'),(m,f,fr)=>{f.x=p.x;f.y=p.y;play(m,f,fr,'Toll',3.35);m.position.z-=.35;const q=f.t/f.T,s=ease(clamp(f.t*6,0,1));m.scale.setScalar(.9*s);m.R.mat.opacity=clamp((1-q)*3.4,0,1);m.halo.position.y=-.5});
  cinders(kind('cinder'),(m,f,fr)=>{play(m,f,fr,'Dead',.12);if(fr)m.i.rotation.y=Math.random()*TAU;m.scale.setScalar(f.r/U*.58);const q=f.t/f.T;m.R.mat.opacity=clamp((1-q)*3,0,1);m.R.mat.emissive.setScalar(.95-q*.55)});
  breaks(kind('shell'),(m,f,fr)=>{play(m,f,fr,'Dead');m.R.mat.opacity=clamp((1-f.t/f.T)*2.4,0,1)})}
 /* before the first night: build the copies fights need most, and show one of each so the graphics card has seen them */
 function warm(x,y,on){warming=on;fxs.length=0;if(on){for(let i=0;i<5;i++)fx('cinder',x+20*i,y+90,60);fx('nova',x,y+60,90);fx('bell',x,y);fx('shell',x-60,y+60)}}
 return{draw,fx,warm,LINK}}};
