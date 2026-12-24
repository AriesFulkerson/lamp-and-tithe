/* The Lamp and the Tithe: cloth for the Lamplighter (dev chat's file).
   Two hanging nets of points go round him: one under the belt (the robe) and one under the shoulders (the cloak). Each point has weight, is tied to
   its neighbors, is pushed away by his legs, his body and the floor, and is dragged by the air. The robe and cloak meshes are bent to follow the nets
   on the graphics card, so any set works without being rebuilt. Hats and the flame on his head bend a little behind his movements. */
window.CLOTH=(T,H)=>{
const C=24,R=9,TAU=Math.PI*2,sk=H.skin.skeleton,at={};sk.bones.forEach((b,i)=>at[b.name]=i);if(at.Hips==null||at.Spine2==null)return null;
/* top: where the cloth starts, hem: its lowest point; k: how strongly it keeps its shape at the hem; d: how much speed it keeps */
const net=(bone,top,hem,k,d)=>({bi:at[bone],top,hem,k,d,rest:new Float64Array(C*R*3),rad:new Float64Array(C*R),p:new Float64Array(C*R*3),q:new Float64Array(C*R*3),g0:new Float64Array(C*R*3),g1:new Float64Array(C*R*3),lv:new Float64Array(C*R),lh:new Float64Array(C*R),A:new T.Matrix4(),live:false,on:true});
const N=[net('Hips',.88,.0,.013,.93),net('Spine2',1.24,.02,.0075,.94)];
const data=new Uint16Array(C*R*2*4),tex=new T.DataTexture(data,C,R*2,T.RGBAFormat,T.HalfFloatType);tex.wrapS=T.RepeatWrapping;tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
const U={clT:{value:tex},clA:{value:N.map(n=>n.A)},clR:{value:N.map(n=>new T.Vector2(n.top,n.hem))},clL:{value:new T.Vector3()},clF:{value:0}};
const HEAD=`attribute vec3 aCl;uniform sampler2D clT;uniform mat4 clA[2];uniform vec2 clR[2];uniform vec3 clL;uniform float clF;
vec3 clD(int k,float a,float y){vec2 r=k==0?clR[0]:clR[1];float v=clamp((r.x-y)/(r.x-r.y),0.,1.)*${R-1}.+.5+float(k)*${R}.;return texture2D(clT,vec2(a/6.2831853+.5/${C}.,v/${R*2}.)).xyz;}
vec3 clP(int k,vec3 b){mat4 m=k==0?clA[0]:clA[1];return(m*vec4(b,1.)).xyz+clD(k,atan(b.x,b.z),b.y);}
vec3 clN(int k,vec3 b,vec3 n){mat4 m=k==0?clA[0]:clA[1];float a=atan(b.x,b.z),r=max(length(b.xz),.08);vec3 ea=vec3(cos(a),0.,-sin(a)),er=vec3(sin(a),0.,cos(a));
 vec3 A=mat3(m)*ea+(clD(k,a+.2,b.y)-clD(k,a-.2,b.y))/(.4*r),Y=mat3(m)*vec3(0.,1.,0.)+(clD(k,a,b.y+.08)-clD(k,a,b.y-.08))/.16,Q=normalize(cross(A,Y));
 return normalize(cross(Y,Q)*dot(n,ea)+cross(Q,A)*dot(n,vec3(0.,1.,0.))+cross(A,Y)*dot(n,er));}
`;
const POS=`#include <skinning_vertex>
 if(aCl.x>0.)transformed=mix(transformed,clP(0,position),aCl.x);if(aCl.y>0.)transformed=mix(transformed,clP(1,position),aCl.y);
 if(aCl.z>0.)transformed+=(clL+vec3(sin(clF*7.3+position.y*9.),0.,cos(clF*5.9+position.y*8.))*.012)*aCl.z;`;
const NOR=`#include <skinnormal_vertex>
 if(aCl.x>0.)objectNormal=normalize(mix(objectNormal,clN(0,position,normal),aCl.x));if(aCl.y>0.)objectNormal=normalize(mix(objectNormal,clN(1,position,normal),aCl.y));`;
const bend=(q,n)=>{Object.assign(q.uniforms,U);q.vertexShader=HEAD+q.vertexShader.replace('#include <skinning_vertex>',POS);if(n)q.vertexShader=q.vertexShader.replace('#include <skinnormal_vertex>',NOR)};
/* a material keeps its own changes and also learns to bend. key: a different word for each different set of changes (three would mix them up otherwise) */
const cloth=(m,key)=>{const f=m.onBeforeCompile;m.onBeforeCompile=q=>{f.call(m,q);bend(q,true)};m.customProgramCacheKey=()=>'cloth-'+key;return m};
const dep=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),dis=new T.MeshDistanceMaterial();for(const m of[dep,dis]){m.onBeforeCompile=q=>bend(q,false);m.customProgramCacheKey=()=>'cloth-shadow'}
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
/* where his legs are in the shape he was modeled in */
const bp=n=>{const e=sk.boneInverses[at[n]].clone().invert().elements;return[e[12],e[13],e[14]]},LEG=[];for(const s of['Left','Right']){const a=bp(s+'UpLeg'),b=bp(s+'Leg'),c=bp(s+'Foot'),d=bp(s+'ToeBase');LEG.push([a,b,.15],[b,c,.14],[c,d,.13],[d,[d[0],d[1],d[2]+.08],.12])}
const seg=(x,y,z,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2];let t=((x-a[0])*u+(y-a[1])*v+(z-a[2])*w)/(u*u+v*v+w*w);t=Math.max(0,Math.min(1,t));return Math.hypot(x-a[0]-u*t,y-a[1]-v*t,z-a[2]-w*t)};
/* long triangles cannot bend, so the ones in hanging cloth are cut in half until their sides are short */
function fine(g,lo,hi,max){const at0=g.attributes,names=Object.keys(at0),src={};for(const k of names){const a=at0[k];src[k]={n:a.itemSize,a:Array.from(a.array),norm:a.normalized,K:a.array.constructor}}
 let ix=Array.from(g.index.array),P=src.position.a,cnt=at0.position.count,cut=0;
 const bones=i=>{const m=new Map();for(const v of i)for(let k=0;k<4;k++){const w=src.skinWeight.a[v*4+k];if(w)m.set(src.skinIndex.a[v*4+k],(m.get(src.skinIndex.a[v*4+k])||0)+w/2)}return[...m].sort((a,b)=>b[1]-a[1]).slice(0,4)};
 for(let pass=0;pass<4;pass++){const mid=new Map(),out=[],len=(a,b)=>Math.hypot(P[a*3]-P[b*3],P[a*3+1]-P[b*3+1],P[a*3+2]-P[b*3+2]),need=(a,b)=>{const y=(P[a*3+1]+P[b*3+1])/2;return y<hi&&y>lo&&len(a,b)>max};
  const M=(a,b)=>{const k=a<b?a*1e6+b:b*1e6+a;let m=mid.get(k);if(m!=null)return m;m=cnt++;mid.set(k,m);cut++;
   for(const n of names){const s=src[n];if(n==='skinIndex'||n==='skinWeight')continue;for(let j=0;j<s.n;j++)s.a[m*s.n+j]=(s.a[a*s.n+j]+s.a[b*s.n+j])/2}
   const L=bones([a,b]),sum=L.reduce((q,x)=>q+x[1],0)||1,full=src.skinWeight.norm?(src.skinWeight.K===Uint8Array?255:65535):1;for(let j=0;j<4;j++){src.skinIndex.a[m*4+j]=L[j]?.[0]||0;src.skinWeight.a[m*4+j]=(L[j]?.[1]||0)/sum*full}return m};
  let any=false;for(let t=0;t<ix.length;t+=3){const[a,b,c]=[ix[t],ix[t+1],ix[t+2]],e=[need(a,b),need(b,c),need(c,a)],n=e[0]+e[1]+e[2];
   if(!n){out.push(a,b,c);continue}any=true;
   if(n===3){const x=M(a,b),y=M(b,c),z=M(c,a);out.push(a,x,z,x,b,y,z,y,c,x,y,z);continue}
   const r=n===1?(e[0]?[a,b,c]:e[1]?[b,c,a]:[c,a,b]):(!e[2]?[a,b,c]:!e[0]?[b,c,a]:[c,a,b]),x=M(r[0],r[1]);
   if(n===1)out.push(r[0],x,r[2],x,r[1],r[2]);else{const y=M(r[1],r[2]);out.push(x,r[1],y,r[0],x,y,r[0],y,r[2])}}
  ix=out;if(!any)break}
 if(!cut)return g;const o=new T.BufferGeometry();for(const k of names){const s=src[k];o.setAttribute(k,new T.BufferAttribute(new s.K(s.a),s.n,s.norm))}o.setIndex(new T.BufferAttribute(cnt>65535?new Uint32Array(ix):new Uint16Array(ix),1));return o}
