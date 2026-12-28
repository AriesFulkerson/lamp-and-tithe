/* The opening film: plays when the game boots, made live by the game itself (no video file). Any button skips it.
   Two kinds of shots: the sun and the city are a small world of their own (`sky`), the rest is filmed in the real Cloister with a free camera.
   index.html calls: INTRO(api) once, then frame(dt) instead of draw() while on is true; draw() calls cam() and stage() so the film can move the
   camera, the bodies and the lights. Every light stays in the scene all the time: adding or hiding one would rebuild every shader. */
window.INTRO=g=>{
const{T,U,scene3,eye,R3,hero3,calm,lite}=g,TAU=Math.PI*2,$=i=>document.getElementById(i),cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,k)=>a+(b-a)*k,V=(...a)=>new T.Vector3(...a);
const GC=['#ff5a3a','#a9e2ff','#ffd23e'],F={on:false,dead:false,fx:0,fz:0};
/* when each part begins, in seconds */
const AT={sun:0,near:8.2,brk:11.6,seat:18.6,vael:22.4,ysme:24.8,korr:27.2,dark:29.6,names:34.8,wake:45.4,title:62.4,end:67};
const N1=1.6,W0=AT.wake,D0=AT.dark,B0=AT.names,named=()=>cl(Math.floor((t-AT.names)/N1),0,5);/* each of the six gets N1 seconds, the last one the rest */
const SEED=+(/film=(\d+)/.exec(location.hash)||[0,30])[1];
let t=0,go=false,ending=false,A=null,cues=[],qi=0,keep=null,last='';

/* ---------- words and the black bars ---------- */
const css=document.createElement('style');css.textContent=`
#film{position:fixed;inset:0;z-index:60;overflow:hidden;color:#f7ead9;text-align:center;cursor:default;touch-action:none;outline:none}
#film i{position:absolute;inset:0;display:block;pointer-events:none}#film .bk{background:#070306}#film .fl{background:#fff3d8;opacity:0}
#film .lb{inset:auto 0 0 0;height:9vh;background:#000}#film .lb.u{inset:0 0 auto 0}
#film p{position:absolute;left:0;right:0;bottom:calc(9vh + 4.5vh);margin:0 auto;padding:0 22px;max-width:26em;font:600 clamp(25px,3.5vw,46px)/1.15 "Grenze Gotisch",Georgia,serif;text-shadow:0 2px 3px #000,0 0 26px #000,0 0 60px #000;opacity:0;text-wrap:balance}
#film h1{position:absolute;left:0;right:0;top:50%;transform:translateY(-56%);padding:0 18px;font-size:clamp(50px,9.6vw,136px);line-height:.95;opacity:0;color:#ffe9c2;text-shadow:0 0 34px rgba(255,150,50,.55),0 0 110px rgba(255,110,30,.4);text-wrap:balance}
#film button{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:calc((9vh - 44px)/2);background:none;border:0;color:#cdb5ac;font-size:16px;min-width:88px;z-index:2}@media(max-height:500px){#film button{bottom:0}}
#film .gate{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:22px;transition:opacity .7s}#film .gate b{width:15px;height:26px;border-radius:50% 50% 48% 48%/68% 68% 32% 32%;background:radial-gradient(ellipse at 50% 78%,#fffbe8 0 22%,#ffc15a 48%,#ff7a22 80%);box-shadow:0 0 22px 7px rgba(255,150,50,.55),0 0 90px 34px rgba(255,110,30,.25);animation:flk 1.7s infinite}
#film .gate span{font:600 clamp(24px,3vw,34px)/1.2 "Grenze Gotisch",Georgia,serif;color:#e9cfa8}@keyframes flk{0%,100%{transform:scale(1)}22%{transform:scale(.94,1.09) skewX(2deg)}47%{transform:scale(1.05,.93)}71%{transform:scale(.97,1.06) skewX(-3deg)}}@media(prefers-reduced-motion:reduce){#film .gate b{animation:none}}`;
let el=null,q={};
function page(){document.head.append(css);el=document.createElement('div');el.id='film';el.tabIndex=-1;el.setAttribute('role','dialog');el.setAttribute('aria-label','Opening film');
 el.innerHTML='<i class="bk"></i><i class="fl"></i><i class="lb u"></i><i class="lb"></i><p aria-live="polite"></p><h1>The Lamp and the Tithe</h1><div class="gate"><b></b><span></span></div><button hidden>Skip</button>';document.body.append(el);
 for(const[k,s]of Object.entries({bk:'.bk',fl:'.fl',u:'.lb.u',d:'.lb:not(.u)',p:'p',h:'h1',gate:'.gate',say:'.gate span',skip:'button'}))q[k]=el.querySelector(s)}
const op=(e,v)=>{v=Math.round(cl(v)*200)/200;if(e._o!==v){e._o=v;e.style.opacity=v}};
const ord=g.ord;
const LINES=[[1.1,4.1,'There was one sun.'],[4.6,8,'It hung over the world like a lamp.'],[12.7,14.7,'Then it broke.'],[15.1,18.4,'Three flames crawled out of it and called themselves gods.'],
 [19,22,'They sat down at one altar, and asked to be fed.'],[AT.vael+.3,AT.vael+2.2,'Vael wants blood.',0],[AT.ysme+.3,AT.ysme+2.2,'Ysme wants mercy.',1],[AT.korr+.3,AT.korr+2.2,'Korr wants pain.',2],[D0+.8,D0+4.6,'What they will not light, the dark keeps.'],
 ...g.cast.BIG.map(([n,,c],i)=>[B0+i*N1+.12,i<5?B0+(i+1)*N1-.03:W0-.9,n,['#d6cbee','#ffb48a','#f2d79a','#c9bdff','#a5e2ee','#ff9aa4'][i],.22]),
 [W0+1.2,W0+4.2,'So the Order sends a Lamplighter.'],[W0+4.6,W0+6.8,'None has ever come back.'],[W0+10.5,W0+13.3,'Now the ash wakes you.'],[W0+14,W0+16.7,'And all of them are waiting.']];
function words(){let s='',o=0,c='';for(const[a,b,w,k,f=.6]of LINES)if(t>=a&&t<b){s=w;o=Math.min(ss(a,a+f,t),1-ss(b-Math.min(f,.5),b,t));c=k===undefined?'':['#ffab94',GC[1],GC[2]][k]||k}if(s&&s!==last){last=s;q.p.textContent=s;q.p.style.color=c}op(q.p,o)}

/* ---------- sound: a small orchestra of waves, all made here ---------- */
function audio(){const C=g.AC();if(!C||A)return;const out=C.createDynamicsCompressor(),m=C.createGain(),wet=C.createConvolver(),wg=C.createGain(),n=C.sampleRate*3.6|0,ir=C.createBuffer(2,n,C.sampleRate);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3.2}wet.buffer=ir;wg.gain.value=.55;m.gain.value=g.muted()?0:.85;m.connect(out);m.connect(wet).connect(wg).connect(out);out.connect(C.destination);
 const nb=C.createBuffer(1,C.sampleRate*3,C.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;A={C,m,nb,all:[out]}}
const hz=n=>440*2**((n-69)/12);
function tone(f,len,vol,o={}){if(!A)return;const C=A.C,n=C.currentTime+(o.at||0),s=C.createOscillator(),v=C.createGain();s.type=o.type||'sine';s.frequency.setValueAtTime(f,n);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,n+(o.slide||len));if(o.cents)s.detune.value=o.cents;const a=o.a??.01;
 v.gain.setValueAtTime(.0001,n);v.gain.linearRampToValueAtTime(vol,n+a);if(o.hold)v.gain.setValueAtTime(vol,n+o.hold);v.gain.exponentialRampToValueAtTime(.0001,n+len);s.connect(v);let e=v;if(o.lp){const l=C.createBiquadFilter();l.type='lowpass';l.Q.value=o.q||.7;l.frequency.setValueAtTime(o.lp,n);if(o.lp2)l.frequency.linearRampToValueAtTime(o.lp2,n+len*.6);v.connect(l);e=l}e.connect(A.m);s.start(n);s.stop(n+len+.05)}
