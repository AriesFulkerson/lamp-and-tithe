/* The Lamp and the Tithe: the look of the picture (dev chat's file).
   1. surfaces(T): small changes to three's own shaders, made before any material is built. Pictures on models also give them relief, lit
      parts are a little glossier than dark ones, and edges catch a thin cold light.
   2. make(T,R): draws the scene in linear light (HDR) into a picture first, then adds contact shadows (AO), glow that spills from
      truly bright things, the ACES film curve, color and grain. Changing the level never rebuilds a shader. LOOK.hdr is true when this is on.
   level: 2 everything, 1 lighter contact shadows (none on phones), 0 only the film curve. */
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
/* ---- HDR ----
   The scene is drawn in plain linear light (values above 1 are allowed) and the film curve is applied once, in the last pass.
   Flames, halos and sparks were painted for the old way, where they were added on top of the finished picture. glowFix() turns what they
   would have shown on screen back into linear light, so over the dark they look the same, and over bright things they pile up like real
   light instead of burning everything to flat white. */
const ACES=`
const mat3 lk_A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),lk_B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
vec3 lk_film(vec3 c){c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(lk_B*c,0.,1.);}
vec3 lk_aces(vec3 c){return lk_film(max(lk_A*c,0.));}
`;
/* the same curve backwards: screen light (0 to 1, linear) to scene light. Stops at LK_TOP so that nothing becomes endlessly bright.
   Very pure colors come out with a number a little below 0. That is right: the film curve needs it to show them as pure as they were painted. */
const UNACES=`
const mat3 lk_Bi=mat3(.64304,.05927,.00596,.31119,.93144,.06393,.04578,.00929,.93012),lk_Ai=mat3(1.76474,-.14703,-.03634,-.67578,1.16025,-.16244,-.08896,-.01322,1.19877);
vec3 lk_un(vec3 y){y=min(lk_Bi*y,vec3(LK_TOP));vec3 a=1.-.983729*y,b=.0245786-.432951*y,c=-.000090537-.238081*y;return lk_Ai*max((sqrt(max(b*b-4.*a*c,0.))-b)/(2.*a),0.);}
`;
/* The picture's fourth number (alpha) says how much of a pixel shines by itself: 1 = nothing does, 2 and up = fire, sparks, glowing cracks.
   So the glow comes only from things that make light, and never from pale stone or snow in the lamplight. */
