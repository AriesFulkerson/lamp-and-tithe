// Makes the light models for phones: 3d/models/** -> 3d/lite/**. Fewer triangles (edges are folded away where it shows least),
// unused points dropped, pictures shrunk, no relief or shine maps.   node tools/make_lite.mjs [name filter]
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {spawnSync} from 'node:child_process';import {Worker,isMainThread,workerData} from 'node:worker_threads';
const SRC='3d/models',OUT='3d/lite';
const b2=(s,T)=>{const b=Buffer.from(s,'base64');return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))},s2=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');
/* fold edges until about `want` triangles are left. P: positions, UV, I: corners */
function simplify(P,UV,I,want){const nv=P.length/3,cls=new Int32Array(nv),map=new Map();let nc=0;const cp=[];
 for(let i=0;i<nv;i++){const k=P[i*3].toFixed(5)+','+P[i*3+1].toFixed(5)+','+P[i*3+2].toFixed(5);let c=map.get(k);if(c===undefined){c=nc++;map.set(k,c);cp.push(P[i*3],P[i*3+1],P[i*3+2])}cls[i]=c}
 const nt=I.length/3,F=Int32Array.from(I),live=new Uint8Array(nt).fill(1),at=Array.from({length:nc},()=>new Set()),Q=new Float64Array(nc*10);let left=0;
 const nrm=(a,b,c)=>{const x=cp[b*3]-cp[a*3],y=cp[b*3+1]-cp[a*3+1],z=cp[b*3+2]-cp[a*3+2],u=cp[c*3]-cp[a*3],v=cp[c*3+1]-cp[a*3+1],w=cp[c*3+2]-cp[a*3+2];return[y*w-z*v,z*u-x*w,x*v-y*u]};
 const add=(c,x,y,z,d,w)=>{const q=c*10;Q[q]+=w*x*x;Q[q+1]+=w*x*y;Q[q+2]+=w*x*z;Q[q+3]+=w*x*d;Q[q+4]+=w*y*y;Q[q+5]+=w*y*z;Q[q+6]+=w*y*d;Q[q+7]+=w*z*z;Q[q+8]+=w*z*d;Q[q+9]+=w*d*d};
 const edges=new Map();for(let t=0;t<nt;t++){const a=cls[F[t*3]],b=cls[F[t*3+1]],c=cls[F[t*3+2]];if(a===b||b===c||a===c){live[t]=0;continue}left++;at[a].add(t);at[b].add(t);at[c].add(t);const n=nrm(a,b,c),l=Math.hypot(...n)||1e-12,[x,y,z]=n.map(v=>v/l),d=-(x*cp[a*3]+y*cp[a*3+1]+z*cp[a*3+2]);for(const k of[a,b,c])add(k,x,y,z,d,l);
  for(const[u,v]of[[a,b],[b,c],[c,a]]){const k=u<v?u*nc+v:v*nc+u,e=edges.get(k);if(e)e.n++;else edges.set(k,{n:1,u,v,x,y,z})}}
 /* open rims keep their line */
 for(const e of edges.values())if(e.n===1){const dx=cp[e.v*3]-cp[e.u*3],dy=cp[e.v*3+1]-cp[e.u*3+1],dz=cp[e.v*3+2]-cp[e.u*3+2],x=dy*e.z-dz*e.y,y=dz*e.x-dx*e.z,z=dx*e.y-dy*e.x,l=Math.hypot(x,y,z)||1e-12,d=-(x*cp[e.u*3]+y*cp[e.u*3+1]+z*cp[e.u*3+2])/l;for(const k of[e.u,e.v])add(k,x/l,y/l,z/l,d,l*4)}
 const size=Math.max(...[0,1,2].map(k=>{let a=1e9,b=-1e9;for(let i=k;i<cp.length;i+=3){a=Math.min(a,cp[i]);b=Math.max(b,cp[i])}return b-a}));
 const err=(u,v)=>{const x=cp[v*3],y=cp[v*3+1],z=cp[v*3+2];let s=0;for(const c of[u*10,v*10])s+=Q[c]*x*x+2*Q[c+1]*x*y+2*Q[c+2]*x*z+2*Q[c+3]*x+Q[c+4]*y*y+2*Q[c+5]*y*z+2*Q[c+6]*y+Q[c+7]*z*z+2*Q[c+8]*z+Q[c+9];return Math.max(0,s)};
 const wedge=c=>{const s=new Set();for(const t of at[c])for(let k=0;k<3;k++)if(cls[F[t*3+k]]===c)s.add(F[t*3+k]);return[...s]};
 /* where each corner point of u goes on v, and how far the picture slips */
 const moveMap=(u,v)=>{const wu=wedge(u),wv=wedge(v),m=new Map();let slip=0;for(const w of wu){let best=-1;for(const t of at[u]){let hu=-1,hv=-1;for(let k=0;k<3;k++){const f=F[t*3+k];if(f===w)hu=f;if(cls[f]===v)hv=f}if(hu>=0&&hv>=0){best=hv;break}}if(best<0){let d=1e9;for(const q of wv){const e=Math.hypot(UV[q*2]-UV[w*2],UV[q*2+1]-UV[w*2+1]);if(e<d){d=e;best=q}}slip+=d}m.set(w,best)}return{m,slip}};
 const heap=[],push=(c,u,v)=>{let i=heap.length;heap.push([c,u,v,ver[u],ver[v]]);while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},pop=()=>{const r=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let a=i*2+1;if(a>=heap.length)break;if(a+1<heap.length&&heap[a+1][0]<heap[a][0])a++;if(heap[i][0]<=heap[a][0])break;[heap[a],heap[i]]=[heap[i],heap[a]];i=a}}return r};
 const ver=new Int32Array(nc),dead=new Uint8Array(nc),cost=(u,v)=>{const l=Math.hypot(cp[u*3]-cp[v*3],cp[u*3+1]-cp[v*3+1],cp[u*3+2]-cp[v*3+2]),{slip}=moveMap(u,v);return err(u,v)+1e-7*size*size*l*l+Math.min(slip,1)*size*size*l*l*.6};
 const near=c=>{const s=new Set();for(const t of at[c])for(let k=0;k<3;k++)s.add(cls[F[t*3+k]]);s.delete(c);return s};
 const queue=(u,v)=>{const a=cost(u,v),b=cost(v,u);a<=b?push(a,u,v):push(b,v,u)};for(const e of edges.values())queue(e.u,e.v);
 let tries=0;while(left>want&&heap.length&&tries++<4e6){const[,u,v,vu,vv]=pop();if(dead[u]||dead[v]||ver[u]!==vu||ver[v]!==vv)continue;
  let bad=false;for(const t of at[u]){const c=[0,1,2].map(k=>cls[F[t*3+k]]);if(c.includes(v))continue;const n=nrm(...c),m=nrm(...c.map(q=>q===u?v:q)),l=Math.hypot(...n)*Math.hypot(...m);if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<.25*l){bad=true;break}}if(bad)continue;
  {/* two sheets must not be glued together */const a=near(u),b=near(v);let k=0;for(const q of a)if(b.has(q))k++;if(k>2)continue}
  const{m}=moveMap(u,v);for(const t of[...at[u]]){let has=false;for(let k=0;k<3;k++)if(cls[F[t*3+k]]===v)has=true;if(has){live[t]=0;left--;for(let k=0;k<3;k++)at[cls[F[t*3+k]]].delete(t)}else{for(let k=0;k<3;k++)if(cls[F[t*3+k]]===u)F[t*3+k]=m.get(F[t*3+k]);at[v].add(t)}}
  at[u].clear();dead[u]=1;for(let i=0;i<10;i++)Q[v*10+i]+=Q[u*10+i];ver[v]++;for(const q of near(v))queue(v,q)}
 const out=[];for(let t=0;t<nt;t++)if(live[t])out.push(F[t*3],F[t*3+1],F[t*3+2]);return out}