function air(len,vol,f0,f1,o={}){if(!A)return;const C=A.C,n=C.currentTime+(o.at||0),s=C.createBufferSource(),b=C.createBiquadFilter(),v=C.createGain();s.buffer=A.nb;s.loop=true;b.type=o.type||'bandpass';b.Q.value=o.q||1;b.frequency.setValueAtTime(f0,n);b.frequency.exponentialRampToValueAtTime(f1,n+len);v.gain.setValueAtTime(.0001,n);v.gain.linearRampToValueAtTime(vol,n+(o.a??len*.4));v.gain.exponentialRampToValueAtTime(.0001,n+len);s.connect(b).connect(v).connect(A.m);s.start(n,Math.random()*2);s.stop(n+len+.05)}
const strings=(notes,len,vol,o={})=>{for(const k of notes)for(const c of[-7,6])tone(hz(k),len,vol/notes.length*.8,{type:'sawtooth',a:o.a??len*.35,hold:len*.6,lp:o.lp||500,lp2:o.lp2||1100,cents:c+Math.random()*3,at:o.at})};
/* voices without words: a buzz through two narrow bands, the shape of an open mouth */
const choir=(notes,len,vol,o={})=>{if(!A)return;const C=A.C,n=C.currentTime+(o.at||0),mixr=C.createGain(),v=C.createGain();v.gain.setValueAtTime(.0001,n);v.gain.linearRampToValueAtTime(vol,n+len*.4);v.gain.setValueAtTime(vol,n+len*.6);v.gain.exponentialRampToValueAtTime(.0001,n+len);
 for(const[f,gn]of[[430,1],[780,.6],[2500,.13]]){const b=C.createBiquadFilter(),x=C.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=5;x.gain.value=gn;mixr.connect(b).connect(x).connect(v)}v.connect(A.m);
 for(const k of notes)for(const c of[-9,0,8]){const s=C.createOscillator(),l=C.createOscillator(),lg=C.createGain();s.type='sawtooth';s.frequency.value=hz(k);s.detune.value=c;l.frequency.value=4.6+Math.random();lg.gain.value=9;l.connect(lg).connect(s.detune);s.connect(mixr);for(const w of[s,l]){w.start(n);w.stop(n+len+.05)}}};
const boom=(v=1,at=0)=>{tone(78,2.6,.75*v,{to:27,slide:1.1,at});tone(140,.35,.35*v,{to:45,at,type:'triangle'});air(1.7,.42*v,380,60,{type:'lowpass',a:.01,at})};
const bell=(k,v=.2,len=5,at=0)=>{const f=hz(k);for(const[r,a,l]of[[.5,.5,1],[1,1,.85],[1.19,.5,.6],[1.5,.28,.5],[2,.5,.45],[2.74,.26,.28],[4.1,.14,.16]])tone(f*r,len*l,v*a*.5,{at,a:.004})};
const flame=(k,at=0)=>{air(1.3,.34,260,1900,{a:.12,q:.6,at});air(2.6,.08,900,500,{a:.4,q:.5,at:at+.2});if(k)bell(k,.24,4.5,at+.05)};
const thump=(v=.5,at=0)=>{tone(62,.34,v,{to:38,at});tone(58,.3,v*.7,{to:36,at:at+.24})};
const CUES=[[.1,()=>{strings([38,45],9,.16,{a:3,lp:240,lp2:700});air(9,.05,300,500,{a:3})}],[1.2,()=>choir([62,69],7,.17)],[2.4,()=>bell(74,.07,5)],[4.4,()=>{strings([50,57,62,65],5.6,.15,{lp:500,lp2:1500});choir([65,69,74],5,.14)}],[6,()=>bell(81,.05,4)],
 [8.2,()=>{strings([38,44,51],3.6,.2,{a:1.4,lp:300,lp2:2400});air(3.4,.25,120,2400,{a:3.1,q:.7})}],[8.7,()=>tone(311,.5,.05,{to:180,type:'triangle'})],[9.5,()=>tone(420,.35,.06,{to:160,type:'triangle'})],[10.3,()=>{tone(520,.3,.07,{to:140,type:'triangle'});choir([68,69,75],1.4,.2)}],[10.9,()=>tone(620,.25,.08,{to:130,type:'triangle'})],
 [11.6,()=>{boom(1.25);air(2.6,.4,5200,240,{a:.01,q:.4});for(let i=0;i<9;i++)tone(900+Math.random()*2600,.5+Math.random(),.025,{at:.05+i*.07,type:'triangle'})}],[12.9,()=>{strings([26,38],6,.24,{a:.8,lp:200,lp2:420})}],[14.2,()=>{for(const[i,k]of[62,69,65].entries())air(3,.09,500+i*300,2000,{at:i*.35,a:1,q:3})}],[15,()=>choir([57,62,65],4,.15)],
 [18.6,()=>{strings([38,45,50],4.4,.15,{a:1.2,lp:300,lp2:1100});air(3,.08,500,1700,{a:2,q:2})}],[20.1,()=>flame(62)],[20.7,()=>flame(69)],[21.3,()=>{flame(65);boom(.3)}],
 [AT.vael,()=>{flame(50);tone(hz(26),2.4,.24,{a:.05})}],[AT.ysme,()=>{flame(57);choir([69,72],2.4,.08)}],[AT.korr,()=>{flame(53);boom(.35,.06)}],
 [D0,()=>{strings([38,39],7,.17,{a:2,lp:200,lp2:800});air(5.4,.12,180,900,{a:4,q:2})}],...[.7,1.9,2.9,3.7,4.4,4.9].map((s,i)=>[D0+s,()=>thump(.32+i*.05)]),[D0+1.4,()=>air(2,.06,2600,1500,{q:6})],[D0+3.2,()=>{air(1.8,.08,1900,3000,{q:7});tone(hz(51),2.2,.05,{type:'sawtooth',lp:300,lp2:1600,a:1.4})}],
 /* one blow and one voice for each of the six, a step higher every time */
 ...[()=>choir([50,53,57],1.7,.24),()=>{flame(48);choir([51,54],1.4,.12)},()=>{bell(43,.42,4);bell(50,.2,3,.3)},()=>{for(const k of[41,53,56,60])tone(hz(k),1.7,.055,{type:'square',a:.05,hold:1.2,lp:1500,lp2:900})},()=>choir([66,70,73],1.8,.22),()=>{strings([32,38,39,44],3,.3,{a:.05,lp:900,lp2:2600});choir([50,51,57],2.8,.26);tone(hz(26),2.8,.3,{a:.02})}].map((f,i)=>[B0+i*N1,()=>{boom(i<5?.45+i*.06:1);f()}]),[W0-1.5,()=>air(1.2,.2,300,2600,{a:1.1,q:1})],
 [W0-.35,()=>{boom(1);air(.5,.3,3000,200,{a:.01})}],[W0+1,()=>air(7,.05,350,420,{a:2.5})],[W0+1.8,()=>bell(62,.06,5)],[W0+4,()=>{bell(65,.055,5);tone(hz(86),2.8,.018,{a:1.2})}],[W0+5.6,()=>bell(69,.05,4)],
 [W0+6.9,()=>{flame(74);strings([50,57,62],8,.17,{a:1.5,lp:300,lp2:1800})}],[W0+7.9,()=>air(1.7,.16,500,1500,{a:1.1,q:2})],[W0+8.5,()=>bell(74,.05,3)],[W0+9.2,()=>choir([62,65,69],6,.16)],[W0+10,()=>thump(.4)],[W0+10.8,()=>{strings([46,53,58,62],4.4,.2,{a:1.4,lp:500,lp2:2200});bell(77,.06,4)}],[W0+12.2,()=>{flame(69);thump(.5)}],
 [W0+13.6,()=>{flame(50);flame(57,.12);flame(53,.24);boom(.8);choir([50,51,57],3.4,.24);strings([38,39,45],3.6,.22,{a:.2,lp:500,lp2:2400})}],[AT.title-1.8,()=>{strings([45,52,57,61],2.2,.2,{a:1,lp:800,lp2:3000});air(1.9,.2,200,3000,{a:1.7,q:.6})}],
 [AT.title,()=>{boom(1.2);bell(50,.42,7);bell(38,.3,7);strings([38,45,50,53,57],6,.22,{a:.06,lp:1800,lp2:500});choir([62,65,69],5.4,.2)}]];

