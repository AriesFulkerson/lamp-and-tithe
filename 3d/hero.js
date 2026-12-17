/* Loaded by index.html through heroBody(game): everything it needs from the game is passed in. */
function heroBody({T,U,TAU,G,hero3,flame3,sprite,mesh,merge,paint,clamp,turn,calm,now}){
/* The Meshy Lamplighter. Legs follow where you walk, the body faces where you aim, and one hand carries the lantern staff and the other the book. */
const HERO=window.MODELS?.hero&&window.loadRig?loadRig(T,MODELS.hero,1.75):null;
if(!HERO)return null;{hero3.clear();hero3.add(HERO.root);hero3.u={d:0};
 HERO.mat.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*(.16+smoothstep(.45,.65,diffuseColor.b)*1.3);')};/* only the pale eyes are this blue-white, so only they glow; the rest gets a small lift so he reads in the dark */
 const GE=HERO.gear=heroGear(T,HERO,hero3,{merge,G,flame3,sprite});HERO.f=GE.f;HERO.lan=GE.staff;
 const A=HERO.act;HERO.w={};for(const n in A){A[n].play();HERO.w[n]=n==='Idle_3'?1:0;if(n!=='Idle_3'&&n!=='Running'){A[n].setLoop(T.LoopOnce);A[n].clampWhenFinished=true}}A.Dead.timeScale=1.5;A.Roll_Dodge_1.timeScale=2.6;A.mage_soell_cast_7.timeScale=1.7;A.Hit_Reaction.timeScale=1.3;
 Object.assign(HERO,{mv:0,roll:0,hit:0,cast:0,inv:0,lamps:0,legs:0,hold:1,state:''})}
/* The cape. Worked out in the model's rest space, carried by the chest, and laid over both upper arms every frame. */
const CN=40,CR=[[0,0],[.22,0],[.44,0],[.66,0],[.88,0],[.88,1],[.96,1],[1,1],[.95,1]],cape=(()=>{const n=CN*CR.length,pos=new Float32Array(n*3),col=new Float32Array(n*3),idx=[],c=new T.Color(),g=new T.BufferGeometry();
 CR.forEach(([s,tr],r)=>{for(let i=0;i<CN;i++){const q=(r*CN+i)*3,fold=Math.cos(i/CN*TAU*10);c.set(tr?'#c99a4a':'#3d97a3').multiplyScalar(tr?1:.86+.16*s+.05*fold);col.set([c.r,c.g,c.b],q);if(r<CR.length-1){const a=r*CN+i,b=r*CN+(i+1)%CN;idx.push(a,a+CN,b,b,a+CN,b+CN)}}});
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(idx);
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0,side:T.DoubleSide}));m.material.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*.16;')};
 m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;HERO.root.add(m);m.lift=new Float32Array(n);return m})();
const cM=new T.Matrix4(),cI=new T.Matrix4(),ca=new T.Vector3(),cb=new T.Vector3(),cInv=HERO.skin.skeleton.boneInverses[HERO.bones.indexOf(HERO.bone.Spine2)];
function drape(dt){const b=HERO.bone,P=cape.geometry.attributes.position.array,L=cape.lift,n=L.length,want=new Float32Array(n),R=.15;
 HERO.root.updateMatrixWorld(true);cM.multiplyMatrices(b.Spine2.matrixWorld,cInv);cI.copy(HERO.root.matrixWorld).invert();cape.matrix.multiplyMatrices(cI,cM);cape.matrixWorldNeedsUpdate=true;cI.copy(cM).invert();
 CR.forEach(([s,tr],r)=>{for(let i=0;i<CN;i++){const q=r*CN+i,a=i/CN*TAU,w=.19+s*(.25+.05*Math.cos(a)**2)+(tr?.012:0)+s*.008*Math.cos(a*10);P[q*3]=Math.cos(a)*w;P[q*3+2]=Math.sin(a)*w;P[q*3+1]=1.2-.27*s**1.15+(tr?.008:0)-(r===CR.length-1?.03:0)}});
 for(const[u,l]of[[b.LeftArm,b.LeftForeArm],[b.RightArm,b.RightForeArm]]){u.getWorldPosition(ca).applyMatrix4(cI);l.getWorldPosition(cb).applyMatrix4(cI);const dx=cb.x-ca.x,dz=cb.z-ca.z,h2=dx*dx+dz*dz+1e-5,slope=(cb.y-ca.y)/Math.sqrt(h2),cs=Math.min(3,Math.hypot(1,slope));
  for(let q=0;q<n;q++){const x=P[q*3],z=P[q*3+2],t=clamp(((x-ca.x)*dx+(z-ca.z)*dz)/h2,0,1),d2=(x-ca.x-dx*t)**2+(z-ca.z-dz*t)**2;if(d2<R*R)want[q]=Math.max(want[q],ca.y+(cb.y-ca.y)*t+Math.sqrt(R*R-d2)*(t>0&&t<1?cs:1)-P[q*3+1])}}
 /* spread the lift so the cloth tents over the arm instead of creasing around it */
 for(let k=0;k<3;k++)for(let r=0;r<CR.length;r++){const o=r*CN,w=want.slice(o,o+CN);for(let i=0;i<CN;i++)want[o+i]=Math.max(w[i],(w[(i+1)%CN]+w[(i+CN-1)%CN])*.47)}
 const k=1-Math.exp(-dt*22);for(let q=0;q<n;q++){L[q]+=(Math.min(want[q],.42)-L[q])*k;P[q*3+1]+=L[q]}
 cape.geometry.attributes.position.needsUpdate=true;cape.geometry.computeVertexNormals()}
