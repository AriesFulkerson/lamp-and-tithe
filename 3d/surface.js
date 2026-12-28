/* The Lamp and the Tithe: real surfaces (graphics swarm, builder "surface").
   1. PACK. Every model picture gets one extra picture made on the graphics card as it arrives: red+green = the lean of the surface (a normal map),
      blue = roughness (cracks and folds are the roughest, and are drawn a little darker), alpha = metal. Models that bring their own nmap keep its lean.
      It rides in three's own normalMap slot, so it costs one texture unit and one read (the old fake in look.js took three reads).
   2. DETAIL. Two small noise pictures that repeat without a seam, also made on the card. They are laid over walls, props and the ground in world
      size, so they stay sharp up close; far away their mipmaps melt to plain gray, so nothing shimmers.
   3. RIM. Edges turned away from the eye catch the moon (cool) and the hero's flame (warm). Strong on the living, weak on props, none on the ground.
   4. METAL AND AIR. A table says which models hold metal and what color it is in their picture; only those spots count. Metal needs something to
      mirror, so each zone paints one small soft surrounding (scene.environment). It feeds reflections only, never plain light: the dark stays dark.
   How it gets in: setup(T) swaps T.MeshStandardMaterial for a child of itself that know about all this, so the game,
   the zone files, cloth.js, hero.js and foes.js need no changes. Shader words made here start with sf_ or sf. */
