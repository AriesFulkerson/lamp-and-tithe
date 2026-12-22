# Ash Cloister props. blender -b -P props.py -- [draft] urn niche saint ...   (no names = all)
import sys; sys.path.insert(0, r'tools/blender')
import kit; from kit import *
STONE=((.40,.29,.27),(.24,.17,.17)); CLAY=((.42,.19,.11),(.2,.09,.06)); ASH=((.17,.135,.135),(.085,.065,.07))
def go(name, seed=7):
    start(name, zone=1, seed=seed); kit.PARTS.clear(); kit.RIG=None; kit.CLIPS.clear()
def stone(n='stone', k=1, **a): return mat(n, tuple(c*k for c in STONE[0]), tuple(c*k for c in STONE[1]), scale=3, bump=.5, edge=.55, dirt=.8, low=(.3,.27,.28), lowto=(0,.35), **a)
def urnprof(h=1, r=.36):   # (z, r)
    return [(0,r*.02),(0,r*.55),(.05*h,r*.58),(.12*h,r*.5),(.3*h,r*.88),(.52*h,r),(.7*h,r*.8),(.8*h,r*.5),(.86*h,r*.52),(.9*h,r*.64)]
def one_urn(n, at=(0,0,0), h=1, r=.36, clay=None, wax=None, band=None, tilt=(0,0,0), lid=True, seed=0):
    o=[lathe(n, urnprof(h,r), clay, 28)]
    o.append(torus(n+'b', r*.985, r*.05, (0,0,.52*h), band, sides=28, tsides=6)); o.append(torus(n+'b2', r*.9, r*.035, (0,0,.62*h), band, sides=28, tsides=6))
    if lid:
        o.append(lathe(n+'l', [(.89*h,r*.7),(.93*h,r*.68),(.98*h,r*.4),(1.0*h,r*.14),(1.05*h,r*.2),(1.1*h,r*.02)], clay, 24))
        rr=random.Random(seed); sp=[(math.sin(a)*r*.68, -math.cos(a)*r*.68, .87*h) for a in [rr.random()*TAU for _ in range(6)]]
        o.append(torus(n+'w', r*.63, r*.1, (0,0,.89*h), wax, sides=24, tsides=8)); o.append(drips(n+'d', sp, wax, (.08*h,.3*h), r*.07, seed))
    for q in o: place(q, at, tilt)
    return o
def pots():
    return mat('clay',*CLAY,scale=4,bump=.4,edge=.5,dirt=.7,low=ASH[0],lowto=(0,.35)), mat('wax',(.7,.6,.42),(.5,.36,.2),scale=8,bump=.2), mat('band',(.5,.33,.12),(.25,.15,.06),metal=True,edge=.6)

def urn():
    go('z1urn'); c,w,b=pots(); o=one_urn('u',(0,0,0),1,.38,c,w,b,seed=3); sculpt(o[0],.012,5); ashm=mat('ash',*ASH,scale=9,bump=.6)
    a=blob('ash',[((0,0,-.02),(.33,.31,.07)),((.17,.12,-.01),(.2,.16,.06))],ashm,.03,3); finish(tris=950,tex=512)
def shards():
    go('z1shards'); c,w,b=pots(); ashm=mat('ash',*ASH,scale=9,bump=.6); blob('ash',[((0,0,0),(.42,.36,.12)),((.22,.12,0),(.25,.2,.09)),((-.2,-.14,0),(.24,.2,.07))],ashm,.025,3)
    base=lathe('base',[(0,.01),(0,.2),(.05,.21),(.1,.18),(.24,.3),(.36,.35)],c,26,fn=lambda r,z,a,s:(r,z-(abs(math.sin(a*2.5+1))+.4*abs(math.sin(a*7)))*.16*max(0,s-.55)/.45),thick=.03)
    for i in range(6):
        a=i*1.05+.4; d=.34+.12*(i%3); p=lathe('s%d'%i,[(.0,.3),(.12,.36),(.24,.34)],c,6,gap=TAU-.75,thick=.03); place(p,(0,.33,-.12)); c0=sum((v.co for v in p.data.vertices),V())/len(p.data.vertices); place(p,-c0); place(p,(0,0,0),(80+i*9,i*13,i*67),.85); z0=min(v.co.z for v in p.data.vertices); place(p,(math.cos(a)*d*1.25,math.sin(a)*d*1.1,-z0-.01))
    l=one_urn('l',(0,0,0),1,.36,c,w,b)
    for q in l[:3]: drop(q)
    for q in l[3:]: place(q,(0,0,-.95)); place(q,(-.36,-.24,.12),(48,0,-40))
    finish(tris=900,tex=512)
