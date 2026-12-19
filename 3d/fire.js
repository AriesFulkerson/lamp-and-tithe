/* The Lamp and the Tithe: living lamp fire (Model gen chat's file).

   HOW TO USE (dev chat):
     const f = FIRE.make(THREE, '#ffb04d', 1.15);  // color, size (same footprint as flame3(c,s))
     group.add(f);
     FIRE.tick(t);            // ONCE per frame for ALL fires, t = game time in seconds
   That is all. Every fire flickers, sways, licks upward and throws embers on its own.

   Optional knobs on each fire (cheap, set any time):
     f.outer.material.color.set(c)   // change color (same call the old flame3 used)
     f.setPower(p)                   // 0 = embers only, 1 = normal, 2 = roaring (tithed lamp)
     f.setWind(x, z)                 // lean the flame, e.g. while the lamp is carried
     f.scale.set(...)                // scaling the group works as before

   Each fire picks its own rhythm from where it stands, so a row of lamps never flickers in step.
   Shaders are compiled once and shared; no lights, nothing rebuilt per frame.
   f.dispose() frees a fire's own materials when the lamp is removed. */
(function(){
 let T=null,R=null;const TIME={value:0};
 const NOISE=`
  vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return -1.+2.*fract(sin(p)*43758.5453);}
  float nz(vec3 p){vec3 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
   return mix(mix(mix(dot(h3(i),f),dot(h3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(h3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(h3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
              mix(mix(dot(h3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(h3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(h3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(h3(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z);}
  uniform float uSeed;
  float seedOf(){return uSeed;}`;
 /* flame body: a teardrop whose surface is pushed by rising noise; the tip flickers and sways most */
 const BODY_V=NOISE+`
  uniform float uTime,uPow,uWild;uniform vec2 uWind;varying float vH;varying float vRim;varying float vN;varying vec3 vP;varying float vS;
  void main(){float s=seedOf(),t=uTime+s;vec3 p=position;float h=clamp((p.y+.2)/.75,0.,1.);vH=h;
   float pw=.55+.45*clamp(uPow,0.,2.);
   float n=nz(vec3(p.x*5.,p.y*4.-t*3.2,p.z*5.+s));float n2=nz(vec3(p.x*9.+3.,p.y*7.-t*5.5,p.z*9.));vN=n;
   float r=1.+uWild*(.34*n+.16*n2)*smoothstep(.05,.9,h);
   p.xz*=r*mix(1.,.82+.18*pw,h);
   p.y=-.2+(p.y+.2)*(pw*(1.+.13*sin(t*8.7)*h+.07*sin(t*13.1+1.3)*h));
   vec2 sway=vec2(sin(t*2.3)+.5*sin(t*5.1+.7),cos(t*1.9+.4)+.5*sin(t*4.3))*.05*uWild+uWind*.35;
   p.xz+=sway*h*h;vP=position;vS=s;
   vec4 wp=modelMatrix*vec4(p,1.);vec3 vd=normalize(cameraPosition-wp.xyz);vec3 wn=normalize(mat3(modelMatrix)*normal);
   vRim=abs(dot(vd,wn));
   gl_Position=projectionMatrix*viewMatrix*wp;}`;
 const BODY_F=NOISE.replace(/float seedOf[^\n]*/,'')+`
  uniform vec3 color,uHot;uniform float uAlpha,uPow,uTime,uRag,uTint;varying float vH;varying float vRim;varying float vN;varying vec3 vP;varying float vS;
  void main(){float t=uTime+vS;
   /* ragged tongues: rising noise eats the flame from the top and the sides */
   float n=nz(vec3(vP.x*7.,vP.y*5.-t*4.,vP.z*7.+vS))*.6+nz(vec3(vP.x*15.,vP.y*11.-t*7.,vP.z*15.))*.4;
   float body=(1.-vH)*1.15+n*uRag-(1.-vRim)*.55;
   float a=smoothstep(.12,.3,body);
   float hot=smoothstep(.45,.95,body);
   vec3 base=mix(color*1.15,uHot,uTint);vec3 c=mix(base,uHot,hot*(1.-uTint*.5));
   a*=uAlpha*(.8+.2*clamp(uPow,0.,1.))*smoothstep(0.,.06,vH+.03);
   gl_FragColor=vec4(c*a,a);}`;
 /* embers: points that rise, drift and fade, looping forever */
 const EMB_V=NOISE+`
  uniform float uTime,uPow,uSize;uniform vec2 uWind;attribute float aSeed;varying float vA;
  void main(){float s=seedOf(),t=uTime+s;float sp=.55+fract(aSeed*7.13)*.6;float life=fract(t*sp*.5+aSeed);
   float pw=clamp(uPow,0.,2.);
   vec3 p=vec3(0.,.05+life*(.85+.35*pw),0.);
   p.x+=sin(aSeed*31.+t*(1.5+aSeed))*.1*life+(fract(aSeed*3.7)-.5)*.12;
   p.z+=cos(aSeed*17.+t*(1.3+aSeed))*.1*life+(fract(aSeed*5.3)-.5)*.12;
   p.xz+=uWind*.6*life*life;
   vA=(1.-life)*smoothstep(0.,.08,life)*step(fract(aSeed*11.),.35+.4*pw);
   vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
   float sc=length(modelMatrix[0].xyz);gl_PointSize=uSize*sc*(1.-life*.6)*(300./-mv.z);}`;
 const EMB_F=`
  uniform vec3 color,uHot;varying float vA;
  void main(){vec2 q=gl_PointCoord-.5;float d=1.-smoothstep(.15,.5,length(q));float a=d*vA;
   gl_FragColor=vec4(mix(color,uHot,d*.7)*a,a);}`;
 /* the Meshy-sculpted flame (models/flame.js): its painted colors are baked into the points; here it sways,
    twists, breathes, its tips lick and break up, and it glows brighter and dimmer, all tinted by the god color */
 const SC_V=NOISE+`
  uniform float uTime,uPow,uWild;uniform vec2 uWind;attribute vec3 aCol;varying float vH;varying float vRim;varying vec3 vCol;varying vec3 vP;varying float vS;varying float vF;
  void main(){float s=seedOf(),t=uTime+s;vec3 p=position;float h=clamp((p.y+.2)/.75,0.,1.);vH=h;vCol=aCol;vP=position;vS=s;
   float pw=.55+.45*clamp(uPow,0.,2.);
   float tw=(sin(t*1.7)*.35+sin(t*3.1+1.)*.15)*h*uWild;float cs=cos(tw),sn=sin(tw);p.xz=mat2(cs,-sn,sn,cs)*p.xz;
   float n=nz(vec3(p.x*6.,p.y*5.-t*3.,p.z*6.+s));
   p.xz*=(1.+uWild*.22*n*h)*mix(1.,.85+.15*pw,h)*(1.+.05*sin(t*6.3));
   p.y=-.2+(p.y+.2)*(pw*(1.+.1*sin(t*7.9)*h+.05*sin(t*12.7+1.3)*h));
   p.xz+=(vec2(sin(t*2.3)+.5*sin(t*5.1+.7),cos(t*1.9+.4)+.5*sin(t*4.3))*.05*uWild+uWind*.35)*h*h;
   vF=.88+.12*sin(t*9.3)+.08*sin(t*15.1+2.);
   vec4 wp=modelMatrix*vec4(p,1.);vec3 vd=normalize(cameraPosition-wp.xyz);vec3 wn=normalize(mat3(modelMatrix)*normal);vRim=abs(dot(vd,wn));
   gl_Position=projectionMatrix*viewMatrix*wp;}`;
 const SC_F=NOISE.replace(/float seedOf[^\n]*/,'')+`
  uniform vec3 color,uHot;uniform float uAlpha,uPow,uTime;varying float vH;varying float vRim;varying vec3 vCol;varying vec3 vP;varying float vS;varying float vF;
  void main(){float t=uTime+vS;float lum=dot(vCol,vec3(.3,.59,.11));
   vec3 c=mix(color*(.55+.6*lum),uHot,smoothstep(.55,.95,lum)*(1.-vH*.6));
   c=mix(c,uHot,(1.-smoothstep(0.,.35,vH))*.55);
   float n=nz(vec3(vP.x*9.,vP.y*7.-t*5.,vP.z*9.+vS));
   float a=smoothstep(.0,.25,(1.-vH)*1.3+n*.45)*mix(.72,1.,smoothstep(.1,.6,vRim))*uAlpha*(.8+.2*clamp(uPow,0.,1.));
   c*=vF*(1.+.25*max(n,0.));
   gl_FragColor=vec4(c*a,a);}`;
 function init(three){if(R)return;T=three;R={};
  const pts=[[0,-.2],[.1,-.17],[.16,-.08],[.17,.03],[.14,.15],[.1,.27],[.06,.38],[.025,.47],[0,.55]].map(a=>new T.Vector2(...a));
  R.body=new T.LatheGeometry(new T.SplineCurve(pts).getPoints(22),20);
  const M=window.MODELS&&MODELS.flame;
  if(M){const buf=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,g=new T.BufferGeometry(),P=new Float32Array(buf(M.pos));
   for(let i=0;i<P.length;i+=3){P[i]*=.75;P[i+1]=P[i+1]*.75-.2;P[i+2]*=.75}       /* 1 tall, base at 0 -> the old flame's footprint */
   g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(buf(M.nor)),3));
   g.setAttribute('aCol',new T.BufferAttribute(new Uint8Array(buf(M.col)),3,true));g.setIndex(new T.BufferAttribute(new Uint16Array(buf(M.idx)),1));R.sculpt=g}
  const N=18,seed=new Float32Array(N),pos=new Float32Array(N*3);for(let i=0;i<N;i++)seed[i]=(i*.618034)%1;
  R.emb=new T.BufferGeometry();R.emb.setAttribute('position',new T.BufferAttribute(pos,3));R.emb.setAttribute('aSeed',new T.BufferAttribute(seed,1));
  R.emb.boundingSphere=new T.Sphere(new T.Vector3(0,.6,0),1.2);
  const base={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor};
  R.outerM=new T.ShaderMaterial({...base,side:T.DoubleSide,vertexShader:BODY_V,fragmentShader:BODY_F,
   uniforms:{uTime:TIME,color:{value:new T.Color()},uHot:{value:new T.Color('#fff4d6')},uAlpha:{value:.95},uRag:{value:.75},uTint:{value:0},uPow:{value:1},uWild:{value:1},uWind:{value:new T.Vector2()}}});
  R.sculptM=new T.ShaderMaterial({...base,side:T.DoubleSide,vertexShader:SC_V,fragmentShader:SC_F,
   uniforms:{uTime:TIME,color:{value:new T.Color()},uHot:{value:new T.Color('#fff4d6')},uAlpha:{value:.92},uPow:{value:1},uWild:{value:1},uWind:{value:new T.Vector2()}}});
  R.coreM=new T.ShaderMaterial({...base,vertexShader:BODY_V,fragmentShader:BODY_F,
   uniforms:{uTime:TIME,color:{value:new T.Color()},uHot:{value:new T.Color('#ffffff')},uAlpha:{value:1},uRag:{value:.35},uTint:{value:.55},uPow:{value:1},uWild:{value:.45},uWind:{value:new T.Vector2()}}});
  R.embM=new T.ShaderMaterial({...base,vertexShader:EMB_V,fragmentShader:EMB_F,
   uniforms:{uTime:TIME,color:{value:new T.Color()},uHot:{value:new T.Color('#fff4d6')},uPow:{value:1},uSize:{value:.14},uWind:{value:new T.Vector2()}}});
 }
 /* a material copy that shares the clock and compiled shader but owns its color, power and wind */
 function own(m){const c=m.clone();c.uniforms.uTime=TIME;const w=c.uniforms.uWind.value=new T.Vector2();c.color=c.uniforms.color.value;return c}
 function make(three,color='#ffb04d',size=1){init(three);
  const g=new T.Group(),om=own(R.sculpt?R.sculptM:R.outerM),cm=own(R.coreM),em=own(R.embM);
  om.color.set(color);em.uniforms.color.value=cm.uniforms.color.value=om.color;   // core and embers follow the flame color
  const outer=new T.Mesh(R.sculpt||R.body,om),core=new T.Mesh(R.body,cm),emb=new T.Points(R.emb,em);
  core.scale.set(.5,.62,.5);core.position.y=-.07;
  outer.renderOrder=2;core.renderOrder=3;emb.renderOrder=4;
  for(const o of [outer,core,emb])o.frustumCulled=false;
  g.add(core,outer,emb);g.scale.setScalar(size);
  g.outer=outer;g.core=core;g.embers=emb;
  /* each fire gets its own fixed flicker rhythm when made (it used to come from its position, which made moving fires stutter) */
  {const sd=Math.random()*40;for(const m of [om,cm,em])m.uniforms.uSeed={value:sd}}
  g.setPower=p=>{for(const m of [om,cm,em])m.uniforms.uPow.value=p;outer.visible=core.visible=p>.02;return g};
  g.setWind=(x,z)=>{for(const m of [om,cm,em])m.uniforms.uWind.value.set(x,z);return g};
  g.dispose=()=>{om.dispose();cm.dispose();em.dispose()};
  return g}
 window.FIRE={make,tick:t=>{TIME.value=t},time:TIME};
})();
