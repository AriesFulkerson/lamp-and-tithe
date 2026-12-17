"""Pack a rigged Meshy GLB into a small script the game can load.
usage: python pack_rigged.py model.glb name out.js [Motion,Motion]   (needs Windows PowerShell for the texture)"""
import sys,json,struct,base64,subprocess,tempfile,os,array
src,name,out=sys.argv[1:4]
b=open(src,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
CT={5120:('b',1),5121:('B',1),5122:('h',2),5123:('H',2),5125:('I',4),5126:('f',4)};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];c,s=CT[a['componentType']];k=NC[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or s*k
    return [struct.unpack_from('<%d%s'%(k,c),B,o+q*st) for q in range(a['count'])]
flat=lambda r:[x for t in r for x in t]
e64=lambda t,xs:base64.b64encode(array.array(t,xs).tobytes()).decode()
q16=lambda x:max(-32767,min(32767,round(x*32767)))
p=j['meshes'][0]['primitives'][0];A=p['attributes'];sk=j['skins'][0];J=sk['joints'];N=j['nodes']
pos,nor,jo,we,ind=acc(A['POSITION']),acc(A['NORMAL']),acc(A['JOINTS_0']),acc(A['WEIGHTS_0']),flat(acc(p['indices']))
if name=='hero':
    import fix_cloak;pos,nor,jo,we=fix_cloak.fix(pos,nor,jo,we,ind,{N[i]['name'].replace('mixamorig:',''):q for q,i in enumerate(J)})
w=[]
for t in we:
    s=sum(t) or 1;r=[round(x/s*255) for x in t];r[r.index(max(r))]+=255-sum(r);w+=r
par={c:i for i,x in enumerate(N) for c in x.get('children',[])}
short=lambda i:N[i]['name'].replace('mixamorig:','')
bones=[[short(i),J.index(par[i]) if par.get(i) in J else -1,[round(x,5) for x in N[i].get('translation',[0,0,0])],[round(x,5) for x in N[i].get('rotation',[0,0,0,1])]] for i in J]
clips={}
drop=set(sys.argv[4].split(',')) if len(sys.argv)>4 else set()  # optional 4th argument: motions to leave out
for a in j['animations']:
    if a['name'] in drop:continue
    tr=[]
    for c in a['channels']:
        path=c['target']['path'];bi=J.index(c['target']['node']);s=a['samplers'][c['sampler']];v=acc(s['output']);T=[x[0] for x in acc(s['input'])]
        step=3 if T[-1]>5 else 1;keep=sorted(set(list(range(0,len(T),step))+[len(T)-1]));T=[round(T[i],4) for i in keep];v=[v[i] for i in keep]
        if path=='translation' and bones[bi][0]!='Hips':continue
        if path=='scale':continue
        rest=bones[bi][3 if path=='rotation' else 2]
        if all(max(abs(x-y) for x,y in zip(k,rest))<.002 for k in v):continue
        tr.append([bi,e64('h',map(q16,flat(v))) if path=='rotation' else [round(x,4) for x in flat(v)]])
    clips[a['name']]={'t':T,'tr':tr}
    h=[t[1] for t in tr if isinstance(t[1],list)]
    print(a['name'],'keys',len(T),'tracks',len(tr),'hips start/end',h and (h[0][:3],h[0][-3:]))
im=j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];v=j['bufferViews'][im['bufferView']];d=tempfile.mkdtemp();fi,fo=os.path.join(d,'i.png'),os.path.join(d,'o.jpg')
open(fi,'wb').write(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])
subprocess.run(['powershell','-NoProfile','-Command',f"Add-Type -AssemblyName System.Drawing;$i=[Drawing.Image]::FromFile('{fi}');$m=New-Object Drawing.Bitmap 1024,1024;$g=[Drawing.Graphics]::FromImage($m);$g.InterpolationMode='HighQualityBicubic';$g.PixelOffsetMode='HighQuality';$g.DrawImage($i,0,0,1024,1024);$c=[Drawing.Imaging.ImageCodecInfo]::GetImageEncoders()|?{{$_.MimeType -eq 'image/jpeg'}};$p=New-Object Drawing.Imaging.EncoderParameters 1;$p.Param[0]=New-Object Drawing.Imaging.EncoderParameter([Drawing.Imaging.Encoder]::Quality,[long]86);$m.Save('{fo}',$c,$p)"],check=True)
m=dict(pos=e64('f',flat(pos)),nor=e64('h',map(q16,flat(nor))),uv=e64('f',flat(acc(A['TEXCOORD_0']))),ji=e64('B',flat(jo)),jw=e64('B',w),idx=e64('H',ind),bones=bones,inv=e64('f',flat(acc(sk['inverseBindMatrices']))),clips=clips,map='data:image/jpeg;base64,'+base64.b64encode(open(fo,'rb').read()).decode())
open(out,'w').write('(window.MODELS=window.MODELS||{}).%s=%s;'%(name,json.dumps(m,separators=(',',':'))));print(os.path.getsize(out),'bytes')