HERO.drape=drape;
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
  const f=clamp(p.cd/.2,0,1),sway=calm?0:Math.sin(t*(go?11:2))*.05;b.Head.parent.getWorldQuaternion(hq2);hv.set(1,0,0).applyQuaternion(hero3.quaternion);hq.setFromAxisAngle(hv,-.42*H.w.Idle_3*H.hold);b.Head.quaternion.premultiply(hq2.clone().invert().multiply(hq).multiply(hq2));
  /* the staff is carried at his side and swung forward on an attack; the book is held against his hip */
  point3(b.RightArm,-.3,-1+f*.55,.22+f*.7,H.hold*.95);point3(b.RightForeArm,-.06,-.12+f*.35+sway,1,H.hold*.95);
  point3(b.LeftArm,.3,-1,.22,H.hold*.9);point3(b.LeftForeArm,K.fore[0],K.fore[1],K.fore[2],H.hold*.9)}
 /* the hands keep some hold on the staff and book through a dash, a cast or a flinch, so the props don't flail */
 H.gear.pose(st==='Dead'?H.hold:Math.max(H.hold,st==='Roll_Dodge_1'?.45:.65),H.hold>.01?clamp(p.cd/.2,0,1):0);drape(dt);H.f.scale.set(.3,.3*fl(1)*1.1,.3)}
heroPose.H=HERO;return heroPose}
/* The Lamplighter's staff (right hand) and book (left hand), matched to the statue sculpt, and the grip that holds them.
   Each hand gets a "grip frame" worked out from its own bones at rest: x runs along the knuckles (index side for the right hand),
   y runs out along the fingers, z points out of the palm. The props sit in that frame, so they stay in the fist whatever the arm does. */