window.SURFACE=(()=>{
let T=null,o=null,shared=null,flat=null,small=false,raw=null;
const recs=new Map(),names=new WeakMap();

/* ---------- which model is what ---------- */
/* foes, bosses, Wicks and folk without bones (anything with bones is an actor by itself) */
const LIVING=/^(shade|spitter|moth|wick|z3taper|z4ashchoir|z4bundle|z4wren|z6standard|z7echo|g_.*|hero|outfit_.*)$/;
const HELD=/^(staff_.*|vael|ysme|korr)$/,BIG=/^(hero|outfit_.*|knight|snuffer|abbot|kiln|bellringer|organist|cantor|floor|wall|column|z7sun)$/;
/* 0 cloth, bone and wax mixed; 1 stone, ash and wood; 2 iron and brass; 3 black glass and ice */
const METAL=/^(z5.*|bellringer|z2bell|z2lantern|z2pipes|z1censer|z6sword|z6helm|z6post|z6stakes|staff_.*|g_(bhelm|v6helm|z5.*)|vael|ysme|korr|chest)$/,
 STONE=/^(wall|floor|column|husk|z1(arch|kiln|niche|oven|saint|shards|urn|vent|well|drift|bed|bench)|z2(wall|pillar|frame|silt|stone|pew|stall|font)|z4(drift|limb|tree.|old|hedge)|z6(wall|slab|heap|tent))$/,
 GLASS=/^(z7(wave|clus|fang|rim|chip|splinter|echo))$/;
const nameOf=t=>{if(!t)return'';let n=names.get(t);if(n!=null)return n;n='';const u=t.userData?.sfUrl;if(u)for(const k in window.MODELS||{})if(MODELS[k].map===u){n=k;break}names.set(t,n);return n};
const kindOf=n=>!n?'actor':n==='floor'?'ground':LIVING.test(n)||window.MODELS?.[n]?.bones?'actor':HELD.test(n)?'held':'prop';
const RIM={actor:1,held:.55,prop:.22,ground:0,none:.45};

/* metal by picture color: [gray steel, gold and brass, copper and rust, dark bronze trim, everything that is not black]. Models not named have none */
const MET=(o=>{const m={};for(const k in o)for(const n of k.split(' '))m[n]=o[k];return m})({
 knight:[0,.3,0,.9,0],thief:[.7,.8,0,0,0],'organist bellringer':[0,.8,0,0,0],snuffer:[.8,.9,.5,0,0],'cantor abbot z2font z1bearer z7first z7flame z7ledger z6standard z3price z3hawker':[0,.9,0,0,0],kiln:[.5,.9,0,0,0],
 'z2bell z2lantern z2pipes z7lan':[0,0,0,0,.85],'z1censer z6helm z6sword':[1,1,.3,0,0],'z5chains z5hand':[0,0,0,0,.95],'z5anvil z5cage z5grate z5nails z5ingots z5crucible':[1,1,.95,0,0],'z5wall z5pillar':[.75,.9,.85,0,0],
 'z5warden z5king z5bellows':[1,.95,.75,0,0],'z5smith z5chained z5penitent':[.9,.8,.4,0,0],'z6soldier z6general z6bearer z6banner':[.95,.95,0,0,0],'z6post z6stakes z6wall z6heap':[.8,.7,0,0,0],'z3chandler z3rack z3vat':[.8,.8,.5,0,0],
 staff_ash:[0,.55,0,0,0],staff_ember:[1,.9,0,0,0],staff_pyre:[0,1,0,0,0],chest:[0,1,0,0,0],'vael korr':[0,1,0,0,.75],ysme:[0,0,0,0,.9],hero:[0,.8,0,0,0],outfit_kiln:[1,.8,.9,.5,0],
 g_bhelm:[0,1,0,0,.8],g_v6helm:[1,1,.95,0,0],'g_v6gaunt g_emberg g_z5mitts':[1,.9,.8,0,0],g_z5visor:[1,1,1,0,0],'g_z5cagehood g_z5fists g_fists':[1,1,.4,0,0],'g_sungloves g_sunhood g_sunmantle g_v6coat g_v6cloak g_v6hood g_z5hide':[0,.9,0,0,0]});

/* ---------- small pictures made on the card ---------- */
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
let sc,cam,quad;
const pass=(fs,u)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;\n'+fs,uniforms:Object.fromEntries(Object.entries(u).map(([k,x])=>[k,{value:x}])),depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending});
const target=(w,h,wrap)=>new T.WebGLRenderTarget(w,h,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:wrap,wrapT:wrap,anisotropy:small?2:6});
const paintTo=(m,rt)=>{const R=o.R,old=R.getRenderTarget(),a=R.autoClear,s=R.shadowMap.autoUpdate;quad.material=m;R.autoClear=false;R.shadowMap.autoUpdate=false;try{R.setRenderTarget(rt);raw(sc,cam)}finally{R.setRenderTarget(old);R.autoClear=a;R.shadowMap.autoUpdate=s}};

/* noise that wraps round at the edges */
const NOISE=`
vec2 g2(vec2 i,float n){i=mod(i,n);vec3 q=fract(vec3(i.xyx)*vec3(.1031,.1030,.0973)+n*.0137);q+=dot(q,q.yzx+33.33);float a=6.2831853*fract((q.x+q.y)*q.z);return vec2(cos(a),sin(a));}
float gn(vec2 p,float n){p*=n;vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(dot(g2(i,n),f),dot(g2(i+vec2(1,0),n),f-vec2(1,0)),u.x),mix(dot(g2(i+vec2(0,1),n),f-vec2(0,1)),dot(g2(i+vec2(1,1),n),f-vec2(1,1)),u.x),u.y);}
float fb(vec2 p,float n,int k){float s=0.,a=.5;for(int i=0;i<k;i++){s+=a*gn(p,n);a*=.55;n*=2.;}return s;}
vec2 cell(vec2 i,float n){i=mod(i,n);vec3 q=fract(vec3(i.xyx)*vec3(.1131,.1230,.0873));q+=dot(q,q.yzx+19.19);return fract((q.xx+q.yz)*q.zy);}
/* distance to the nearest border between cells */
float edge(vec2 p,float n){p*=n;vec2 i=floor(p),f=p-i,mg,mr;float md=9.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+cell(i+g,n)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}md=9.;
 for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=mg+vec2(x,y),r=g+cell(i+g,n)-f;if(dot(mr-r,mr-r)>1e-5)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}return md;}
`;
/* red height, green+blue its slope, alpha broad blotches */
const GRAIN=NOISE+`
float H(vec2 u){float a=fb(u,7.,6),p=gn(u+.31,46.)+.5*gn(u+.7,90.);return .5+a*.95-.32*smoothstep(.22,.6,p)+.05*gn(u,120.);}
void main(){float e=1./512.;vec2 g=vec2(H(v+vec2(e,0.))-H(v-vec2(e,0.)),H(v+vec2(0.,e))-H(v-vec2(0.,e)))*7.;g/=1.+length(g);
 vec2 w=v+vec2(fb(v+.2,4.,3),fb(v+.6,4.,3))*.16;float b=.5+fb(w,3.,5)*1.25;gl_FragColor=vec4(H(v),g*.5+.5,b);}`;
/* red cracks, green+blue their slope, alpha pebbles and scuffs */
const CRACK=NOISE+`
float K(vec2 u){vec2 w=u+vec2(fb(u+.1,9.,4),fb(u+.5,9.,4))*.055;float m=smoothstep(-.12,.22,gn(u+.4,5.)+.35*gn(u,11.)),a=1.-smoothstep(.0,.05,edge(w,6.)),b=1.-smoothstep(.0,.07,edge(w+.37,15.));
 return max(a*(.35+.65*m),b*smoothstep(.45,.95,m)*.75);}
void main(){float e=1./512.;vec2 g=vec2(K(v+vec2(e,0.))-K(v-vec2(e,0.)),K(v+vec2(0.,e))-K(v-vec2(0.,e)))*-1.6;g/=1.+length(g);gl_FragColor=vec4(K(v),g*.5+.5,.5+fb(v+.13,17.,4)*1.2);}`;
/* picture -> pack. Height is brightness (these pictures are painted with light raised edges and dark cracks). Four neighbors at three sizes, so
   folds and bricks read as well as grain. A neighbor across a hard jump, or in the black between the painted pieces, counts for little: no seams */
const BAKE=`uniform sampler2D t,n;uniform vec2 px;uniform vec4 k,mt;uniform float own;
const vec3 W=vec3(.3,.6,.1);float hc;float H(vec2 u,float l){float a=dot(texture2DLodEXT(t,u,l).rgb,W);return a<.0015?hc:sqrt(a);}
void main(){vec3 c=texture2DLodEXT(t,v,0.).rgb;hc=sqrt(dot(c,W));vec2 g=vec2(0.);float cav=0.,fine=0.;
 for(int i=0;i<3;i++){float s=i==0?1.:i==1?2.6:7.,l=i==0?0.:i==1?1.:2.4,a=i==0?1.1:i==1?1.25:1.3;vec2 e=px*s;
  float r=H(v+vec2(e.x,0.),l)-hc,f=H(v-vec2(e.x,0.),l)-hc,u=H(v+vec2(0.,e.y),l)-hc,d=H(v-vec2(0.,e.y),l)-hc;
  r*=exp(-r*r*22.);f*=exp(-f*f*22.);u*=exp(-u*u*22.);d*=exp(-d*d*22.);
  g+=vec2(r-f,u-d)*a;float m=(r+f+u+d)*.25;cav+=m;if(i==0)fine=m;}
 g*=k.x;vec3 q=normalize(vec3(-g,1.));if(own>.5){q=texture2DLodEXT(n,v,0.).rgb*2.-1.;q=normalize(q);}
 vec3 c1=texture2DLodEXT(t,v,1.).rgb;float L=hc,mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sat=(mx-mn)/(mx+.02),
  wax=smoothstep(.62,.86,L)*(1.-smoothstep(.45,.75,sat));
 /* metal: judged on a slightly blurred picture so single dots do not flicker between the two */
 float M=sqrt(dot(c1,W)),m1=max(c1.r,max(c1.g,c1.b)),s1=(m1-min(c1.r,min(c1.g,c1.b)))/(m1+.02),gr=c1.g/(c1.r+.004),red=step(c1.b,c1.g)*step(c1.g,c1.r),
  steel=(1.-smoothstep(.22,.4,s1))*smoothstep(.27,.38,M)*(1.-smoothstep(.84,.95,M)),gold=red*smoothstep(.4,.52,M)*smoothstep(.48,.62,s1)*smoothstep(.42,.5,gr),
  cop=red*smoothstep(.5,.66,s1)*smoothstep(.3,.42,M)*smoothstep(.18,.28,gr)*(1.-smoothstep(.42,.5,gr)),trim=red*smoothstep(.15,.22,M)*(1.-smoothstep(.42,.52,M))*smoothstep(.3,.5,s1),
  metal=max(max(max(steel*mt.x,gold*mt.y),max(cop*mt.z,trim*mt.w)),k.z*smoothstep(.1,.2,M));
 float r=.83-.04*L;
 if(k.y<.5)r-=.36*wax;
 else if(k.y<1.5)r-=.2*smoothstep(.45,.75,L);
 else if(k.y<2.5)r-=.12;
 else r-=.52;
 r=mix(r,.56-.24*L,metal);
 /* rubbed edges shine, cracks in stone hold dust (kept low on cloth and skin, where it would look like dark spots) */
 float hi=k.y>.5&&k.y<1.5?.2:.07;r+=clamp(cav*2.2,-.16,hi)+clamp(fine*1.5,-.08,hi*.4);
 gl_FragColor=vec4(q.xy*.5+.5,clamp(r,.16,1.),metal);}`;

let bakeM=null;
/* one record per picture: the pack for it, made when the picture has arrived (and again if the picture is painted anew) */
function record(map,own,kind,name){const k=map.uuid+(own?own.uuid:'');let r=recs.get(k);if(r)return r;
 r={map,own,mt:MET[name]||[0,0,0,0,0],rt:null,done:-1,sleep:false,cls:kind==='ground'||STONE.test(name)?1:METAL.test(name)?2:GLASS.test(name)?3:0,big:BIG.test(name)||kind==='ground'||!!window.MODELS?.[name]?.bones&&/^z/.test(name),h:kind==='ground'?(name?1.15:.75):kind==='actor'?1.15:1.15};recs.set(k,r);
 /* a zone was left: its pictures are given back, so the pack goes too. It is made again if someone uses it again */
 const drop=()=>{r.rt?.dispose();r.rt=null;r.done=-1;r.sleep=true};map.addEventListener('dispose',drop);own?.addEventListener('dispose',drop);return r}
const ready=t=>t.version>0&&t.image&&(t.image.complete!==false)&&t.image.width>0;
function bake(r){const w0=r.map.image.width,h0=r.map.image.height,ow=r.own?.image.width||0,cv=r.map.isCanvasTexture&&w0>1;
 const cap=cv?4096:small?512:r.big?1024:512,q=Math.min(1,cap/Math.max(w0,ow)),w=Math.max(1,Math.round(Math.max(w0,ow)*q)),h=Math.max(1,Math.round(Math.max(h0,r.own?.image.height||0)*q));
 if(!r.rt)r.rt=target(w,h,T.ClampToEdgeWrapping);const u=bakeM.uniforms;u.t.value=r.map;u.n.value=r.own||flat;u.own.value=r.own?1:0;u.px.value.set(1/w0,1/h0);u.k.value.set(r.h*(cv?1.6:1),r.cls,r.mt[4],0);u.mt.value.set(...r.mt.slice(0,4));paintTo(bakeM,r.rt);r.done=r.map.version+(r.own?.version||0)}
/* a few each frame, never more than about 4 ms of them */
function work(){const t0=performance.now();for(const r of recs.values()){if(r.sleep||r.done===r.map.version+(r.own?.version||0)&&r.done>0)continue;if(!ready(r.map)||r.own&&!ready(r.own))continue;try{bake(r)}catch(e){r.sleep=true;console.warn('surface pack',e)}if(performance.now()-t0>4)break}}

/* ---------- the materials ---------- */
function child(Base){
 class M extends Base{
  get map(){return this._sfMap??null}set map(v){this._sfMap=v;fit(this)}
  get normalMap(){const r=this._sfR;if(!r)return this._sfN??null;if(r.sleep){r.sleep=false}return r.rt&&r.done>0?r.rt.texture:flat}
  set normalMap(v){this._sfN=v&&(v===flat||v.isRenderTargetTexture)?null:v;fit(this)}
  /* the material's own shader changes still run; ours only adds the shared numbers. toString keeps three's program sorting right */
  get onBeforeCompile(){const f=this._sfF||T.Material.prototype.onBeforeCompile,m=this;if(this._sfW?.f===f)return this._sfW;const w=function(q,r){f.call(m,q,r);Object.assign(q.uniforms,shared);q.uniforms.sfRim=m._sfRim||(m._sfRim={value:new T.Vector2(RIM.none,.6)})};w.f=f;w.toString=()=>f.toString();return this._sfW=w}
  set onBeforeCompile(f){this._sfF=f}
  copy(s){super.copy(s);this._sfN=s._sfN;this._sfKind=s._sfKind;if(s._sfRim)this._sfRim={value:s._sfRim.value.clone()};const p=s.defines?.SF_PROP;fit(this);if(p!=null)this.defines.SF_PROP='';return this}}
 return M}
/* decides what a material is, from its picture. Runs when it is built, before its shader */
function fit(m){if(!m.defines)return;const t=m._sfMap,n=m._sfN,d=m.defines;delete d.SF_PACK;delete d.SF_GROUND;delete d.SF_PROP;m._sfR=null;
 if(!t||t.isCanvasTexture&&!n&&!m._sfKind)return;const nm=nameOf(t),k=m._sfKind||kindOf(nm);m._sfR=record(t,n,k,nm);d.SF_PACK='';if(k==='ground')d.SF_GROUND='';else if(k==='prop'&&!small)d.SF_PROP='';m._sfRim=m._sfRim||{value:new T.Vector2()};m._sfRim.value.set(RIM[k],m._sfR.cls===1?1:.38)}

/* ---------- shader text, added to three's own pieces ---------- */
function chunks(C){
 /* the old stand-ins in look.js step aside */
 C.roughnessmap_fragment=C.roughnessmap_fragment.replace('#if defined(STANDARD) && defined(USE_MAP)\n roughnessFactor=','#if defined(STANDARD) && defined(USE_MAP) && !defined(SF_PACK)\n roughnessFactor=');
 C.lights_fragment_end=C.lights_fragment_end.replace('#ifdef STANDARD\n {float rm=','#if 0\n {float rm=');
 C.fog_pars_vertex+=`
#if defined(SF_PROP) || defined(SF_GROUND)
varying vec3 vSfP;varying vec3 vSfN;varying float vSfY;
#endif`;
 /* things drawn many at once use their place in the world, so no two are alike. Single things carry their detail with them when they move */
 C.fog_vertex+=`
#if defined(SF_PROP) || defined(SF_GROUND)
 {mat4 sfM=modelMatrix;
 #ifdef USE_INSTANCING
 sfM=modelMatrix*instanceMatrix;
 #endif
 vec4 sfW=sfM*vec4(transformed,1.);vSfY=sfW.y;
 #if defined(USE_INSTANCING) || defined(SF_GROUND)
 vSfP=sfW.xyz;vSfN=mat3(sfM)*normal;
 #else
 vSfP=position*vec3(length(sfM[0].xyz),length(sfM[1].xyz),length(sfM[2].xyz));vSfN=normal;
 #endif
 }
#endif`;
 C.fog_pars_fragment+=`
#if defined(STANDARD) || defined(LAMBERT)
uniform vec2 sfRim;uniform float sfQ;/* sfRim: edge light, and how stony (rough grain, dust, damp) the thing is */uniform vec2 sfEnv;uniform vec3 sfMoonD,sfMoonC,sfHeroP,sfHeroC;
#endif
#if defined(SF_PROP) || defined(SF_GROUND)
varying vec3 vSfP;varying vec3 vSfN;varying float vSfY;uniform sampler2D sfNz;uniform vec4 sfDust,sfDamp,sfGr;
 #ifdef SF_GROUND
uniform sampler2D sfCk;
 #endif
#endif`;
 /* one read of the pack: lean, roughness and cavity */
 C.normal_fragment_maps=C.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vUv ).xyz * 2.0 - 1.0;',`
 #ifdef SF_PACK
	vec4 sfT=texture2D(normalMap,vUv);vec3 mapN=vec3(sfT.xy*2.-1.,0.);mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));
 #else
	vec3 mapN = texture2D( normalMap, vUv ).xyz * 2.0 - 1.0;
 #endif`)+`
