import sys; sys.path.insert(0, r'tools/blender/z4')
from z4common import *
# one singer of the Ash Choir: a burnt moth in a choir ruff, mouth open on an ember. No skeleton: wings past |x|>.2 beat, robe hangs still
start('z4ashchoir', 4, 21)
ash = mat('ash', (.36,.34,.36), (.16,.15,.18), scale=5, bump=.5, bumpscale=36, edge=.7, dirt=.8)
char = mat('char', (.12,.085,.09), (.05,.035,.045), scale=6, bump=.6, bumpscale=40, stretch=(1,1,.3), edge=.8, low=(.30,.12,.05), lowto=(0,.35))
wingm = mat('wing', (.50,.45,.44), (.24,.19,.21), scale=4, bump=.35, bumpscale=24, edge=.6, dirt=.8)
ruff = mat('ruff', (.80,.77,.72), (.50,.46,.46), scale=6, bump=.2, edge=.4, dirt=.9, dirtcolor=(.10,.05,.05))
fur = mat('fur', (.60,.55,.52), (.30,.26,.27), scale=10, bump=.9, bumpscale=60, stretch=(1,1,.4), edge=.7)
em = glow('ember', (1.,.36,.08), 1.3); hot = glow('hot', (1.,.72,.30), 1.5)
# robe: a thin hanging bell, burnt at the hem
r = lathe('robe', [(1.02,.05),(.95,.13),(.80,.135),(.62,.17),(.42,.25),(.26,.30),(.10,.30)], char, 90, folds(.10, 9, .11, 4, .15)); sculpt(r,.02,7,'ridged',2)
paint(r, em, lambda c,n: c.z < .16+.05*math.sin(math.atan2(c.x,c.y)*7)+.03*math.sin(math.atan2(c.x,c.y)*17))
paint(r, em, lambda c,n: mnoise.noise(V((c.x*16,c.y*16,c.z*9)))>.42 and c.z<.6)
bd = blob('chest', [((0,.02,.98),(.15,.14,.16)),((0,.05,1.1),(.12,.12,.1)),((0,.10,.86),(.12,.12,.16))], fur, .014); sculpt(bd,.03,13,'ridged',3)
# the ruff: a wide pleated collar, the thing you see from above
vs=[];fs=[];N=132;K=5
for i in range(N):
    a=TAU*i/N; w=math.sin(a*22)
    for j in range(K+1):
        u=j/K; R=.10+.235*u*(1+.05*math.sin(a*5+1)); vs.append((math.sin(a)*R,-math.cos(a)*R*1.0-.0,1.13+.035*w*u**.6-.05*u-.035*math.cos(a)*u))
for i in range(N):
    for j in range(K): i2=(i+1)%N; fs.append((i*(K+1)+j,i2*(K+1)+j,i2*(K+1)+j+1,i*(K+1)+j+1))
rf=from_data('ruff',vs,fs,ruff); modify(rf,'SOLIDIFY',thickness=.014,offset=0)
paint(rf, em, lambda c,n: math.hypot(c.x,c.y)>.31 and mnoise.noise(V((c.x*6+3,c.y*6,1)))>.12)
# head, tipped back to sing
h = blob('head', [((0,-.01,1.30),(.125,.12,.135)),((0,-.09,1.27),(.09,.08,.09)),((0,.05,1.36),(.10,.10,.09))], ash, .009, 5)
dent(h,(0,-.175,1.25),.085,.085); 
for s in (1,-1): dent(h,(s*.055,-.13,1.345),.055,.04); dent(h,(s*.05,-.13,1.40),.05,-.02)
sculpt(h,.008,18)
mo = ball('mouth',(.047,.03,.062),(0,-.122,1.25),hot,3); li=torus('lips',.056,.013,(0,-.152,1.25),ash,(84,0,0),20,8); shape(li,lambda c:V((c.x,c.y,1.25+(c.z-1.25)*1.3)))
for s in (1,-1): e=ball('eye',(.028,.012,.016),(0,0,0),em,2); place(e,(s*.055,-.118,1.345),(0,s*22,0))
hc = lathe('hood', [(1.50,.01),(1.475,.07),(1.40,.135),(1.28,.158),(1.18,.15)], char, 48, folds(.03,7,.05,2,.4), gap=1.9, thick=.016); shape(hc,lambda c:V((c.x,c.y+.035+max(0,c.z-1.38)*.5,c.z))); sculpt(hc,.012,9)
# feathered antennae, burning at the tips
for s in (1,-1):
    P=[V((s*.05,-.06,1.43)),V((s*.10,-.16,1.58)),V((s*.15,-.20,1.70)),V((s*.17,-.13,1.80))]; tube('ant',P,[.013,.011,.009,.006],fur,7,6); C=catmull(P,8)
    for i in range(5,len(C)):
        q=C[i]; L=.085*(1-abs(i/len(C)-.55)*1.1)
        for k in (1,-1): tube('f',[q,q+V((k*L*.8,-.02,L*.35))],[.006,.002],fur,4,2,cap=False)
    ball('tip',.02,P[-1],em,2)