const FX={add:1.25,top:.965};/* add: one strength for every added light; top: how close to white one flame or spark may get by itself */
const glowFix=(T,R)=>{T.ShaderChunk.output_fragment+=`
#if defined(OPAQUE) && defined(STANDARD)
 gl_FragColor.a=1.+smoothstep(.4,1.2,max(totalEmissiveRadiance.r,max(totalEmissiveRadiance.g,totalEmissiveRadiance.b)));
#endif`;
 T.ShaderLib.basic.fragmentShader=T.ShaderLib.basic.fragmentShader.replace('#include <tonemapping_fragment>',`#ifdef OPAQUE
 gl_FragColor.a=2.;
#endif
#include <tonemapping_fragment>`);
 const P=T.Material.prototype,old=P.onBeforeCompile,oldKey=P.customProgramCacheKey;
 /* rings painted on the ground: no picture, seen from both sides. three.js turns the sides on and off while drawing, so remember it */
 const ring=m=>m.lkRing||(m.lkRing=m.isMeshBasicMaterial&&!m.map&&m.side!==T.FrontSide);
 const kind=m=>!LOOK.hdr||m.lkRaw||!m.transparent?0:m.blending===T.AdditiveBlending?ring(m)?4:1:m.blending===T.CustomBlending&&m.isShaderMaterial?2:m.blending===T.NormalBlending?3:0;
 P.customProgramCacheKey=function(){return oldKey.call(this)+'|lk'+kind(this)};
 P.onBeforeCompile=function(q,r){old.call(this,q,r);const k=kind(this);if(!k)return;if(k===2&&this.blendDst===T.OneMinusSrcAlphaFactor){this.blendSrcAlpha=this.blendDstAlpha=T.OneFactor}let f=q.fragmentShader;const tm=f.includes('<tonemapping_fragment>')&&this.toneMapped,en=f.includes('<encodings_fragment>');
  const ex=(R.toneMappingExposure/.6).toFixed(4);let code;
  if(k===3)/* see-through paint: mixing in linear light makes pale paint look stronger and dark paint weaker, this evens it out */
   code=`{float a=clamp(gl_FragColor.a,0.,1.),l=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));gl_FragColor.a=mix(1.-pow(1.-a,1.9),pow(a,1.8),smoothstep(.02,.4,l));}`;
  else{/* s: what this would have added to the finished picture, as linear light */
   const s=k===2?'pow(max(gl_FragColor.rgb,0.),vec3(2.2))':tm?`lk_aces(max(gl_FragColor.rgb,0.)*${ex})*pow(clamp(gl_FragColor.a,0.,1.),1.8)`:en?'1.6*max(gl_FragColor.rgb,0.)*pow(clamp(gl_FragColor.a,0.,1.),2.2)':'pow(max(gl_FragColor.rgb*gl_FragColor.a,0.),vec3(2.2))';
   code=`{vec3 s=${s};s=max(lk_un(min(s,1.))-lk_un(vec3(0.)),0.)/* nothing stays nothing, or a glow shows its square edges on a black sky */*${(FX.add/(R.toneMappingExposure/.6)).toFixed(4)};float a=${k===2?'1.':k===4/* rings painted on the ground: seen, but not glowing */?'.06':'clamp(max(s.r,max(s.g,s.b)),.02,1.)'};gl_FragColor=vec4(s/a,${k===2?'gl_FragColor.a':'a'});}`;
   f=f.replace(/void\s+main\s*\(/,`\n#define LK_TOP ${FX.top}\n${ACES}${UNACES}void main(`)}
  if(en)f=f.replace('#include <encodings_fragment>',code+'\n#include <encodings_fragment>');else{const i=f.lastIndexOf('}');f=f.slice(0,i)+code+'\n}'}
  q.fragmentShader=f}};
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const make=(T,R)=>{
 const gl=R.getContext(),L={level:2,samples:4,ok:true,exposure:1,glow:2.7},small=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches,v2=()=>new T.Vector2(),raw=R.render.bind(R);
 /* no half-float pictures on this device: keep the plain picture, straight to the screen */
 if(!R.capabilities.isWebGL2||!(R.extensions.has('EXT_color_buffer_float')||R.extensions.has('EXT_color_buffer_half_float'))){L.ok=false;L.render=raw;L.size=()=>{};return L}
 LOOK.hdr=true;glowFix(T,R);const film=R.toneMapping;R.toneMapping=T.NoToneMapping;
 const half={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,generateMipmaps:false},near={...half,minFilter:T.NearestFilter,magFilter:T.NearestFilter,format:T.RGFormat},cam=new T.OrthographicCamera(-1,1,1,-1,0,1),tri=new T.BufferGeometry();
 tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));tri.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2));
 const sc=new T.Scene(),q=new T.Mesh(tri),all=[];q.frustumCulled=false;sc.add(q);
 const M=(fs,u)=>{const m=new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;'+fs,uniforms:Object.fromEntries(Object.entries(u).map(([k,x])=>[k,{value:x}])),depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending});m.lkRaw=true;all.push(m);return m};
 /* distance from the eye (a positive number) and the place in front of the eye, from the depth picture. pj: 1/P00, 1/P11, P22, P32 */
 const DEPTH='uniform highp sampler2D tD;uniform vec4 pj;float zAt(vec2 u){return pj.w/(texture2D(tD,u).r*2.-1.+pj.z);}vec3 at(vec2 u){float z=zAt(u);return vec3((u*2.-1.)*pj.xy*z,-z);}';
 /* contact shadows (ambient occlusion): look along a few lines over the surface, find how high the horizon rises on each side,
    and work out how much of the open sky is left. R = share of light left, G = distance */
 const aoM=(SL,ST)=>M('\n#define SL '+SL+'\n#define ST '+ST+'\n'+DEPTH+`uniform vec2 px;uniform float scale;
 const float RAD=1.5;
 void main(){vec3 p=at(v);if(-p.z>80.){gl_FragColor=vec4(1.,-p.z,0.,1.);return;}
  vec3 l=p-at(v-vec2(px.x,0.)),r=at(v+vec2(px.x,0.))-p,d=p-at(v-vec2(0.,px.y)),u=at(v+vec2(0.,px.y))-p;
  vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(d.z)<abs(u.z)?d:u)),V=normalize(-p);p+=n*.012*-p.z*.1;
  vec2 g=floor(gl_FragCoord.xy);float n1=mod(g.x*2.+g.y+floor(mod(g.y,4.)*.5)*1.,4.),n2=mod(g.x+g.y*3.+floor(mod(g.x,4.)*.5),4.);
  n1=(n1+.5)/4.;n2=(n2+.5)/4.;
  float R=min(scale*RAD/-p.z,.25),vis=0.;
  for(int s=0;s<SL;s++){float a=3.14159265*(float(s)+n1)/float(SL);vec2 w=vec2(cos(a),sin(a));vec3 dir=vec3(w,0.),ax=normalize(cross(dir,V)),od=dir-V*dot(dir,V);
   vec3 pn=n-ax*dot(n,ax);float pl=length(pn)+1e-4,cn=clamp(dot(pn,V)/pl,-1.,1.),N=sign(dot(od,pn))*acos(cn);
   vec2 h=vec2(cos(N+1.5707963),cos(N-1.5707963)),lo=h;
   for(int i=0;i<ST;i++){float t=(float(i)+n2)/float(ST);t=t*t*.97+.03;vec2 o=w*t*R*vec2(px.x/px.y,1.);o+=sign(w)*px*.75*vec2(abs(w.x),abs(w.y));
    vec3 A=at(v+o)-p,B=at(v-o)-p;float la=length(A)+1e-4,lb=length(B)+1e-4;
    h.x=max(h.x,mix(lo.x,dot(A,V)/la,smoothstep(RAD,RAD*.35,la)));h.y=max(h.y,mix(lo.y,dot(B,V)/lb,smoothstep(RAD,RAD*.35,lb)));}
   float h0=-acos(clamp(h.y,-1.,1.)),h1=acos(clamp(h.x,-1.,1.)),sn=sin(N);
   vis+=pl*.25*((cn+2.*h0*sn-cos(2.*h0-N))+(cn+2.*h1*sn-cos(2.*h1-N)));}
  gl_FragColor=vec4(clamp(vis/float(SL),0.,1.),-p.z,0.,1.);}`,{tD:null,pj:new T.Vector4(),px:v2(),scale:1});
 const ao=aoM(2,4),aoLow=aoM(1,3);
 /* smooths the shadows along surfaces, never across an edge in depth */
 const blur=M('uniform sampler2D t;uniform vec2 d;void main(){vec2 c=texture2D(t,v).rg,a=texture2D(t,v+d).rg,b=texture2D(t,v-d).rg;float sl=abs(a.g-c.g)<abs(c.g-b.g)?a.g-c.g:c.g-b.g,s=c.r,w=1.,tol=1./(.05+.006*c.g);for(int i=-3;i<=3;i++)if(i!=0){float f=float(i);vec2 q=texture2D(t,v+d*f).rg;float k=(abs(f)>2.5?.5:1.)*max(0.,1.-abs(q.g-c.g-sl*f)*tol);s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}',{t:null,d:v2()});
 /* what is bright enough to glow: things that shine by themselves, with a soft step. Tiny bright dots are weighed down so they cannot flicker */
 const pick=M('uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec4 q=texture2D(t,v+o*px);vec3 c=clamp(q.rgb,0.,6.);float l=max(c.r,max(c.g,c.b)),k=1./(1.+l),e=clamp(l-.45,0.,1.1);s+=c*(max(e*e/2.2,l-1.)/max(l,1e-3))*clamp(q.a-1.,0.,1.)*k;w+=k;}gl_FragColor=vec4(s/w,1.);}',{t:null,px:v2()});
 const down=M('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(c/8.,1.);}',{t:null,px:v2()});
 const up=M('uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=texture2D(t,v+vec2(i,j)*px).rgb*(i==0?2.:1.)*(j==0?2.:1.);gl_FragColor=vec4(mix(texture2D(b,v).rgb,c/16.,k),1.);}',{t:null,b:null,px:v2(),k:1});
 const TOS='vec3 tos(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.41667))-.055,step(.0031308,c));}float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}';
 /* the last pass: contact shadows, glow, film curve, color, edges of the picture, grain */
 const last=M(ACES+TOS+DEPTH+`uniform sampler2D t,g,a;uniform float useA,glow,time,asp,ex;uniform vec2 px,ap;
 /* a quick stand-in for how bright things look on screen, for sharpening and smoothing edges */
 /* (already in the film curve's own color space, lk_A, where every color is above 0) */
 vec3 f(vec2 o){vec3 c=max(lk_A*texture2D(t,v+o*px).rgb,0.)*2.;return sqrt(c/(1.+c));}
 float shade(){/* the half-size shadow picture, read only from the four spots that lie at this pixel's own depth */
  float z=zAt(v),s=0.,w=0.;vec2 p=v/ap-.5,i=floor(p),r=p-i;for(int k=0;k<4;k++){vec2 o=vec2(mod(float(k),2.),floor(float(k)*.5));vec2 q=texture2D(a,(i+o+.5)*ap).rg;vec2 e=mix(1.-r,r,o);float h=(e.x*e.y+.02)/(.02+abs(q.g-z));s+=q.r*h;w+=h;}return s/w;}
 void main(){vec3 s=f(vec2(0.)),n0=f(vec2(1.,0.)),n1=f(vec2(-1.,0.)),n2=f(vec2(0.,1.)),n3=f(vec2(0.,-1.)),n=(n0+n1+n2+n3)*.25;
  /* hard edges of flames against black are softened; everything else is sharpened a little, held back so nothing rings */
  const vec3 W=vec3(.3,.6,.1);float hi=max(max(dot(n0,W),dot(n1,W)),max(dot(n2,W),max(dot(n3,W),dot(s,W)))),lo=min(min(dot(n0,W),dot(n1,W)),min(dot(n2,W),min(dot(n3,W),dot(s,W)))),hard=smoothstep(.3,.6,hi-lo)*smoothstep(.75,.88,hi);
  s=mix(max(s+clamp((s-n)*.45,-.05,.05),0.),mix(s,n,.45),hard);s=min(s*s,vec3(.985));vec3 c=s/(1.-s)*.5;
  float l=dot(c,W);
  if(useA>.5){float o=pow(min(shade()*1.05,1.),2.2);o=mix(o,1.,max(smoothstep(.2,1.6,l)*.6,clamp((texture2D(t,v).a-1.)*1.5,0.,1.)));c*=mix(vec3(o),vec3(1.),vec3(.05,.03,.11)*(1.-o));}
  {/* yellow light turns muddy green as it thins out, so warm glow leans toward amber */vec3 b=texture2D(g,v).rgb*glow;float wm=clamp((b.r-b.b)/(b.r+1e-4)*2.6,0.,1.)*step(b.g*.8,b.r);b*=mix(vec3(1.),vec3(1.12,.66,.42),wm);/* and it keeps its color; the thinnest haze is dropped, so big fights do not fog the dark */float bm=max(b.r,max(b.g,b.b));b*=mix(vec3(1.),b/(bm+1e-4),.55)*bm/(bm+.035);c+=lk_A*(b/(1.+.9*max(b.r,max(b.g,b.b))));}
  /* for testing: look.dbg=2 shows the contact shadows alone, 3 the glow alone */if(useA>2.5)c=texture2D(g,v).rgb*glow;else if(useA>1.5)c=vec3(pow(shade(),2.2))*.5;
  c=lk_film(c*ex);
  l=dot(c,W);c=mix(vec3(l),c,1.1);c=mix(c*vec3(.93,.96,1.1),c*vec3(1.03,1.,.95),smoothstep(0.,.3,l));
  vec3 o=tos(clamp(c,0.,1.));o=mix(o,o*o*(3.-2.*o),.16);
  vec2 q=(v-.5)*vec2(mix(1.,asp,.35),1.);o*=1.-smoothstep(.3,1.05,length(q))*.36;
  float r=rnd(gl_FragCoord.xy+fract(time)*61.)-.5;gl_FragColor=vec4(o+r*(.012+.012*(1.-l)),1.);}`,{t:null,g:null,a:null,tD:null,pj:new T.Vector4(),ap:v2(),useA:1,glow:.1,time:0,asp:1.6,ex:1,px:v2()});
 /* low: only the film curve, and a hair of noise so dark slopes show no bands */
 const plain=M(ACES+TOS+'uniform sampler2D t;uniform float ex;void main(){gl_FragColor=vec4(tos(lk_aces(texture2D(t,v).rgb*ex))+(rnd(gl_FragCoord.xy)-.5)/200.,1.);}',{t:null,ex:1});
 let rt=null,A=[],B=[],w=0,h=0,warm=false;const N=6;
 const drop=()=>{rt?.depthTexture?.dispose();for(const x of[rt,...A,...B])x?.dispose();rt=null;A=[];B=[]};
 const useAO=()=>L.level>1||L.level>0&&!small;
 const build=()=>{drop();if(w<2||h<2)return;rt=new T.WebGLRenderTarget(w,h,{...half,depthBuffer:true,samples:L.samples});
  rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);const a=Math.max(1,w>>1),b=Math.max(1,h>>1);A=[0,1].map(()=>new T.WebGLRenderTarget(a,b,near));
  for(let i=0,x=Math.max(1,w>>2),y=Math.max(1,h>>2);i<N;i++,x=Math.max(1,x>>1),y=Math.max(1,y>>1))B.push(new T.WebGLRenderTarget(x,y,half),new T.WebGLRenderTarget(x,y,half))};
 const sz=v2();L.size=()=>{R.getDrawingBufferSize(sz);if(sz.x===w&&sz.y===h&&rt)return;w=sz.x;h=sz.y;build()};
 const pass=(m,to)=>{q.material=m;R.setRenderTarget(to);raw(sc,cam)};
 /* the flat color behind everything is a screen color: turn it back into scene light so the film curve does not darken it */
 const bg=new T.Color(),un=y=>{y=Math.min(y,.9);const a=1-.983729*y,b=.0245786-.432951*y,c=-.000090537-.238081*y;return(Math.sqrt(b*b-4*a*c)-b)/(2*a)*.6/R.toneMappingExposure};
 const draw=(scene,eye)=>{L.size();if(!rt)return;const back=scene.background;if(back&&back.isColor){bg.setRGB(un(back.r),un(back.g),un(back.b));scene.background=bg}
  R.setRenderTarget(rt);try{raw(scene,eye)}finally{scene.background=back}
  const sh=R.shadowMap.autoUpdate,cl=R.autoClear,calls=R.info.render.calls,tris=R.info.render.triangles;R.shadowMap.autoUpdate=false;R.autoClear=false;
  if(!warm){warm=true;for(const m of all)pass(m,m===last||m===plain?null:B[2*N-1])}/* every pass is made ready now, so changing the level later never waits */
  const ex=R.toneMappingExposure/.6*L.exposure;
  if(L.level<=0){plain.uniforms.t.value=rt.texture;plain.uniforms.ex.value=ex;pass(plain,null)}
  else{const u=last.uniforms,useA=useAO(),e=eye.projectionMatrix.elements;
   if(useA){const m=L.level>1?ao:aoLow,k=m.uniforms;k.tD.value=rt.depthTexture;k.pj.value.set(1/e[0],1/e[5],e[10],e[14]);k.px.value.set(1/A[0].width,1/A[0].height);k.scale.value=e[5]*.5;pass(m,A[0]);
    blur.uniforms.t.value=A[0].texture;blur.uniforms.d.value.set(1/A[0].width,0);pass(blur,A[1]);blur.uniforms.t.value=A[1].texture;blur.uniforms.d.value.set(0,1/A[0].height);pass(blur,A[0]);u.pj.value.copy(k.pj.value)}
   pick.uniforms.t.value=rt.texture;pick.uniforms.px.value.set(1/w,1/h);pass(pick,B[0]);
   for(let i=1;i<N;i++){const s=B[2*i-2];down.uniforms.t.value=s.texture;down.uniforms.px.value.set(1/s.width,1/s.height);pass(down,B[2*i])}
   let t=B[2*N-2];for(let i=N-2;i>=0;i--){const k=up.uniforms;k.t.value=t.texture;k.b.value=B[2*i].texture;k.px.value.set(1/t.width,1/t.height);k.k.value=.6;pass(up,B[2*i+1]);t=B[2*i+1]}
   u.t.value=rt.texture;u.g.value=t.texture;u.a.value=A[0].texture;u.tD.value=rt.depthTexture;u.ap.value.set(1/A[0].width,1/A[0].height);u.useA.value=L.dbg||(useA?1:0);u.glow.value=L.glow;u.ex.value=ex;u.time.value=(performance.now()/1000)%10;u.asp.value=w/h;u.px.value.set(1/w,1/h);pass(last,null)}
  R.shadowMap.autoUpdate=sh;R.autoClear=cl;R.info.render.calls=calls;R.info.render.triangles=tris};
 /* shaders made ready ahead of time must be made for our picture, not for the screen, or each would be built twice */
 /* three waits for each new shader to be finished before it asks for the next. Here all of them are asked for first, so the graphics card
    builds them side by side, and the lists of their settings are filled in afterwards. A zone opens faster the first time. */
 const comp0=R.compile.bind(R);gl.getExtension('KHR_parallel_shader_compile');
 const comp=(s,c)=>{const ask=gl.getProgramParameter,fresh=new Set(),old=new Set((R.info.programs||[]).map(p=>p.program));
  gl.getProgramParameter=function(p,k){if(old.has(p)||k!==gl.ACTIVE_UNIFORMS&&k!==gl.LINK_STATUS)return ask.call(gl,p,k);return k===gl.LINK_STATUS?true:0};
  const pl=gl.getProgramInfoLog,sl=gl.getShaderInfoLog;gl.getProgramInfoLog=()=>'';gl.getShaderInfoLog=()=>'';
  try{comp0(s,c)}finally{delete gl.getProgramParameter;delete gl.getProgramInfoLog;delete gl.getShaderInfoLog;
   for(const p of R.info.programs)if(!old.has(p.program)){if(!gl.getProgramParameter(p.program,gl.LINK_STATUS))console.error('shader error',p.name,(gl.getProgramInfoLog(p.program)||'').slice(0,600));const u=p.getUniforms(),r=new u.constructor(gl,p.program);u.seq.length=0;u.seq.push(...r.seq);Object.assign(u.map,r.map);fresh.add(p)}
   if(fresh.size)s.traverse(o=>{for(const m of[].concat(o.material||[])){const q=R.properties.get(m);if(q.currentProgram&&fresh.has(q.currentProgram)){const u=q.currentProgram.getUniforms();q.uniformsList=u.constructor.seqWithValue(u.seq,q.uniforms)}}})}};
 R.compile=(s,c)=>{if(!L.ok)return comp(s,c);L.size();const was=R.getRenderTarget();R.setRenderTarget(rt);try{return comp(s,c)}finally{R.setRenderTarget(was)}};
 /* if anything here fails, go back to the plain picture for good */
 L.render=(scene,eye)=>{if(!L.ok){raw(scene,eye);return}try{draw(scene,eye)}catch(e){console.warn('plain picture',e);L.ok=false;LOOK.hdr=false;R.toneMapping=film;R.setRenderTarget(null);R.autoClear=true;raw(scene,eye)}};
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
