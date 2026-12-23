/* Turns a packed, rigged Meshy model (tools/pack_rigged.py) into a three.js body with named motions. */
function loadRig(T,m,h){
 const buf=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,A=(a,n,norm)=>new T.BufferAttribute(a,n,norm),fresh=!m._g,g=m._g||(m._g=new T.BufferGeometry());
 /* the shape and picture are made once per model and shared by every copy (each copy still gets its own bones) */
 if(fresh){g.setAttribute('position',A(new Float32Array(buf(m.pos)),3));g.setAttribute('normal',A(new Int16Array(buf(m.nor)),3,true));g.setAttribute('uv',A(new Float32Array(buf(m.uv)),2));
 g.setAttribute('skinIndex',A(new Uint8Array(buf(m.ji)),4));g.setAttribute('skinWeight',A(new Uint8Array(buf(m.jw)),4,true));g.setIndex(A(new Uint16Array(buf(m.idx)),1));g.computeBoundingBox()}
 const tex=m._t||(m._t=new T.TextureLoader().load(m.map));tex.encoding=T.sRGBEncoding;tex.flipY=false;tex.anisotropy=8;
 const mat=new T.MeshStandardMaterial({map:tex,roughness:.75,metalness:0});rigMaps(T,m,mat);const bones=m.bones.map(b=>{const o=new T.Bone();o.name=b[0];o.position.fromArray(b[2]);o.quaternion.fromArray(b[3]);return o}),root=new T.Group(),bone={};
 m.bones.forEach((b,i)=>{bone[b[0]]=bones[i];(b[1]<0?root:bones[b[1]]).add(bones[i])});
 const inv=new Float32Array(buf(m.inv)),skel=new T.Skeleton(bones,bones.map((_,i)=>new T.Matrix4().fromArray(inv,i*16))),skin=new T.SkinnedMesh(g,mat);
 skin.frustumCulled=false;skin.castShadow=skin.receiveShadow=true;root.add(skin);skin.bind(skel,new T.Matrix4());
 /* props cut from an earlier model (a bell, a book) ride on one bone; built once per model and shared */
 (m.props||[]).forEach(p=>{if(!p._g){const q=p._g=new T.BufferGeometry();q.setAttribute('position',A(new Float32Array(buf(p.pos)),3));q.setAttribute('normal',A(new Int16Array(buf(p.nor)),3,true));q.setAttribute('uv',A(new Float32Array(buf(p.uv)),2));q.setIndex(A(new Uint16Array(buf(p.idx)),1));const t=new T.TextureLoader().load(p.map);t.encoding=T.sRGBEncoding;t.flipY=false;t.anisotropy=8;p._m=new T.MeshStandardMaterial({map:t,roughness:.75,metalness:0})}
  const o=new T.Mesh(p._g,p._m);o.castShadow=true;o.frustumCulled=false;o.name='prop';(bone[p.b]||root).add(o)});root.scale.setScalar(h/(g.boundingBox.max.y-g.boundingBox.min.y));
 /* the game moves the body, so steady travel is taken out of every motion except a fall */
 /* the motions are built once per model and shared by every copy (rebuilding them stalled each spawn) */
 const mixer=new T.AnimationMixer(root),act={},fresh2=!m._c,clips=m._c||(m._c={});
 for(const[k,c]of Object.entries(m.clips)){if(!fresh2){act[k]=mixer.clipAction(clips[k]);continue}const L=c.t.length,tr=c.tr.map(([i,v])=>{if(Array.isArray(v)){v=v.slice();if(k!=='Dead')for(const a of[0,2]){const d=v[(L-1)*3+a]-v[a];for(let q=0;q<L;q++)v[q*3+a]-=d*q/(L-1)}return new T.VectorKeyframeTrack(m.bones[i][0]+'.position',c.t,v)}
  return new T.QuaternionKeyframeTrack(m.bones[i][0]+'.quaternion',c.t,Array.from(new Int16Array(buf(v)),x=>x/32767))});
  clips[k]=new T.AnimationClip(k,-1,tr);act[k]=mixer.clipAction(clips[k])}
 return{root,skin,mat,bone,bones,mixer,act,clips}}
/* models baked in Blender (tools/blender/kit.py) also bring nmap (dents and wrinkles) and emap (parts that glow by themselves) */
function rigMaps(T,m,mat){const L=(k,srgb)=>{const c='_'+k;if(!m[c]){const t=m[c]=new T.TextureLoader().load(m[k]);if(srgb)t.encoding=T.sRGBEncoding;t.flipY=false;t.anisotropy=4}return m[c]};
 if(m.nmap){mat.normalMap=L('nmap');mat.normalScale.set(1,-1)}if(m.emap){mat.emissiveMap=L('emap',true);mat.emissive.setRGB(1,1,1);mat.userData.glow=1}}