const ARM=sk.bones.map(b=>/(Arm|Hand|Shoulder)/.test(b.name)?/Shoulder/.test(b.name)?.35:1:/^(Neck|Head)/.test(b.name)?1:0),hipB=at.Hips;
/* kind: 'body' (his own robe), 'outfit' (a whole-body outfit with a cape), 'cloak', 'hat' */
function dress(m,kind,key){
 let g=m.geometry;if(kind!=='hat')m.geometry=g=fine(g,.02,kind==='body'?.85:1.25,.085);
 const P=g.attributes.position,I=g.attributes.skinIndex,W=g.attributes.skinWeight,n=P.count,w=new Float32Array(n*3);
 for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),arm=I.getX(i)<ARM.length?ARM[I.getX(i)]*W.getX(i)+ARM[I.getY(i)]*W.getY(i)+ARM[I.getZ(i)]*W.getZ(i)+ARM[I.getW(i)]*W.getW(i):0,free=1-ss(.1,.6,arm);
  if(kind==='hat'){w[i*3+2]=Math.pow(Math.max(0,(y-1.62)/.6),1.5);continue}
  if(kind==='cloak'){w[i*3+1]=ss(1.24,1.0,y)*(y<.75?1:free);continue}
  let leg=1;if(kind==='outfit'){let d=9;for(const[a,b,r]of LEG)d=Math.min(d,seg(x,y,z,a,b)-r);leg=ss(.0,.05,d);if(y>.62)leg=1}
  w[i*3]=ss(.88,.7,y)*free*leg;if(kind==='outfit')w[i*3+1]=ss(-.1,-.22,z)*ss(1.24,1.02,y)*free*leg;
  if(kind==='body'&&y>1.77&&Math.hypot(x,z)<.075)w[i*3+2]=(y-1.77)*1.6}
 g.setAttribute('aCl',new T.BufferAttribute(w,3));m.userData.kind=kind;for(const mt of[].concat(m.material))cloth(mt,key);m.customDepthMaterial=dep;m.customDistanceMaterial=dis;return m}