def niche():
    # a freestanding wall of niches, three wide and two high, one collapsed corner, urns and candle stubs inside
    go('z1niche'); s=stone(); d=stone('deep',.5); c,w,b=pots(); g=glow('fl',(1,.55,.18),1.2); d['_g']=[.15,.055,.02]; c['_g']=[.34,.115,.045]; w['_g']=[.12,.075,.03]; b['_g']=[.12,.07,.02]
    W=3.3; H=2.5
    wall=box('wall',(W,.62,H),(0,.05,H/2),s,.04); 
    for i in range(3):
        for j in range(2):
            x=(i-1)*1.03; z=.42+j*1.02
            k=join([box('c',(.78,.62,.5),(x,-.16,z+.25),d,.02),cyl('c2',.39,.39,.62,(x,-.16,z+.5),d,(90,0,0),24,0)]); modify(k,'REMESH',mode='VOXEL',voxel_size=.03); k.data.materials.clear(); k.data.materials.append(d); cut(wall,k)
    # broken top right corner
    for (x,y,z,r) in ((1.7,0,2.62,.62),(1.15,0,2.75,.42),(1.85,0,2.0,.35)): cut(wall,rock('q',r,(x,y,z),s,int(x*9)))
    fuse([wall],.032,smooth=1); sculpt(wall,.018,4,seed=2); sculpt(wall,.02,2.2,'ridged',seed=5)
    paint(wall,d,lambda c_,n: c_.y>-.24 and c_.y<.2 and abs(n.y)<1.1 and any(abs(c_.x-(i-1)*1.03)<.41 and .4<c_.z-j*1.02<1.34 for i in range(3) for j in range(2)))
    box('plinth',(W+.3,.95,.26),(0,.02,.12),s,.06); fuse([kit.PARTS[-1]],.035,smooth=1); sculpt(kit.PARTS[-1],.03,3,seed=4)
    box('cor',(1.9,.86,.2),(-.72,.02,H+.05),s,.05,(0,1.5,0)); fuse([kit.PARTS[-1]],.03,smooth=1); sculpt(kit.PARTS[-1],.03,4,seed=6)
    for i in range(3): p=tube('arch%d'%i,[((i-1)*1.03+math.sin(a)*.44,-.29,.92+1.02+math.cos(a)*.44-.0) for a in [-1.5+k*.375 for k in range(9)]],.05,s,8,3) if i<2 else None
    for i in range(3): tube('archb%d'%i,[((i-1)*1.03+math.sin(a)*.44,-.29,.92+math.cos(a)*.44) for a in [-1.5+k*.375 for k in range(9)]],.05,s,8,3)
    rr=random.Random(4)
    for i in range(3):
        for j in range(2):
            if (i,j) in ((2,1),): continue
            x=(i-1)*1.03; z=.42+j*1.02
            if (i,j)==(1,0):   # candles instead of an urn
                for q,(dx,h) in enumerate(((-.18,.3),(.02,.44),(.2,.2))):
                    cyl('cn',.075,.065,h,(x+dx,-.1,z+h/2),w,sides=12); place(ball('f',1,(0,0,0),g,2),(x+dx,-.1,z+h+.1),(0,0,0),(.045,.045,.1))
                drips('dr',[(x-.18,-.18,z+.02),(x+.03,-.26,z+.02),(x+.2,-.2,z+.02)],w,(.15,.38),.035,3); continue
            one_urn('u%d%d'%(i,j),(x+rr.uniform(-.06,.06),-.1,z),.72,.27,c,w,b,seed=i*3+j)
    drips('dw',[(-1.5,-.33,2.45),(-1.35,-.36,2.45),(-1.1,-.36,2.45),(-.4,-.36,2.44),(-.3,-.36,2.44)],w,(.2,.6),.035,7)
    for k,(x,y,r) in enumerate(((1.6,-.55,.2),(1.85,-.3,.27),(1.25,-.6,.13),(1.95,.35,.22),(-1.8,-.45,.12))): rock('r%d'%k,r,(x,y,r*.6),s,k+3)
    ashm=mat('ash',*ASH,scale=9,bump=.6); blob('ash',[((-1.1,-.5,0),(.6,.3,.12)),((.2,-.52,0),(.7,.26,.1)),((1.5,-.4,0),(.5,.4,.14))],ashm,.035,4)
    finish(tris=3600,tex=1024 if not DRAFT else 512,cage=.02)