#ifdef SF_PACK
 diffuseColor.rgb*=1.-.36*smoothstep(.88,1.,sfT.b);roughnessFactor=clamp(sfT.b*mix(roughness*1.3,1.,sfT.a),.1,1.);
 /* sane base colors: nothing pure black or pure white. Painted metal is far darker than real metal, so it is lifted, in its own color */
 diffuseColor.rgb=clamp(diffuseColor.rgb,vec3(.004),vec3(.88));
 {float mm=sfT.a*.88;metalnessFactor=max(metalnessFactor,mm);diffuseColor.rgb*=mix(1.,clamp(.4/(dot(diffuseColor.rgb,vec3(.3,.6,.1))+.03),1.,3.),mm);}
#endif
#ifdef SF_PROP
 {vec4 sfA=vec4(.5);vec3 sfG=vec3(0.);
 if(sfQ>1.5){vec3 w=vSfN*vSfN;w*=w;w/=w.x+w.y+w.z+1e-5;vec3 p=vSfP*.4;vec4 a=texture2D(sfNz,p.zy),b=texture2D(sfNz,p.xz+.37),c=texture2D(sfNz,p.xy+.71);
  sfA=a*w.x+b*w.y+c*w.z;a.yz-=.5;b.yz-=.5;c.yz-=.5;sfG=vec3(0.,a.z,a.y)*w.x+vec3(b.y,0.,b.z)*w.y+vec3(c.y,c.z,0.)*w.z;}
 float k=1.;
 #ifdef STANDARD
 k=smoothstep(.2,.65,roughnessFactor);
 #endif
 diffuseColor.rgb*=mix(1.,(.62+.76*sfA.r)*(1.-.34*smoothstep(.52,.8,sfA.a)),(.45+.55*k)*sfRim.y);
 /* lean the surface by the slope of the noise, using how the place changes from pixel to pixel */
 vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*faceDirection;
 vec2 dh=vec2(dot(sfG,dFdx(vSfP)),dot(sfG,dFdy(vSfP)))*(.3+.5*k)*sfRim.y;normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2)+normal*1e-9);
 float up=(vec4(normal,0.)*viewMatrix).y,du=smoothstep(.35,.95,up+(sfA.a-.5)*1.3)*sfDust.a*sfRim.y,wt=sfDamp.a*(.4+.6*sfRim.y)*(1.-smoothstep(.0,1.1,vSfY+(sfA.a-.5)*1.5));
 diffuseColor.rgb=mix(diffuseColor.rgb*mix(vec3(1.),sfDamp.rgb,wt),sfDust.rgb*(.55+.9*sfA.r),du);
 #ifdef STANDARD
 roughnessFactor=mix(clamp(roughnessFactor+(sfA.r-.5)*.3,.1,1.),.3,wt*.75);roughnessFactor=mix(roughnessFactor,.9,du);
 #endif
 }
