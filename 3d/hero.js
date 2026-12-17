/* Loaded by index.html through heroBody(game): everything it needs from the game is passed in. */
function heroBody({T,U,TAU,G,hero3,flame3,sprite,mesh,merge,paint,clamp,turn,calm,now}){
/* The Meshy Lamplighter. Legs follow where you walk, the body faces where you aim, and one arm holds the lantern. */
const HERO=window.MODELS?.hero&&window.loadRig?loadRig(T,MODELS.hero,1.75):null;
if(!HERO)return null;{hero3.clear();hero3.add(HERO.root);hero3.u={d:0};
 HERO.mat.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*(.16+smoothstep(.45,.65,diffuseColor.b)*1.3);')};/* only the pale eyes are this blue-white, so only they glow; the rest gets a small lift so he reads in the dark */
 const l=HERO.lan=new T.Group(),f=HERO.f=flame3('#ffc46a',.34),gl=sprite('#ffb85c',1.3,.6);f.position.y=gl.position.y=-.3;
 l.add(mesh(merge([[new T.TorusGeometry(.06,.016,5,10),'#c39a6a',[0,-.05,0]],[G.cyl(.02,.17,.12,6),'#c39a6a',[0,-.14,0]],[G.cyl(.16,.18,.05,6),'#c39a6a',[0,-.46,0]],...[0,1,2,3,4,5].map(i=>[G.cyl(.014,.014,.27,4),'#6b4a3a',[Math.cos(i*TAU/6)*.145,-.32,Math.sin(i*TAU/6)*.145]])]),paint,false),f,gl);const pl=new T.PointLight('#ffc98a',1.5,4,1.4);pl.position.set(.1,.25,.35);l.add(pl);hero3.add(l);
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
 const b=H.bone;if(H.hold>.01){/* turn the chest back toward the aim, then raise the lantern; an attack pushes it forward */
  b.Spine.parent.getWorldQuaternion(hq2);hq.setFromAxisAngle(hup,-H.legs*H.hold);const inv=hq2.clone().invert();b.Spine.quaternion.premultiply(inv.multiply(hq).multiply(hq2));
  const f=clamp(p.cd/.2,0,1),sway=calm?0:Math.sin(t*(go?11:2))*.05;b.Head.parent.getWorldQuaternion(hq2);hv.set(1,0,0).applyQuaternion(hero3.quaternion);hq.setFromAxisAngle(hv,-.42*H.w.Idle_3*H.hold);b.Head.quaternion.premultiply(hq2.clone().invert().multiply(hq).multiply(hq2));
  point3(b.RightArm,-.55+f*.2,-.55+f*.4,.65+f*.3,H.hold*.95);point3(b.RightForeArm,-.1,.12+sway,1,H.hold*.95)}
 drape(dt);b.RightHandMiddle1.getWorldPosition(hv);hero3.worldToLocal(hv);H.lan.position.set(hv.x,Math.max(hv.y-.02,.5),hv.z);H.f.scale.set(.34,.34*fl(1)*1.1,.34)}
heroPose.H=HERO;return heroPose}
