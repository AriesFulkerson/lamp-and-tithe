/* Loaded by index.html through heroBody(game): everything it needs from the game is passed in. */
/* The three Meshy staffs (Ash, Ember, Pyre) load from models/ beside this file; set() swaps them in as each arrives. */
window.STAFFS_READY=window.STAFFS_READY||Promise.all(['ash','ember','pyre'].map(n=>window.MODELS?.['staff_'+n]?0:new Promise(r=>{const e=document.createElement('script');e.src=new URL((window.LTM||'models/')+'staff-'+n+'.js?v=12172334',document.currentScript.src).href;e.onload=e.onerror=r;document.head.appendChild(e)})));
/* The full-set outfits (Ashen Pilgrim, Kiln-Warden) are Meshy Lamplighters of their own; they load in the background and kit() swaps one in. */
window.OUTFITS_READY=window.OUTFITS_READY||Promise.all(['pilgrim','kiln'].map(n=>window.MODELS?.['outfit_'+n]?0:new Promise(r=>{const e=document.createElement('script');e.src=new URL((window.LTM||'models/')+'outfit-'+n+'.js?v=12190100',document.currentScript.src).href;e.onload=e.onerror=r;document.head.appendChild(e)})));
function heroBody({T,U,TAU,G,hero3,flame3,sprite,mesh,merge,paint,clamp,turn,calm,now}){
/* The Meshy Lamplighter. Legs follow where you walk, the body faces where you aim, and one hand carries the lantern staff and the other the book. */
const HERO=window.MODELS?.hero&&window.loadRig?loadRig(T,MODELS.hero,1.75):null;
if(!HERO)return null;{hero3.clear();hero3.add(HERO.root);hero3.u={d:0};
 /* gear dyes: the teal hood (head bones), the teal robe (everything else) and the bare hands (hand bones) can each be recolored. w = 0 keeps the model's own color */
 const dye=HERO.dye={uHood:{value:new T.Vector4(0,0,0,0)},uCloak:{value:new T.Vector4(0,0,0,0)},uGlove:{value:new T.Vector4(0,0,0,0)},/* the flame on his head: 0 is out, 1 is lit (the opening film lights it) */uLit:{value:1},/* and his eyes, which open a moment after it */uEye:{value:1}}/* w starts at 0: no dye until gear asks for one */,ix=n=>HERO.bones.findIndex(b=>b.name===n);
 const headB=['Neck','Head','HeadTop_End','headfront'].map(ix).filter(i=>i>=0),handB=HERO.bones.map((b,i)=>/Hand/.test(b.name)?i:-1).filter(i=>i>=0);
 const has=(v,L)=>'('+L.map(i=>v+'=='+i+'.').join('||')+'?1.:0.)',wsum=L=>[0,1,2,3].map(k=>'skinWeight['+k+']*'+has('skinIndex['+k+']',L)).join('+');
 HERO.mat.onBeforeCompile=q=>{Object.assign(q.uniforms,dye);
  q.vertexShader='varying float vHd;varying float vHn;varying vec3 vBp;\n'+q.vertexShader.replace('#include <skinning_vertex>','#include <skinning_vertex>\nvBp=position;vHd='+wsum(headB)+';vHn='+wsum(handB)+';');
  q.fragmentShader='uniform vec4 uHood;uniform vec4 uCloak;uniform vec4 uGlove;uniform float uLit;uniform float uEye;varying float vHd;varying float vHn;varying vec3 vBp;\nfloat wax,flm,eye;\n'+q.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {vec3 c=diffuseColor.rgb;float L=dot(c,vec3(.2126,.7152,.0722));float teal=step(c.r*2.,c.g)*step(c.r*2.,c.b);float brown=step(c.g*1.5,c.r)*step(c.b,c.g)*step(L,.3);
   vec4 cl=vHd>.5?uHood:uCloak;if(teal>.5&&vHn<.5&&cl.w>.5)diffuseColor.rgb=cl.rgb*(L/.258);
   if(brown>.5&&vHn>.5&&uGlove.w>.5)diffuseColor.rgb=uGlove.rgb*(L/.13);
   eye=vHd*step(.07,vBp.z)*smoothstep(1.46,1.5,vBp.y)*smoothstep(1.7,1.66,vBp.y)*smoothstep(1.75,2.6,c.r/max(c.b,.01))*smoothstep(.04,.15,c.r);
   /* wax: a little darker and warmer than white, so its folds and his face stay readable in bright light */
   flm=smoothstep(1.765,1.785,vBp.y)*step(length(vBp.xz),.08);if(flm>.5&&vBp.y>1.785+.14*uLit&&uLit<.99)discard;wax=smoothstep(.36,.66,L)*(1.-flm);diffuseColor.rgb=mix(diffuseColor.rgb,pow(c,vec3(1.45))*vec3(.45,.415,.365),wax);}`)
  .replace('#include <emissivemap_fragment>',`/* the flame shines down into the wax: orange near the top, fading toward the chin */
  {float nr=exp(-max(0.,1.73-vBp.y)*6.);totalEmissiveRadiance+=diffuseColor.rgb*(.14+.1*wax)+wax*vec3(1.,.47,.2)*nr*.24*(.2+diffuseColor.r*1.6)*uLit;
   float fy=clamp((vBp.y-1.78)/.12,0.,1.);totalEmissiveRadiance+=flm*uLit*mix(vec3(1.5,.85,.3),vec3(1.25,.34,.04),fy);
   /* amber eyes, lit from inside */
   totalEmissiveRadiance+=eye*uEye*vec3(1.1,.4,.05);}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.78,wax);')};
 try{HERO.cloth=window.CLOTH?.(T,HERO)||null;HERO.cloth?.dress(HERO.skin,'body','hero')}catch(e){console.warn(e);HERO.cloth=null}
 const GE=HERO.gear=heroGear(T,HERO,hero3,{merge,G,flame3,sprite});HERO.f=GE.f;HERO.lan=GE.staff;
 const A=HERO.act;HERO.w={};for(const n in A){A[n].play();HERO.w[n]=n==='Idle_3'?1:0;if(n!=='Idle_3'&&n!=='Running'){A[n].setLoop(T.LoopOnce);A[n].clampWhenFinished=true}}A.Dead.timeScale=1.5;A.Roll_Dodge_1.timeScale=2.6;A.mage_soell_cast_7.timeScale=1.7;A.Hit_Reaction.timeScale=1.3;
 Object.assign(HERO,{mv:0,roll:0,hit:0,cast:0,inv:0,lamps:0,legs:0,hold:1,state:''})}
/* His Meshy body has its own cape, so nothing is draped in code. */
HERO.drape=()=>{};
const hv=new T.Vector3(),hv2=new T.Vector3(),hq=new T.Quaternion(),hq2=new T.Quaternion(),hup=new T.Vector3(0,1,0),wrap=a=>{a%=TAU;return a>Math.PI?a-TAU:a<-Math.PI?a+TAU:a};
/* swing a bone toward a direction given in the hero's own space (z is forward) */
function point3(b,x,y,z,w){if(w<.01)return;b.updateWorldMatrix(true,true);b.getWorldPosition(hv);b.children[0].getWorldPosition(hv2).sub(hv).normalize();hv.set(x,y,z).normalize().applyQuaternion(hero3.quaternion);hq.setFromUnitVectors(hv2,hv);b.getWorldQuaternion(hq2);hq.multiply(hq2);b.parent.getWorldQuaternion(hq2).invert();b.quaternion.slerp(hq2.multiply(hq),w)}
function heroPose(p,dt,t,fl,dead,k){const{S,mode}=now(),H=HERO,A=H.act,ease=1-Math.exp(-dt*14);
 H.mv=p.step!==H.step?.07:H.mv-dt;H.step=p.step;if(p.dash>0&&H.dash<=0)H.roll=.4;H.dash=p.dash;if(p.inv>H.inv+.1&&p.inv<1&&mode==='play')H.hit=.42;H.inv=p.inv;if(S.lamps.length>H.lamps)H.cast=.6;H.lamps=S.lamps.length;H.roll-=dt;H.hit-=dt;H.cast-=dt;
 const go=H.mv>0&&!dead,st=dead?'Dead':H.roll>0?'Roll_Dodge_1':H.hit>0&&!go?'Hit_Reaction':go?'Running':H.cast>0?'mage_soell_cast_7':'Idle_3';
 if(st!==H.state){H.state=st;const at={Dead:.2,Roll_Dodge_1:.15,Hit_Reaction:.15,mage_soell_cast_7:.6}[st];if(at!=null){A[st].reset().play();A[st].time=at}}
 const u=hero3.u;u.d+=((p.dash>0?1:0)-u.d)*Math.min(1,dt*(p.dash>0?30:11));hero3.position.set(p.x/U,0,p.y/U);hero3.rotation.x=0;turn(hero3,Math.PI/2-p.face,k*2);
 let d=0,back=false;if(st==='Running'||st==='Roll_Dodge_1'){d=wrap(Math.PI/2-Math.atan2(p.my||0,p.mx||0)-hero3.rotation.y);if(st==='Running'&&Math.abs(d)>1.75){back=true;d=wrap(d+Math.PI)}}
 H.legs+=wrap(d-H.legs)*(st==='Roll_Dodge_1'?1-Math.exp(-dt*40):ease);H.legs=wrap(H.legs);H.root.rotation.y=H.legs;A.Running.timeScale=back?-1.25:1.35;
 let sum=0;for(const n in A)sum+=H.w[n]+=((n===st?1:0)-H.w[n])*(st==='Roll_Dodge_1'||st==='Dead'?1-Math.exp(-dt*30):ease);for(const n in A)A[n].setEffectiveWeight(H.w[n]/sum);
 H.mixer.update(dt);hero3.updateMatrixWorld(true);
 H.hold+=((st==='Dead'||st==='Roll_Dodge_1'||st==='mage_soell_cast_7'||st==='Hit_Reaction'?0:1)-H.hold)*ease;
 const b=H.bone,K=heroGear.K;if(H.hold>.01){/* turn the chest back toward the aim, then the arms hold the staff and the book */
  b.Spine.parent.getWorldQuaternion(hq2);hq.setFromAxisAngle(hup,-H.legs*H.hold);const inv=hq2.clone().invert();b.Spine.quaternion.premultiply(inv.multiply(hq).multiply(hq2));
  const f=clamp(p.cd/.2,0,1),sway=calm?0:Math.sin(t*(go?11:2))*.05;b.Head.parent.getWorldQuaternion(hq2);hv.set(1,0,0).applyQuaternion(hero3.quaternion);hq.setFromAxisAngle(hv,-K.headTilt*H.w.Idle_3*H.hold);b.Head.quaternion.premultiply(hq2.clone().invert().multiply(hq).multiply(hq2));
  /* the staff is carried at his side and swung forward on an attack; the book is held against his hip */
  point3(b.RightArm,-.3,-1+f*.55,.22+f*.7,H.hold*.95);point3(b.RightForeArm,-.06,-.12+f*.35+sway,1,H.hold*.95);
  point3(b.LeftArm,.3,-1,.22,H.hold*.9);point3(b.LeftForeArm,K.fore[0],K.fore[1],K.fore[2],H.hold*.9)}
 /* the hands keep some hold on the staff and book through a dash, a cast or a flinch, so the props don't flail */
 if(H.over)H.over(hero3,st);/* the opening film moves him itself */else H.gear.pose(st==='Dead'?H.hold:Math.max(H.hold,st==='Roll_Dodge_1'?.45:.65),H.hold>.01?clamp(p.cd/.2,0,1):0);const fq=.3*(H.gear.fs||1);H.f.scale.set(fq,fq*fl(1)*1.1,fq);
 if(H.cloth){hero3.updateMatrixWorld(true);H.cloth.wear(...(H.gear.cloth||[H.skin,null]));H.cloth.step(dt,calm)}}
heroPose.H=HERO;return heroPose}
/* the book of names: worn red leather with a gold sun pressed into it, a round ribbed spine, uneven pages, corner guards and a clasp */
function tome(T,G,P,gold){const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};let q=7;const rn=()=>(q=q*16807%2147483647)/2147483647;
 const lea=cv(256,340,(x,w,h)=>{x.fillStyle='#5a1d18';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=rn()<.55?'rgba(20,4,4,.13)':'rgba(190,90,60,.09)';const s=1+rn()*5;x.fillRect(rn()*w,rn()*h,s,s*.6)}
  const g=x.createRadialGradient(w/2,h/2,60,w/2,h/2,230);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(12,2,4,.75)');x.fillStyle=g;x.fillRect(0,0,w,h);
  const L=(c,d,k)=>{x.strokeStyle=x.fillStyle=c;x.save();x.translate(d,d);x.lineWidth=5*k;x.strokeRect(20,20,w-40,h-40);x.lineWidth=2*k;x.strokeRect(31,31,w-62,h-62);x.translate(w/2,h/2);x.lineWidth=5*k;x.beginPath();x.arc(0,0,36,0,7);x.stroke();x.beginPath();x.arc(0,0,13,0,7);x.fill();
   for(let i=0;i<16;i++){x.rotate(Math.PI/8);x.beginPath();x.moveTo(-6,-46);x.lineTo(0,i%2?-68:-86);x.lineTo(6,-46);x.fill()}x.restore()};L('#1d0606',2.5,1.2);L('#c99a3e',0,1)});
 const pg=cv(64,256,(x,w,h)=>{x.fillStyle='#a08a60';x.fillRect(0,0,w,h);for(let i=0;i<70;i++){x.fillStyle=rn()<.6?'rgba(70,45,20,.25)':'rgba(235,215,175,.25)';x.fillRect(rn()*w,0,1,h)}});
 const M=(g,map,p,o={})=>{const m=new T.Mesh(g,new T.MeshStandardMaterial({map,roughness:.6,metalness:.05,...o}));m.position.set(...p);m.castShadow=m.receiveShadow=true;return m},b=new T.Group();
 b.add(M(new T.BoxGeometry(.2,.27,.01),lea,[0,0,.036]),M(new T.BoxGeometry(.2,.27,.01),lea,[0,0,-.036]),M(new T.BoxGeometry(.182,.25,.063),pg,[-.003,0,0]),M(new T.CylinderGeometry(.041,.041,.27,14,1,false,Math.PI,Math.PI),lea,[-.099,0,0]));
 const cr=[];for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){if(x>0)cr.push([G.box(.034,.034,.013),gold,[x*.085,y*.12,z*.0365]],[G.ball(.007,8),'#f0cf7a',[x*.083,y*.118,z*.043]])}
 b.add(P([...cr,...[-.09,-.03,.03,.09].map(y=>[new T.TorusGeometry(.041,.0055,6,14,Math.PI),'#3b120f',[-.099,y,0],[Math.PI/2,0,Math.PI/2]]),...[-.065,.065].flatMap(y=>[[G.box(.045,.02,.0835),'#3b120f',[.084,y,0]],[G.box(.016,.026,.03),gold,[.106,y,0]]]),[G.box(.02,.05,.002),'#a02a22',[.03,-.15,0],[0,0,.15]]]));return b}
