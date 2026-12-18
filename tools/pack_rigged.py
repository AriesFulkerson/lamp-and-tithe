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
uv=acc(A['TEXCOORD_0'])
def tex(jj,BB):
    im=jj['images'][jj['textures'][jj['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];v=jj['bufferViews'][im['bufferView']];return BB[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
png=tex(j,B)
if os.environ.get('GRAFT'):  # GRAFT=static.glb: skin that unrigged mesh to this skeleton (nearest-vertex weights)
    import numpy as np
    g=open(os.environ['GRAFT'],'rb').read();gn=struct.unpack('<I',g[12:16])[0];gj=json.loads(g[20:20+gn]);gB=g[28+gn:]
    j0,B0=j,B;j,B=gj,gB;gp=gj['meshes'][0]['primitives'][0];GA=gp['attributes']
    P,Nn,U,I=acc(GA['POSITION']),acc(GA['NORMAL']),acc(GA['TEXCOORD_0']),flat(acc(gp['indices']));png=tex(gj,gB);j,B=j0,B0
    P=np.array(P);R=np.array(pos);lo,hi=P.min(0),P.max(0);sc=(R[:,1].max()-R[:,1].min())/(hi[1]-lo[1])
    P=(P-[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])*sc+[0,R[:,1].min(),0]
    D=np.concatenate([((P[a:a+500,None,:]-R[None])**2).sum(-1) for a in range(0,len(P),500)]);k=np.argsort(D,1)[:,:6];d=np.sqrt(np.take_along_axis(D,k,1));wt=1/(d+1e-4);JO=np.array(jo);WE=np.array(we)
    nj,nw=[],[]
    for r in range(len(P)):
        acc_={}
        for c in range(6):
            for q in range(4):acc_[JO[k[r,c],q]]=acc_.get(JO[k[r,c],q],0)+wt[r,c]*WE[k[r,c],q]
        top=sorted(acc_.items(),key=lambda x:-x[1])[:4];top+=[(0,0)]*(4-len(top));nj.append(tuple(int(a) for a,_ in top));nw.append(tuple(float(b) for _,b in top))
    pos,nor,uv,ind,jo,we=[tuple(x) for x in P.tolist()],Nn,U,I,nj,nw;print('grafted',len(pos),'verts, scale',round(sc,3))
if os.environ.get('ROBE'):  # ROBE=1: legs hidden under a robe, so leg bones hand their weight to the hips (no lopsided stepping)
    nm=[N[i]['name'] for i in J];hip=[q for q,x in enumerate(nm) if x.endswith('Hips')][0];leg=lambda q:any(t in nm[q] for t in ('Leg','Foot','Toe'))
    nj,nw=[],[]
    for a,b in zip(jo,we):
        acc_={}
        for q,x in zip(a,b):q=hip if leg(q) else q;acc_[q]=acc_.get(q,0)+x
        top=sorted(acc_.items(),key=lambda x:-x[1])[:4];top+=[(0,0)]*(4-len(top));nj.append(tuple(a for a,_ in top));nw.append(tuple(b for _,b in top))
    jo,we=nj,nw
if name=='hero' and os.environ.get('CUTCAPE'):  # CUTCAPE=1 only for the first Lamplighter, whose short cape sat under his sleeves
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
    ren={} if name=='hero' else {'Hit_Reaction':'Hit','Kneel_on_One_Knee_and_Stand':'Kneel','mage_soell_cast':'Cast','Charged_Ground_Slam':'Slam','Male_Head_Down_Charge':'Charge','Shouting_Angrily':'Roar'}  # short names the game uses (hero.js keeps the full names)
    clips[ren.get(a['name'],a['name'])]={'t':T,'tr':tr}
    h=[t[1] for t in tr if isinstance(t[1],list)]
    print(a['name'],'keys',len(T),'tracks',len(tr),'hips start/end',h and (h[0][:3],h[0][-3:]))
d=tempfile.mkdtemp();fi,fo=os.path.join(d,'i.png'),os.path.join(d,'o.jpg')
open(fi,'wb').write(png)
subprocess.run(['powershell','-NoProfile','-Command',f"Add-Type -AssemblyName System.Drawing;$i=[Drawing.Image]::FromFile('{fi}');$m=New-Object Drawing.Bitmap 1024,1024;$g=[Drawing.Graphics]::FromImage($m);$g.InterpolationMode='HighQualityBicubic';$g.PixelOffsetMode='HighQuality';$g.DrawImage($i,0,0,1024,1024);$c=[Drawing.Imaging.ImageCodecInfo]::GetImageEncoders()|?{{$_.MimeType -eq 'image/jpeg'}};$p=New-Object Drawing.Imaging.EncoderParameters 1;$p.Param[0]=New-Object Drawing.Imaging.EncoderParameter([Drawing.Imaging.Encoder]::Quality,[long]86);$m.Save('{fo}',$c,$p)"],check=True)
m=dict(pos=e64('f',flat(pos)),nor=e64('h',map(q16,flat(nor))),uv=e64('f',flat(uv)),ji=e64('B',flat(jo)),jw=e64('B',w),idx=e64('H',ind),bones=bones,inv=e64('f',flat(acc(sk['inverseBindMatrices']))),clips=clips,map='data:image/jpeg;base64,'+base64.b64encode(open(fo,'rb').read()).decode())
open(out,'w').write('(window.MODELS=window.MODELS||{}).%s=%s;'%(name,json.dumps(m,separators=(',',':'))));print(os.path.getsize(out),'bytes')
