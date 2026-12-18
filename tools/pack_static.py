"""Pack a still (unrigged) Meshy GLB, such as a lamp, into a small script the game can load with model3().
usage: python pack_static.py model.glb name out.js   (needs Windows PowerShell for the texture; TARGET=n env to cut to n triangles)"""
import sys,json,struct,base64,subprocess,tempfile,os,array
src,name,out=sys.argv[1:4]
b=open(src,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
CT={5121:('B',1),5123:('H',2),5125:('I',4),5126:('f',4)};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];c,s=CT[a['componentType']];k=NC[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or s*k
    return [x for q in range(a['count']) for x in struct.unpack_from('<%d%s'%(k,c),B,o+q*st)]
assert len(j['meshes'])==1 and len(j['meshes'][0]['primitives'])==1,'expected one mesh'
p=j['meshes'][0]['primitives'][0];A=p['attributes'];pos=acc(A['POSITION']);idx=acc(p['indices'])
if os.environ.get('TARGET'):  # TARGET=400: fewer triangles for pieces drawn many times (floor tiles, walls); see simplify.py
    sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from simplify import simplify,relight;idx=simplify(pos,idx,int(os.environ['TARGET']))
    pos,uv,nor,idx=relight(pos,acc(A['TEXCOORD_0']),idx)  # keep only the points still used, and light them from the new triangles
else:uv,nor=acc(A['TEXCOORD_0']),acc(A['NORMAL'])
if os.environ.get('ROT'):  # ROT=-x,z,y: new x,y,z taken from the old axes (signs allowed), e.g. to lay a model drawn upright flat; normals turn the same way
    ax=[(t[-1],-1 if t[0]=='-' else 1) for t in os.environ['ROT'].split(',')];ix={'x':0,'y':1,'z':2}
    turn=lambda v:[c for q in range(0,len(v),3) for c in (sg*v[q+ix[a]] for a,sg in ax)];pos,nor=turn(pos),turn(nor)
    if (ax[0][1]*ax[1][1]*ax[2][1])*(1 if [ix[a] for a,_ in ax] in ([0,1,2],[1,2,0],[2,0,1]) else -1)<0:idx=[i for t in range(0,len(idx),3) for i in (idx[t],idx[t+2],idx[t+1])]  # a mirror flips the triangles' winding
if os.environ.get('FIT'):  # FIT=1: centre the model and scale its longest side to 1 (the game's shader bends assume a 1-unit box)
    lo=[min(pos[k::3]) for k in range(3)];hi=[max(pos[k::3]) for k in range(3)];f=float(os.environ['FIT'])/max(h-l for h,l in zip(hi,lo));c=[(h+l)/2 for h,l in zip(hi,lo)]
    pos=[(v-c[q%3])*f for q,v in enumerate(pos)]
assert len(pos)//3<65536,'too many points for 16-bit indices'
e64=lambda t,xs:base64.b64encode(array.array(t,xs).tobytes()).decode()
im=j['images'][j['textures'][j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];v=j['bufferViews'][im['bufferView']];d=tempfile.mkdtemp();fi,fo=os.path.join(d,'i.png'),os.path.join(d,'o.jpg')
open(fi,'wb').write(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])
subprocess.run(['powershell','-NoProfile','-Command',f"Add-Type -AssemblyName System.Drawing;$i=[Drawing.Image]::FromFile('{fi}');$m=New-Object Drawing.Bitmap 1024,1024;$g=[Drawing.Graphics]::FromImage($m);$g.InterpolationMode='HighQualityBicubic';$g.PixelOffsetMode='HighQuality';$g.DrawImage($i,0,0,1024,1024);$c=[Drawing.Imaging.ImageCodecInfo]::GetImageEncoders()|?{{$_.MimeType -eq 'image/jpeg'}};$p=New-Object Drawing.Imaging.EncoderParameters 1;$p.Param[0]=New-Object Drawing.Imaging.EncoderParameter([Drawing.Imaging.Encoder]::Quality,[long]86);$m.Save('{fo}',$c,$p)"],check=True)
s="(window.MODELS=window.MODELS||{}).%s={pos:'%s',uv:'%s',nor:'%s',idx:'%s',map:'data:image/jpeg;base64,%s'};"%(name,e64('f',pos),e64('f',uv),e64('f',nor),e64('H',idx),base64.b64encode(open(fo,'rb').read()).decode())
open(out,'w').write(s);ys=pos[1::3];print(name,len(idx)//3,'triangles, height %.2f-%.2f,'%(min(ys),max(ys)),os.path.getsize(out),'bytes')
