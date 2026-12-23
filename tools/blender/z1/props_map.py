# Ash Cloister map props: kiln tree bench well bed.  blender -b -P tools/shots/map1/props_map.py -- [draft] names
import sys; sys.path.insert(0, r'tools/blender')
import kit; from kit import *
STONE=((.40,.29,.27),(.24,.17,.17)); ASH=((.17,.135,.135),(.085,.065,.07))
def go(name, seed=7): start(name, zone=1, seed=seed); kit.PARTS.clear(); kit.RIG=None; kit.CLIPS.clear()
def stone(n='stone',k=1,**a): return mat(n,tuple(c*k for c in STONE[0]),tuple(c*k for c in STONE[1]),scale=3,bump=.5,edge=.55,dirt=.8,low=(.3,.27,.28),lowto=(0,.35),**a)
def ash(): return mat('ash',*ASH,scale=9,bump=.6)
def flat0():
    for o in list(PARTS): shape(o,lambda c:(c.x,c.y,max(c.z,0)))
def oven(): kiln(True)
def kiln(cold=False):
    # a domed brick oven with an arched mouth, iron bands, a stub chimney, embers and spilled ash. Front is -Y
    go('z1oven' if cold else 'z1kiln'); s=stone(); br=mat('brick',(.44,.2,.13),(.23,.1,.08),scale=5,bump=.6,edge=.55,dirt=.9,low=ASH[0],lowto=(0,.5)); ir=mat('iron',(.24,.2,.2),(.1,.08,.09),metal=True,edge=.7); dk=mat('soot',(.05,.035,.035),(.02,.015,.02),bump=.4,edge=0); hot=ash() if cold else glow('hot',(1,.4,.09),1.4)
    dome=lathe('dome',[(0,1.32),(.25,1.36),(1.0,1.36),(1.6,1.2),(2.1,.86),(2.42,.45),(2.5,.02)],br,56); place(dome,(0,.05,0),(0,0,0),(1.08,.95,1))
    mouth=join([box('m1',(1.0,1.5,.8),(0,-1.0,.75),dk,.02),cyl('m2',.5,.5,1.5,(0,-1.0,1.15),dk,(90,0,0),28,0)]); modify(mouth,'REMESH',mode='VOXEL',voxel_size=.04); mouth.data.materials.clear(); mouth.data.materials.append(dk); cut(dome,mouth)
    sculpt(dome,.03,5,'cells',seed=2); sculpt(dome,.03,2,seed=5)
    for i in range(6):  # courses of brick standing proud
        z=.28+i*.27; r=1.4-(0 if z<1.0 else (z-1.0)**2*.42); a0=.52 if z<1.7 else 0
        n=20
        for k in range(n):
            a=(k+(i%2)*.5)/n*TAU
            if abs(math.atan2(math.sin(a),math.cos(a)))<a0: continue
            q=box('b',(.36,.1,.2),(0,0,0),br if (k*7+i*3)%5 else s,.03); place(q,(math.sin(a)*r*1.08,.05-math.cos(a)*r*.95,z),(0,0,math.degrees(a)))
    for k in range(9):  # the arch of stones over the mouth
        a=-1.65+k*.4125; q=box('v',(.24,.3,.3),(0,0,0),s,.05); place(q,(0,0,.66)); place(q,(0,0,0),(0,math.degrees(a),0)); place(q,(0,-1.27,1.15))
    for k in(-1,1):
        for z in(.3,.62,.94): place(box('j',(.27,.34,.3),(0,0,0),s,.05),(k*.66,-1.27,z),(0,0,k*3))
    sl=box('sill',(1.75,.55,.2),(0,-1.4,.1),s,.05); sculpt(sl,.02,4)
    ch=lathe('ch',[(2.2,.36),(2.7,.33),(3.0,.32),(3.02,.42),(3.2,.42),(3.2,.27)],br,24,thick=.08); place(ch,(.1,.35,0),(0,3,0)); sculpt(ch,.025,5,'cells')
    co=blob('co',[((0,-.75,.42),(.42,.4,.14)),((.1,-.4,.48),(.36,.3,.16))],hot,.03,2); sculpt(co,.05,6,'cells')
    for i,(x,y,r) in enumerate(((-.2,-1.0,.1),(.15,-1.1,.12),(.3,-.8,.1),(-.05,-.85,.12))): rock('lump%d'%i,r,(x,y,.5),dk,i)
    torus('band',1.0,.035,(0,.05,1.98),ir,sides=40,tsides=6)
    blob('ash',[((0,-1.7,0),(.95,.4,.12)),((-1.2,-.8,0),(.5,.7,.14)),((1.25,-.7,0),(.5,.75,.16))],ash(),.04,4)
    for k,(x,y,r) in enumerate(((1.45,-1.1,.2),(-1.4,-1.2,.16),(1.2,-1.45,.12))): rock('r%d'%k,r,(x,y,r*.6),br,k+3)
    flat0(); finish(tris=2200 if cold else 3400,tex=512 if cold else 1024)