const SIZES={pos:[Float32Array,3],uv:[Float32Array,2],ji:[Uint8Array,4],jw:[Uint8Array,4]};
function lighten(m,want){const P=b2(m.pos,Float32Array),I=b2(m.idx,Uint16Array),UV=m.uv?b2(m.uv,Float32Array):new Float32Array(P.length/3*2),nv=P.length/3;const J=I.length/3>want?simplify(P,UV,I,want):[...I];
 const re=new Map(),keep=[];const K=J.map(i=>{let n=re.get(i);if(n===undefined){n=keep.length;re.set(i,n);keep.push(i)}return n});const pick=(s,T,n)=>{const a=b2(s,T),o=new T(keep.length*n);keep.forEach((i,j)=>{for(let k=0;k<n;k++)o[j*n+k]=a[i*n+k]});return s2(o)};
 for(const k in SIZES)if(typeof m[k]==='string')m[k]=pick(m[k],...SIZES[k]);if(m.nor){const n=Buffer.from(m.nor,'base64').length/nv;m.nor=pick(m.nor,n===12?Float32Array:Int16Array,3)}m.idx=s2(new Uint16Array(K));return[I.length/3,K.length/3]}
function shrink(uri,px,tmp){const m=/^data:image\/(\w+);base64,/.exec(uri);if(!m)return uri;const a=tmp+'.'+m[1],alpha=m[1]!=='jpeg'&&m[1]!=='jpg',o=tmp+'o.'+(alpha?'webp':'jpg');fs.writeFileSync(a,Buffer.from(uri.slice(m[0].length),'base64'));const r=spawnSync('ffmpeg',['-v','error','-y','-i',a,'-vf',`scale='min(${px},iw)':-1:flags=lanczos`,...(alpha?['-quality','82']:['-q:v','5']),o]);if(r.status){console.log('picture kept',tmp,String(r.stderr).slice(0,200));return uri}const b=fs.readFileSync(o);fs.rmSync(a);fs.rmSync(o);const s='data:image/'+(alpha?'webp':'jpeg')+';base64,'+b.toString('base64');return s.length<uri.length?s:uri}
const files=[];(function go(d){for(const f of fs.readdirSync(d,{withFileTypes:true}))f.isDirectory()?go(d+'/'+f.name):files.push(d+'/'+f.name)})(SRC);const pick=process.argv[2];const list=files.filter(f=>!pick||f.includes(pick));
if(isMainThread){const n=Math.min(8,list.length);const t0=Date.now();await Promise.all(Array.from({length:n},(_,i)=>new Promise(r=>new Worker(new URL(import.meta.url),{workerData:{i,n},argv:process.argv.slice(2)}).on('exit',r).on('error',e=>console.log(e)))));console.log('done in',((Date.now()-t0)/1000|0)+'s')}
else{globalThis.window=globalThis;for(let q=workerData.i;q<list.length;q+=workerData.n){const f=list[q];globalThis.MODELS={};(0,eval)(fs.readFileSync(f,'utf8'));const key=Object.keys(MODELS)[0],m=MODELS[key],n0=Buffer.from(m.idx,'base64').length/6;
 const big=m.bones?(key==='hero'?6500:/boss|king|general|first|mother|chandler|warden|flame/.test(key)?3800:n0>8000?2600:Math.max(900,n0*.42)):key==='altar'?4600:Math.max(180,n0*(n0>8000?.16:.24));
 const a=lighten(m,Math.round(big));for(const p of m.props||[]){lighten(p,Math.max(150,Math.round(Buffer.from(p.idx,'base64').length/6*.3)));if(p.map)p.map=shrink(p.map,256,path.join(os.tmpdir(),'lite'+q+'p'))}
 for(const k of Object.keys(m))if(typeof m[k]==='string'&&m[k].startsWith('data:image')&&k!=='map'&&k!=='emap'){delete m[k]}
 const px=key==='hero'?1024:m.bones||key==='altar'?512:256;for(const k of['map','emap'])if(m[k])m[k]=shrink(m[k],k==='emap'?256:px,path.join(os.tmpdir(),'lite'+q+k));
 const o=f.replace(SRC,OUT);fs.mkdirSync(path.dirname(o),{recursive:true});fs.writeFileSync(o,`(window.MODELS=window.MODELS||{}).${key}=${JSON.stringify(m)};\n`);console.log(path.basename(f),a.map(v=>v|0).join(' > '),(fs.statSync(f).size/1024|0)+' > '+(fs.statSync(o).size/1024|0)+' KB')}}