#endif
#ifdef SF_GROUND
 /* two sizes of grain, turned against each other so no repeat can be seen, then cracks, then wet or polished places */
 {const mat2 R=mat2(.8,.6,-.6,.8);vec2 p=vSfP.xz,q=R*p;vec4 a=texture2D(sfNz,p*.31),b=texture2D(sfNz,q*.071),c=vec4(0.,.5,.5,.5);
 #ifndef SF_LITE
 if(sfQ>.5)c=texture2D(sfCk,q*.17+(b.yz-.5)*.03);
 #endif
 float ck=c.r*sfGr.y*smoothstep(.36,.62,b.a),wt=smoothstep(.48,.78,1.-b.a+(.5-a.r)*.35)*sfGr.z;
 diffuseColor.rgb*=(.57+.62*a.r+.4*b.a)*(1.-.6*ck)*(.9+.2*c.a);diffuseColor.rgb*=1.-.38*wt;
 vec2 g=(a.yz-.5)*.78+((b.yz-.5)*.5)*R+((c.yz-.5)*2.*sfGr.y*smoothstep(.36,.62,b.a))*R;g*=sfGr.x*(1.-.75*wt);
 normal=normalize(mix(normal,geometryNormal,wt*.45)-(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz);
 roughnessFactor=clamp(roughnessFactor+(a.r-.5)*.4+(.5-c.a)*.2,.2,1.);roughnessFactor=mix(roughnessFactor,.42,wt);}
#endif
#ifdef SF_PACK
 /* where the lean changes faster than the pixels can show, soften the shine: no sparkling while you walk */
 {vec3 nd=max(abs(dFdx(normal)),abs(dFdy(normal)));roughnessFactor=min(1.,roughnessFactor+min(.22,max(nd.x,max(nd.y,nd.z))*.28));}
#endif`;
 /* the surrounding: reflections only (no plain light from it), and only where something is smooth or metal, so stone and cloth cost nothing */
 C.lights_fragment_maps=C.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometry.normal );','').replace('radiance += getIBLRadiance( geometry.viewDir, geometry.normal, material.roughness );',`
	#ifndef SF_GROUND
	if(metalnessFactor>sfEnv.x||material.roughness<sfEnv.y)radiance+=getIBLRadiance(geometry.viewDir,geometry.normal,material.roughness);
	#endif`);
 C.lights_fragment_end+=`
#if defined(STANDARD) || defined(LAMBERT)
 #ifndef SF_GROUND
 if(sfRim.x>0.){vec3 rn=normalize(mix(geometryNormal,normal,.4));float rf=1.-saturate(dot(geometry.viewDir,rn));rf=smoothstep(.3,.95,rf);rf*=rf;
  /* thin hems store directions that point sideways: no edge light where the real face looks at the camera */
  {vec3 fn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));rf*=1.-.85*smoothstep(.3,.75,abs(dot(geometry.viewDir,fn)));}
 vec3 rl=sfHeroP+vViewPosition;float rd=length(rl);
 reflectedLight.indirectDiffuse+=rf*sfRim.x*(diffuseColor.rgb*.8+.12)*(sfMoonC*(.22+.78*smoothstep(-.25,.75,dot(rn,sfMoonD)))+sfHeroC*smoothstep(-.1,.8,dot(rn,rl/rd))*smoothstep(8.5,2.,rd)*smoothstep(1.6,2.6,rd));}
 #endif
#endif`}