def tree():
    # the cloister's one tree, burned hollow, a few embers still in the bark
    go('z1tree',11); bk=mat('bark',(.17,.12,.12),(.07,.045,.055),scale=6,bump=.9,edge=.75,stretch=(1,1,.2),low=ASH[0],lowto=(0,.4)); hot=glow('hot',(1,.42,.1),1.0); rr=random.Random(8)
    trunk=[tube('t',[(0,0,-.05),(.08,.02,.8),(-.05,.05,1.7),(.12,0,2.5)],[.42,.31,.27,.2],bk,16,8)]
    for i in range(6): a=i*TAU/6+.3; trunk.append(tube('ro',[(0,0,.42),(math.cos(a)*.42,math.sin(a)*.42,.18),(math.cos(a)*(.85+.2*(i%2)),math.sin(a)*(.85+.2*(i%2)),.0)],[.2,.13,.03],bk,10,5))
    def limb(p,d,l,r,n):
        m=p+d*l*.5+V((rr.uniform(-.12,.12),rr.uniform(-.12,.12),.06)); e=p+d*l; trunk.append(tube('l',[p,m,e],[r,r*.75,r*.5 if n else .012],bk,9 if n>1 else 7,4))
        if n:
            for k in range(2 if n>1 else 3): q=V((d.x+rr.uniform(-.8,.8),d.y+rr.uniform(-.8,.8),d.z*.6+rr.uniform(.05,.6))).normalized(); limb(e,q,l*rr.uniform(.6,.8),r*.5,n-1)
    for a,z in((.2,2.3),(1.7,2.0),(3.0,2.4),(4.3,1.85),(5.3,2.45)): limb(V((.06,.02,z)),V((math.cos(a),math.sin(a),.75)).normalized(),1.0,.15,2)
    t=fuse(trunk,.026,smooth=1); sculpt(t,.035,5,'ridged',seed=3,stretch=(1,1,.2))
    for x,z0,z1 in((-.05,.5,1.25),(.12,.8,1.6),(-.17,1.2,1.7)): tube('cr',[(x,-.33,z0),(x+.05,-.3,(z0+z1)/2),(x-.02,-.27,z1)],[.012,.03,.008],hot,6,4)
    blob('ash',[((0,0,0),(.9,.8,.1)),((.5,-.3,0),(.6,.5,.1))],ash(),.04,4); flat0(); finish(tris=3000,tex=1024,cage=.03)
def bench():
    go('z1bench'); s=stone(); b=box('b',(2.3,.62,.17),(0,0,.66),s,.05); cut(b,rock('q',.24,(1.12,-.3,.78),s,4)); sculpt(b,.018,4,seed=1)
    for k in(-1,1): p=box('l',(.3,.52,.6),(k*.78,0,.3),s,.05); sculpt(p,.02,5,seed=k+3); box('f',(.42,.62,.12),(k*.78,0,.06),s,.04)
    w=mat('wax',(.7,.6,.42),(.5,.36,.2),scale=8,bump=.2); cyl('c',.07,.06,.13,(-.7,.08,.8),w,sides=12); drips('d',[(-.72,-.3,.73),(-.6,-.31,.73)],w,(.1,.25),.026)
    blob('ash',[((-.4,-.2,0),(.6,.3,.08)),((.6,.2,0),(.6,.3,.09))],ash(),.035,3); flat0(); finish(tris=800,tex=512)