function heroGear(T,H,hero3,{merge,G,flame3,sprite}){
 const R=H.root,bone=H.bone,s=R.scale.x,V=()=>new T.Vector3(),wp=n=>bone[n].getWorldPosition(V());R.updateMatrixWorld(true);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.2});mat.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*.16;')};
 const P=parts=>{const m=new T.Mesh(merge(parts),mat);m.castShadow=m.receiveShadow=true;return m},grip={};
 for(const sd of['Right','Left']){const h=bone[sd+'Hand'],hp=wp(sd+'Hand'),Y=wp(sd+'HandMiddle3').sub(hp).normalize(),Z=V().crossVectors(Y,wp(sd+'HandIndex1').sub(wp(sd+'HandRing1'))).normalize();
  if(Z.dot(wp(sd+'HandThumb1').sub(hp))<0)Z.negate();const X=V().crossVectors(Y,Z).normalize();Z.crossVectors(X,Y);
  const g=new T.Group();g.quaternion.copy(h.getWorldQuaternion(new T.Quaternion()).invert().multiply(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z))));g.scale.setScalar(1/s);h.add(g);
  const rest={};for(const n in bone)if(n.startsWith(sd+'Hand')&&n!==sd+'Hand'&&/\d$/.test(n))rest[n]=bone[n].quaternion.clone();
  grip[sd]={g,inv:g.quaternion.clone().invert(),rest}}
 const wood='#5a3a24',gold='#c8902e',brass='#b8862e';
 /* the staff: built standing up, then laid along the right grip's x so the lantern rises from the index-finger side of the fist */
 const staff=new T.Group(),up=new T.Group();up.rotation.z=-Math.PI/2;staff.add(up);grip.Right.g.add(staff);
 up.add(P([[G.cyl(.022,.027,1.92,8),wood,[0,.1,0]],[G.cyl(.033,.03,.07,8),gold,[0,-.84,0]],[G.cyl(.031,.031,.035,8),gold,[0,-.22,0]],[G.cyl(.03,.03,.035,8),gold,[0,.2,0]],[G.cyl(.029,.029,.03,8),gold,[0,.62,0]],
  [G.cyl(.05,.028,.07,8),gold,[0,1.04,0]],[G.box(.2,.03,.2),brass,[0,1.085,0]],...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[G.box(.024,.22,.024),brass,[a*.088,1.2,b*.088]]),
  [G.box(.21,.025,.21),brass,[0,1.315,0]],[G.cyl(0,.16,.12,4),brass,[0,1.385,0],[0,Math.PI/4,0]],[G.cyl(.012,.012,.03,6),brass,[0,1.455,0]],[new T.TorusGeometry(.038,.012,6,14),brass,[0,1.5,0]]]));
 const glass=new T.Mesh(new T.BoxGeometry(.16,.2,.16),new T.MeshBasicMaterial({color:'#ffcf7a',transparent:true,opacity:.28,depthWrite:false}));glass.position.y=1.2;
 const f=flame3('#ffc46a',.3),gl=sprite('#ffb85c',1.3,.6),pl=new T.PointLight('#ffc98a',1.5,4,1.4);f.position.y=1.14;gl.position.y=pl.position.y=1.2;up.add(glass,f,gl,pl);
 /* the book: leather covers, cream pages, a round spine, gold corners and clasp, and a small gold flame on the front */
 const book=P([[G.box(.2,.27,.072),'#5c2418',[0,0,0]],[G.box(.19,.25,.056),'#e6d6ae',[.012,0,0]],[G.cyl(.038,.038,.27,8),'#4a1c12',[-.1,0,0]],
  ...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[G.box(.05,.05,.082),gold,[a*.082,b*.112,0]]),[G.box(.05,.034,.084),gold,[.1,0,0]],[G.ball(.026,8),gold,[.01,.01,.038],[0,0,0],[1,1.7,.35]]]);
 grip.Left.g.add(book);
 /* tuning: where each prop sits in its fist, and how far each finger joint bends (1 is the knuckle, 3 the tip) */
 const K=heroGear.K={staff:[0,0,0],book:[.02,.13,.075],curlR:[1,1.05,.85],curlL:[.35,.3,.2],thumbR:[.3,.5,.4],thumbL:[.2,.2,.1],thumbAxis:[1,0,0],fore:[-.3,.3,1],bookY:[0,-1,.15],bookZ:[-.45,0,-1]};
 const qa=new T.Quaternion(),qb=new T.Quaternion(),qh=new T.Quaternion(),xa=new T.Vector3(1,0,0),ta=new T.Vector3(),M=new T.Matrix4(),bx=V(),by=V(),bz=V();
 function curl(sd,fing,thumb){const r=grip[sd].rest;ta.fromArray(K.thumbAxis).normalize();for(const n in r){const j=+n.slice(-1)-1,th=n.includes('Thumb');bone[n].quaternion.copy(r[n]).multiply(qa.setFromAxisAngle(th?ta:xa,-(th?thumb:fing)[j]))}}
 /* turn a hand so its grip frame lines up with axes given in the hero's own space (z forward); x or y is kept exact, z follows */
 function aim(sd,a,Z,w,keepY){if(w<.01)return;const k=keepY?by:bx;k.copy(a).normalize();bz.copy(Z).addScaledVector(k,-Z.dot(k)).normalize();if(keepY)bx.crossVectors(by,bz);else by.crossVectors(bz,bx);
  hero3.getWorldQuaternion(qh);qa.setFromRotationMatrix(M.makeBasis(bx,by,bz)).premultiply(qh).multiply(grip[sd].inv);const h=bone[sd+'Hand'];h.parent.getWorldQuaternion(qb).invert();h.quaternion.slerp(qb.multiply(qa),w);h.updateMatrixWorld(true)}
 const sa=V(),sz=V(),c1=V(),c2=V(),cv=V();
 /* the middle of the curled fingers, in the grip frame: halfway between each knuckle and its fingertip */
 function hollow(sd){const g=grip[sd].g;cv.set(0,0,0);for(const n of['Index','Middle','Ring']){bone[sd+'Hand'+n+'1'].getWorldPosition(c1);bone[sd+'Hand'+n+'3'].localToWorld(c2.set(0,.034,0));cv.add(g.worldToLocal(c1.add(c2).multiplyScalar(.5)))}return cv.multiplyScalar(1/3)}
 function pose(hold,f){curl('Right',K.curlR,K.thumbR);curl('Left',K.curlL,K.thumbL);
  aim('Right',sa.set(-.12,1,.12+f*1.1),sz.set(1,0,.35),hold);aim('Left',sa.fromArray(K.bookY),sz.fromArray(K.bookZ),hold*.9,true);
  const c=hollow('Right');staff.position.set(K.staff[0],c.y+K.staff[1],c.z+K.staff[2]);book.position.fromArray(K.book)}
 return{staff,book,f,pl,grip,pose}}