# arms folded in prayer, long sleeves
for s in (1,-1):
    a=tube('arm',[(s*.12,-.02,1.06),(s*.165,-.10,.94),(s*.10,-.20,.90),(s*.025,-.235,.98)],[.05,.05,.052,.03],char,14,7); sculpt(a,.012,12,'ridged')
    tube('hand',[(s*.022,-.235,.96),(s*.014,-.255,1.03),(s*.008,-.26,1.09)],[.022,.02,.006],ash,9,5)
# wings: ragged, burnt through, edges alight. Everything past x=.2 stays above z=.66
up=[(-4,.62),(12,.80),(28,1.0),(40,.90),(52,.62),(70,.30)]; lo=[(-34,.30),(-22,.52),(-12,.66),(4,.60),(20,.35)]
def burn(o,sd):
    def f(c,n):
        q=mnoise.noise(V((c.x*3.2+sd,c.z*3.2,sd)))+.5*mnoise.noise(V((c.x*8,c.z*8+sd,2))); return .29<q<.40
    paint(o,em,f); bm=bmesh.new(); bm.from_mesh(o.data)
    kill=[p for p in bm.faces if (lambda c:mnoise.noise(V((c.x*3.2+sd,c.z*3.2,sd)))+.5*mnoise.noise(V((c.x*8,c.z*8+sd,2))))(p.calc_center_median())>.40]
    bmesh.ops.delete(bm,geom=kill,context='FACES'); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context="VERTS")
    seen=set(); best=[]
    for v in bm.verts:
        if v in seen: continue
        isl=[v]; seen.add(v)
        for q in isl:
            for e in q.link_edges:
                w=e.other_vert(q)
                if w not in seen: seen.add(w); isl.append(w)
        best.append(isl)
    best.sort(key=len); bmesh.ops.delete(bm,geom=[v for i in best[:-1] for v in i],context="VERTS"); bm.to_mesh(o.data); bm.free()
for s in (1,-1):
    w=wing('up',up,wingm,1.0,.016,6,.03,n=64,k=36,wave=.05,seed=3); burn(w,4.2)
    v=wing('lo',lo,wingm,1.0,.016,5,.03,n=48,k=30,wave=.05,seed=5); burn(v,1.7)
    # eye spots that glow
    for o,(ex,ez,er) in ((w,(.62,.40,.10)),(v,(.42,-.02,.075))):
        paint(o,char,lambda c,n,ex=ex,ez=ez,er=er: math.hypot(c.x-ex,c.z-ez)<er); paint(o,hot,lambda c,n,ex=ex,ez=ez,er=er: math.hypot(c.x-ex,c.z-ez)<er*.45)
    for o,ry,yy,zz in ((w,-26,.10,1.02),(v,-14,.13,.93)):
        place(o,(0,0,0),(-24,0,ry*-1)); place(o,(.10,yy,zz)); 
        if s<0: o.data.transform(Matrix.Scale(-1,4,(1,0,0))); o.data.flip_normals()
fin(6500,768,384)