def well():
    go('z1well'); s=stone(); ir=mat('iron',(.24,.2,.2),(.1,.08,.09),metal=True,edge=.7); wd=mat('wood',(.26,.15,.09),(.12,.07,.05),scale=5,bump=.7,stretch=(1,1,.15),edge=.5); dk=mat('soot',(.04,.03,.04),(.02,.015,.02),bump=.2,edge=0); g=glow('deep',(.35,.65,1),.7)
    for j in range(3):
        for i in range(12): a=(i+.5*(j%2))/12*TAU; q=box('b',(.52,.3,.27),(0,0,0),s,.05); sculpt(q,.02,5,seed=i+j*12); place(q,(math.sin(a)*.95,-math.cos(a)*.95,.15+j*.28),(0,0,math.degrees(a)))
    cyl('dark',.84,.84,.05,(0,0,.45),dk,sides=32); place(ball('gl',1,(0,0,0),g,3),(0,0,.47),(0,0,0),(.34,.34,.03))
    for k in(-1,1): p=tube('p',[(k*1.08,0,0),(k*1.05,.02,1.1),(k*1.0,0,2.1)],[.1,.085,.08],wd,10,5); sculpt(p,.015,9,'ridged',stretch=(1,1,.2))
    tube('bar',[(-1.15,0,1.95),(0,0,1.92),(1.15,0,1.97)],.075,wd,10,4); chain('c',[(.1,0,1.88),(.1,0,1.2)],ir,.1,.02)
    k=lathe('pail',[(.86,.16),(.9,.2),(1.18,.25),(1.2,.25)],ir,20,thick=.03); place(k,(.1,0,0),(0,4,0))
    blob('ash',[((-.7,-.8,0),(.6,.35,.1)),((.9,.6,0),(.5,.4,.12))],ash(),.035,3); flat0(); finish(tris=2600,tex=512)
def bed():
    # a stone-edged garden bed of ash, with the stalks of what grew there
    go('z1bed',5); s=stone(); st=mat('stalk',(.34,.27,.2),(.17,.12,.1),scale=8,bump=.5,edge=.5); a_=ash(); rr=random.Random(3); hot=glow('bud',(1,.62,.25),.9)
    for x0,x1,y,n in((-1.3,1.3,-.62,5),(-1.3,1.3,.62,5)):
        for i in range(n): q=box('e',((x1-x0)/n-.03,.24,.3),(x0+(i+.5)*(x1-x0)/n,y,.13+rr.uniform(-.03,.03)),s,.05,(rr.uniform(-4,4),rr.uniform(-4,4),rr.uniform(-4,4))); sculpt(q,.02,5,seed=i)
    for k in(-1,1):
        for y in(-.32,.3): q=box('e2',(.24,.56,.3),(k*1.36,y,.13),s,.05,(0,0,rr.uniform(-4,4))); sculpt(q,.02,5)
    e=blob('soil',[((-.7,0,.05),(.72,.6,.2)),((0,.05,.06),(.75,.6,.22)),((.7,0,.05),(.7,.58,.2))],a_,.04,3); sculpt(e,.04,5)
    for i in range(13):
        x=rr.uniform(-1.1,1.1); y=rr.uniform(-.4,.42); h=rr.uniform(.45,1.05); dx=rr.uniform(-.25,.25); dy=rr.uniform(-.2,.2)
        tube('s',[(x,y,.12),(x+dx*.3,y+dy*.3,h*.6),(x+dx,y+dy,h),(x+dx*1.9,y+dy*1.6-.03,h*.86)],[.03,.024,.018,.012],st,6,4)
        place(ball('hd',1,(0,0,0),hot if i==4 else st,2),(x+dx*1.9,y+dy*1.6-.03,h*.82),(rr.uniform(-20,20),0,0),(.05,.05,.075))
    flat0(); finish(tris=1500,tex=512)
A=dict(kiln=kiln,oven=oven,tree=tree,bench=bench,well=well,bed=bed)
a=sys.argv[sys.argv.index('--')+1:]; n=[x for x in a if x in A] or list(A)
for x in n:
    try: A[x]()
    except Exception:
        import traceback; traceback.print_exc(); print('FAILED',x)
