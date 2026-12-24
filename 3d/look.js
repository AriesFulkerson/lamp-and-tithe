/* The Lamp and the Tithe: the look of the picture (dev chat's file).
   1. surfaces(T): small changes to three's own shaders, made before any material is built. Pictures on models also give them relief, lit
      parts are a little glossier than dark ones, and edges catch a thin cold light.
   2. make(T,R): draws the scene into a picture first, then adds contact shadows (AO), glow that spills from bright things, color and grain.
      The scene is drawn exactly as it would be on screen (same tone and color), so turning this off never rebuilds a shader.
   level: 2 everything, 1 no contact shadows, 0 straight to the screen. */
window.LOOK=(()=>{
const surfaces=T=>{const C=T.ShaderChunk;
 C.normal_fragment_maps+=`
#if defined(STANDARD) && defined(USE_MAP) && !defined(USE_NORMALMAP) && !defined(USE_BUMPMAP)
 {const vec3 lw=vec3(.3,.6,.1);vec2 ux=dFdx(vUv),uy=dFdy(vUv);float h0=dot(texture2D(map,vUv).rgb,lw);
 vec2 dh=vec2(dot(texture2D(map,vUv+ux).rgb,lw)-h0,dot(texture2D(map,vUv+uy).rgb,lw)-h0)*.035;
 vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1)*faceDirection;
 vec3 g=sign(dt)*(dh.x*r1+dh.y*r2);normal=normalize(abs(dt)*normal-g);}
#endif`;
 C.roughnessmap_fragment+=`
#if defined(STANDARD) && defined(USE_MAP)
 roughnessFactor=clamp(roughnessFactor*mix(1.12,.7,smoothstep(.04,.45,dot(diffuseColor.rgb,vec3(.3,.6,.1)))),.2,1.);
#endif`;
 C.lights_fragment_end+=`
#ifdef STANDARD
 {float rm=1.-saturate(dot(geometry.viewDir,geometry.normal));rm*=rm*rm;reflectedLight.indirectDiffuse+=rm*(diffuseColor.rgb+.06)*vec3(.5,.58,.85)*.55;}
#endif`};
/* the painted ground is one big picture, soft up close: this adds grain, blotches and small bumps that stay sharp */
const earth=(m,w,h)=>{m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
 float eh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
 float en(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(eh(i),eh(i+vec2(1,0)),f.x),mix(eh(i+vec2(0,1)),eh(i+vec2(1,1)),f.x),f.y);}
 float ef(vec2 p){return en(p*2.3)*.4+en(p*6.1+7.)*.27+en(p*15.+3.)*.2+en(p*37.)*.13;}`)
  .replace('#include <map_fragment>',`#include <map_fragment>
 vec2 ew=vUv*vec2(${w.toFixed(1)},${h.toFixed(1)});float e0=ef(ew);diffuseColor.rgb*=.7+.6*e0;`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float ex=ef(ew+vec2(.02,0.))-e0,ey=ef(ew+vec2(0.,.02))-e0;normal=normalize(normal-(viewMatrix*vec4(ex,0.,-ey,0.)).xyz*2.2);}`)}};
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const make=(T,R)=>{
 const half={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,generateMipmaps:false},cam=new T.OrthographicCamera(-1,1,1,-1,0,1),tri=new T.BufferGeometry();
 tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));tri.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2));
 const sc=new T.Scene(),q=new T.Mesh(tri);q.frustumCulled=false;sc.add(q);
 const M=(fs,u)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;'+fs,uniforms:Object.fromEntries(Object.entries(u).map(([k,x])=>[k,{value:x}])),depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending});
 const v2=()=>new T.Vector2();
 const DEPTH='uniform highp sampler2D tD;uniform mat4 inv;vec3 at(vec2 u){vec4 p=inv*vec4(vec3(u,texture2D(tD,u).r)*2.-1.,1.);return p.xyz/p.w;}';
 /* contact shadows: how much of the space around a point is filled by things near it */
 const ao=M(DEPTH+`uniform vec2 px;uniform float scale;
 void main(){vec3 p=at(v),l=p-at(v-vec2(px.x,0.)),r=at(v+vec2(px.x,0.))-p,d=p-at(v-vec2(0.,px.y)),u=at(v+vec2(0.,px.y))-p;
  vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(d.z)<abs(u.z)?d:u));
  float a=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),o=0.,R=scale/-p.z;
  for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,g=a+float(i)*2.39996;vec2 s=v+vec2(cos(g),sin(g))*sqrt(f)*R*vec2(px.x/px.y,1.);vec3 w=at(s)-p;float dd=dot(w,w);
   o+=max(0.,dot(w,n)-.035)/(dd+.05)*smoothstep(1.1,.2,dd);}
  gl_FragColor=vec4(clamp(1.-o*.17,0.,1.),-p.z,0.,1.);}`,{tD:null,inv:null,px:v2(),scale:1});
 const blur=M(`uniform sampler2D t;uniform vec2 d;void main(){vec2 c=texture2D(t,v).rg;float s=c.r,w=1.;for(int i=-4;i<=4;i++)if(i!=0){vec2 q=texture2D(t,v+d*float(i)).rg;float k=exp(-float(i*i)*.09)*max(0.,1.-abs(q.g-c.g)*3.);s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}`,{t:null,d:v2()});
 const LIN='vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}';
 const pick=M(LIN+`uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 c=lin(min(texture2D(t,v+o*px).rgb,vec3(1.)));float l=max(c.r,max(c.g,c.b)),k=1./(1.+l);s+=c*smoothstep(.5,1.,l)*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`,{t:null,px:v2()});
 const down=M(`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(c/8.,1.);}`,{t:null,px:v2()});
 const up=M(`uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=texture2D(t,v+vec2(i,j)*px).rgb*(i==0?2.:1.)*(j==0?2.:1.);gl_FragColor=vec4(texture2D(b,v).rgb+c/16.*k,1.);}`,{t:null,b:null,px:v2(),k:1});
 const last=M(LIN+`uniform sampler2D t,g,a;uniform float useA,glow,time,asp;uniform vec2 px;
 void main(){vec3 s=texture2D(t,v).rgb;
  /* a light sharpening, held back at hard edges so nothing rings */
  vec3 n=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*.25;s=max(s+clamp((s-n)*.45,-.05,.05),0.);
  vec3 c=lin(min(s,vec3(1.)));float l=dot(c,vec3(.3,.6,.1));
  if(useA>.5){float o=texture2D(a,v).r;o=mix(o,1.,smoothstep(.35,.95,l));c*=mix(vec3(o),vec3(1.),vec3(.04,.02,.1)*(1.-o));}
  vec3 b=texture2D(g,v).rgb*glow;c=c+b*(1.-min(c,vec3(1.))*.8);
  l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.1);c=mix(c*vec3(.93,.96,1.1),c*vec3(1.03,1.,.95),smoothstep(0.,.3,l));
  vec3 o=pow(max(c,0.),vec3(1./2.2));o=mix(o,o*o*(3.-2.*o),.16);
  vec2 q=(v-.5)*vec2(mix(1.,asp,.35),1.);o*=1.-smoothstep(.3,1.05,length(q))*.36;
  float r=fract(sin(dot(gl_FragCoord.xy+fract(time)*61.,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor=vec4(o+r*(.012+.012*(1.-l)),1.);}`,{t:null,g:null,a:null,useA:1,glow:.11,time:0,asp:1.6,px:v2()});
 let rt=null,A=[],B=[],w=0,h=0;const N=5,L={level:2,samples:4,ok:true};
 const drop=()=>{for(const x of[rt,...A,...B])x?.dispose();rt?.depthTexture?.dispose();rt=null;A=[];B=[]};
 L.size=()=>{const s=R.getDrawingBufferSize(v2());if(s.x===w&&s.y===h&&rt)return;drop();w=s.x;h=s.y;if(w<2||h<2)return;
  rt=new T.WebGLRenderTarget(w,h,{...half,depthBuffer:true,samples:L.samples,encoding:T.sRGBEncoding});rt.isXRRenderTarget=true;/* r147 only gives a picture the screen's own colors when it is marked like this */
  rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);const a=Math.max(1,w>>1),b=Math.max(1,h>>1);A=[0,1].map(()=>new T.WebGLRenderTarget(a,b,half));
  for(let i=0,x=a,y=b;i<N;i++,x=Math.max(1,x>>1),y=Math.max(1,y>>1))B.push([new T.WebGLRenderTarget(x,y,half),new T.WebGLRenderTarget(x,y,half)]);B=B.flat()};
 const pass=(m,to)=>{q.material=m;R.setRenderTarget(to);raw(sc,cam)};
 const raw=R.render.bind(R);
 L.render=(scene,eye)=>{if(L.level<=0||!L.ok){raw(scene,eye);return}L.size();if(!rt){raw(scene,eye);return}
  R.setRenderTarget(rt);raw(scene,eye);const sh=R.shadowMap.autoUpdate,cl=R.autoClear;R.shadowMap.autoUpdate=false;R.autoClear=false;const calls=R.info.render.calls,tris=R.info.render.triangles;
  const useA=L.level>1;if(useA){const u=ao.uniforms;u.tD.value=rt.depthTexture;u.inv.value=eye.projectionMatrixInverse;u.px.value.set(2/w,2/h);u.scale.value=.62*eye.projectionMatrix.elements[5]*.5;pass(ao,A[0]);
   blur.uniforms.t.value=A[0].texture;blur.uniforms.d.value.set(2/w,0);pass(blur,A[1]);blur.uniforms.t.value=A[1].texture;blur.uniforms.d.value.set(0,2/h);pass(blur,A[0])}
  pick.uniforms.t.value=rt.texture;pick.uniforms.px.value.set(.5/w,.5/h);pass(pick,B[0]);
  for(let i=1;i<N;i++){const s=B[2*i-2];down.uniforms.t.value=s.texture;down.uniforms.px.value.set(1/s.width,1/s.height);pass(down,B[2*i])}
  let t=B[2*N-2];for(let i=N-2;i>=0;i--){const u=up.uniforms;u.t.value=t.texture;u.b.value=B[2*i].texture;u.px.value.set(1/t.width,1/t.height);u.k.value=.8;pass(up,B[2*i+1]);t=B[2*i+1]}
  const u=last.uniforms;u.t.value=rt.texture;u.g.value=t.texture;u.a.value=A[0].texture;u.useA.value=useA?1:0;u.time.value=(performance.now()/1000)%10;u.asp.value=w/h;u.px.value.set(1/w,1/h);pass(last,null);
  R.shadowMap.autoUpdate=sh;R.autoClear=cl;R.info.render.calls=calls;R.info.render.triangles=tris};
 return L};