def saint():
    # a fallen saint, lying on its back, broken at the waist, holding a dead lamp to its chest. Head to -X
    go('z1saint'); s=stone(); g=mat('gild',(.55,.36,.12),(.3,.18,.07),metal=True,edge=.5); ashm=mat('ash',*ASH,scale=9,bump=.6)
    # modeled lying down: long axis X, up is Z
    f=folds(.05,12,.0,3,.1)
    rob=lathe('robe',[(0,.30),(.5,.36),(1.1,.42),(1.7,.52),(1.9,.55),(1.92,.02)],s,72,fn=lambda r,z,a,q:(f(r,z,a,min(q,.93))[0] if q<.95 else r,z)); place(rob,(0,0,0),(0,90,0)); place(rob,(.25,.05,.36),(0,4,-7),(1,1,.82))
    torso=blob('torso',[((-.35,0,.42),(.42,.42,.3)),((-.75,0,.46),(.3,.5,.3)),((0,.0,.38),(.3,.36,.28)),((-.98,0,.46),(.16,.2,.18))],s,.03,6)
    arms=[tube('a%d'%k,[(-.8,k*.45,.5),(-.4,k*.52,.62),(-.3,k*.2,.82)],[.15,.14,.1],s) for k in(-1,1)]
    hands=[blob('h%d'%k,[((-.32,k*.13,.86),(.13,.08,.07)),((-.42,k*.05,.9),(.1,.05,.05))],s,.02,3) for k in(-1,1)]
    fuse([torso,*arms,*hands],.024,smooth=2); sculpt(torso,.05,3,'ridged',seed=3,stretch=(.5,2,1)); 
    lamp=[cyl('lb',.17,.13,.1,(-.38,0,.9),g,sides=16),cyl('lc',.11,.11,.26,(-.38,0,1.06),g,sides=8),lathe('lt',[(1.18,.16),(1.24,.15),(1.36,.02)],g,16),torus('lr',.07,.018,(-.38,0,1.42),g,(90,0,0),16,6)]; place(lamp[2],(-.38,0,0))
    # head, rolled away, with a hood and closed eyes, a broken halo ring behind it
    hd=blob('head',[((0,0,.33),(.25,.28,.3)),((0,-.1,.2),(.17,.18,.17)),((0,.1,.38),(.3,.28,.32))],s,.018,5)
    dent(hd,(-.1,-.36,.36),.11,.06); dent(hd,(.1,-.36,.36),.11,.06); dent(hd,(0,-.38,.27),.07,-.07); dent(hd,(0,-.36,.13),.08,.03)
    hood=lathe('hood',[(.02,.36),(.3,.37),(.55,.3),(.7,.12),(.74,.01)],s,40,gap=1.7,thick=.07); place(hood,(0,.03,0))
    for q in (hd,hood): place(q,(0,0,-.05),(28,-38,0)); place(q,(-1.72,-.42,.1),(0,0,38),1.15)
    h=torus('halo',.5,.05,(0,0,0),g,(0,0,0),40,8); cut(h,box('hc',(.6,.5,.5),(.42,.3,0),g,0)); place(h,(-1.35,.35,.1),(12,-18,0))
    for i in range(7):
        a=i*.62+2.2; place(tube('ray%d'%i,[(math.cos(a)*.52,math.sin(a)*.52,0),(math.cos(a)*.75,math.sin(a)*.75,0)],[.035,.012],g,6,2),(-1.35,.35,.1),(12,-18,0))
    for k,(x,y,r) in enumerate(((.12,-.55,.2),(.3,.6,.24),(-1.25,-.62,.14),(1.0,-.72,.13),(2.4,.25,.2),(.05,.42,.15))): rock('r%d'%k,r,(x,y,r*.55),s,k+2)
    blob('ash',[((.1,-.4,0),(.8,.4,.13)),((-.9,.45,0),(.8,.35,.14)),((1.5,.45,0),(.8,.3,.16)),((-1.7,-.5,0),(.55,.45,.1))],ashm,.04,4)
    finish(tris=3200,tex=1024 if not DRAFT else 512,cage=.025)