/* ---------- the sun, hung over a city ---------- */
let sky=null;
const NZ=`float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}float fb(vec3 p){return ns(p)*.5+ns(p*2.1+7.)*.27+ns(p*4.3+3.)*.15+ns(p*8.7)*.08;}`;
const END='\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n';
function makeSky(){const s=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.1,400),H={value:1},tm={value:0},crack={value:0},K={s,cam,H,tm,crack};s.background=new T.Color('#050204');
 const sh=(o)=>new T.ShaderMaterial(o),SUN=V(0,17,-40);K.SUN=SUN;
 /* the air behind everything, lit by the sun */
 const air3=new T.Mesh(new T.PlaneGeometry(420,220),sh({depthWrite:false,uniforms:{H,tm},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:NZ+`varying vec3 w;uniform float H,tm;void main(){vec2 d=w.xy-vec2(0.,29.);float r=length(d*vec2(.8,1.));float cl=fb(vec3(w.x*.035+tm*.02,w.y*.09,tm*.03)),lo=exp(-max(w.y,0.)*.05);
   vec3 c=vec3(.012,.006,.012)+H*(vec3(1.,.42,.12)*.34*exp(-r*.05)+vec3(.55,.14,.07)*.2*exp(-r*.018))*(.55+.9*cl);c+=H*vec3(.7,.25,.09)*lo*.16*cl;c+=vec3(.02,.014,.03)*lo;gl_FragColor=vec4(c,1.);`+END+'}'}));air3.position.set(0,40,-110);s.add(air3);
 /* the city: rows of spires cut from paper, each row lit less */
 let seed=11;const rn=()=>(seed=seed*16807%2147483647)/2147483647;
 const row=(z,y,hgt,near)=>{const c=document.createElement('canvas');c.width=2048;c.height=512;const x=c.getContext('2d');x.fillStyle='#fff';const spire=(X,w,h)=>{const b=512;x.fillRect(X-w/2,b-h,w,h);x.beginPath();x.moveTo(X-w*.62,b-h);x.lineTo(X,b-h-w*(1.5+rn()*1.8));x.lineTo(X+w*.62,b-h);x.fill();x.fillRect(X-1,b-h-w*3.6,2,w*2.4)};
  for(let X=-20;X<2070;){const w=24+rn()*70,big=rn()<.17,h=(big?170+rn()*130:50+rn()*95);if(big){const W=w*.55;spire(X+w*.5,W,h);spire(X+w*.5-W,W*.45,h*.62);spire(X+w*.5+W,W*.45,h*.66)}else if(rn()<.35){/* a dome */x.fillRect(X,512-h,w,h);x.beginPath();x.arc(X+w/2,512-h,w*.48,Math.PI,0);x.fill()}else{x.fillRect(X,512-h,w,h);x.beginPath();x.moveTo(X-4,512-h);x.lineTo(X+w/2,512-h-w*.7);x.lineTo(X+w+4,512-h);x.fill()}X+=w*(.8+rn()*.35)}
  /* windows go in the blue channel's gaps: red = shape, green = window with its own hour of going dark */
  const im=x.getImageData(0,0,2048,512),d=im.data;for(let i=0;i<d.length;i+=4){d[i]=d[i+3];d[i+1]=0;d[i+2]=0;d[i+3]=255}x.putImageData(im,0,0);x.globalCompositeOperation='lighter';
  for(let i=0;i<(near?460:620);i++){const X=rn()*2048|0,Y=250+rn()*250|0,k=Y*2048*4+X*4;if(im.data[k]<200)continue;x.fillStyle=`rgb(0,${80+rn()*175|0},0)`;x.fillRect(X,Y,near?4:3,near?7:5)}
  const tx=new T.CanvasTexture(c);tx.anisotropy=4;const W=hgt*4,m=new T.Mesh(new T.PlaneGeometry(W,hgt),sh({transparent:true,depthWrite:false,uniforms:{H,t:{value:tx},n:{value:near}},vertexShader:'varying vec2 v;varying vec3 w;void main(){v=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
   fragmentShader:`varying vec2 v;varying vec3 w;uniform sampler2D t;uniform float H,n;void main(){vec4 q=texture2D(t,v);if(q.r<.4)discard;float up=texture2D(t,v+vec2(0.,.012)).r;float ed=(1.-up)*exp(-abs(w.x)*.03);
    vec3 c=mix(vec3(.10,.040,.026),vec3(.012,.006,.010),n)*(.12+.88*H)+H*vec3(1.,.42,.13)*ed*mix(.5,.28,n)+H*vec3(.5,.17,.07)*(1.-v.y)*(1.-n)*.10;float on=smoothstep(q.g-.18,q.g-.1,H*1.15)*step(.2,q.g);c=mix(c,vec3(1.6,.8,.25),on*.85);gl_FragColor=vec4(c,1.);`+END+'}'}));m.material.lkRaw=true;m.position.set(0,y+hgt/2,z);s.add(m)};
 row(-95,-8,46,0);row(-78,-11,40,.35);row(-60,-12,31,.68);row(-46,-13,23,1);{/* on an upright phone you see below the roofs: more dark street */const m=new T.Mesh(new T.PlaneGeometry(260,60),new T.MeshBasicMaterial({color:'#050306'}));m.position.set(0,-42.5,-45.9);s.add(m)}
 /* the sun: boiling fire, then cracks */
 const sunM=sh({uniforms:{H,tm,crack},vertexShader:'varying vec3 p;varying vec3 n;varying vec3 e;void main(){p=position;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);e=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
  fragmentShader:NZ+`varying vec3 p;varying vec3 n;varying vec3 e;uniform float H,tm,crack;void main(){vec3 d=normalize(p);float f=fb(d*3.+vec3(0.,-tm*.22,tm*.1)),k=fb(d*7.-tm*.3);float rim=1.-abs(dot(n,e));
   vec3 c=mix(vec3(1.7,.55,.09),vec3(3.2,2.,.85),smoothstep(.3,.75,f+k*.25));c=mix(c,vec3(2.6,.75,.12),rim*rim*.8);
   float w=abs(fb(d*2.3+4.)-.5)*2.+abs(fb(d*5.+9.)-.5)*.5;float cr=1.-smoothstep(crack*.16,crack*.16+.05,w);c=mix(c*mix(1.,.36,crack),vec3(.04,.01,.01),cr*step(.01,crack));c+=vec3(6.,3.8,1.6)*smoothstep(.55,1.,crack)*(1.-smoothstep(0.,.07,w));
   gl_FragColor=vec4(c*(.1+.9*H),2.);`+END+'}'});const sun=K.sun=new T.Mesh(new T.IcosahedronGeometry(3.2,5),sunM);sun.position.copy(SUN);s.add(sun);
 const glow=K.glow=new T.Mesh(new T.PlaneGeometry(1,1),sh({transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,uniforms:{H,tm},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:NZ+`varying vec2 v;uniform float H,tm;void main(){float r=length(v),a=atan(v.y,v.x);if(r>1.)discard;float ray=ns(vec3(cos(a)*3.5,sin(a)*3.5,tm*.25))*.6+ns(vec3(cos(a)*9.,sin(a)*9.,tm*.4))*.4;float g=pow(max(0.,1.-r),2.6)*(.55+.75*ray);gl_FragColor=vec4(vec3(1.,.5,.16)*g*H*.8,1.);}`}));glow.scale.setScalar(44);glow.position.copy(SUN);glow.position.z-=3.4;s.add(glow);
 /* it hangs from a chain, in an iron cage, like any other lamp */
 const iron=sh({uniforms:{H,S:{value:SUN}},vertexShader:'varying vec3 w;varying vec3 n;void main(){vec4 q=vec4(position,1.);vec3 m=normal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;m=mat3(instanceMatrix)*m;\n#endif\nw=(modelMatrix*q).xyz;n=normalize(mat3(modelMatrix)*m);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:'varying vec3 w;varying vec3 n;uniform float H;uniform vec3 S;void main(){vec3 l=S-w,e=normalize(cameraPosition-w);float d=length(l),k=max(0.,dot(n,l/d));vec3 c=vec3(.012,.008,.01)+H*vec3(1.5,.6,.18)*(k*k*1.5/(1.+d*.32)+pow(1.-abs(dot(n,e)),3.)*.2/(1.+d*.1));gl_FragColor=vec4(c,1.);'+END+'}'});
 const cage=K.cage=new T.Group();cage.position.copy(SUN);s.add(cage);K.bits=[];const tor=(r,w,arc=TAU)=>new T.TorusGeometry(r,w,8,Math.ceil(56*arc/TAU),arc),put=(ge,ry,y=0,flat=false)=>{const p=new T.Group(),m=new T.Mesh(ge,iron);if(flat)m.rotation.x=Math.PI/2;else m.rotation.z=-Math.PI/2;p.rotation.y=ry;p.position.y=y;p.add(m);cage.add(p);p.u={y,ry,v:V(Math.sin(ry*3+y)*2.4,1.5-Math.abs(y)*.6,2.2+Math.cos(ry*2)*1.6),w:V(Math.cos(ry),.7,Math.sin(ry*2))};K.bits.push(p)};
 for(let i=0;i<6;i++)put(tor(4.6,.13,Math.PI),i*Math.PI/3+.26);put(tor(4.62,.17),0,0,true);put(tor(3.7,.13),.4,2.75,true);put(tor(3.7,.13),.9,-2.75,true);const cap=new T.Mesh(new T.ConeGeometry(1.5,1.5,12),iron);cap.position.y=5;cage.add(cap);
 const N=34,ch=K.chain=new T.InstancedMesh(new T.TorusGeometry(.62,.17,7,16),iron,N),M=new T.Matrix4(),E=new T.Euler(),Q=new T.Quaternion();for(let i=0;i<N;i++){Q.setFromEuler(E.set(0,i%2?Math.PI/2:0,0));ch.setMatrixAt(i,M.compose(V(0,6.3+i*1.32,0),Q,V(.8,1.25,1)))}ch.position.copy(SUN);ch.frustumCulled=false;s.add(ch);
 /* sparks: rise from the sun, then burst with it */
 const n=lite?170:420,P=new Float32Array(n*3),sd=new Float32Array(n*3);for(let i=0;i<n;i++){const v=V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize();P.set([v.x,v.y,v.z],i*3);sd.set([Math.random(),Math.random(),Math.random()],i*3)}
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(P,3));sg.setAttribute('sd',new T.BufferAttribute(sd,3));K.bst={value:-1};K.px={value:1};const pts=new T.Points(sg,sh({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tm,H,b:K.bst,px:K.px},vertexShader:'attribute vec3 sd;uniform float tm,H,b,px;varying float a;void main(){vec3 p;if(b<0.){float l=fract(tm*(.1+.12*sd.x)+sd.y);p=position*(3.2+l*4.5)+vec3(sin(tm+sd.x*30.)*.5,l*l*7.,0.);a=(1.-l)*H*.8;}else{float k=1.-exp(-b*(.8+1.4*sd.x));p=position*(3.+k*(14.+34.*sd.y))-vec3(0.,b*b*(.5+sd.z*.9),0.);a=exp(-b*(.35+.7*sd.z))*1.3;}vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=px*(3.+7.*sd.z)*34./-q.z;}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(vec3(1.,.62,.24)*a*pow(max(0.,1.-d),1.5),1.);}'}));pts.position.copy(SUN);pts.frustumCulled=false;s.add(pts);
 /* the three flames that crawl out: a head with a long tail each */
 K.fl=GC.map((c,i)=>{const n=lite?54:110,g2=new T.BufferGeometry(),a=new Float32Array(n*3),k=new Float32Array(n*2);for(let j=0;j<n;j++){k[j*2]=j/n;k[j*2+1]=Math.random()}g2.setAttribute('position',new T.BufferAttribute(a,3));g2.setAttribute('k',new T.BufferAttribute(k,2));
  const col=new T.Color(c),pa=[[V(-1,18,-37),V(-9,22,-30),V(-15,12,-18),V(-7.5,6.5,-9)],[V(0,19,-37),V(2,30,-32),V(1,22,-16),V(0,8.6,-10)],[V(1,17,-37),V(10,13,-30),V(16,18,-20),V(7.5,6.5,-9)]][i],o=new T.Points(g2,sh({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tm,px:K.px,b:{value:0},c:{value:col},A:{value:pa[0]},B:{value:pa[1]},C:{value:pa[2]},D:{value:pa[3]}},
   vertexShader:'attribute vec2 k;uniform float tm,b,px;uniform vec3 A,B,C,D;varying float a;varying float h;void main(){float s=clamp(b-k.x*.34*(1.-b*.55),0.,1.),r=1.-s;vec3 p=r*r*r*A+3.*r*r*s*B+3.*r*s*s*C+s*s*s*D;float w=k.x*(2.2+2.4*k.y);p+=vec3(sin(tm*5.+k.y*60.+k.x*9.),cos(tm*4.+k.y*90.)+k.x*1.4,sin(tm*3.+k.y*40.))*w*.42;h=1.-k.x;a=h*h*smoothstep(0.,.04,b)*step(.0001,s);vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=px*(12.+84.*h*h)*20./-q.z;}',
   fragmentShader:'uniform vec3 c;varying float a;varying float h;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float g=pow(max(0.,1.-d),2.);gl_FragColor=vec4(mix(c,vec3(1.),g*h*.75)*g*a*.85,1.);}'}));o.frustumCulled=false;o.visible=false;s.add(o);return o});
 return K}