/* ---------- the surrounding that metal mirrors ---------- */
/* a dark dome with a dim horizon and a few soft bright patches. a: horizon, b: patches, c: a second patch color */
const DOME=`uniform vec3 a,b,c;float hs(float n){return fract(sin(n*91.7)*4375.5);}
void main(){float p=(v.x-.5)*6.2831853,y=(v.y-.5)*3.14159265;vec3 d=vec3(cos(y)*cos(p),sin(y),cos(y)*sin(p));
 vec3 o=a*(.1+.55*exp(-abs(d.y-.08)*4.5)+.16*max(d.y,0.));
 for(int i=0;i<7;i++){float n=float(i)+1.,q=n*2.39996,h=.15+.75*hs(n);vec3 e=normalize(vec3(cos(q)*(1.-h*.6),h,sin(q)*(1.-h*.6)));float w=.965-.05*hs(n+9.);
  o+=(i%3==1?c:b)*smoothstep(w,1.,dot(d,e))*(.6+.6*hs(n+4.));}
 gl_FragColor=vec4(o,1.);}`;
let pm=null,domeM=null,domeT=null,envT=null,envZ=-1;
function air(z){envZ=z;const e=ZONE[z].env,u=domeM.uniforms;u.a.value.set(e[0]);u.b.value.set(e[1]).multiplyScalar(e[3]);u.c.value.set(e[2]).multiplyScalar(e[3]);paintTo(domeM,domeT);
 /* always drawn into the same picture, so a new zone never asks for new shaders */
 const R=o.R,s=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;try{envT=pm.fromEquirectangular(domeT.texture,envT)}finally{R.shadowMap.autoUpdate=s}o.scene.environment=envT.texture}