def arch():
    # a broken arch: two piers, one still carrying a third of the span, the keystone hanging on
    go('z1arch'); s=stone(); d=stone('b',.75); W=1.75
    for k,h in((-1,2.6),(1,1.7)):
        ps=[box('base',(.95,.95,.3),(k*W,0,.15),s,.05),box('b2',(.76,.76,.18),(k*W,0,.38),s,.04)]; n=int(h/.42)
        for i in range(n): ps.append(box('c%d'%i,(.62+.03*(i%2),.6+.04*((i+1)%2),.4),(k*W+random.uniform(-.02,.02),random.uniform(-.02,.02),.66+i*.42),s,.05,(0,0,random.uniform(-4,4))))
        if k<0: ps.append(box('cap',(.9,.82,.2),(k*W,0,.62+n*.42),s,.05))
        o=fuse(ps,.03,smooth=1); sculpt(o,.022,4,seed=k+3); sculpt(o,.03,2,'ridged',seed=k+6)
        if k>0: cut(o,rock('q',.55,(W+.25,-.15,2.35),s,5)); 
    R=W; top=.62+6*.42+.12
    for i in range(6):
        a=pi-(i+.5)*.235; p=box('v%d'%i,(.5,.62+(.06 if i%2 else 0),.40),(0,0,0),s if i%2 else d,.045); place(p,(0,0,0),(0,-math.degrees(a),0)); place(p,(math.cos(a)*R,random.uniform(-.03,.03),top+math.sin(a)*R*.8)); sculpt(p,.02,4,seed=i)
    # ivy of wax runs and hanging chain with a dead lantern
    w=mat('wax',(.62,.53,.38),(.4,.3,.18),scale=8,bump=.2); ir=mat('iron',(.16,.14,.15),(.08,.07,.08),metal=True,edge=.5); br=mat('brass',(.5,.33,.12),(.25,.15,.06),metal=True)
    drips('dr',[(-1.95+.13*i,-.42,2.95+.02*(i%3)) for i in range(7)],w,(.2,.75),.035,2)
    e=(-.35,0,top+1.18); chain('ch',[e,(e[0],0,e[2]-.5),(e[0]+.02,0,e[2]-.95)],ir,.12,.022)
    z=e[2]-1.35; cyl('l1',.16,.18,.07,(e[0],0,z),br,sides=8); cyl('l2',.12,.12,.3,(e[0],0,z+.17),br,sides=6); lathe('l3',[(z+.32,.19),(z+.38,.16),(z+.5,.03)],br,12); place(kit.PARTS[-1],(e[0],0,0))
    for k,(x,y,r) in enumerate(((1.0,-.45,.3),(.6,.4,.24),(1.3,.62,.2),(.25,-.3,.15),(2.3,-.55,.18),(-1.2,.5,.14),(-.2,.55,.18))): q=box('f%d'%k,(r*1.5,r*1.3,r*1.1),(x,y,r*.5),s if k%2 else d,.04,(k*23,k*17,k*41)); sculpt(q,.02,4,seed=k)
    finish(tris=3200,tex=1024 if not DRAFT else 512,cage=.02)
def drift():
    # a low drift of ash with things in it: a hand of bone, a lantern, candle stubs
    go('z1drift'); a=mat('ash',(.21,.17,.175),(.11,.085,.095),scale=5,bump=.8,bumpscale=18,edge=.2,low=(.07,.035,.035),lowto=(0,.13)); w=mat('wax',(.7,.6,.42),(.5,.36,.2),scale=8,bump=.2); bn=mat('bone',(.6,.52,.4),(.35,.27,.19),scale=8); br=mat('brass',(.5,.33,.12),(.25,.15,.06),metal=True)
    o=blob('d',[((0,0,-.05),(1.0,.62,.3)),((.6,.2,-.05),(.75,.45,.2)),((-.7,-.15,-.06),(.7,.42,.2)),((.1,-.45,-.05),(.6,.35,.13)),((-.2,.4,-.05),(.6,.4,.16))],a,.035,8); sculpt(o,.05,3,'ridged',seed=2,stretch=(.6,1.6,1)); shape(o,lambda c:(c.x,c.y,max(c.z,-.02)))
    for i in range(5):
        x=.38+i*.055; tube('f%d'%i,[(x,-.12,.14),(x+.015*(i-2),-.16,.33+.03*(2-abs(i-2))),(x+.02*(i-2),-.27,.42+.03*(2-abs(i-2)))],[.026,.022,.014],bn,7,4)
    tube('wr',[(.5,-.05,.02),(.49,-.11,.17)],[.05,.06],bn,8,3)
    for x,y,h in((-.5,-.12,.34),(-.62,-.22,.24),(-.4,-.25,.2)): cyl('c',.055,.05,h,(x,y,.08+h/2),w,sides=10); tube('wk',[(x,y,.08+h),(x+.01,y,.13+h)],.008,bn,5,2)
    L=[cyl('l1',.16,.16,.06,(0,0,0),br,sides=10),torus('l2',.13,.02,(0,0,.3),br,sides=12,tsides=6),lathe('l3',[(.3,.17),(.36,.14),(.46,.03)],br,12)]+[tube('b%d'%i,[(math.cos(i*1.57)*.13,math.sin(i*1.57)*.13,0),(math.cos(i*1.57)*.13,math.sin(i*1.57)*.13,.3)],.014,br,6,2) for i in range(4)]
    for q in L: place(q,(-.02,.12,.2),(38,-24,0),1.05)
    finish(tris=1500,tex=512)