/* the resting shape of a net is read from the cloth it moves */
function shape(k,m){const n=N[k];n.live=false;if(!m)return;const g=m.geometry,S=g.userData.net||(g.userData.net={});if(!S[k]){const P=g.attributes.position,w=g.attributes.aCl,b=Array.from({length:C*R},()=>[]);
  for(let i=0;i<P.count;i++){if(w.array[i*3+k]<.4)continue;const x=P.getX(i),z=P.getZ(i),y=P.getY(i),c=((Math.round(Math.atan2(x,z)/TAU*C)%C)+C)%C,j=Math.max(0,Math.min(R-1,Math.round((n.top-y)/(n.top-n.hem)*(R-1))));b[j*C+c].push(Math.hypot(x,z))}
  const r=b.map(a=>a.length?a.sort((x,y)=>x-y)[Math.floor(a.length*.85)]:0);
  for(let p=0;p<C;p++){const o=r.slice();for(let j=0;j<R;j++)for(let c=0;c<C;c++)if(!o[j*C+c]){let s=0,q=0;for(const[dj,dc]of[[0,1],[0,-1],[1,0],[-1,0]]){const J=j+dj;if(J<0||J>=R)continue;const v=o[J*C+(c+dc+C)%C];if(v){s+=v;q++}}if(q)r[j*C+c]=s/q}}
  /* smoothed, so one deep fold does not make a kink */
  S[k]=r.map((v,i)=>{const j=Math.floor(i/C),c=i%C;return((v||.36)*2+(r[j*C+(c+1)%C]||.36)+(r[j*C+(c+C-1)%C]||.36))/4})}
 for(let j=0;j<R;j++)for(let c=0;c<C;c++){const i=j*C+c,a=c/C*TAU,r=S[k][i];n.rad[i]=r;n.rest[i*3]=Math.sin(a)*r;n.rest[i*3+1]=n.top-(n.top-n.hem)*j/(R-1);n.rest[i*3+2]=Math.cos(a)*r}
 const d=(a,b)=>Math.hypot(n.rest[a*3]-n.rest[b*3],n.rest[a*3+1]-n.rest[b*3+1],n.rest[a*3+2]-n.rest[b*3+2]);for(let j=0;j<R;j++)for(let c=0;c<C;c++){const i=j*C+c;n.lv[i]=j?d(i,i-C):0;n.lh[i]=d(i,j*C+(c+1)%C)}}