/* ---------- each zone's weather ---------- */
/* dust: color, how much lies on top of things (ash, silt, frost, soot). damp: tint and strength near the floor. gr: grain, cracks, wet or polished ground */
const ZONE=[
 {dust:['#8f8590',.38],damp:['#6d5a66',.55],gr:[1,.9,.55],env:['#5a3018','#ffb067','#b9a4ff',3]},
 {dust:['#3f6a5c',.42],damp:['#4c7a78',.9],gr:[.9,.7,.75],env:['#14505a','#8fe6e0','#ffd9a0',3.6]},
 {dust:['#2a1a12',.35],damp:['#7a5232',.5],gr:[.85,.5,.7],env:['#7a4a18','#ffd27a','#ff9a50',3]},
 {dust:['#c9dcff',.62],damp:['#8fa8d8',.4],gr:[1.1,.0,.45],env:['#26447a','#cfe0ff','#8fb0ff',2.6]},
 {dust:['#120c0a',.55],damp:['#5a3c2c',.6],gr:[.9,.35,.6],env:['#7a3410','#ffa050','#ffe0b0',3.4]},
 {dust:['#7a4a42',.4],damp:['#6a3a34',.7],gr:[1.15,.6,.55],env:['#6a1812','#ff8a60','#ffd0a0',2.8]},
 {dust:['#241c30',.2],damp:['#5a4a78',.5],gr:[.7,.35,.8],env:['#3a2460','#ffd070','#b48cff',3]}];