function skyShot(dt){const K=sky,b=t-AT.brk,A2=innerWidth/innerHeight,gut=t<AT.near?0:cl((t-AT.near)/(AT.brk-AT.near)),brk=b>=0,fl=calm?1:1+Math.sin(t*7)*.025+Math.sin(t*17)*.02;
 /* a dying lamp: dips that come faster and go deeper */
 let H=fl;if(gut>0&&!brk){const s=t-AT.near;H=fl*(1-.3*gut)*(calm?1:1-.62*gut*Math.max(0,Math.sin(s*s*2.6))**3)}if(brk)H=Math.max(0,1.5*Math.exp(-b*2.4))+.05*Math.exp(-b*.3);
 K.H.value=H;K.tm.value=t;K.crack.value=brk?1:ss(.12,1,gut);K.px.value=R3.getPixelRatio()*innerHeight/900;K.sun.visible=!brk||b<.16;K.sun.scale.setScalar(brk?1+b*3:1-.08*gut+(calm?0:Math.sin(t*31)*.012*gut));K.sun.rotation.y=t*.03;K.glow.scale.setScalar(brk?44+Math.min(b,1)*70:44*(.8+.2*H));K.bst.value=brk?b:-1;
 const sw=calm?0:Math.sin(t*.55)*.012*(1+gut*2);K.cage.rotation.z=K.chain.rotation.z=sw;
 K.cage.children.forEach(p=>{const u=p.u;if(!u)return;if(brk){const k=Math.min(b,6);p.position.set(u.v.x*k*3,u.y+u.v.y*k*3-k*k*2.1,u.v.z*k*2.2);p.rotation.set(u.w.x*k*1.6,u.ry+u.w.y*k,u.w.z*k*1.3)}else{p.position.set(0,u.y,0);p.rotation.set(0,u.ry,0)}});
 K.fl.forEach((o,i)=>{o.visible=b>.25;o.scale.x=cl(innerWidth/innerHeight/1.5,.34,1);o.material.uniforms.b.value=ss(0,1,(b-.35-i*.3)/5.2)});
 const c=K.cam,wide=cl((1.5-A2)/1.05),sk=calm?0:brk?Math.exp(-b*1.6)*.55:gut*gut*.05,r=()=>(Math.random()-.5)*sk;
 if(t<AT.near){const k=calm?1:ss(0,1,t/AT.near)*.85+t/AT.near*.15;c.position.set(mix(-7,-1.5,k),mix(1.4,4.5,k),mix(17,8,k));c.lookAt(mix(-1.5,0,k),mix(6.5,15.5,k)-wide*1.5,-40);c.fov=mix(44,40,k)+wide*24}
 else if(!brk){const k=calm?0:gut;c.position.set(2.6-k*1.2+r(),12.5+k*.8+r(),mix(-14.5,-20,k)-wide*-9+r());c.lookAt(0,17.2,-40);c.fov=36+wide*20}
 else{const k=calm?1:ss(0,1,b/7);c.position.set(r(),mix(6.5,5,k)+r(),mix(5,12,k)+r());c.lookAt(0,mix(16,9.5,k),-40);c.fov=44+wide*30}
 c.aspect=A2;c.updateProjectionMatrix();if(g.look()?.ok)g.look().render(K.s,c);else R3.render(K.s,c)}

/* ---------- filmed in the Cloister ---------- */
const v1=V(),v2=V(),shot={p:V(),l:V(),f:38,min:0};
function look(px,py,pz,lx,ly,lz,fov,min=0){shot.p.set(px,py,pz);shot.l.set(lx,ly,lz);shot.f=fov;shot.min=min}
/* everything the film changes in the shared world, so it can be put back */
let base=null,ash=null,coal=null,haze=null,C0=null,fall=[],lan=[],H=null;
const soft=()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),im=x.createImageData(128,128);for(let i=0;i<16384;i++){const d=Math.hypot(i%128-63.5,(i>>7)-63.5)/63.5,v=255*Math.max(0,1-d)**2+Math.random()-.5;im.data.set([v,v,v,255],i*4)}x.putImageData(im,0,0);return new T.CanvasTexture(c)};
function build(){H=g.pose?.H||null;const M=g.M(),a=M.altars[0];C0={x:a[0]/U,z:a[1]/U};
 /* flakes of ash falling through the light */
 const n=lite?90:260,P=new Float32Array(n*3),k=new Float32Array(n);for(let i=0;i<n;i++){P.set([Math.random(),Math.random(),Math.random()],i*3);k[i]=Math.random()}const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(P,3));ge.setAttribute('k',new T.BufferAttribute(k,1));
 ash=new T.Points(ge,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tm:{value:0},c:{value:V()},l:{value:new T.Vector4(0,0,0,1)},w:{value:0},px:{value:1},cold:{value:.2}},vertexShader:'attribute float k;uniform float tm,px;uniform vec3 c;uniform vec4 l;uniform float w,cold;varying float a;varying float q;void main(){vec3 B=vec3(9.,4.5,9.),p=position*B+vec3(sin(tm*.5+k*40.)*.35,-tm*(.16+.2*k),cos(tm*.4+k*70.)*.35);vec3 o=c-B*.5;p=o+mod(p-o,B);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*(10.+16.*k)/-v.z;q=w*(1.-smoothstep(0.,l.w,distance(p,l.xyz)));a=(cold+q*1.3)*smoothstep(.4,1.4,-v.z);}',
  fragmentShader:'varying float a;varying float q;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(mix(vec3(.5,.56,.8),vec3(1.,.72,.4),clamp(q*2.,0.,1.))*a*pow(max(0.,1.-d),1.2)*.55,1.);}'}));ash.frustumCulled=false;ash.visible=false;scene3.add(ash);
 coal=new T.Group();const f=g.live3('#ffb04d',.27);coal.add(f,g.sprite('#ffb85c',.9,.45),g.sprite('#fff0c9',.34,1));coal.position.y=-50;scene3.add(coal);coal.f=f;fall=GC.map((c,i)=>{const o=new T.Group();o.add(g.live3(c,.62),g.sprite(c,1.7,.5),g.sprite('#ffffff',.4,.7));o.position.y=-50;scene3.add(o);return o});haze=new T.Sprite(new T.SpriteMaterial({map:soft(),color:'#3f4f9c',transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));haze.scale.set(15,9,1);scene3.add(haze);
 hero3.traverse(o=>{if(o.isLight)lan.push(o)})}
