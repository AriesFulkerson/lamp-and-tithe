/* The Lamp and the Tithe: soft light (window.SOFT). Two things, both inside three's own light loop, with no extra passes:
   1. Subsurface scattering. Wax, wings, petals, leaves, flesh and cloth let some light in: the shadow line turns warm, and thin parts glow
      when a light stands behind them. How thick a part is comes from the shadow map (how far the light is already inside the body),
      or from a guess when a lamp has no shadow map. KIND below says how each material behaves, NAMES says which model is made of what.
   2. Soft shadows. The moon and the lamps look for what blocks them first, so a shadow is sharp at the foot of a thing and softer far from it.
   Load after rig.js and cloth.js, before the game script. Call surfaces(T) before any material is made, then lights(), zone() and frame().
   Levels: 2 full, 1 fewer samples, 0 fewest. The sample count travels in light.shadow.radius (level*10 + softness), so changing it never
   builds a shader. No texture unit is added. All GLSL names here start with so_. */
window.SOFT=(()=>{
/* ---- what things are made of. tint: the color light turns inside it. k: strength. wrap: how far light creeps past the shadow line.
   dens: how fast light dies inside (per game unit). back: how much comes out on the far side. thick: guessed thickness when no shadow map says.
   mask: 0 the whole picture, 1 only pale warm parts (wax, bone, skin), 2 everything but the dark parts */
const KIND={
 hero:{tint:[1,.42,.13],k:.8,wrap:.4,dens:4,back:1.4,thick:.32,mask:0},/* his mask is the wax mask made in hero.js */
 wax:{tint:[1,.5,.17],k:.95,wrap:.55,dens:2.6,back:1.5,thick:.4,mask:1},
 wing:{tint:[1,.66,.36],k:.9,wrap:.35,dens:2.2,back:1.9,thick:.12,mask:2},
 leaf:{tint:[.72,.86,.78],k:.8,wrap:.35,dens:2.6,back:1.5,thick:.15,mask:2},
 flesh:{tint:[1,.32,.2],k:.6,wrap:.4,dens:5,back:.8,thick:.4,mask:1},
 cloth:{tint:[1,.6,.46],k:.45,wrap:.3,dens:4.5,back:.9,thick:.22,mask:0}};
const ORDER=Object.keys(KIND);
/* metal, stone and wood are not listed, so nothing changes for them */
const NAMES={
 wax:'knight z3bride z3chandler z3hound z3hawker z3taper z3candles z3mass z3melt z3vat z3rack z3rind z3price z1bearer z1niche z2rack z7echo',
 wing:'moth z4mother z4coc z4cradle z4ashchoir z4bundle z4shell',
 leaf:'z4tuft z4fruit z2weed z7leaf',
 flesh:'husk thief z5penitent z5chained z5captive z4keeper z4gardener z4saint z1crawler z6wren',
 cloth:'shade spitter snuffer wick abbot bellringer cantor organist z1tally z2chorister z6tent z6flaga z6flagr z6banner z6bearer z7ledger outfit_pilgrim outfit_kiln '+
  'g_dmantle g_rcloak g_sunmantle g_sunhood g_unhood g_unshroud g_v6cloak g_v6coat g_v6hood g_v6wraps g_veil g_z3ahood g_z3ccloak g_z3chood g_z3shroud g_z4gcloak g_z4ghat g_z4mwcloak g_z4shood g_z5hide g_z5shroud'};
const kindOf={};for(const k in NAMES)for(const n of NAMES[k].split(/\s+/))kindOf[n]=k;
/* the kinds as numbers for the graphics card, shared by every material (change KIND while the game runs, then call SOFT.tune()) */
let pal=null;const tune=(all=true)=>{ORDER.forEach((n,i)=>{const q=KIND[n];pal[i*3].set(...q.tint,all||n==='hero'?q.k:0);pal[i*3+1].set(q.wrap,q.dens,q.back,q.thick);pal[i*3+2].set(q.mask,0,0,0)})};

/* ---- shader parts ---- */
const LIGHT_PARS=`
vec3 so_c=vec3(0.);   /* this light before its shadow */
float so_s=1.;        /* its shadow, 1 = lit */
float so_t=-1.;       /* how deep inside the body this point is, seen from the light. -1: not known */
vec3 so_sp=vec3(0.);  /* the shine before the moon */
float so_nl=1.;       /* how squarely the light falls here */
#ifdef SO_SSS
 uniform vec4 so_pal[${ORDER.length*3}];uniform int so_kind;
 float so_k=0.;       /* how much of this spot lets light in */
 #define SO_THROUGH so_through(directLight,geometry,material,reflectedLight);
#else
 #define SO_THROUGH
#endif`;
const THROUGH=`
#ifdef SO_SSS
/* parts that are the same for every light, worked out once: how fast each color dies, how far it creeps, the color inside */
vec3 so_die,so_w,so_in;float so_guess,so_thin,so_out;
void so_ready(const in GeometricContext g,const in PhysicalMaterial m){
 vec4 A=so_pal[so_kind*3],B=so_pal[so_kind*3+1];float nv=saturate(dot(g.normal,g.viewDir));
 so_die=B.y*(1.25-A.rgb)*1.6;so_w=B.x*(.25+.75*A.rgb);so_in=mix(m.diffuseColor,sqrt(m.diffuseColor+.001),.45)*A.rgb;
 so_guess=B.w*(.2+.8*nv);so_thin=B.w*.25*nv;so_out=B.z;}
void so_through(const in IncidentLight L,const in GeometricContext g,const in PhysicalMaterial m,inout ReflectedLight r){
 float nl=dot(g.normal,L.direction),nb=saturate(-nl),lit=saturate(nl);
 /* light that has come through: blue dies first, then green, so deep parts turn red */
 vec3 T=exp(-(so_t<0.?so_guess*(1.+nb):so_t+so_thin*nb)*so_die);T=mix(T,vec3(1.),so_t<0.?0.:so_s*saturate(nl*2.9));
 /* the shadow line: every color creeps past it, red the farthest */
 vec3 f=saturate((nl+so_w)/(1.+so_w))/(1.+so_w*.6);
 /* light from behind, strongest when you look toward it */
 float v=saturate(-dot(g.viewDir,L.direction+g.normal*.4)*.9);
 vec3 far=so_c*T*(f*mix(so_in*1.25,m.diffuseColor,saturate(nl*1.6+.1))+so_in*((v*v*v+.22*saturate(.35-nl))*so_out));
 r.directDiffuse+=(far-L.color*lit*m.diffuseColor)*RECIPROCAL_PI*so_k;}
#endif`;
const INIT=`
#ifdef SO_SSS
 {vec4 so_a=so_pal[so_kind*3],so_b=so_pal[so_kind*3+2];
 #ifdef SO_HERO
  /* the Lamplighter: his own flame lights his head from inside. Honey near the wick, red farther down, brighter where the wax is thin */
  so_k=so_a.a*wax*(1.-.55*vHd*smoothstep(.02,.1,vBp.z)*smoothstep(1.4,1.48,vBp.y)*smoothstep(1.74,1.64,vBp.y));/* less on his face, so his eyes stay clear */
  {float so_d=distance(vBp,vec3(0.,1.76,0.)),so_e=1.-saturate(dot(normal,normalize(vViewPosition)));
  vec3 so_g=exp(-so_d*vec3(3.2,7.5,17.));
  /* counted as light that fell on him, not as shining: only the flame itself should glow in the last pass */
  reflectedLight.indirectDiffuse+=so_k*(vHd*so_g*(.15+.5*so_e*so_e)+vHn*vec3(.25,.08,.02)*so_e*so_e);}
 #else
  float so_l=dot(diffuseColor.rgb,vec3(.3,.6,.1)),so_m=1.;
  if(so_b.x>1.5)so_m=smoothstep(.01,.12,so_l);
  else if(so_b.x>.5)so_m=smoothstep(.07,.3,so_l)*smoothstep(-.03,.06,diffuseColor.r-diffuseColor.b);
  so_k=so_a.a*so_m;
 #endif
 }
#endif
`;
/* reading a shadow picture without mip levels lets the graphics card really skip the ones it does not need */
const SHADOWS=`
#ifdef USE_SHADOWMAP
#if __VERSION__>=300
 #define so_tex(m,u) textureLod(m,u,0.)
#else
 #define so_tex(m,u) texture2D(m,u)
#endif
#ifdef SO_SSS
 #define SO_WANT (!away||so_k>.01)
#else
 #define SO_WANT !away
#endif
#define SO_WIDE 34.   /* the moon's shadow picture covers this many game units... */
#define SO_DEEP 43.   /* ...and is this deep */
const mat2 so_turn=mat2(-.7373688,.6754903,-.6754903,-.7373688);   /* the golden angle: each sample turns this much, so they fill a disk evenly */
vec2 so_start(){float a=6.2831853*fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));return vec2(cos(a),sin(a));}
float so_slope(){return min(sqrt(max(0.,1.-so_nl*so_nl))/max(so_nl,.05),2.5);}
#if NUM_DIR_LIGHT_SHADOWS>0
/* Both work alike: first a few samples in a wide ring (what is in the way, how far off?), then more in a ring as wide as the shadow should be
   soft here. On a side turned away from the light only the first step runs, close in and at fixed spots (no grain): it tells how thick the body is.
   One way in and one way out: several returns made these take seconds to build on Windows. */
float so_moon(sampler2D m,float bias,float code,vec4 sc){
 so_t=0.;so_s=1.;vec3 p=sc.xyz/sc.w;vec2 e=abs(p.xy-.5);float rim=smoothstep(.5,.45,max(e.x,e.y));bool away=so_nl<=0.;
 if(rim>0.&&p.z<=1.&&SO_WANT){
  float lv=floor(code/10.),size=code-lv*10.,z=p.z+(away?0.:bias),k=away?0.:so_slope()*SO_WIDE/SO_DEEP*.8,top=.6*min(size,1.),R=(away?.055:top)/SO_WIDE,deep=0.,n=0.;
  int nb=away?4:lv>1.5?8:lv>.5?5:4,nf=lv>1.5?14:lv>.5?8:5;vec2 v=away?vec2(.93,.37):so_start();
  for(int i=0;i<nb;i++){float q=R*sqrt((float(i)+.5)/float(nb)),h=z-unpackRGBAToDepth(so_tex(m,p.xy+v*q));if(h>q*k){deep+=h;n+=1.;}v=so_turn*v;}
  so_t=deep*SO_DEEP/float(nb);
  if(n>float(nb)-.5)so_s=0.;
  else if(n>.5&&!away){float r=clamp(deep/n*SO_DEEP*.13*size,.028,top)/SO_WIDE,s=0.;
   for(int i=0;i<nf;i++){float q=r*sqrt((float(i)+.5)/float(nf));s+=step(z-q*k,unpackRGBAToDepth(so_tex(m,p.xy+v*q)));v=so_turn*v;}
   so_s=s/float(nf);}
  so_s=mix(1.,so_s,rim);}
 if(away)so_s=0.;return so_s;}
#endif
#if NUM_POINT_LIGHT_SHADOWS>0
float so_point(sampler2D m,vec2 mapSize,float bias,float code,vec4 sc,float near,float far){
 so_t=0.;so_s=1.;bool away=so_nl<=0.;
 if(max(so_c.r,max(so_c.g,so_c.b))>.02&&SO_WANT){
  float lv=floor(code/10.),size=code-lv*10.,ty=.5/mapSize.y,range=far-near,dot1=2.2/mapSize.y,r=dot1*2.,deep=0.,n=0.;
  vec3 q=sc.xyz,b=abs(q);float d=length(q),dp=(d-near)/range+(away?0.:bias),k=away?0.:so_slope()*d/range*.8,big=away?.055/d:.06*size;
  int nb=away?4:lv>2.5?6:lv>1.5?4:lv>.5?3:0,nf=lv>2.5?10:lv>1.5?6:lv>.5?5:4;
  /* find this spot on its side of the light's cube once; samples then spread on that side only, which is much cheaper than finding each one */
  vec2 f0=(cubeToUV(q/d,ty)-vec2(.375,.75))*vec2(8.,4.),f1=2.*floor(f0*.5+.5);float fk=d/max(b.x,max(b.y,b.z)),fe=1.-3.*ty;vec2 v=away?vec2(1.,0.):so_start();
  #define so_face(o) (vec2(.125,.25)*clamp(f0+(o)*fk,f1-fe,f1+fe)+vec2(.375,.75))
  for(int i=0;i<nb;i++){float a=big*sqrt((float(i)+.5)/float(nb)),h=dp-unpackRGBAToDepth(so_tex(m,so_face(v*a)));if(h>a*k){deep+=h;n+=1.;}v=so_turn*v;}
  if(nb>0){so_t=deep*range/float(nb);if(n>.5){float g=deep/n*range;r=clamp(.075*size*g/(max(d-g,.8)*d),dot1,big);}}
  if(nb>0&&n>float(nb)-.5)so_s=0.;
  else if(!away&&(nb==0||n>.5)){float s=0.;
   for(int i=0;i<nf;i++){float a=r*sqrt((float(i)+.5)/float(nf));s+=step(dp-a*k,unpackRGBAToDepth(so_tex(m,so_face(v*a))));v=so_turn*v;}
   so_s=s/float(nf);if(nb==0&&so_s<1.)so_t=.6;}}
 if(away)so_s=0.;return so_s;}
#endif
#endif`;
/* change one piece of three's text. If three (or another file) no longer has it, say so and leave the plain light */
const swap=(C,name,pairs)=>{let s=C[name];for(const[a,b]of pairs){if(!s.includes(a))throw new Error('soft.js: '+name+' has no "'+a.slice(0,40)+'"');s=s.split(a).join(b)}return s};
let ready=false;
function surfaces(T){const C=T.ShaderChunk,V=T.Vector4;
 pal=ORDER.flatMap(()=>[new V(),new V(),new V()]);tune();
 const RE='RE_Direct( directLight, geometry, material, reflectedLight );';
 const loop=INIT+swap(C,'lights_fragment_begin',[
  ['getPointLightInfo( pointLight, geometry, directLight );','getPointLightInfo( pointLight, geometry, directLight );so_c=directLight.color;so_t=-1.;so_s=1.;so_nl=dot(geometry.normal,directLight.direction);'],
  ['getDirectionalLightInfo( directionalLight, geometry, directLight );','getDirectionalLightInfo( directionalLight, geometry, directLight );so_c=directLight.color;so_t=-1.;so_s=1.;so_nl=dot(geometry.normal,directLight.direction);'],
  ['getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize,','so_point( pointShadowMap[ i ], pointLightShadow.shadowMapSize,'],
  ['getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize,','so_moon( directionalShadowMap[ i ],'],
  ['IncidentLight directLight;','IncidentLight directLight;\n#ifdef SO_SSS\n so_ready(geometry,material);\n#endif'],
  [RE,RE+'\n\t\tSO_THROUGH']]);
 /* spot lights are not used here: they keep three's own shadow and get no scattering */
 /* the moon stands behind the scene, so its shine would lay a gray haze over dark stone: only metal keeps all of it */
 const cut=loop.lastIndexOf(RE);
 C.lights_fragment_begin=loop.slice(0,cut)+'\n#ifdef STANDARD\n\t\tso_sp=reflectedLight.directSpecular;'+RE+'reflectedLight.directSpecular=mix(so_sp,reflectedLight.directSpecular,mix(.25,1.,metalnessFactor));\n#else\n\t\t'+RE+'\n#endif\n'+loop.slice(cut+RE.length);C.lights_pars_begin+=LIGHT_PARS;C.lights_physical_pars_fragment+=THROUGH;C.shadowmap_pars_fragment+=SHADOWS;
 for(const n of['standard','physical'])Object.assign(T.ShaderLib[n].uniforms,{so_pal:{value:pal},so_kind:{value:0}});
 /* a copied material stays the same stuff */
 const P=T.MeshStandardMaterial.prototype,cp=P.copy;P.copy=function(o){cp.call(this,o);for(const k of['SO_SSS','SO_HERO'])if(o.defines&&k in o.defines)this.defines[k]=o.defines[k];if(o.soKind!=null)kindle(this,o.soKind);return this};
 ready=true}
/* the kind is a number given to the shader, not a new shader: onBuild is three's own hook for that moment, and nobody else here uses it */
const kindle=(m,i)=>{m.soKind=i;m.onBuild=(o,p)=>{p.uniforms.so_kind={value:i}}};
/* mark a material. Must happen before it is first drawn */
const mark=(m,kind,hero)=>{if(!ready||!m?.isMeshStandardMaterial||!KIND[kind])return m;m.defines.SO_SSS='';kindle(m,ORDER.indexOf(kind));if(hero)m.defines.SO_HERO='';return m};
const nameOf=m=>{if(m._so===undefined){m._so='';for(const k in window.MODELS)if(MODELS[k]===m)m._so=k}return m._so};
/* every packed model passes through rigMaps (rig.js) when its material is made: that is where it learns what it is made of */
if(window.rigMaps){const f=window.rigMaps;window.rigMaps=(T,m,mat)=>{const r=f(T,m,mat);try{mark(mat,kindOf[nameOf(m)])}catch(e){}return r}}
/* the Lamplighter's own body and his two whole outfits pass through cloth.js */
if(window.CLOTH){const f=window.CLOTH;window.CLOTH=(T,H)=>{const c=f(T,H);if(c?.dress){const d=c.dress;c.dress=(m,kind,key)=>{const r=d(m,kind,key);try{if(kind==='body')mark(H.mat,'hero',true);else if(kind==='outfit')for(const q of[].concat(m.material))mark(q,'cloth')}catch(e){}return r}}return c}}

/* ---- the lights ---- */
/* where the moon stands in each zone (x east, y up, z toward you), its color and strength, and how much of the even sky light stays.
   A stronger moon with a weaker sky keeps the dark as dark as before but gives it a direction. soft: how fast shadows blur */
const MOON=[
 {at:[-10,9.8,-7],c:'#8d9be0',k:.9,sky:.25,soft:1},
 {at:[-9,10,-8],c:'#6fc0d8',k:1.2,sky:.25,soft:1.1},
 {at:[10,9.8,-7],c:'#ffc58c',k:1.25,sky:.25,soft:1},
 {at:[-11,9.8,-5.5],c:'#b9ceff',k:1.25,sky:.25,soft:1},
 {at:[10,9.8,-7.5],c:'#ffb46a',k:1.05,sky:.25,soft:1},
 {at:[-11,9.5,-6],c:'#ff5a40',k:.8,sky:.25,soft:1.1},
 {at:[-9,10,-8],c:'#b9a4e8',k:1.2,sky:.25,soft:1.1}];
const G={level:2,soft:1};let Lt=null,T3=null,X,Y,D,at=new Float64Array(3);
function lights(T,{moon,hero,lamps,coarse}){T3=T;Lt={moon,hero,lamps,coarse};X=new T.Vector3();Y=new T.Vector3();D=new T.Vector3(...MOON[0].at).normalize();
 for(const l of[hero,...lamps]){l.shadow.bias=-.0016;l.shadow.normalBias=.03;l.shadow.mapSize.set(512,512)/* soft edges need no finer picture */}
 if(moon.castShadow){moon.shadow.bias=-.0004;moon.shadow.normalBias=.035}axes()}
const axes=()=>{X.set(0,1,0).cross(D).normalize();Y.copy(D).cross(X)};
/* entering a zone: rewrites its moon and sky once, so zone files that fade them keep working. Phones have no moon shadow and keep the old light */
function zone(Z,i){if(!Lt||Lt.coarse||!Lt.moon.castShadow)return;const q=MOON[i];if(!q)return;if(!Z.so){Z.so=1;Z.moon=[q.c,q.k];const h=Z.hemi||['#8f7fc0','#3a1c2a',.17];Z.hemi=[h[0],h[1],h[2]*q.sky]}
 D.set(...q.at).normalize();G.soft=q.soft;axes()}
/* each frame, after the game has placed its lights and before the picture is drawn */
function frame(focus,level=2){if(!Lt)return;const lv=Math.max(0,Math.min(2,level)),{moon,hero,lamps,coarse}=Lt;if((G.level>0)!==(lv>0))tune(lv>0);G.level=lv;/* level 0: only the Lamplighter keeps his glow */
 hero.shadow.radius=(coarse?0:lv>1?30:lv*10)+1.1;/* 30: his own light gets the most samples */for(const l of lamps)l.shadow.radius=(lv>1?20:0)+1;/* the lamps take fewer, and at level 1 a plain small blur */
 if(!moon.castShadow)return;moon.shadow.radius=lv*10+G.soft;
 /* the shadow picture moves in whole dots along its own two directions, so edges stand still while you walk */
 const q=34/moon.shadow.mapSize.x,a=Math.round(focus.dot(X)/q)*q,b=Math.round(focus.dot(Y)/q)*q,c=focus.dot(D),t=moon.target.position;
 t.set(0,0,0).addScaledVector(X,a).addScaledVector(Y,b).addScaledVector(D,c);moon.position.copy(t).addScaledVector(D,23)}
return{surfaces,lights,zone,frame,mark,tune,KIND,NAMES,MOON,G}})();