function tick(eye){const zi=o.zone(),z=ZONE[zi]||ZONE[0],u=shared;if(zi!==envZ&&ZONE[zi])air(zi);u.sfQ.value=o.level();
 u.sfDust.value.set(z._d.r,z._d.g,z._d.b,z.dust[1]);u.sfDamp.value.set(z._w.r,z._w.g,z._w.b,z.damp[1]);u.sfGr.value.set(...z.gr,0);
 /* the moon's color, pulled toward cool blue so the edge stands apart from the candlelight in every zone */
 const c=u.sfMoonC.value.copy(o.moon.color),m=Math.max(c.r,c.g,c.b,.01);c.multiplyScalar(1/m).lerp(cool,.55).multiplyScalar(2.6);
 u.sfHeroC.value.copy(o.hero.color).multiplyScalar(Math.min(1.5,o.hero.intensity*.5));
 u.sfMoonD.value.copy(o.moon.position).sub(o.moon.target.position).transformDirection(eye.matrixWorldInverse);u.sfHeroP.value.copy(o.hero.position).applyMatrix4(eye.matrixWorldInverse);work()}
let cool;

return{
 /* before any material is built, after LOOK.surfaces(T) */
 setup(t,coarse){T=t;small=!!coarse;flat=new T.DataTexture(new Uint8Array([128,128,205,0]),1,1);flat.needsUpdate=true;cool=new T.Color('#7fa4ff');
  shared={sfQ:{value:0},sfEnv:{value:new T.Vector2(.03,.62)},sfNz:{value:flat},sfCk:{value:flat},sfDust:{value:new T.Vector4()},sfDamp:{value:new T.Vector4(1,1,1,0)},sfGr:{value:new T.Vector4()},sfMoonD:{value:new T.Vector3(0,1,0)},sfMoonC:{value:new T.Color(0,0,0)},sfHeroP:{value:new T.Vector3()},sfHeroC:{value:new T.Color(0,0,0)}};
  for(const z of ZONE){z._d=new T.Color(z.dust[0]);z._w=new T.Color(z.damp[0])}
  chunks(T.ShaderChunk);T.MeshStandardMaterial=child(T.MeshStandardMaterial);
  /* the few plain Lambert materials (code-made altars, stalls, roofs) become the same kind of material as the rest */
  T.MeshLambertMaterial=class extends T.MeshStandardMaterial{constructor(p){super({roughness:.88,...p});this._sfRim={value:new T.Vector2(RIM.prop,.7)};if(p?.vertexColors&&!small)this.defines.SF_PROP=''}};
  /* remember where each picture came from, so its model can be named */
  const ld=T.TextureLoader.prototype.load;T.TextureLoader.prototype.load=function(u,...a){const x=ld.call(this,u,...a);x.userData.sfUrl=u;return x}},
 /* the painted ground: takes the place of LOOK.earth and of its bump picture */
 earth(m){m.bumpMap=null;m._sfKind='ground';fit(m);if(small)m.defines.SF_LITE=''},
 /* after the renderer, the lights and look exist. q={R,scene,eye,moon,hero,zone:()=>0..6,level:()=>0..2} */
 start(q){o=q;const R=q.R;raw=R.render.bind(R);cam=new T.OrthographicCamera(-1,1,1,-1,0,1);sc=new T.Scene();const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2));quad=new T.Mesh(g);quad.frustumCulled=false;sc.add(quad);
  bakeM=pass(BAKE,{t:null,n:null,px:new T.Vector2(),k:new T.Vector4(),mt:new T.Vector4(),own:0});
  for(const[k,fs]of[['sfNz',GRAIN],['sfCk',CRACK]]){const rt=target(512,512,T.RepeatWrapping),m=pass(fs,{});paintTo(m,rt);m.dispose();shared[k].value=rt.texture}
  /* the surrounding is there before the first shader is built */
  domeM=pass(DOME,{a:new T.Color(),b:new T.Color(),c:new T.Color()});domeT=new T.WebGLRenderTarget(256,128,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false});domeT.texture.mapping=T.EquirectangularReflectionMapping;pm=new T.PMREMGenerator(R);
  try{air(0)}catch(e){console.warn('no surrounding',e)}
  R.render=(s,c)=>{if(c===q.eye)try{tick(c)}catch(e){if(!q.bad){q.bad=1;console.warn('surface',e)}}return raw(s,c)}},
 rim:RIM,zones:ZONE,recs}})();