/* The Lamplighter's staff (right hand) and book (left hand), matched to the statue sculpt, and the grip that holds them.
   His fists are modeled closed (no hole), so each prop runs along the line through the fist with the most room around it, found once from the
   mesh (tools: fistfit) and kept in K as an offset and tilt from the grip frame: y runs from the wrist to the middle knuckle, z into the palm
   (where the curled middle finger tucks in), x along the knuckles, centred halfway between the middle knuckle and its fingertip. */
function heroGear(T,H,hero3,{merge,G,flame3,sprite}){
 const R=H.root,bone=H.bone,s=R.scale.x,V=()=>new T.Vector3(),wp=n=>bone[n].getWorldPosition(V());R.updateMatrixWorld(true);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.2});mat.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*.16;')};
 const P=parts=>{const m=new T.Mesh(merge(parts),mat);m.castShadow=m.receiveShadow=true;return m},grip={};
 for(const sd of['Right','Left']){const h=bone[sd+'Hand'],hp=wp(sd+'Hand'),m1=wp(sd+'HandMiddle1'),Y=m1.clone().sub(hp).normalize(),Z=wp(sd+'HandMiddle3').sub(m1);Z.addScaledVector(Y,-Z.dot(Y)).normalize();
  const X=V().crossVectors(Y,Z).normalize();Z.crossVectors(X,Y);
  const g=new T.Group();g.quaternion.copy(h.getWorldQuaternion(new T.Quaternion()).invert().multiply(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z))));g.scale.setScalar(1/s);h.add(g);g.updateMatrixWorld(true);
  const tip=bone[sd+'HandMiddle3'].localToWorld(V().set(0,.034,0)),hole=g.worldToLocal(m1.clone().add(tip).multiplyScalar(.5));
  const rest={};for(const n in bone)if(n.startsWith(sd+'Hand')&&n!==sd+'Hand'&&/\d$/.test(n))rest[n]=bone[n].quaternion.clone();
  grip[sd]={g,inv:g.quaternion.clone().invert(),rest,hole}}
 const gold='#c8902e';
 /* the staff: built standing up, then laid along the right grip's x so the lantern rises from the index-finger side of the fist */
 const staff=new T.Group(),up=new T.Group();up.rotation.z=-Math.PI/2;staff.add(up);grip.Right.g.add(staff);
 /* the Meshy staff for the current tier goes in poleG (set() swaps it); the flame, glow and light sit in its lantern */
 const poleG=new T.Group();up.add(poleG);
 const f=flame3('#ffc46a',.3),gl=sprite('#ffb85c',1.3,.6),pl=new T.PointLight('#ffc98a',1.5,4,1.4);up.add(f,gl,pl);
 /* the book: leather covers, cream pages, a round spine, gold corners and clasp, and a small gold flame on the front */
 const book=tome(T,G,P,gold);
 /* carried by a leather strap: its handle runs through the left fist like the staff, and the book hangs below on two short straps, cover out */
 const bookH=new T.Group();book.scale.setScalar(1.6);book.position.y=.37;book.rotation.y=Math.PI;/* a real tome, about as tall as his forearm */
 bookH.add(book,P([[G.cyl(.019,.019,.24,10),'#4a2a1a',[0,0,0],[0,0,Math.PI/2]],...[-1,1].map(e=>[G.box(.03,.19,.008),'#4a2a1a',[e*.1,.09,0],[0,0,e*.3]]),...[-1,1].map(e=>[G.cyl(.012,.012,.012,8),gold,[e*.072,.16,0],[Math.PI/2,0,0]])]));grip.Left.g.add(bookH);
 /* tuning: where each prop sits in its fist (offset from the curled middle finger), and how far each finger joint bends (1 is the knuckle, 3 the tip) */
 /* the detailed Lamplighter (2026-12-18) is modeled with open hands, so every finger curls into a fist around the staff and the book strap */
 const K=heroGear.K={staff:[-.03,-.08,0],staffTilt:[2,6],book:[0,-.1,.045],bookTilt:[8,14],curlR:[1.3,1.5,1.1],curlL:[1.3,1.5,1.1],thumbR:[1,.8,.5],thumbL:[1,.8,.5],thumbAxis:[0,0,1],headTilt:.1,fore:[.35,-1,.3],bookY:[0,-1,0],bookZ:[-1,0,0],
  /* each Meshy staff, in its own units (it stands y -.95 .. .95): k scale, grip = the height held in the fist, lan = lantern middle, lw = lantern half-width */
  tiers:[{m:'staff_ash',k:.9,grip:-.1,lan:.65,lw:.09},{m:'staff_ember',k:.9,grip:-.1,lan:.47,lw:.17},{m:'staff_pyre',k:.9,grip:-.1,lan:.56,lw:.12}]};
 const qa=new T.Quaternion(),qb=new T.Quaternion(),qh=new T.Quaternion(),xa=new T.Vector3(1,0,0),ta=new T.Vector3(),M=new T.Matrix4(),bx=V(),by=V(),bz=V();
 function curl(sd,fing,thumb){const r=grip[sd].rest;ta.fromArray(K.thumbAxis).normalize();for(const n in r){const j=+n.slice(-1)-1,th=n.includes('Thumb');bone[n].quaternion.copy(r[n]).multiply(qa.setFromAxisAngle(th?ta:xa,-(th?thumb:fing)[j]))}}
 /* turn a hand so its grip frame lines up with axes given in the hero's own space (z forward); x or y is kept exact, z follows */
 function aim(sd,a,Z,w,keepY){if(w<.01)return;const k=keepY?by:bx;k.copy(a).normalize();bz.copy(Z).addScaledVector(k,-Z.dot(k)).normalize();if(keepY)bx.crossVectors(by,bz);else by.crossVectors(bz,bx);
  hero3.getWorldQuaternion(qh);qa.setFromRotationMatrix(M.makeBasis(bx,by,bz)).premultiply(qh).multiply(grip[sd].inv);const h=bone[sd+'Hand'];h.parent.getWorldQuaternion(qb).invert();h.quaternion.slerp(qb.multiply(qa),w);h.updateMatrixWorld(true)}
 const sa=V(),sz=V();
 function pose(hold,f,palm){curl('Right',K.curlR,K.thumbR);curl('Left',K.curlL,K.thumbL);
  aim('Right',sa.set(-.12,1,.12+f*1.1),palm?sz.fromArray(palm):sz.set(1,0,.35),hold);aim('Left',sa.fromArray(K.bookY),sz.fromArray(K.bookZ),hold*.9,true);
  staff.position.copy(grip.Right.hole).add(sa.fromArray(K.staff));staff.quaternion.setFromUnitVectors(xa,tilt(K.staffTilt));bookH.position.copy(grip.Left.hole).add(sa.fromArray(K.book));bookH.quaternion.setFromUnitVectors(xa,tilt(K.bookTilt))}
 /* a tilt [toward z, toward y] in degrees turns the grip's x axis */
 function tilt([a,b]){a*=Math.PI/180;b*=Math.PI/180;return sz.set(Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b))}

 /* ---- lantern looks: HERO.gear.set(tier, god). tier 0 Ash (plain), 1 Ember, 2 Pyre; god -1 none, 0 Vael, 1 Ysme, 2 Korr.
    The staff itself is the Meshy model for the tier; the god you pleased most colors its flame and light (Vael ember red, Ysme pale blue, Korr gold). */
 if(gl.material)gl.material=gl.material.clone();let lk='',cur=[0,-1];const api={/* the lantern's glass: middle, half height, -, how lit */glass:{value:new T.Vector4(.65,.13,0,0)},K,staff,book,f,pl,grip,pose,set,kit,fs:1},SM={};
 /* one mesh per Meshy staff, made the first time its tier is shown */
 function staffMesh(id){if(SM[id])return SM[id];const m=window.MODELS?.[id];if(!m)return null;const buf=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0)).buffer,g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(buf(m.pos)),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(buf(m.nor)),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(buf(m.uv)),2));g.setIndex(new T.BufferAttribute(new Uint16Array(buf(m.idx)),1));
  const tx=new T.TextureLoader().load(m.map);tx.encoding=T.sRGBEncoding;tx.flipY=false;tx.anisotropy=8;
  const sm=new T.MeshStandardMaterial({map:tx,roughness:.55,metalness:.15});sm.onBeforeCompile=q=>{q.uniforms.uGlass=api.glass;q.vertexShader='varying vec3 vSp;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSp=position;');q.fragmentShader='uniform vec4 uGlass;varying vec3 vSp;\n'+q.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*(.16+smoothstep(.55,.85,dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)))*.9);\n{/* lit glass: the pale, colorless part of the lantern (the opening film turns it up) */vec3 c=diffuseColor.rgb;float hi=max(c.r,max(c.g,c.b)),gls=(1.-smoothstep(.3,.62,(hi-min(c.r,min(c.g,c.b)))/max(hi,.01)))*smoothstep(.02,.09,hi)*(1.-smoothstep(uGlass.y*.7,uGlass.y,abs(vSp.y-uGlass.x)));totalEmissiveRadiance+=uGlass.w*gls*vec3(1.5,.72,.2)*(.55+.9*(1.-smoothstep(0.,uGlass.y,abs(vSp.y-uGlass.x+.02))));}')};/* the candle and lit glass glow */
  const o=new T.Mesh(g,sm);o.castShadow=o.receiveShadow=true;return SM[id]=o}
 window.STAFFS_READY?.then(()=>{lk='';set(cur[0],cur[1])});
 const FL=['#ffc46a','#ff7a3a','#cdeeff','#ffe066'];
 function set(t,g){t=Math.max(0,Math.min(2,t|0));g=g==null||g<0?-1:g|0;const k=t+','+g;if(k===lk)return;lk=k;
  const fc=FL[g+1];
  f.outer?.material.color.set(fc);gl.material?.color?.set(fc);pl.color.set(fc);cur=[t,g];
  const st=K.tiers[t],sm=staffMesh(st.m),L=(st.lan-st.grip)*st.k,d=st.lw*st.k/.1;poleG.clear();if(sm){sm.scale.setScalar(st.k);sm.position.y=-st.grip*st.k;poleG.add(sm)}api.glass.value.x=st.lan;
  f.position.y=L-.06*d;gl.position.y=pl.position.y=L;
  api.fs=[1,1.25,1.5][t];pl.intensity=[1.5,1.8,2.1][t];pl.distance=[4,4.6,5.2][t];
}
 set(0,-1);
 /* ---- clothing looks: HERO.gear.kit({hood,cloak,gloves}) with item ids from the game's ITEMS, or null */
 const matD=mat.clone();matD.side=T.DoubleSide;matD.onBeforeCompile=mat.onBeforeCompile;const PD=parts=>{const m=new T.Mesh(merge(parts),matD);m.castShadow=true;return m};
 const veilM=new T.MeshStandardMaterial({color:'#dfeaee',transparent:true,opacity:.55,roughness:.5,side:T.DoubleSide,depthWrite:false});
 const head=new T.Group(),hands={Right:new T.Group(),Left:new T.Group()};bone.Head.add(head);bone.RightHand.add(hands.Right);bone.LeftHand.add(hands.Left);
 /* the pieces were sized for the first Lamplighter's taller head and open hands: fit them to this head (shorter, rounder) and to the middle of each closed fist */
 head.scale.set(.85,.68,.82);hands.Right.position.x=-.055;hands.Left.position.x=.055;
 /* sizes below are in the model's own units, around the head bone (front is +z, the hood's face hole is at z .27) and the hand bone (fingers along +y) */
 const shell=(r,gap,th,c,p,sc)=>[new T.SphereGeometry(r,24,14,Math.PI/2+gap/2,Math.PI*2-gap,0,th),c,p,[0,0,0],sc];
 const arc=(r,len,h,c,y)=>[new T.CylinderGeometry(r,r,h,24,1,true,Math.PI-len/2,len),c,[0,y,0]];/* a band round the back of the hood, open at the face */
 /* each item: a dye for the model's own hood / robe / hands, plus a few small pieces where the item has them */
 const HOOD={
  cowl:{c:'#7a7168',m:()=>[PD([[G.cyl(.1,.015,.3,10),'#7a7168',[0,.02,-.34],[-.55,0,0]]])]},
  khood:{c:'#4a2c1c',m:()=>[PD([arc(.3,2.1,.17,'#3a2216',.13)])]},
  veil:{c:'#3c5468',m:()=>{const v=new T.Mesh(new T.CylinderGeometry(.3,.34,.36,24,1,true,-1.05,2.1),veilM);v.position.y=.22;return[v,PD([[G.ball(.035,8),'#a9e2ff',[0,.42,.3]]])]}},
  bhelm:{c:'#8a6c32',m:()=>{const pts=[[.31,-.04],[.37,-.02],[.36,.08],[.33,.3],[.28,.48],[.19,.62],[.07,.7],[0,.72]].map(a=>new T.Vector2(a[0],a[1]));
   return[PD([[new T.LatheGeometry(pts,24,.75,Math.PI*2-1.5),'#9a7a3a',[0,0,-.04]],[G.ball(.06,8),'#7a5e2a',[0,.75,-.04]]])]}}};
 const GLOVE={
  awraps:{c:'#d6ccb8',m:()=>[...[.03,.07].map((y,i)=>[new T.TorusGeometry(.07,.008,5,16),'#a89c86',[.015,y,.012],[Math.PI/2,0,(i-.5)*.25],[1,.8,1]])]},
  kgaunt:{c:'#3e2618',m:()=>[[G.cyl(.09,.066,.1,12),'#3e2618',[.015,-.01,.012]],[new T.TorusGeometry(.09,.012,6,18),'#b8501e',[.015,-.06,.012],[Math.PI/2,0,0]]]},
  cgloves:{c:'#22343a',m:()=>[[G.cyl(.072,.066,.045,12),'#e8e6dc',[.015,.02,.012]]]},
  fists:{c:'#55555e',m:()=>[[new T.TorusGeometry(.085,.016,6,16),'#8a8a94',[.015,.145,.012],[Math.PI/2,0,0],[1,.75,1]],[new T.TorusGeometry(.075,.012,6,16),'#6a6a74',[.015,.04,.012],[Math.PI/2,0,0],[1,.8,1]]]}};
 const CAPE={pmantle:['#7d746b','#b5aa9a'],kcoat:['#5a3524','#c2662e'],dmantle:['#2e5560','#a7cfc6'],rcloak:['#7a6038','#d4b25a']};let kk='';
 /* full sets: all three pieces of one set swap his body for that outfit's own Meshy Lamplighter. Its mesh is moved onto HIS skeleton once
    (each vertex re-placed from the outfit's rest bones to his, scaled to his height), so every motion, the staff grip and the book still work */
 const OUT={pilgrim:'outfit_pilgrim',kiln:'outfit_kiln'},SETOF={cowl:'pilgrim',pmantle:'pilgrim',awraps:'pilgrim',khood:'kiln',kcoat:'kiln',kgaunt:'kiln'},outs={};let lastEq=null;
 function outfit(k){if(outs[k])return outs[k];const m=window.MODELS?.[OUT[k]];if(!m||!window.loadRig)return null;
  const o=loadRig(T,m,1),og=o.skin.geometry,sk=H.skin.skeleton,hi={};sk.bones.forEach((b,i)=>hi[b.name]=i);
  H.skin.geometry.computeBoundingBox();og.computeBoundingBox();const hb=H.skin.geometry.boundingBox,ob=og.boundingBox,sc=(hb.max.y-hb.min.y)/(ob.max.y-ob.min.y);
  const M=o.skin.skeleton.boneInverses.map((inv,i)=>{let b=o.bones[i];while(b&&hi[b.name]==null)b=b.parent;const j=b?hi[b.name]:0;
   const p=new T.Vector3(),q=new T.Quaternion(),z=new T.Vector3();inv.clone().invert().decompose(p,q,z);p.multiplyScalar(sc);
   return{j,m:sk.boneInverses[j].clone().invert().multiply(new T.Matrix4().compose(p,q,new T.Vector3(1,1,1)).invert())}});
  const gc=(A,i,k)=>[A.getX,A.getY,A.getZ,A.getW][k].call(A,i),P=og.attributes.position,N=og.attributes.normal,SI=og.attributes.skinIndex,SW=og.attributes.skinWeight,n=P.count,pos=new Float32Array(n*3),nor=new Float32Array(n*3),si=new Uint8Array(n*4),v=new T.Vector3(),w=new T.Vector3(),a=new T.Vector3(),c=new T.Vector3(),nm=new T.Matrix3();
  for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).multiplyScalar(sc);w.fromBufferAttribute(N,i);a.set(0,0,0);c.set(0,0,0);let tw=0;
   for(let k=0;k<4;k++){const wt=gc(SW,i,k);const e=M[gc(SI,i,k)]||M[0];si[i*4+k]=e.j;if(wt<=0)continue;tw+=wt;a.addScaledVector(v.clone().applyMatrix4(e.m),wt);c.addScaledVector(w.clone().applyMatrix3(nm.setFromMatrix4(e.m)),wt)}
   if(tw<=0)a.copy(v);else a.multiplyScalar(1/tw);c.normalize();pos.set([a.x,a.y,a.z],i*3);nor.set([c.x,c.y,c.z],i*3)}
  const g=new T.BufferGeometry();g.setIndex(og.index);g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',og.attributes.uv);
  g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',SW);g.computeBoundingBox();g.computeBoundingSphere();
  const mt=new T.MeshStandardMaterial({map:o.mat.map,roughness:.75,metalness:0});mt.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*(.16+smoothstep(.8,.95,dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)))*1.3);')};/* only the eyes glow */
  const sm=new T.SkinnedMesh(g,mt);sm.bind(sk,H.skin.bindMatrix.clone());sm.frustumCulled=false;sm.castShadow=sm.receiveShadow=true;sm.visible=false;H.skin.parent.add(sm);H.cloth?.dress(sm,'outfit','outfit');parts(sm);return outs[k]=sm}
 /* each body (his own and each outfit) is split into three parts by bone: 0 robe/body (cloak), 1 head (hood), 2 forearms and hands (gloves).
    A part is shown by giving its group the real material and hidden by the invisible one, so single pieces show from their outfit too */
 const HID=new T.MeshBasicMaterial({visible:false});
 function parts(sm){if(sm.u3)return;const g=sm.geometry,bn=sm.skeleton.bones.map(b=>b.name),rg=bn.map(n=>/^(Neck|Head)/.test(n)?1:/(ForeArm|Hand)/.test(n)?2:0),SI=g.attributes.skinIndex,SW=g.attributes.skinWeight,ix=g.index.array,L=[[],[],[]];
  for(let t=0;t<ix.length;t+=3){const s3=[0,0,0];for(let j=0;j<3;j++){const v=ix[t+j];s3[rg[SI.getX(v)]||0]+=SW.getX(v);s3[rg[SI.getY(v)]||0]+=SW.getY(v);s3[rg[SI.getZ(v)]||0]+=SW.getZ(v);s3[rg[SI.getW(v)]||0]+=SW.getW(v)}
   const r=s3[1]>s3[0]&&s3[1]>=s3[2]?1:s3[2]>s3[0]?2:0;L[r].push(ix[t],ix[t+1],ix[t+2])}
  const A=new (ix.constructor)(ix.length);let o=0;g.clearGroups();L.forEach((l,i)=>{A.set(l,o);g.addGroup(o,l.length,i);o+=l.length});g.setIndex(new T.BufferAttribute(A,1));
  sm.u3=sm.material;sm.material=[sm.u3,sm.u3,sm.u3]}
 function show(sm,on){sm.visible=on.some(x=>x);if(sm.u3)sm.material=on.map(x=>x?sm.u3:HID)}
 api.outfit=k=>outfit(k);api.body=()=>{if(H.skin.visible)return H.skin;for(const k in outs)if(outs[k].visible)return outs[k];return H.skin};/* the mesh he is wearing now, for the dash afterimage */
 const dv=(u,c)=>{if(c){const k=new T.Color(c).convertSRGBToLinear();u.value.set(k.r,k.g,k.b,1)}else u.value.w=0};
 function kit(eq){eq=eq||{};const k=[eq.hood,eq.cloak,eq.gloves].join();if(k===kk)return;kk=k;lastEq=eq;const D=H.dye||{};
  /* a piece from a set with its own outfit model shows that outfit's part of the body; other pieces dye his own body and add small parts */
  const worn=['hood','cloak','gloves'].map(sl=>eq[sl]&&!SETOF[eq[sl]]?eq[sl]:null);for(const id in PIECE)if(PIECE[id].o)PIECE[id].o.visible=worn.includes(id);
  const got=worn.map(id=>{const o=id&&piece(id);if(o)o.visible=true;return o}),soon=worn.map(id=>!!id&&!PIECE[id]?.bad);
  const src=['cloak','hood','gloves'].map(sl=>{const st=SETOF[eq[sl]];return st?outfit(st):null}),ZI=window.LTZ?.items||{},zc=id=>ZI[id]?.col&&{c:ZI[id].col,m:()=>[]},h=src[1]?null:HOOD[eq.hood]||zc(eq.hood),g=src[2]?null:GLOVE[eq.gloves]||zc(eq.gloves),c=src[0]?null:CAPE[eq.cloak]||(ZI[eq.cloak]?.col?[ZI[eq.cloak].col,ZI[eq.cloak].trim||'#c9a45a']:null);/* zone gear brings its own color */
  api.cloth=[src[0]||H.skin,got[1]||null];for(const b of boots)b.visible=!src[0];parts(H.skin);const cover=[got[1],got[0],got[2]].map(o=>!!o?.userData.hide);show(H.skin,src.map((x,i)=>!x&&!cover[i]));/* a piece can ask to hide the part of him it fully covers */for(const n in outs)show(outs[n],src.map(x=>x===outs[n]));
  api.suit=src[0]&&src[0]===src[1]&&src[1]===src[2]?Object.keys(outs).find(n=>outs[n]===src[0]):'';
  /* a real 3D piece (here or still loading) replaces the old code-made parts, which only stay as a fallback for a missing file; only the dye under it stays */
  head.clear();if(h&&!soon[0])for(const o of h.m())head.add(o);
  for(const sd of['Right','Left']){hands[sd].clear();if(g&&!soon[2]){const m=P(g.m());if(sd==='Left'){m.scale.x=-1;m.material=matD}hands[sd].add(m)}}
  if(D.uHood){dv(D.uHood,h?.c);dv(D.uCloak,c?.[0]);dv(D.uGlove,g?.c)}
  api.capeTint?.(...(c?[c[0],c[1],1]:['#3d97a3','#c99a4a']))}
 /* real 3D clothes (tools/blender/gear.py): one file per item, 3d/models/gear/<item id>.js, loaded the first time it is needed. They hang on HIS skeleton over his own body */
 const PIECE={},GV='12230100';
 const pieceFx=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.16;')};/* a small lift so cloth reads in the dark */
 function piece(id){if(SETOF[id])return null;const q=PIECE[id]||(PIECE[id]={});if(q.o||q.bad)return q.o||null;const m=window.MODELS?.['g_'+id];if(!m){if(!q.ld){q.ld=1;const e=document.createElement('script');e.src=(window.LTM||'models/')+'gear/'+id+'.js?v='+GV;e.onload=()=>{e.remove();if(lastEq){kk='';kit(lastEq)}};e.onerror=()=>{e.remove();q.bad=1};document.head.append(e)}return null}
  const buf=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,A=(a,n,k)=>new T.BufferAttribute(a,n,k),g=new T.BufferGeometry(),sk=H.skin.skeleton,at={};sk.bones.forEach((b,i)=>at[b.name]=i);
  g.setAttribute('position',A(new Float32Array(buf(m.pos)),3));g.setAttribute('normal',A(new Int16Array(buf(m.nor)),3,true));g.setAttribute('uv',A(new Float32Array(buf(m.uv)),2));g.setAttribute('skinIndex',A(new Uint8Array(buf(m.ji)).map(i=>at[m.bones[i]]??0),4));g.setAttribute('skinWeight',A(new Uint8Array(buf(m.jw)),4,true));g.setIndex(A(new Uint16Array(buf(m.idx)),1));
  const tx=new T.TextureLoader().load(m.map);tx.encoding=T.sRGBEncoding;tx.flipY=false;tx.anisotropy=8;const mt=new T.MeshStandardMaterial({map:tx,roughness:.75,metalness:0,side:T.DoubleSide});rigMaps(T,m,mt);
  mt.onBeforeCompile=pieceFx;
  const o=new T.SkinnedMesh(g,mt);o.bind(sk,H.skin.bindMatrix.clone());o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.visible=false;H.skin.parent.add(o);o.userData.hide=!!m.hide;
  /* cloaks hang, soft hats sway, and gloves and metal helmets stay stiff */
  if(H.cloth){g.computeBoundingBox();const lo=g.boundingBox.min.y;H.cloth.dress(o,lo<.3?'cloak':lo>.85&&!/^(bhelm|z5cagehood|z5visor|v6helm)$/.test(id)?'hat':'stiff','piece')}return q.o=o}
 /* boots: under his own robe there was nothing, and now the hem lifts when he runs. Made where his feet were modeled, then hung on the leg and foot bones */
 const boots=[];for(const sd of['Left','Right']){const e=sd==='Left'?1:-1,sk=H.skin.skeleton,x=e*.21,on=(b,parts)=>{const i=sk.bones.findIndex(q=>q.name===sd+b);if(i<0)return;const m=P(parts);m.geometry.applyMatrix4(sk.boneInverses[i]);sk.bones[i].add(m);boots.push(m)};
  on('Leg',[[new T.CylinderGeometry(.085,.066,.34,14),'#2a1d18',[x,.29,.03]],[new T.CylinderGeometry(.096,.086,.07,14),'#4a2a1c',[x,.45,.03]],[new T.TorusGeometry(.078,.011,6,18),'#7a4a28',[x,.27,.03],[Math.PI/2,0,0]]]);
  on('Foot',[[new T.SphereGeometry(.078,16,12),'#2e201a',[x,.1,.03],[0,0,0],[.95,1.15,1.05]],[new T.SphereGeometry(.082,18,12),'#38261d',[x,.062,.15],[0,0,0],[.92,.72,1.5]],[new T.SphereGeometry(.086,18,10),'#120c0a',[x,.022,.11],[0,0,0],[.95,.26,1.85]],[new T.TorusGeometry(.066,.012,6,16),'#7a4a28',[x,.105,.1],[.75,0,0]]])}
 api.piece=piece;api.boots=boots;
 /* builds the two shaders every piece uses (with and without glowing parts) before the first one is found, so putting it on never stalls. on=false hides the stand-ins; they are kept so the shaders stay built */
 let wm=null;api.warmPieces=on=>{if(!wm){const c=document.createElement('canvas');c.width=c.height=1;const tx=s=>{const t=new T.CanvasTexture(c);t.flipY=false;if(s)t.encoding=T.sRGBEncoding;return t},g=new T.BufferGeometry(),hg=H.skin.geometry;for(const k in hg.attributes)g.setAttribute(k,hg.attributes[k]);g.setIndex([0,1,2]);
   wm=[0,1].map(e=>{const mt=new T.MeshStandardMaterial({map:tx(1),normalMap:tx(),roughness:.75,metalness:0,side:T.DoubleSide});if(e){mt.emissiveMap=tx(1);mt.emissive.setRGB(1,1,1)}mt.onBeforeCompile=pieceFx;H.cloth?.cloth(mt,'piece');const o=new T.SkinnedMesh(g,mt);o.bind(H.skin.skeleton,H.skin.bindMatrix.clone());o.frustumCulled=false;o.castShadow=o.receiveShadow=true;H.skin.parent.add(o);return o})}
  for(const o of wm)o.visible=on};
 window.OUTFITS_READY?.then(()=>{if(lastEq){kk='';kit(lastEq)}});/* an outfit that arrives after its set was put on appears then */
 return api}