let worn=[];function wear(body,cloak){if(worn[0]===body&&worn[1]===cloak)return;worn=[body,cloak];shape(0,body);shape(1,cloak||(body?.userData.kind==='outfit'?body:null));N[1].on=!!(cloak||body?.userData.kind==='outfit')}
const m4=new T.Matrix4(),inv=new T.Matrix4(),v=new T.Vector3(),hw=new T.Vector3(),hp=new T.Vector3(),hv=new T.Vector3(),caps=LEG.filter((_,i)=>i%4<3).map(()=>new Float64Array(7)),bn=['UpLeg','Leg','Foot','ToeBase'];let acc=0,s=1,time=0,headOn=false;
/* once a frame, after he has been posed. calm: no wind */
function step(dt,calm){if(!U.clA)return;dt=Math.min(dt,.1);time+=dt;U.clF.value=calm?0:time%1000;s=H.root.getWorldScale(v).x;inv.copy(H.skin.matrixWorld).invert();
 let ci=0;for(const S of['Left','Right'])for(let k=0;k<3;k++){const c=caps[ci++],a=sk.bones[at[S+bn[k]]].matrixWorld.elements,b=sk.bones[at[S+bn[k+1]]].matrixWorld.elements;c[0]=a[12];c[1]=a[13];c[2]=a[14];c[3]=b[12];c[4]=b[13];c[5]=b[14];c[6]=[.14,.15,.14][k]*s}
 for(const n of N){if(!n.on)continue;const B=sk.bones[n.bi].matrixWorld;m4.multiplyMatrices(B,sk.boneInverses[n.bi]);n.A.multiplyMatrices(inv,m4);const e=m4.elements;
  /* lower down the cloth hangs straight from its top edge instead of leaning with him; upside down (a roll, a fall) it just follows */
  const up=ss(.3,.85,e[5]/s),fx=e[8],fz=e[10],fl=Math.hypot(fx,fz)||1,yaw=Math.atan2(fx,fz),sn=fx/fl*s,cs=fz/fl*s;n.g0.set(n.g1);
  /* most of a turn carries the cloth round with him, so a quick about-face swirls it instead of flinging it up */
  if(n.live){let d=yaw-n.yaw;d-=TAU*Math.round(d/TAU);d*=up*.82;if(Math.abs(d)>1e-4){const co=Math.cos(d),si=Math.sin(d),X=e[12],Z=e[14];for(const a of[n.p,n.q,n.g0])for(let i=0;i<a.length;i+=3){const x=a[i]-X,z=a[i+2]-Z;a[i]=X+x*co+z*si;a[i+2]=Z-x*si+z*co}}}n.yaw=yaw;n.up=up;
  for(let j=0;j<R;j++){const h=up*.75*j/(R-1);for(let c=0;c<C;c++){const i=(j*C+c)*3,x=n.rest[i],y=n.rest[i+1],z=n.rest[i+2],o=c*3,X=n.rest[o],Y=n.rest[o+1],Z=n.rest[o+2];
   const ax=e[0]*x+e[4]*y+e[8]*z+e[12],ay=e[1]*x+e[5]*y+e[9]*z+e[13],az=e[2]*x+e[6]*y+e[10]*z+e[14],tx=e[0]*X+e[4]*Y+e[8]*Z+e[12],ty=e[1]*X+e[5]*Y+e[9]*Z+e[13],tz=e[2]*X+e[6]*Y+e[10]*Z+e[14],dx=x-X,dy=(y-Y)*s,dz=z-Z;
   n.g1[i]=ax+(tx+dx*cs+dz*sn-ax)*h;n.g1[i+1]=ay+(ty+dy-ay)*h;n.g1[i+2]=az+(tz-dx*sn+dz*cs-az)*h}}
  if(!n.live||Math.hypot(n.g1[0]-n.g0[0],n.g1[2]-n.g0[2])>1.6){n.p.set(n.g1);n.q.set(n.g1);n.g0.set(n.g1);n.live=true}}
 const h=1/120;acc+=dt;let k=Math.min(8,Math.floor(acc/h));acc-=k*h;if(acc>h)acc=0;
 for(let i=1;i<=k;i++)for(const n of N)if(n.on)sub(n,i/k,time-dt+dt*i/k,calm);
 const K=T.DataUtils.toHalfFloat,E=inv.elements;for(let q=0;q<2;q++){const n=N[q];if(!n.on)continue;const e=n.A.elements;for(let i=0;i<C*R;i++){const a=i*3,x=n.p[a],y=n.p[a+1],z=n.p[a+2],rx=n.rest[a],ry=n.rest[a+1],rz=n.rest[a+2],o=(q*C*R+i)*4,cl=f=>K(Math.max(-4,Math.min(4,f||0)));
  data[o]=cl(E[0]*x+E[4]*y+E[8]*z+E[12]-(e[0]*rx+e[4]*ry+e[8]*rz+e[12]));data[o+1]=cl(E[1]*x+E[5]*y+E[9]*z+E[13]-(e[1]*rx+e[5]*ry+e[9]*rz+e[13]));data[o+2]=cl(E[2]*x+E[6]*y+E[10]*z+E[14]-(e[2]*rx+e[6]*ry+e[10]*rz+e[14]))}}
 tex.needsUpdate=true;
 /* the lagging top of hats and flame: one point on a spring over his head */
 const he=sk.bones[at.Head].matrixWorld;hw.set(0,.5,0).applyMatrix4(he);if(!headOn||hw.distanceTo(hp)>1.6){hp.copy(hw);hv.set(0,0,0);headOn=true}
 for(let i=0;i<k;i++){hv.addScaledVector(v.copy(hw).sub(hp),330*h);hv.multiplyScalar(Math.exp(-15*h));hp.addScaledVector(hv,h)}
 v.copy(hp).sub(hw);v.y*=.3;const l=v.length(),M=.3;if(l>M){v.multiplyScalar(M/l)}U.clL.value.copy(v).transformDirection(inv).multiplyScalar(Math.min(l,M)/s)}