/* motes of ash hanging in the light: they drift, and show only where some light falls */
const dust=(T,n)=>{const g=new T.BufferGeometry(),p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=Math.random();p[i*3+1]=Math.random();p[i*3+2]=Math.random();s[i]=Math.random()}
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('s',new T.BufferAttribute(s,1));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},c:{value:new T.Vector3()},hero:{value:new T.Vector4(0,0,0,5)},far:{value:new T.Color('#8d9be0')},k:{value:1},px:{value:1}},
  vertexShader:`attribute float s;uniform float t,px;uniform vec3 c;uniform vec4 hero;varying float a;varying float w;
  void main(){vec3 b=vec3(28.,5.,24.),p=position*b+vec3(sin(t*.21+s*40.)*.7+t*(.1+.12*s),sin(t*.33+s*70.)*.3+t*.05,cos(t*.17+s*55.)*.7-t*.06);vec3 o=vec3(c.x,0.,c.z)-b*.5;o.y=0.1;p=o+mod(p-o,b);
   vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=px*(26.+46.*s*s)/-q.z;
   w=1.-smoothstep(.15,1.,distance(p.xz,hero.xz)/hero.w);float e=min(p.y,5.-p.y);a=smoothstep(0.,.8,e)*(.55+.45*sin(t*(.6+s)+s*90.))*(.12+.88*w);}`,
  fragmentShader:`uniform vec3 far;uniform float k;varying float a;varying float w;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(far,vec3(1.,.78,.48),w),a*k*pow(max(0.,1.-d),1.6)*.55);}`});
 const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=3;return o};
return{surfaces,make,dust,earth}})();