/* the bodies in the dark: the same ones for the whole film and for the starting screen after it, so nothing is built in the middle of a shot.
   Whoever is not in a shot waits behind the camera. */
const CA=g.cast,LINE=[['shade',-3.6,-.1],['thief',-2.55,.35],['spit',-1.5,-.35],['wick',-.35,.25],['moth',.75,.9],['husk',1.55,-.2],['knight',2.95,.1],['shade2',4.1,-.5]];
let who=-1;const nar=()=>cl(innerWidth/innerHeight/1.3,.5,1);
function gone(){for(const e of CA.all)CA.away(e,C0);who=-1}
function lineUp(){gone();for(const[k,x,z]of LINE)CA.put(CA.small[k],C0.x+x,C0.z+1+z,C0.x+x,C0.z+9);const S=g.S();S.p.x=C0.x*U;S.p.y=(C0.z+8)*U}
function name(i){gone();who=i;const e=CA.big[i];CA.put(e,C0.x,C0.z+.6,C0.x,C0.z+9);const m=CA.BIG[i][3];if(m)e.atk={k:m,t:2};const S=g.S();S.p.x=C0.x*U;S.p.y=(C0.z+9)*U}
function cam(){if(!F.on||t<AT.seat&&go)return;const S=g.S(),p=S.p;if(eye.view?.enabled)eye.clearViewOffset();const A2=innerWidth/innerHeight,sway=calm?0:1;let fx=C0.x,fz=C0.z;S.done['A0-0']=+(t>=AT.seat+2.7&&t<AT.wake||t>=AT.wake+13.5);
 if(t<AT.vael){/* the cold altar, whole, and the three coming down to it */const s=(t-AT.seat)/(AT.vael-AT.seat),k=calm?.6:ss(0,1,s)*.6+s*.4,a=1.57+mix(.5,.12,k),R=mix(6.6,4.9,k)*(A2<1?1.25:1);look(C0.x+Math.cos(a)*R,mix(2.5,1.25,k),C0.z+Math.sin(a)*R,C0.x,mix(1.55,1.2,k),C0.z,40,30)}
 else if(t<AT.dark){/* one flame, close and low, then the next */const i=t<AT.ysme?0:t<AT.korr?1:2,s=(t-[AT.vael,AT.ysme,AT.korr][i])/2.4,al=g.altar();if(al){const L=al.ls[i];L.getWorldPosition(v1);const a=[1.92,.62,2.45][i]+(calm?0:(s-.5)*[.3,.3,-.3][i]),r=mix([3.7,3.0,3.0][i],[3.0,2.5,2.5][i],calm?.5:s)*(A2<1?1.6:lite?1.2:1);
   look(v1.x+Math.cos(a)*r,[1.3,.9,.85][i],v1.z+Math.sin(a)*r,v1.x,[1.72,1.32,1.16][i],v1.z,36);fx=v1.x;fz=v1.z}}
 else if(t<AT.names){/* a lantern carried along the row of them */const s=(t-AT.dark)/(AT.names-AT.dark),k=calm?.5:s,x=C0.x+mix(-3.3,3.1,k),z=C0.z+1;look(x-.35,mix(.95,1.2,k),z+4.5,x+.25,1.24,z,42,31);fx=x;fz=z}
 else if(t<AT.wake){/* the six, one by one, each from below */const i=named(),d=i<5?N1:AT.wake-AT.names-5*N1,s=(t-AT.names-i*N1)/d,k=calm?.5:s,sd=i%2?1:-1,h=[2.35,2.1,2.9,2.6,2.85,2.95][i],r=[4.4,4.5,6.3,4.8,5.8,6][i]+(A2<1?2.1:lite?1.2:0);look(C0.x+sd*mix(1.9,1.35,k),mix(.62,.8,k),C0.z+.6+mix(r,r-.55,k),C0.x+sd*.12,h-(A2<1?.45:lite?.3:0),C0.z+.4,40,27);fx=C0.x;fz=C0.z}
 else{const s=t-AT.wake,x=p.x/U,z=p.y/U;fx=x;fz=z;
  /* on his knees in the ash: a slow push in to the cold wick, a held breath on his face, then back and down as he stands over us */
  const push=calm?1:ss(.6,6.7,s),pull=ss(8.9,12.4,s),a=p.face+mix(mix(-1.15,-.36,push),-.6,pull)+(calm?0:(s-7)*.012),r=mix(mix(3.7,1.75,push),3.9,pull)*(A2<1?1.12:1),h=mix(mix(1.35,1.5,push),mix(1.05,.62,pull),ss(7.4,10,s)),cx=mix(HX.x*.5,HX.x,push)*(1-pull),cz=mix(HX.z*.5,HX.z,push)*(1-pull);
  const bk=ss(12.6,16.6,s),q=A2<1?1.8:1;/* then back and up: the altar takes fire behind him, and it shows who has been standing there */
  look(x+cx+Math.cos(a)*(r+bk*3.4*q)+bk*.8*nar(),h+bk*1.05,z+cz+Math.sin(a)*(r+bk*3.4*q),x+cx+bk*(A2<1?1.15:1.25*nar()),mix(mix(mix(.72,HY-.14,push),.98,pull),1.62,bk),z+cz-bk*1.5,38+bk*(A2<1?6:0),26)}
 eye.position.copy(shot.p);if(sway){eye.position.x+=Math.sin(t*.9)*.02;eye.position.y+=Math.sin(t*1.3)*.015}eye.lookAt(shot.l);
 let f=shot.f;if(shot.min){const h=2*Math.atan(Math.tan(f*Math.PI/360)*A2)*180/Math.PI;if(h<shot.min)f=2*Math.atan(Math.tan(shot.min*Math.PI/360)/A2)*180/Math.PI}if(eye.near!==.08||eye.fov!==f){eye.near=.08;eye.fov=Math.min(f,74);eye.updateProjectionMatrix()}eye.updateMatrixWorld();g.focus.set(fx,0,fz);g.chunks(fx*U,fz*U);
}
const HX=V(0,0,0),WICK=V(0,1.8,0);/* the tip of the wick, in the model's own size */let HY=.3;
/* lights and glow, after the game has set its own and just before the picture is taken */
function stage(){if(!F.on||!C0)return;const L=g.lamps,hl=g.heroLight,S=g.S(),al=g.altar();for(const l of L)l.intensity=0;const fl=i=>calm?1:1+Math.sin(t*9+i*2)*.05+Math.sin(t*23+i)*.03,lit=(l,x,y,z,c,i,d)=>{l.color.set(c);l.position.set(x,y,z);l.intensity=i;l.distance=d;if(l.castShadow)l.shadow.needsUpdate=true};
 const U1=ash.material.uniforms;U1.tm.value=t;U1.px.value=R3.getPixelRatio()*innerHeight/900;U1.c.value.copy(shot.l);U1.w.value=0;ash.visible=t>=AT.seat;coal.position.y=-50;haze.material.opacity=0;if(al)al.g.visible=t<AT.dark||t>=AT.wake;hl.intensity=0;let mo=.05,he=.03,wick=1,lant=1;
 const seatOf=v=>{const u=v.u;u.fw_=u.fw_||v.children[1];if(!u.fs_){u.fs_=u.fw_.scale.x;if(v===al.ls[0]){/* the claw is narrow: seen this close, its fire must fit inside */u.fy_=u.fw_.position.y}}u.fv_=v===al.ls[0]?.74:1;if(u.fy_)u.fw_.position.y=u.fy_+.11;return u};for(const o of fall)o.position.y=-50;if(al)al.b.visible=al.d.visible=false;
 if(al&&t<AT.vael){/* they come down in a ring, each to its own seat, and the seat takes fire */const s=t-AT.seat;U1.l.value.set(C0.x,1.5,C0.z,4);U1.w.value=.5;mo=.13;
  al.ls.forEach((v,i)=>{const u=seatOf(v),T1=1.5+i*.6,k=cl((s+.4)/(T1+.4)),e=1-(1-k)**2,on=ss(T1,T1+.35,s);u.fw_.getWorldPosition(v1);const R=(1-e)*2.7,an=i*TAU/3+(calm?0:(1-e)*5),x=v1.x+Math.cos(an)*R,y=v1.y+(1-e)*4.6,z=v1.z+Math.sin(an)*R;u.fw_.visible=on>.02;u.fw_.scale.setScalar(u.fs_*u.fv_*(.2+.8*on)*(1+.8*Math.exp(-Math.max(0,s-T1)*3)*on));if(on<1){fall[i].position.set(x,y,z);fall[i].scale.setScalar(Math.max(.01,1-on))}
   lit(L[i],x+(eye.position.x-x)*.16,y+.25,z+(eye.position.z-z)*.16,GC[i],(.55+.75*on+1.6*Math.exp(-Math.max(0,s-T1)*4)*on)*fl(i)*ss(-.1,.5,s),5.5)})}
 else if(t<AT.dark){const i=t<AT.ysme?0:t<AT.korr?1:2,s=t-[AT.vael,AT.ysme,AT.korr][i],k=ss(.0,.35,s);if(al)al.ls.forEach((v,j)=>{const u=seatOf(v),o=j===i?k:0;u.fw_.visible=o>.02;u.fw_.scale.setScalar(u.fs_*u.fv_*(.2+.8*o)*(1+.35*Math.exp(-Math.max(0,s-.2)*2.2)*o));if(j===i){v.getWorldPosition(v1);const y=[1.62,1.27,1.13][i];lit(L[0],v1.x+(eye.position.x-v1.x)*.34,y+.35,v1.z+(eye.position.z-v1.z)*.34,GC[i],k*1.7*fl(i)*(1+Math.exp(-s*3)),5.5);lit(L[1],v1.x-(eye.position.x-v1.x)*.45,y+1.5,v1.z-(eye.position.z-v1.z)*.45,GC[i],k*1.5,4.5);U1.l.value.set(v1.x,1.3,v1.z,3);U1.w.value=k}})}
 else if(t<AT.names){const s=t-AT.dark,x=shot.l.x,z=C0.z+1,k=ss(.1,1.1,s);/* a lantern held out, moving along: a face, then the next */
  lit(L[0],x+.1,1.75+(calm?0:Math.sin(s*2.2)*.12),z+1.9,'#ffb765',k*1.9*fl(1),4.6);lit(L[1],x+1.2,3,z-2.4,'#7f96ff',k*1.7,5.5);lit(L[2],x-2.2,1.6,z-1.6,'#ff5a3a',k*1.1,4.5);U1.l.value.set(x,1.3,z+1,3.4);U1.w.value=k*.6;S.p.x=(x+.3)*U;for(const e of CA.all)if(e.k!=='boss'&&e.y<(C0.z+4)*U)e.y+=calm?0:.16;haze.position.set(x,1.6,z-7);haze.material.color.set('#3f4f9c');haze.material.opacity=k*.3}
 else if(t<AT.wake){const i=named(),d=i<5?N1:AT.wake-AT.names-5*N1,s=t-AT.names-i*N1,c=CA.BIG[i][2],sd=i%2?1:-1,out=i<5?1:1-ss(d-.55,d-.3,s),k=ss(0,.12,s)*out,x=C0.x,z=C0.z+.6,fr=.7+.9*Math.exp(-s*5);
  lit(L[0],x-sd*1.5,2.7,z+3.1,'#ffc58a',k*(lite?2.1:1.55)*fl(i),8);lit(L[1],x+sd*2.1,3.9,z-2.2,c,k*3.4*fr,7);lit(L[2],x-sd*2.5,1.6,z-1.5,c,k*2.1*fr,6);U1.l.value.set(x,2,z+1,4);U1.w.value=k*.7;haze.position.set(x-sd*.4,2.7,z-6);haze.material.color.set(c);haze.material.opacity=k*.34*(1+Math.exp(-s*4));mo=.03;
  if(i===5){const e=CA.big[5];if(!calm)e.y+=.55;if(s>.75&&e.sum>2)e.sum=1}}
 else{const s=t-AT.wake,x=S.p.x/U,z=S.p.y/U,b=H?.bone.Head;if(b){b.updateWorldMatrix(true,false);v1.copy(WICK).applyMatrix4(H.skin.skeleton.boneInverses[H.bones.indexOf(b)]).applyMatrix4(b.matrixWorld);v2.set(v1.x-x,0,v1.z-z);HX.done?HX.lerp(v2,.06):HX.copy(v2);HX.done=s>.3;}else v1.set(x,.3,z);
  const land=6.9,on=ss(land,land+.7,s);wick=s<land?0:on;HY+=(v1.y-HY)*(s<.5?1:.08);lant=ss(12.1,13,s);if(H?.dye.uEye)H.dye.uEye.value=calm?ss(8,8.6,s):ss(7.95,8.1,s)*.7*(1-ss(8.15,8.3,s))+ss(8.45,8.9,s)*(1+.5*Math.exp(-Math.max(0,s-8.9)*2));mo=mix(.5,.2,on);he=.1;
  /* the ember comes down turning, slow, and settles on his wick */
  if(s>2.6&&s<land+.5){const k=cl((s-2.6)/(land-2.6)),e=ss(0,1,k)*.5+k*.5,r=(1-e)*.55,a=s*1.5;coal.position.set(v1.x+Math.cos(a)*r,v1.y+.03+(1-e)*1.5,v1.z+Math.sin(a)*r);const q=1-ss(land,land+.5,s);coal.scale.setScalar(q*(.8+.2*fl(3)));lit(L[0],coal.position.x,coal.position.y+.25,coal.position.z,'#ff9d45',.9*q*ss(2.6,3.6,s),3.2)}
  lit(hl,v1.x,v1.y+.75,v1.z+.25,'#ffb765',on*(1.9+1.8*Math.exp(-Math.max(0,s-land-.2)*2))*fl(0),4+on*6);if(al)al.ls.forEach((v,j)=>{const u=v.u;if(u.fw_){u.fw_.visible=s>13.5;u.fw_.scale.setScalar(u.fs_*ss(13.5,14,s)*(1+.6*Math.exp(-Math.max(0,s-13.9)*3)))}});
  const rv=ss(13.5,14.6,s);/* his light almost goes out; when the altar catches, they are there */if(s>=13.42&&who===9){who=-1;CA.tableau(C0,x,z)}{const d=calm?0:ss(13,13.3,s)*(1-ss(13.5,14,s))*.88;hl.intensity*=1-d;lant*=1-d;mo*=1-d;he*=1-d}if(rv>0)CA.light(C0,t,rv*(1+.5*Math.exp(-(s-13.5)*2)));if(L[1]&&rv<=0){v2.set(-Math.cos(S.p.face-.5),0,-Math.sin(S.p.face-.5));lit(L[1],x+v2.x*1.5,2.2,z+v2.z*1.5,'#7f97ff',ss(.3,2,s)*(1-ss(12.6,13.4,s))*1.7,4.5)}/* moonlight on his back, so he reads against the dark */U1.l.value.set(v1.x,v1.y,v1.z,3.2);U1.w.value=on;U1.cold.value=.3}
 if(g.moon){g.moon.intensity=base.mo*0+mo;g.hemi.intensity=he}
 if(H){if(H.dye.uLit){H.dye.uLit.value=wick;if(t<AT.wake)H.dye.uEye.value=1}H.f.visible=lant>.02;H.gear.glass.value.w=t<AT.wake?0:lant*fl(4);H.gear.staff.traverse(o=>{if(o.isSprite){o._o=o._o??o.material.opacity;o.material.opacity=o._o*lant}});H.f.scale.multiplyScalar(Math.max(.01,lant));for(const l of lan)l.intensity=(l._i??(l._i=l.intensity))*lant}}