function sub(n,f,t,calm){const{p,q,g0,g1,lv,lh,rad}=n,cl=n===N[1];
 for(let j=0;j<R;j++){const u=j/(R-1),ks=n.k+(.3-n.k)*Math.pow(1-u,3),dm=n.d;for(let c=0;c<C;c++){const i=(j*C+c)*3,gx=g0[i]+(g1[i]-g0[i])*f,gy=g0[i+1]+(g1[i+1]-g0[i+1])*f,gz=g0[i+2]+(g1[i+2]-g0[i+2])*f;
  if(!j){p[i]=q[i]=gx;p[i+1]=q[i+1]=gy;p[i+2]=q[i+2]=gz;continue}
  const x=p[i],y=p[i+1],z=p[i+2];let wx=0,wz=0;if(!calm){const a=c/C*TAU,b=(cl?1:.6)*u*.00022;wx=(Math.sin(t*1.7+a*2+u*3)+.6*Math.sin(t*3.9+a*3))*b;wz=(Math.cos(t*1.4+a*2+u*2)+.6*Math.sin(t*4.3+a*4+u))*b}
  p[i]=x+(x-q[i])*dm+(gx-x)*ks+wx;p[i+1]=y+(y-q[i+1])*dm+(gy-y)*ks;p[i+2]=z+(z-q[i+2])*dm+(gz-z)*ks+wz;q[i]=x;q[i+1]=y;q[i+2]=z}}
 const e=n.B||(n.B=new T.Matrix4());e.copy(H.skin.matrixWorld).multiply(n.A);const E=e.elements;/* his body's own middle line, for keeping cloth outside it */
 for(let it=0;it<3;it++){
  for(let j=1;j<R;j++)for(let c=0;c<C;c++){const i=(j*C+c)*3,a=i-C*3;let x=p[i]-p[a],y=p[i+1]-p[a+1],z=p[i+2]-p[a+2],d=Math.sqrt(x*x+y*y+z*z)||1e-6,k=(d-lv[j*C+c]*s)/d;const w=j===1?1:.5;x*=k;y*=k;z*=k;p[i]-=x*w;p[i+1]-=y*w;p[i+2]-=z*w;if(j>1){p[a]+=x*.5;p[a+1]+=y*.5;p[a+2]+=z*.5}}
  for(let j=1;j<R;j++)for(let c=0;c<C;c++){const i=(j*C+c)*3,a=(j*C+(c+1)%C)*3,L=lh[j*C+c]*s;const x=p[i]-p[a],y=p[i+1]-p[a+1],z=p[i+2]-p[a+2],d=Math.sqrt(x*x+y*y+z*z)||1e-6,lo=L*.72,hi=L*1.18;if(d>lo&&d<hi)continue;const k=(d-(d<lo?lo:hi))/d*.4;p[i]-=x*k;p[i+1]-=y*k;p[i+2]-=z*k;p[a]+=x*k;p[a+1]+=y*k;p[a+2]+=z*k}
  for(let j=1;j<R;j++)for(let c=0;c<C;c++){const i=(j*C+c)*3;
   for(const b of caps){const ux=b[3]-b[0],uy=b[4]-b[1],uz=b[5]-b[2];let w=((p[i]-b[0])*ux+(p[i+1]-b[1])*uy+(p[i+2]-b[2])*uz)/(ux*ux+uy*uy+uz*uz);w=w<0?0:w>1?1:w;const x=p[i]-b[0]-ux*w,y=p[i+1]-b[1]-uy*w,z=p[i+2]-b[2]-uz*w,d=Math.sqrt(x*x+y*y+z*z),r=b[6]*(cl?1.25:1);if(d<r&&d>1e-5){const k=(r-d)/d;p[i]+=x*k;p[i+1]+=y*k;p[i+2]+=z*k}}
   /* never through his middle: each point stays on its own side, and the cloak stays outside the robe */
   const T0=(j/(R-1))*(n.top-n.hem),cy=n.top-T0,ox=E[4]*cy+E[12],oy=E[5]*cy+E[13],oz=E[6]*cy+E[14],a=c/C*TAU,sx=Math.sin(a),cz=Math.cos(a),dx=(E[0]*sx+E[8]*cz)/s,dy=(E[1]*sx+E[9]*cz)/s,dz=(E[2]*sx+E[10]*cz)/s;
   let min=rad[j*C+c]*(cl?.7:.62)*s;const out=(p[i]-ox)*dx+(p[i+1]-oy)*dy+(p[i+2]-oz)*dz;
   if(cl&&N[0].live){const J=Math.min(R-1,Math.max(0,Math.round((N[0].top-cy)/(N[0].top-N[0].hem)*(R-1))));if(cy<N[0].top){const m=(J*C+c)*3,P=N[0].p;min=Math.max(min,Math.min(rad[j*C+c]*1.6*s,(P[m]-ox)*dx+(P[m+1]-oy)*dy+(P[m+2]-oz)*dz+.02))}}
   if(out<min){const k=min-out;p[i]+=dx*k;p[i+1]+=dy*k;p[i+2]+=dz*k}
   const hi=g1[i+1]+(.1+.3*(1-n.up)+.12*j/(R-1))*s;if(p[i+1]>hi)p[i+1]=hi;if(p[i+1]<.012)p[i+1]=.012}}}
return{dress,cloth,wear,step,N,U}};