def vent():
    # a round iron grate set in cracked paving, fire asleep underneath
    go('z1vent'); s=stone(); ir=mat('iron',(.13,.11,.12),(.06,.05,.06),scale=6,metal=True,edge=.7); g=glow('hot',(1,.3,.06),.5); ashm=mat('ash',*ASH,scale=9,bump=.6)
    cyl('pit',.62,.62,.04,(0,0,.02),g,sides=36)
    kit.PARTS[-1]; 
    for i in range(11):
        a=i*TAU/11+random.uniform(-.05,.05); b=box('p%d'%i,(.42,.36,.15),(0,0,0),s,.04,(random.uniform(-6,6),random.uniform(-6,6),0)); sculpt(b,.03,4,seed=i); place(b,(.84+random.uniform(-.02,.05),0,.07)); place(b,(0,0,0),(0,0,math.degrees(a)))
    torus('rim',.63,.05,(0,0,.12),ir,sides=36,tsides=8)
    for i in range(5): x=(i-2)*.23; L=math.sqrt(.62**2-x*x); tube('g%d'%i,[(x,-L,.13),(x+.02,0,.17),(x,L,.13)],.032,ir,7,3)
    for y in(-.28,.05,.33): L=math.sqrt(.62**2-y*y); tube('h',[(-L,y,.12),(0,y,.145),(L,y,.12)],.026,ir,7,3)
    blob('ash',[((.7,.62,0),(.38,.26,.13)),((-.85,-.3,0),(.25,.36,.12)),((.3,-.95,0),(.4,.18,.1))],ashm,.035,3)
    finish(tris=1500,tex=512)
def censer():
    # the frame of the great censer: three bent iron legs, a crown of candles, a hook. The bowl is its own model so it can swing
    go('z1censer'); ir=mat('iron',(.11,.085,.095),(.045,.035,.045),scale=6,metal=True,edge=.7); br=mat('brass',(.6,.38,.13),(.32,.19,.07),metal=True,edge=.6); w=mat('wax',(.7,.6,.42),(.5,.36,.2),scale=8,bump=.2); g=glow('fl',(1,.55,.18),1.2); s=stone()
    for i in range(3):
        a=i*TAU/3+pi/2; c,q=math.cos(a),math.sin(a); f=lambda r,z:(c*r,q*r,z)
        tube('leg%d'%i,[f(1.25,.12),f(1.32,.9),f(1.05,2.0),f(.5,2.85),f(.1,3.05)],[.1,.075,.085,.08,.07],ir,10,6)
        tube('curl%d'%i,[f(1.05,2.0),f(1.35,2.25),f(1.5,2.0),f(1.35,1.85)],[.05,.045,.04,.02],br,8,5)
        p=[box('ft',(.55,.55,.24),f(1.27,.12),s,.05,(0,0,math.degrees(a)))]; sculpt(p[0],.03,4,seed=i)
        torus('kn%d'%i,.1,.045,f(1.3,.75),br,(0,0,0),14,7)
        cyl('cd%d'%i,.07,.06,.3,f(1.5,2.38),w,sides=10); place(ball('fl%d'%i,1,(0,0,0),g,2),f(1.5,2.63),(0,0,0),(.05,.05,.11)); cyl('dish%d'%i,.05,.14,.06,f(1.5,2.22),br,sides=14)
        drips('dr%d'%i,[f(1.45,2.24),f(1.58,2.24)],w,(.12,.35),.028,i+2)
    ball('top',.17,(0,0,3.08),br,3); lathe('spire',[(3.15,.12),(3.3,.07),(3.4,.1),(3.7,.01)],br,14); torus('hook',.1,.03,(0,0,2.84),ir,(90,0,0),16,7); torus('ringb',1.14,.03,(0,0,1.72),br,sides=40,tsides=7)
    finish(tris=2600,tex=512)