/* ---------- how he wakes ----------
   He died on his knees, holding himself up by a staff he had set on the floor. The staff stays where it stands and he climbs it:
   the wick catches, he draws a breath, his eyes open, his head comes up, he gets a foot under him and stands.
   Every part starts from the straight pose he was modeled in and is moved by k (1 = as he died, 0 = standing). His idle motion is not used: it looks about. */
const pa=V(),pb=V(),pc=V(),pd3=V(),pe=V(),pn=V(),Q1=new T.Quaternion(),Q2=new T.Quaternion(),Q3=new T.Quaternion(),AX=V(),UP=V(0,1,0),keepQ=[],hipP=V();let plant=null,off=V(),held=false;
const at=(b,o)=>b.getWorldPosition(o),inHero=(o,x,y,z)=>o.set(x,y,z).applyQuaternion(hero3.quaternion).add(hero3.position);
/* turn a bone in world space */
function turnW(b,qw){b.parent.getWorldQuaternion(Q2);Q3.copy(Q2).invert();b.quaternion.premultiply(Q3.multiply(qw).multiply(Q2));b.updateWorldMatrix(false,true)}
function swing(b,ch,to){at(b,pd3);at(ch,pe).sub(pd3).normalize();pn.copy(to).sub(pd3).normalize();turnW(b,Q1.setFromUnitVectors(pe,pn))}
/* reach: two bones bend so the end lands on 'to', with the joint toward 'pole' (a point) */
function reach(up,lo,en,to,pole){at(up,pa);at(lo,pb);at(en,pc);const l1=pa.distanceTo(pb),l2=pb.distanceTo(pc),d=V().copy(to).sub(pa),D=cl(d.length(),Math.abs(l1-l2)+.01,(l1+l2)*.998);d.normalize();const x=(l1*l1-l2*l2+D*D)/(2*D),y=Math.sqrt(Math.max(0,l1*l1-x*x)),n=V().copy(pole).sub(pa);n.addScaledVector(d,-n.dot(d)).normalize();
 const e=V().copy(pa).addScaledVector(d,D);swing(up,lo,V().copy(pa).addScaledVector(d,x).addScaledVector(n,y));swing(lo,en,e)}
