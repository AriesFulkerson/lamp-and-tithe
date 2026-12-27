/* The Lamp and the Tithe: water and polished glass.
   1. A real mirror: the scene is drawn once more from under the water, upside down, into a small picture, and the water shows it bent by its ripples.
   2. Caustics: a sheet of light is bent by a moving water surface and folded onto the floor. Where the folds meet there are thin bright lines.
   3. Rings: whatever walks in the water makes rings, and the rings bend the mirror and the light.

   WATER.surfaces(T)          before any material is made: walls, props and people near water can catch its light
   WATER.make(T,R)            once, right after the renderer; gives {draw(...)}, called just before the picture is drawn
   WATER.pool({...})          a zone names its water while it builds (see pool below)
   WATER.sheet(T,{...})       material for a pond, trough, puddle; WATER.disc / WATER.basin make shapes for it
   WATER.glsl, WATER.u        the same mirror, rings and light for a zone's own shader (zones 2 and 7)

   Levels: 2 mirror at half size every frame, light thrown on walls. 1 a smaller mirror every second frame, only people, Wicks and shots,
   and the net of light is one still sheet slid over itself. 0 and phones: no mirror, the same still sheet of light slid over itself, which costs next to nothing. The shaders are the same at every level. */
window.WATER = (() => {
  const U = 40, TILE = 4.6, NR = 12, NL = 9, GX = 12, GY = 8, CELL = 2.6;
  /* shared by every water shader; the values are changed in place once a frame */
  const u = { wa_t: { value: 0 }, wa_tM: { value: null }, wa_tC: { value: null }, wa_M: { value: null }, wa_k: { value: null }, wa_R: { value: null }, wa_n: { value: 0 }, wa_L: { value: null }, wa_C: { value: null }, wa_live: { value: 0 }, wa_lin: { value: 0 } };
  /* plain objects, on purpose: three copies the holder for each material but keeps pointing at these, so one change reaches every wall */
  const thrown = { x: 0, y: 0, z: 0, w: 0 }, corner = { x: 0, y: 0, z: 0, w: 0 }, grid = new Float32Array(GX * GY);
  let P = null;

  const NOISE = `
float wa_h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float wa_ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wa_h(i),wa_h(i+vec2(1,0)),f.x),mix(wa_h(i+vec2(0,1)),wa_h(i+vec2(1,1)),f.x),f.y);}`;
  const glsl = NOISE + `
uniform sampler2D wa_tM,wa_tC;uniform mat4 wa_M;uniform vec4 wa_k;uniform vec4 wa_R[${NR}];uniform int wa_n;uniform float wa_t,wa_live,wa_lin;uniform vec4 wa_L[${NL}];uniform vec3 wa_C[${NL}];
/* dark water mixes weaker with the floor when the picture is kept in linear light: even that out */
float wa_al(float a){return wa_lin>.5?1.-pow(1.-min(a,1.),1.9):a;}
/* slope of the water made by the rings */
vec2 wa_rings(vec2 p){vec2 g=vec2(0.);for(int i=0;i<${NR};i++){if(i>=wa_n)break;vec4 r=wa_R[i];vec2 d=p-r.xy;float l=length(d);float q=(l-r.z*1.5-.12)/.2;if(abs(q)>3.)continue;g+=d/max(l,.01)*sin(q*2.6)*exp(-q*q*.9)*r.w;}return g;}
/* slope of the small waves */
float wa_hgt(vec2 p){return wa_ns(p*1.5+vec2(wa_t*.22,wa_t*.1))*.55+wa_ns(p*3.1-vec2(wa_t*.3,-wa_t*.24))*.3+wa_ns(p*6.5+vec2(-wa_t*.35,wa_t*.5))*.15;}
vec2 wa_slope(vec2 p){float a=wa_hgt(p);return vec2(wa_hgt(p+vec2(.09,0.))-a,wa_hgt(p+vec2(0.,.09))-a);}
/* slow smooth sway, for bending the mirror without tearing it */
vec2 wa_sway(vec2 p){float t=wa_t;return vec2(cos(p.x*2.1+p.y*1.3+t*1.1)+.6*cos(p.y*4.3-p.x*1.1-t*1.7),cos(p.y*3.7+p.x*.6+t*1.5)+.7*cos(p.y*6.9-p.x*1.9-t*2.1)+.4*cos(p.x*3.3+p.y*2.2+t*.9))*.0028;}
vec3 wa_dec(vec3 c){if(wa_k.y<.5)return c;/* the picture is already finished for the screen: undo that */
 c=clamp(c,0.,.985);c=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));vec3 b=.59*c-.03,a=2.51-2.43*c;return (b+sqrt(b*b+.56*c*a))/(2.*a)*wa_k.z;}
/* what the water at P shows: light, and how solid the thing is. bend is the slope of the surface there */
vec4 wa_mirror(vec3 P,vec2 bend){if(wa_k.x<=0.)return vec4(0.);vec4 q=wa_M*vec4(P,1.);vec2 a=q.xy/q.w,b=vec2(bend.x,-bend.y*1.7);
 vec4 s=texture2D(wa_tM,a+b)*.5+texture2D(wa_tM,a+b*.72)*.25+texture2D(wa_tM,a+b*1.3)*.25;vec2 e=smoothstep(vec2(0.),vec2(.03),a)*smoothstep(vec2(0.),vec2(.03),1.-a);
 vec3 c=wa_dec(s.rgb);c/=1.+max(c.r,max(c.g,c.b))*.8;/* a glow must not burn the water white */
 return vec4(c,min(s.a,1.))*wa_k.x*e.x*e.y;}
/* the net of light on the floor: thin lines that run together and part. push is the slope of the rings */
float wa_net(vec2 p,vec2 push){vec2 w=vec2(wa_ns(p*.23+3.),wa_ns(p*.23+17.))*1.6;vec2 a=(p+w)/${TILE.toFixed(1)}+push*.09;
 float c;if(wa_live>.5)c=texture2D(wa_tC,a).r*5.;else c=min(texture2D(wa_tC,a+vec2(wa_t*.011,wa_t*.007)).r,texture2D(wa_tC,a*.93+vec2(.37-wa_t*.009,.61+wa_t*.010)).r)*7.5;
 c=max(c-.72,0.);return 2.2*(1.-exp(-c*c/(c+.55)*.6));}
/* the light that falls there from your flame and your Wicks, in their colors */
vec3 wa_lit(vec3 P){vec3 c=vec3(.018,.028,.036);for(int i=0;i<${NL};i++){if(wa_L[i].w<=0.)continue;vec3 d=wa_L[i].xyz-P;c+=wa_C[i]*wa_L[i].w/(1.+dot(d,d)*.3);}return c;}
`;

  /* walls, props and people: light thrown up from the water. It multiplies the light that already falls there, so it has the color of the
     flame and stays out of shadows. Only close above water, and never on the floor */
  function surfaces(T) {
    const C = T.ShaderChunk, L = T.ShaderLib.physical;
    L.uniforms.wa_a = { value: thrown }; L.uniforms.wa_o = { value: corner }; L.uniforms.wa_g = { value: grid };
    C.lights_pars_begin += `
#ifdef STANDARD
uniform vec4 wa_a,wa_o;uniform float wa_g[${GX * GY}];
float wa_wet(vec2 p){vec2 q=clamp((p-wa_o.xy)/${CELL.toFixed(1)}-.5,vec2(0.),vec2(${GX - 1}.001,${GY - 1}.001)-.01),f=fract(q);ivec2 i=ivec2(q),j=min(i+1,ivec2(${GX - 1},${GY - 1}));return mix(mix(wa_g[i.y*${GX}+i.x],wa_g[i.y*${GX}+j.x],f.x),mix(wa_g[j.y*${GX}+i.x],wa_g[j.y*${GX}+j.x],f.x),f.y);}
float wa_web(vec2 p,float t){vec2 i=p;float c=1.;for(int n=0;n<4;n++){float s=t*(1.-3.5/float(n+1));i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));c+=1./length(vec2(p.x/(sin(i.x+s)*200.),p.y/(cos(i.y+s)*200.)));}c=1.17-pow(c/4.,1.4);return min(pow(abs(c),8.),4.);}
#endif`;
    C.lights_fragment_end += `
#ifdef STANDARD
if(wa_a.z>0.){vec3 wa_p=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;float wa_y=wa_p.y-wa_a.y;
 if(wa_y<2.6){vec3 wa_nn=(vec4(geometry.normal,0.)*viewMatrix).xyz;float wa_w=smoothstep(.02,.3,wa_y)*exp(-max(wa_y,0.)*.8)*wa_a.z*(1.-smoothstep(.55,.9,wa_nn.y));
  if(wa_w>.01)wa_w*=wa_wet(wa_p.xz+wa_nn.xz*.9);
  if(wa_w>.01){vec2 wa_q=vec2(dot(wa_p.xz,vec2(.8,.6))+wa_p.y*.35,wa_p.y*1.15-dot(wa_p.xz,vec2(-.6,.8))*.5)*2.1;reflectedLight.directDiffuse*=1.+wa_w*wa_web(mod(wa_q,6.2831853)-250.,wa_a.x*.55+23.);}}}
#endif`;
  }

  /* ---------------------------------------------------------------- shapes and material for small water */
  /* a round shape: f(angle) gives the edge in units; e runs from 0 in the middle to 1 at the shore */
  const disc = (T, list) => { const pos = [], e = [], at = (x, z, k) => { pos.push(x, 0, z); e.push(k); };
    for (const { x = 0, z = 0, f, n = 40 } of list) for (let i = 0; i < n; i++) { const a = f(i / n * Math.PI * 2), b = f((i + 1) / n * Math.PI * 2);
      for (let k = 0; k < 3; k++) { const r = k / 3, s = (k + 1) / 3; at(x + a[0] * r, z + a[1] * r, r); at(x + b[0] * s, z + b[1] * s, s); at(x + a[0] * s, z + a[1] * s, s); if (k) { at(x + a[0] * r, z + a[1] * r, r); at(x + b[0] * r, z + b[1] * r, r); at(x + b[0] * s, z + b[1] * s, s); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aE', new T.Float32BufferAttribute(e, 1)); g.computeBoundingSphere(); return g; };
  /* a box of water, w by d */
  const basin = (T, w, d) => { const m = .16, R = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => [(a - .5) * w, (b - .5) * d]), I = R.map(([a, b]) => [a - Math.sign(a) * m, b - Math.sign(b) * m]), pos = [], e = [], v = (q, k) => { pos.push(q[0], 0, q[1]); e.push(k); };
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; v(R[i], 1); v(I[j], .55); v(R[j], 1); v(R[i], 1); v(I[i], .55); v(I[j], .55); } v(I[0], .55); v(I[2], .55); v(I[1], .55); v(I[0], .55); v(I[3], .55); v(I[2], .55);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aE', new T.Float32BufferAttribute(e, 1)); return g; };
  const SV = 'attribute float aE;varying float vE;varying vec3 vP;void main(){vE=aE;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  const SF = () => 'varying float vE;varying vec3 vP;uniform vec3 uDeep,uShore,uSky;uniform vec4 uK,uMoon;' + glsl + `
void main(){vec2 p=vP.xz,rg=wa_rings(p),s=wa_slope(p)*uK.w;float dep=1.-smoothstep(.45,.97,vE+(wa_ns(p*3.)-.5)*.1);
 vec3 n=normalize(vec3(-s.x*1.5-rg.x*.6,1.,-s.y*1.5-rg.y*.6)),v=normalize(cameraPosition-vP);float fr=pow(1.-max(dot(n,v),0.),3.);
 vec3 c=mix(uShore,uDeep,dep);vec2 b=wa_sway(p)*uK.w+s*.012+rg*.03;vec4 m=wa_mirror(vP,b);
 /* the sky this water remembers */
 float a=wa_ns(p*vec2(.5,1.1)+b*9.+vec2(wa_t*.05,0.));vec3 sky=uSky*(.35+fr*3.+smoothstep(.5,.85,a)*.8);
 if(uMoon.w>0.){vec2 q=(p-uMoon.xy+b*vec2(5.,9.))/uMoon.z;float r=length(q),o=length(q-vec2(.42,-.24))/.92,l=smoothstep(1.03,.95,r)*smoothstep(.95,1.03,o);sky+=vec3(.86,.94,1.1)*(l*uMoon.w+exp(-r*1.5)*.07);}
 c+=sky*(1.-m.a*.85);c+=m.rgb*(uK.x+fr*.6);
 vec3 lit=wa_lit(vP);
 for(int i=0;i<${NL};i++){if(wa_L[i].w<=0.)continue;vec3 L=wa_L[i].xyz-vP;float d=length(L);vec3 h=normalize(L/d+v);c+=wa_C[i]*wa_L[i].w*(pow(max(dot(n,h),0.),240.)*1.2*(1.-.75*wa_k.x)+pow(max(dot(n,h),0.),30.)*.02)/(1.+d*d*.035);}
 float al=wa_al(mix(.62,.95,dep))*smoothstep(1.,.93,vE+(wa_ns(p*5.+9.)-.5)*.08);
 float shal=smoothstep(.98,.86,vE)*(.3+.7*smoothstep(.25,.75,vE));c+=wa_net(p,rg)*lit*uK.y*shal*(1.-m.a*.6);
 c+=lit*uShore*2.*smoothstep(.06,0.,abs(vE-.95+(a-.5)*.05))*uK.z;
 gl_FragColor=vec4(c,al);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`;
  /* deep, shore, sky: colors. mirror, net, rim, wave: how much of each. moon: [x, z, size, bright] in units */
  function sheet(T, { deep, shore, sky, mirror = .8, net = .6, rim = 1, wave = 1, moon }) {
    ready(T); const c = k => new T.Color(k);
    return Object.assign(new T.ShaderMaterial({ vertexShader: SV, fragmentShader: SF(), transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...u, uDeep: { value: c(deep) }, uShore: { value: c(shore) }, uSky: { value: c(sky) }, uK: { value: new T.Vector4(mirror, net, rim, wave) }, uMoon: { value: new T.Vector4(...(moon || [0, 0, 1, 0])) } } }), { lkRaw: true /* look.js: leave this one as it is */ });
  }
  function ready(T) { if (u.wa_M.value) return; u.wa_M.value = new T.Matrix4(); u.wa_k.value = new T.Vector4(0, 0, 1, 0); u.wa_R.value = Array.from({ length: NR }, () => new T.Vector4()); u.wa_L.value = Array.from({ length: NL }, () => new T.Vector4()); u.wa_C.value = Array.from({ length: NL }, () => new T.Vector3());
    const d = new T.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); d.needsUpdate = true; u.wa_tM.value = d; u.wa_tC.value = d; }

  /* A zone's water, all of it at one height. group: the zone's own group (the pool ends with it).
     y(): height in units. wet(x,y): is there water at this map point. floor: true when it covers the whole floor (glass).
     near(x,z): for small water, is any of it within a screen of this point (units); without it the water is looked for with wet().
     still: false leaves walls and props out of the mirror. from: the lowest level that gets a mirror (1 if not given)
     slow: the mirror is drawn every second frame. rings: walking makes rings. thrown: light thrown on walls, 0 to 1. off: things in the group the mirror must not show */
  const pool = o => { P = { rings: true, thrown: 1, off: [], ...o }; P.list = null; };

  /* ---------------------------------------------------------------- the renderer's side */
  function make(T, R) {
    ready(T); const raw = R.render.bind(R), cam = new T.PerspectiveCamera(), size = new T.Vector2(), v3 = () => new T.Vector3(), pos = v3(), tgt = v3(), dir = v3(), pl = new T.Plane(), pq = new T.Vector4(), q4 = new T.Vector4(), bias = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), col = new T.Color(), black = new T.Color(0);
    let rt = null, enc = -1, frame = 0, last = -1, wasP = null, warm = false, lights = null, gx = 1e9, gy = 1e9;
    const me = { on: true, calls: 0, pics: () => ({ mirror: rt, net: ct }), info: () => ({ mirror: u.wa_k.value.x, calls: me.calls, size: rt && [rt.width, rt.height] }) };

    /* the sheet of light: a fine net of points moved by the slope of a wave field, brighter where the net is squeezed together */
    const ct = new T.WebGLRenderTarget(512, 512, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping }); ct.texture.anisotropy = 4;
    const N = 140, cg = new T.PlaneGeometry(1.3, 1.3, N, N), W = [[1, 2, .5], [-2, 1, .5], [2, 2, .5], [-1, 3, .46], [3, -1, .46], [3, 2, .4], [-3, 3, .33], [1, -4, .33], [4, 1, .3], [-4, -3, .22], [2, 5, .2], [5, -3, .18]];
    const cm = new T.ShaderMaterial({ uniforms: { t: { value: 0 } }, depthTest: false, depthWrite: false, side: T.DoubleSide, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendEquation: T.AddEquation,
      vertexShader: `uniform float t;varying float d;void w(vec2 k,float a,vec2 p,inout vec2 g,inout vec3 h){float f=dot(k,p)*6.2831853+t*sqrt(length(k))*.85+k.x*1.7+k.y*2.9;g+=k*a*cos(f);h-=vec3(k.x*k.x,k.y*k.y,k.x*k.y)*a*sin(f)*6.2831853;}
void main(){vec2 p=position.xy,g=vec2(0.);vec3 h=vec3(0.);${W.map(([a, b, c]) => `w(vec2(${a.toFixed(1)},${b.toFixed(1)}),${(c / Math.hypot(a, b)).toFixed(4)},p,g,h);`).join('')}
const float s=.033;p-=g*s;h=vec3(1.-h.x*s,1.-h.y*s,h.z*s);d=h.x*h.y-h.z*h.z;gl_Position=vec4(p*2.,0.,1.);}`,
      fragmentShader: 'varying float d;void main(){gl_FragColor=vec4(vec3(.2/max(abs(d),.06)),1.);}' });
    cm.lkRaw = true; const cs = new T.Scene(), cc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); { const m = new T.Mesh(cg, cm); m.frustumCulled = false; cs.add(m); }
    let shWarm = null;

    /* every change to the renderer goes through here, and is put back whatever happens */
    function aside(to, f) { const o = R.getRenderTarget(), sh = R.shadowMap.autoUpdate, sn = R.shadowMap.needsUpdate, ac = R.autoClear, al = R.getClearAlpha(), i = R.info, k = [i.render.calls, i.render.triangles, i.render.points, i.render.lines]; R.getClearColor(col); R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = false; R.autoClear = true; R.setClearColor(black, 0); R.setRenderTarget(to);
      try { f(); } finally { me.calls = i.render.calls; R.setRenderTarget(o); R.setClearColor(col, al); R.autoClear = ac; R.shadowMap.autoUpdate = sh; R.shadowMap.needsUpdate = sn; [i.render.calls, i.render.triangles, i.render.points, i.render.lines] = k; } }
    const net = t => { cm.uniforms.t.value = t; aside(ct, () => raw(cs, cc)); u.wa_tC.value = ct.texture; };

    /* flat things on the floor and clouds of dots are never worth mirroring */
    const flatGeo = /Plane|Ring|Circle/, skip = o => o.isPoints || o.isLine || o.isInstancedMesh && !tall(o) || o.isMesh && (o.material?.isShaderMaterial && o.material.uniforms?.wa_k || flatGeo.test(o.geometry?.type) && Math.abs(Math.abs(o.rotation.x) - Math.PI / 2) < .01 || o.material?.uniforms?.uO);
    const tall = o => { const g = o.geometry; if (!o.count && !o.userData.waT) return true; if (o.userData.waT === undefined) { if (!g.boundingBox) g.computeBoundingBox(); const a = o.instanceMatrix.array, b = g.boundingBox; o.userData.waT = (b.max.y - b.min.y) * Math.hypot(a[4], a[5], a[6]); } return o.userData.waT > .85; };
    const kind = new WeakMap();
    /* what of this thing to draw: its parts, without its rings and glows on the floor */
    function parts(o) { let k = kind.get(o); if (!k || k.n !== o.children.length) { let light = false, flat = false; o.traverse(q => { if (q.isLight) light = true; }); for (const c of o.children) if (skip(c)) flat = true; k = { n: o.children.length, light, no: !light && skip(o), list: flat && !o.isMesh && !light ? o.children.filter(c => !skip(c)) : null }; kind.set(o, k); } return k; }
    const wetNear = (x, z, h) => { for (let i = 0; i < 4; i++) if (P.wet(x * U, (z + h * .28 * i) * U)) return true; return P.wet((x - .7) * U, z * U) || P.wet((x + .7) * U, z * U); };

    const list = [];
    function gather(scene, S, lvl) { list.length = 0; let shots = 0; const g = P.group, boss = S.en.filter(e => e.k === 'boss' && !e.gone);
      for (const o of scene.children) { if (o === g || !o.visible) continue; const k = parts(o); if (k.light) { list.push(o); continue; } if (k.no || o === P.ground) continue; const m = o.matrixWorld.elements, x = m[12], z = m[14]; if (o.isGroup && !x && !z) { if (lvl > 1 && P.still !== false) statics(o); continue; }
        if (Math.abs(x - tgt.x) > 19 || Math.abs(z - tgt.z) > 16) continue; if (!P.floor) { let h = 2.6; for (const b of boss) if (Math.abs(b.x / U - x) + Math.abs(b.y / U - z) < 1.2) h = 5.5; if (!wetNear(x, z, h)) continue; }
        if (o.u?.drop && o.u.seed !== undefined && ++shots > 14) continue; if (k.list) { for (const c of k.list) list.push(c); } else list.push(o); }
      if (lvl > 1 && g.visible && P.still !== false) statics(g); return list; }
    /* walls, columns and props stand still: sorted once into a list */
    function statics(g) { let k = kind.get(g); if (!k?.st) { k = { n: -1, st: [] }; const walk = (o, d) => { if (P.off.includes(o) || skip(o)) return; const m = o.matrixWorld.elements; if (!o.isMesh && !o.isSprite && o.children.length && !m[12] && !m[14] && d < 3) { for (const c of o.children) walk(c, d + 1); return; } k.st.push(o); }; for (const c of g.children) walk(c, 0); kind.set(g, k); k.kids = g.children.length; }
      for (const o of k.st) { if (!o.visible || o.parent && !o.parent.visible) continue; if (o.isInstancedMesh) { list.push(o); continue; } const m = o.matrixWorld.elements; if (Math.abs(m[12] - tgt.x) > 19 || Math.abs(m[14] - tgt.z) > 16) continue; if (P.floor || wetNear(m[12], m[14], 3.2)) list.push(o); } }

    /* is any of this water in view */
    const seen = () => { if (P.floor) return true; if (P.near) return P.near(tgt.x, tgt.z); for (let j = -5; j <= 5; j++) for (let i = -8; i <= 8; i++) if (P.wet((tgt.x + i * 1.5) * U, (tgt.z + j * 1.5 - 1) * U)) return true; return false; };

    function mirror(scene, eye, S, lvl) { R.getDrawingBufferSize(size); const k = lvl > 1 ? .5 : .3, w = Math.max(2, size.x * k | 0), h = Math.max(2, size.y * k | 0), e = R.toneMapping === T.NoToneMapping ? T.LinearEncoding : T.sRGBEncoding;
      if (!rt || enc !== e) { rt?.dispose(); enc = e; rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, encoding: e, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, depthBuffer: true }); rt.isXRRenderTarget = true;/* so the scene's shaders are the very same ones, see look.js */ } else if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
      const y = P.y();
      /* the eye, its aim and its up, turned over at the water */
      pos.setFromMatrixPosition(eye.matrixWorld); eye.getWorldDirection(dir); tgt.copy(pos).addScaledVector(dir, (pos.y - y) / Math.max(.05, -dir.y)); cam.position.set(pos.x, 2 * y - pos.y, pos.z); cam.up.set(0, 1, 0).applyQuaternion(eye.quaternion); cam.up.y *= -1; cam.lookAt(tgt); cam.near = eye.near; cam.far = eye.far; cam.updateMatrixWorld();
      const M = cam.projectionMatrix.copy(eye.projectionMatrix); M.elements[0] *= .93; M.elements[5] *= .93;
      u.wa_M.value.copy(bias).multiply(M).multiply(cam.matrixWorldInverse);
      /* cut off everything under the water */
      dir.set(0, 1, 0); pos.set(0, y - .02, 0); pl.setFromNormalAndCoplanarPoint(dir, pos).applyMatrix4(cam.matrixWorldInverse); pq.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const E = M.elements; q4.set((Math.sign(pq.x) + E[8]) / E[0], (Math.sign(pq.y) + E[9]) / E[5], -1, (1 + E[10]) / E[14]); pq.multiplyScalar(2 / pq.dot(q4)); E[2] = pq.x; E[6] = pq.y; E[10] = pq.z + 1; E[14] = pq.w; cam.projectionMatrixInverse.copy(M).invert();
      gather(scene, S, lvl); const all = scene.children, bg = scene.background, au = scene.matrixWorldAutoUpdate, f = R.info.render.frame;
      /* last picture's places are good enough: nothing is worked out twice */
      const hid = []; for (const o of list) { let k = kind.get(o); if (!k) kind.set(o, k = { n: -1 }); if (!k.sk) { k.sk = []; k.sp = []; o.traverse(q => { if (q.isSkinnedMesh) k.sk.push(q); if (q.isSprite) k.sp.push(q); }); } for (const s of k.sk) if (s.skeleton.frame >= 0) s.skeleton.frame = f; /* wide glows and the sparks behind a shot would only fog the mirror and cost a lot; the flames themselves stay */ for (const s of k.sp) if (s.visible && (s.scale.x > 1.4 || k.sp.length > 4)) { s.visible = false; hid.push(s); } }
      const uM = u.wa_tM.value; u.wa_tM.value = null; try { scene.children = list; scene.background = null; scene.matrixWorldAutoUpdate = false; aside(rt, () => raw(scene, cam)); } finally { for (const s of hid) s.visible = true; scene.children = all; scene.background = bg; scene.matrixWorldAutoUpdate = au; u.wa_tM.value = uM; }
      u.wa_tM.value = rt.texture; u.wa_k.value.set(1, e === T.LinearEncoding ? 0 : 1, 1 / R.toneMappingExposure, 0); }

    /* rings: whoever moves through the water leaves one every half step */
    const RG = [], feet = new WeakMap(); let ri = 0;
    const ring = (x, y, s = .5) => { const r = RG[ri] || (RG[ri] = {}); r.x = x / U; r.z = y / U; r.t = 0; r.s = s; ri = (ri + 1) % NR; };
    function rings(S, dt) { const V = u.wa_R.value; let n = 0; if (P.rings) { const step = (o, s, gap) => { const f = feet.get(o); if (!f) { feet.set(o, { x: o.x, y: o.y }); return; } const d = Math.hypot(o.x - f.x, o.y - f.y); if (d < gap) return; f.x = o.x; f.y = o.y; if (d < 200 && P.wet(o.x, o.y)) ring(o.x, o.y, s); };
        step(S.p, .62, 24); for (const l of S.lamps) step(l, .4, 34); for (const e of S.en) if (!e.gone && e.k !== 'moth' && Math.abs(e.x - S.p.x) < 620 && Math.abs(e.y - S.p.y) < 460) step(e, e.k === 'boss' ? .95 : .45, e.k === 'boss' ? 26 : 38); }
      for (const r of RG) { if (r.s <= 0) continue; r.t += dt; const a = 1 - r.t / 1.5; if (a <= 0) { r.s = 0; continue; } V[n++].set(r.x, r.z, r.t, r.s * a * Math.min(1, r.t * 9)); } u.wa_n.value = n; }

    const GC = [[1, .32, .14], [.3, .62, 1], [1, .76, .16]];
    function lamps(S) { const L = u.wa_L.value, C = u.wa_C.value, p = S.p; L[0].set(p.x / U, 2.2, p.y / U, .55 + .45 * Math.min(1, p.light / 100)); C[0].set(1.1, .76, .4); for (let i = 1; i < NL; i++) { const l = S.lamps[i - 1]; if (l) { L[i].set(l.x / U, 1.8, l.y / U, .5 + .4 * Math.min(1, (l.fav || 0) / 100)); C[i].set(...GC[l.g]); } else L[i].w = 0; } }

    /* where the water is around you, as a coarse grid that stays put on the map */
    function cells(t) { const x = Math.round(tgt.x / CELL) - GX / 2, y = Math.round(tgt.z / CELL) - GY / 2, same = x === gx && y === gy; if (same && frame % 12) return; gx = x; gy = y; corner.x = x * CELL; corner.y = y * CELL;
      for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { let n = 0; for (const [a, b] of [[.25, .3], [.75, .3], [.5, .8]]) if (P.wet((x + i + a) * CELL * U, (y + j + b) * CELL * U)) n++; grid[j * GX + i] = Math.min(1, n * .5) || .0001; } }

    /* before the picture. o: {scene, eye, S, t, dt, level, coarse, calm, ground} */
    me.draw = o => { frame++; if (!warm) { warm = true; net(3); /* build the pond's shader now, on the title screen */ shWarm = new T.Scene(); const m = new T.Mesh(disc(T, [{ f: a => [Math.cos(a), Math.sin(a)], n: 4 }]), sheet(T, { deep: '#000', shore: '#000', sky: '#000' })); m.frustumCulled = false; shWarm.add(m); const r = new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, encoding: R.toneMapping === T.NoToneMapping ? T.LinearEncoding : T.sRGBEncoding }); r.isXRRenderTarget = true; aside(r, () => raw(shWarm, o.eye)); r.dispose(); }
      const off = () => { u.wa_k.value.x = 0; thrown.z = 0; }; if (!me.on || !P || !P.group.parent || o.title) { off(); return; }
      if (wasP !== P) { wasP = P; for (const r of RG) r.s = 0; last = -1; gx = 1e9; off(); if (o.ground) P.ground = o.ground; for (const c of o.scene.children) kind.delete(c); }
      const lvl = o.coarse ? 0 : o.level; u.wa_lin.value = R.toneMapping === T.NoToneMapping ? 1 : 0; u.wa_t.value = o.calm ? o.t * .4 % 1000 : o.t % 1000; pos.setFromMatrixPosition(o.eye.matrixWorld); o.eye.getWorldDirection(dir); tgt.copy(pos).addScaledVector(dir, pos.y / Math.max(.05, -dir.y));
      const vis = seen(); lamps(o.S); rings(o.S, o.dt); u.wa_live.value = lvl > 1 ? 1 : 0; if (!vis) { off(); return; }
      if (me.skip !== 'net' && lvl > 1 && P.net !== false) net(3 + u.wa_t.value); 
      if (lvl > 1 && P.thrown > 0 && me.skip !== "thrown") { cells(); thrown.x = u.wa_t.value; thrown.y = P.y(); thrown.z = P.thrown; } else thrown.z = 0;
      if (lvl < (P.from || 1)) { u.wa_k.value.x = 0; return; }
      if (me.skip === 'mirror') return; if (lvl > 1 && !P.slow || u.wa_k.value.x <= 0 || frame % 2 === 0) mirror(o.scene, o.eye, o.S, lvl); };
    me.list = list; me.ring = ring; me.wet = (x, y) => !!P && P.wet(x, y); WATER.now = me; return me;
  }
  return { surfaces, make, pool, sheet, disc, basin, glsl, u, ready };
})();