def bowl():
    # hanging bowl of the censer, origin at the bottom; pierced with glowing slots
    go('z1bowl'); br=mat('brass',(.62,.4,.14),(.34,.2,.07),scale=6,metal=True,edge=.6); ir=mat('iron',(.2,.16,.17),(.09,.07,.08),metal=True,edge=.6); g=glow('hot',(1,.4,.09),1.25)
    b=lathe('b',[(0,.02),(.03,.12),(.1,.14),(.16,.1),(.24,.3),(.42,.46),(.6,.5),(.66,.55),(.7,.54)],br,48); ball('coal',1,(0,0,0),g,3); place(kit.PARTS[-1],(0,0,.62),(0,0,0),(.46,.46,.2)); sculpt(kit.PARTS[-1],.06,5,'cells')
    lathe('lid',[(1.0,.5),(1.05,.5),(1.18,.4),(1.34,.18),(1.42,.1),(1.5,.14),(1.6,.02)],br,40)
    for i in range(8): a=i*TAU/8; tube('p%d'%i,[(math.cos(a)*.52,math.sin(a)*.52,.66),(math.cos(a)*.55,math.sin(a)*.55,.85),(math.cos(a)*.47,math.sin(a)*.47,1.03)],.03,br,7,3)
    for i in range(10): a=i*TAU/10+.2; q=ball('s%d'%i,1,(0,0,0),g,2); place(q,(0,-.415,.42),(-32,0,0),(.05,.028,.1)); place(q,(0,0,0),(0,0,math.degrees(a)))
    for i in range(3): a=i*TAU/3+pi/2; chain('c%d'%i,[(math.cos(a)*.5,math.sin(a)*.5,1.05),(math.cos(a)*.3,math.sin(a)*.3,1.6),(0,0,2.1)],ir,.11,.02)
    finish(tris=2400,tex=512)
def note():
    # Wren's stone: a leaning slab with scratches, a tiny drawn bird, one lit candle stub
    go('z1note'); s=stone('st',1.15); ink=mat('cut',(.85,.74,.6),(.7,.56,.42),scale=9,bump=0); w=mat('wax',(.75,.65,.46),(.5,.36,.2),scale=8,bump=.2); g=glow('fl',(1,.6,.22),1.3); ashm=mat('ash',*ASH,scale=9,bump=.6)
    b=box('b',(1.0,.26,1.35),(0,0,.66),s,.07); fuse([b],.03,smooth=1); cut(b,rock('q',.38,(.55,0,1.42),s,4)); cut(b,rock('q2',.2,(-.55,0,1.3),s,7)); sculpt(b,.025,4,seed=1)
    ob=[b]; rr=random.Random(5)
    for r in range(5):
        x=-.36; z=1.0-r*.15
        while x<.3: l=rr.uniform(.05,.14); ob.append(tube('t',[(x,-.15,z+rr.uniform(-.02,.02)),(x+l*.5,-.152,z+rr.uniform(-.03,.04)),(x+l,-.15,z+rr.uniform(-.02,.02))],.011,ink,5,2)); x+=l+.05
    for p in ([(-.02,-.15,.2),(.1,-.155,.28),(.24,-.15,.24),(.34,-.15,.32)],[(.1,-.155,.28),(.06,-.155,.38),(.2,-.155,.26)],[(-.02,-.15,.2),(-.08,-.15,.22)]): ob.append(tube('w',p,.013,ink,5,4))
    for q in ob: place(q,(0,.1,-.03),(-16,3,0))
    cyl('c',.08,.075,.22,(-.42,-.4,.13),w,sides=12); place(ball('f',1,(0,0,0),g,2),(-.42,-.4,.33),(0,0,0),(.045,.045,.1)); drips('d',[(-.36,-.46,.2),(-.48,-.44,.2)],w,(.1,.16),.025)
    rock('r1',.2,(.45,-.25,.1),s,3); rock('r2',.13,(-.55,.1,.07),s,5); blob('ash',[((.1,-.2,0),(.65,.35,.09)),((-.3,.2,0),(.5,.3,.12))],ashm,.035,3); finish(tris=1500,tex=512)
A=dict(urn=urn,shards=shards,niche=niche,saint=saint,arch=arch,drift=drift,vent=vent,censer=censer,bowl=bowl,note=note)
a=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []; n=[x for x in a if x in A] or list(A)
for x in n:
    try: A[x]()
    except Exception as e:
        import traceback; traceback.print_exc(); print('FAILED',x)