let rest=null;const PALM=[.2,0,-1],GRIP={staff:[-.03,-.08,-.03],curlR:[1.6,1.8,1.3]};let gripWas=null;/* his fist goes round the front of the pole, knuckles out */
/* how each bone sits in the pose he was modeled in: [bone, turn inside its parent], the hips [bone, turn in the model] */
function resting(){if(rest)return rest;const I=H.skin.skeleton.boneInverses,W=I.map(m=>new T.Matrix4().copy(m).invert()),M=new T.Matrix4(),s=V(),p=V();rest={q:[],p:{}};H.bones.forEach((b,i)=>{const j=H.bones.indexOf(b.parent),q=new T.Quaternion();(j<0?M.copy(W[i]):M.multiplyMatrices(I[j],W[i])).decompose(p,q,s);rest.q[i]=q;rest.p[b.name]=V().setFromMatrixPosition(W[i])});return rest}
function waking(){const s=t-AT.wake,b=H.bone,G=H.gear;H.bones.forEach((o,i)=>(keepQ[i]=keepQ[i]||new T.Quaternion()).copy(o.quaternion));hipP.copy(b.Hips.position);held=true;const GK=G.K;gripWas=gripWas||{staff:GK.staff,curlR:GK.curlR};Object.assign(GK,GRIP);const R0=resting();
 H.root.rotation.y=0;H.legs=0;hero3.updateMatrixWorld(true);H.bones.forEach((o,i)=>{if(o!==b.Hips&&!/Hand./.test(o.name))o.quaternion.copy(R0.q[i])});b.Hips.parent.getWorldQuaternion(Q2).invert();b.Hips.quaternion.copy(Q2).multiply(hero3.quaternion).multiply(R0.q[H.bones.indexOf(b.Hips)]);H.root.updateMatrixWorld(true);
 const up=ss(10,12.4,s),k=1-up,dip=Math.sin(cl((s-9.7)/1)*Math.PI)*.035,br=calm?0:Math.sin(cl((s-7.8)/1.5)*Math.PI)*.1,/* the first breath */shake=calm?0:Math.sin(s*31)*.006*ss(10,10.5,s)*(1-ss(11.3,12,s));
 AX.set(1,0,0).applyQuaternion(hero3.quaternion);
 /* where his feet and hands are when he stands */
 const P={};for(const n of['LeftFoot','RightFoot','LeftLeg','RightLeg'])P[n]=at(b[n],V());P.LeftHand=inHero(V(),.36,.66,.1);P.LeftForeArm=inHero(V(),.6,.8,-.5);P.RightHand=inHero(V(),-.3,.8,.3);P.RightForeArm=inHero(V(),-.7,.4,-.2);const fq={};for(const n of['LeftFoot','RightFoot'])fq[n]=b[n].getWorldQuaternion(new T.Quaternion());
 if(!plant){plant=inHero(V(),-.3,0,.36);off.set(0,0,0)}
 /* hips */
 const br2=calm?0:Math.sin((s-12)*1.7)*.006*ss(12,13,s);at(b.Hips,pa);const hy=pa.y;inHero(pb,.02,.36,-.06);pa.lerp(pb,k);pa.y=mix(hy-.012,.36,k)-dip+shake+br2;b.Hips.position.copy(b.Hips.parent.worldToLocal(pa));b.Hips.updateWorldMatrix(false,true);
 /* back, neck and head: hanging, then lifting, then leaning into the climb */
 const lean=Math.sin(cl((s-10)/2.3)*Math.PI)*.3,sp=mix(.46,.22,ss(8.2,9.9,s))*k+lean*.8-br-.03*(1-k)-br2*3,hd=mix(.56,-.16,ss(8.7,9.9,s))*k-lean*.45-br*.6,nod=calm?0:Math.sin(cl((s-7)/.7)*Math.PI)*.07;
 for(const[n,w]of[['Spine',.35],['Spine1',.3],['Spine2',.35]])turnW(b[n],Q1.setFromAxisAngle(AX,sp*w));turnW(b.Neck,Q1.setFromAxisAngle(AX,hd*.4));turnW(b.Head,Q1.setFromAxisAngle(AX,hd*.6+nod));
 /* legs: both knees are on the floor. The left foot comes under him first, then the right */
 const kr=1-ss(10.9,12.2,s),kl=1-ss(10.1,11.4,s),stp=Math.sin(kr*Math.PI)*.07;
 for(const o of G.boots||[])o.visible=s>11.9;/* his boots would poke through the robe while he kneels */inHero(pc,.14,.11,-.32);const LF=V().copy(P.LeftFoot).lerp(pc,kl),LP=inHero(V(),.2,-.05,1);reach(b.LeftUpLeg,b.LeftLeg,b.LeftFoot,LF,LP.lerp(P.LeftLeg,1-kl));
 inHero(pc,-.15,.11,-.3);const RF=V().copy(P.RightFoot).lerp(pc,kr);RF.y+=stp;reach(b.RightUpLeg,b.RightLeg,b.RightFoot,RF,inHero(V(),-.2,-.1,1).lerp(P.RightLeg,1-kr));
 for(const[n,q,r]of[['LeftFoot',fq.LeftFoot,1.15*kl],['RightFoot',fq.RightFoot,1.15*kr]]){Q1.setFromAxisAngle(AX,r).multiply(q);b[n].parent.getWorldQuaternion(Q2).invert();b[n].quaternion.copy(Q2.multiply(Q1));b[n].updateWorldMatrix(false,true)}
 /* left arm: hanging, with the book resting on the floor */
 const ka=1-ss(10.3,12.3,s);reach(b.LeftArm,b.LeftForeArm,b.LeftHand,V().copy(P.LeftHand).lerp(inHero(pc,.36,.45,.1),ka),inHero(V(),.9,.5,-.6).lerp(P.LeftForeArm,1-ka));
 /* right arm: the fist stays on the staff, and the staff stays on the floor until he is up */
 const pw=1,st=G.staff,ST=V(plant.x,.775,plant.z),pole=inHero(V(),-.9,.3,-.1).lerp(P.RightForeArm,up),qa=b.RightArm.quaternion.clone(),qf=b.RightForeArm.quaternion.clone(),qh=b.RightHand.quaternion.clone();
 for(let i=0;i<3;i++){b.RightArm.quaternion.copy(qa);b.RightForeArm.quaternion.copy(qf);b.RightHand.quaternion.copy(qh);b.RightArm.updateWorldMatrix(false,true);
  reach(b.RightArm,b.RightForeArm,b.RightHand,V().copy(P.RightHand).lerp(V().copy(ST).add(off),pw),pole);G.pose(1,0,PALM);st.updateWorldMatrix(true,true);
  /* stand the staff truly upright */
  st.getWorldQuaternion(Q1);pe.set(1,0,0).applyQuaternion(Q1);Q3.setFromUnitVectors(pe,UP);Q2.identity().slerp(Q3,pw).multiply(Q1);st.parent.getWorldQuaternion(Q3).invert();st.quaternion.copy(Q3.multiply(Q2));st.updateWorldMatrix(false,true);
  if(pw>.99){at(st,pd3);at(b.RightHand,off).sub(pd3)}}}
/* after the picture is taken his bones go back, or the changes would add up */
function letGo(){if(!held)return;held=false;Object.assign(H.gear.K,gripWas);H.bones.forEach((o,i)=>o.quaternion.copy(keepQ[i]));H.bone.Hips.position.copy(hipP)}

/* ---------- running it ---------- */
const FADE=[[0,1,0,1.6],[AT.near-.12,1,AT.near,.35],[AT.seat-.5,.4,AT.seat,.5],[AT.vael-.12,.1,AT.vael,.2],[AT.ysme-.16,.14,AT.ysme,.2],[AT.korr-.16,.14,AT.korr,.2],[AT.dark-.4,.35,AT.dark,.5],[AT.names-.1,.08,AT.names,.06],[AT.wake-.3,.06,AT.wake+.5,2.2],[AT.title-.06,.05,99,1]];
function black(){let o=0;for(const[a,i,b,u]of FADE)if(t>=a)o=t<b?cl((t-a)/i):1-cl((t-b)/u);if(t<.05)o=1;return o}
let part='';
function frame(dt){if(!F.on)return;if(!go){gateTick();return}pads();if(!F.on)return;const t0=t;t+=ending?0:dt;while(qi<CUES.length&&CUES[qi][0]<=t){if(A&&t-CUES[qi][0]<.5)try{CUES[qi][1]()}catch(e){}qi++}
 const w=t<AT.seat?'sky':t<AT.dark?'gods':t<AT.names?'dark':t<AT.wake?'name'+named():t<AT.title?'wake':'title';if(w!==part){part=w;const S=g.S();if(w==='gods'){gone();S.p.x=C0.x*U;S.p.y=C0.z*U+900}if(w==='dark')lineUp();if(w.startsWith('name'))name(named());if(w==='wake'){const h=CA.hero(C0);S.p.x=h.x*U;S.p.y=h.z*U;S.p.face=h.face;gone();who=9;HX.done=false;plant=null;hero3.rotation.y=Math.PI/2-S.p.face}if(H)H.over=w==='wake'?waking:null}
 words();op(q.bk,black());op(q.fl,calm?0:t>=AT.brk&&t<AT.brk+1.2?Math.exp(-(t-AT.brk)*4.2)*.95:0);const h=t-AT.title;op(q.h,h<0?0:Math.min(ss(0,.5,h),1-ss(3.6,4.4,h)));if(h>0&&!calm)q.h.style.letterSpacing=(h*.0022).toFixed(4)+'em';
 if(w==='sky')skyShot(dt);else if(w!=='title'){g.draw(t+100,dt);letGo()}
 if(t>=AT.end)stop()}
/* Browsers allow no sound until the first touch, so the film waits behind one small flame. The Android app may start by itself. */
let ready=false,seen=0;
function gateTick(){pads();if(!ready||go)return;const C=g.AC();if(g.app&&(C?.state==='running'||performance.now()-seen>1500))play()}
function play(){if(go||!F.on||!ready)return;go=true;t=0;qi=0;audio();q.gate.style.opacity=0;q.skip.hidden=false;setTimeout(()=>q.gate.remove(),800)}
let ask=0;
function press(e,now){if(!F.on)return;const n=performance.now();if(!go){g.wake();if(ready)play();else hurry=true;return}if(t<.8&&!now)return;/* the first press only asks, so a stray touch does not lose the film */
 if(now||n-ask<3000)stop();else{ask=n;q.skip.textContent=e==='pad'?'Press again to skip':e==='key'?'Press again to skip':'Tap again to skip';q.skip.style.color='#fff0c9';setTimeout(()=>{if(F.on&&performance.now()-ask>2900){q.skip.textContent='Skip';q.skip.style.color=''}},3000)}}
let hurry=false,pd=null;
function pads(){let gs;try{gs=[...navigator.getGamepads()].filter(Boolean)}catch(e){return}const d=gs.some(p=>p.buttons.some(b=>b.pressed));if(d&&pd===false)press('pad',go&&gs.some(p=>p.buttons[9]?.pressed));pd=d}
const key=e=>{if(!F.on)return;e.stopImmediatePropagation();if(/^F\d|Tab/.test(e.key)||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();if(!e.repeat&&e.type==='keydown')press('key',e.code==='Escape'&&go)},away=()=>{const C=g.AC();if(!F.on||!C)return;if(document.hidden)C.suspend();else C.resume()};
/* start: called at boot, once the title has been drawn. wait = what must have loaded first */
F.start=wait=>{if(F.on)return;page();F.on=true;$('title').hidden=true;base={mo:g.moon.intensity,he:g.hemi.intensity};try{g.S().seed=SEED;g.land();sky=makeSky();build()}catch(e){console.warn('no opening film',e);stop();return}
 q.say.textContent=g.coarse?'Tap to light the lamp':'Press any key to light the lamp';if(g.app)q.say.textContent='';op(q.bk,1);addEventListener('keydown',key,true);addEventListener('keyup',key,true);document.addEventListener('visibilitychange',away);
 el.addEventListener('pointerup',e=>{e.stopPropagation();if(e.target!==q.skip)press('tap')});for(const n of['pointerdown','click','touchstart'])el.addEventListener(n,e=>e.stopPropagation());q.skip.onclick=()=>press('tap',true);el.focus({preventScroll:true});
 Promise.race([wait,new Promise(r=>setTimeout(r,6000))]).then(()=>setTimeout(()=>{if(!F.on)return;/* draw every shot once behind the black, so none of them stutters */try{for(const a of[2,AT.near+1,AT.brk+2]){t=a;skyShot(0)}go=true;t=AT.vael+1;const S=g.S();S.en=CA.all;S.lamps=[];gone();g.draw(0,.016);gone();t=AT.seat+1;g.draw(0,.016);t=AT.dark+3;lineUp();g.draw(0,.016);t=AT.wake+16;CA.tableau(C0,C0.x,C0.z+4);g.draw(0,.016);t=AT.wake+5;if(H)H.over=waking;g.draw(0,.016);letGo()}catch(e){console.warn(e)}go=false;t=0;part='';plant=null;if(H)H.over=null;ready=true;seen=performance.now();if(hurry)play()},g.app?250:500))};
function stop(){if(!F.on)return;F.on=false;F.dead=false;removeEventListener('keydown',key,true);removeEventListener('keyup',key,true);document.removeEventListener('visibilitychange',away);
 try{if(A){const C=A.C,n=C.currentTime;A.m.gain.setTargetAtTime(0,n,t>=AT.end?1.2:.25);const a=A;setTimeout(()=>{for(const x of a.all)x.disconnect()},5000);A=null}
 g.moon.intensity=base.mo;g.hemi.intensity=base.he;for(const l of lan)if(l._i!=null)l.intensity=l._i;if(H){H.over=null;letGo();H.gear.glass.value.w=0;H.gear.staff.traverse(o=>{if(o._o!=null)o.material.opacity=o._o});for(const o of H.gear.boots||[])o.visible=true;if(H.dye.uLit)H.dye.uLit.value=H.dye.uEye.value=1;H.f.visible=true}
 const al=g.altar();if(al){al.b.visible=al.d.visible=true;for(const v of al.ls)if(v.u.fw_){v.u.fw_.visible=true;v.u.fw_.scale.setScalar(v.u.fs_);if(v.u.fy_)v.u.fw_.position.y=v.u.fy_}}
 for(const o of[ash,coal,haze,...fall])if(o)scene3.remove(o);haze?.material.map.dispose();if(al)al.g.visible=true;ash?.geometry.dispose();ash?.material.dispose();if(sky){sky.s.traverse(o=>{o.geometry?.dispose();const m=o.material;if(m){m.uniforms?.t?.value?.dispose?.();m.dispose()}});sky=null}
 eye.near=.5;eye.fov=38;eye.updateProjectionMatrix()}catch(e){console.warn(e)}
 g.done();const e=el;e.style.transition='opacity .9s';e.style.pointerEvents='none';op(q.p,0);e.style.opacity=0;setTimeout(()=>e.remove(),950)}
Object.defineProperties(F,Object.getOwnPropertyDescriptors({cam,stage,frame,stop,play,AT,get t(){return t},set t(v){t=v;qi=CUES.findIndex(c=>c[0]>v);if(qi<0)qi=CUES.length},get go(){return go},get ready(){return ready}}));return F};
