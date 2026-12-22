"""All still pieces of the Sunken Choir. One model per run:  Z2P=z2pew blender -b -P props.py -- [draft]   (or: bash run.sh draft p:z2pew)"""
import sys, os; sys.path.insert(0, r'tools/blender/z2')
from pal import *
WHO = os.environ['Z2P']; start(WHO, zone=2, seed=len(WHO)*7)
RR = random.Random(5); U_ = RR.uniform
def wob(o, k=.012, s=5): return sculpt(o, k, s, seed=RR.randrange(50))
def plank(size, loc, m, rot=(0,0,0), k=.012, bev=.018):
    """a board that has been under water: dense, warped, split ends"""
    o = box('plank', size, (0,0,0), m, bev); modify(o, 'SUBSURF', subdivision_type='SIMPLE', levels=3, render_levels=3); ax = max(range(3), key=lambda i: size[i]); L = size[ax]/2; q = U_(0,9)
    def f(p):
        e = abs(p[ax])/L; p = p.copy()
        if e > .8: p[ax] -= math.copysign((e-.8)*L*.5*abs(math.sin(p[(ax+1)%3]*41+p[(ax+2)%3]*37+q)), p[ax])
        p[(ax+2)%3] += .02*L*math.sin(p[ax]/L*2.1+q); return p
    shape(o, f); sculpt(o, k, 6, seed=RR.randrange(50)); return place(o, loc, rot)
def frond(at, h, w, m, lean=.35, twist=2):
    a = U_(0,TAU); d = V((math.cos(a),math.sin(a),0)); s = V((-d.y,d.x,0)); at = V(at)
    return strand([at, at+d*lean*h*.25+s*.08*h+V((0,0,h*.35)), at+d*lean*h*.6-s*.1*h+V((0,0,h*.7)), at+d*lean*h*1.2+s*.06*h+V((0,0,h))], w, m, U_(-twist,twist))

def z2bell():
    bz, dk, bn, gr = bronze(), mat('band',(.38,.27,.11),(.11,.25,.2),scale=6,metal=True,edge=.7), barn(), weed()
    def fn(r,z,a,s): return r*(1+.006*math.sin(a*3)), z + (.02*math.sin(a*2) if z < .1 else 0)
    b = lathe('bell',[(1.5,.02),(1.5,.2),(1.44,.36),(1.3,.44),(1.0,.5),(.6,.6),(.3,.74),(.12,.9),(0,1.0),(-.02,.94),(.1,.84),(.4,.66),(.9,.46),(1.3,.34),(1.4,.02)],bz,96,fn); sculpt(b,.012,5)
    for z,r,t in ((1.28,.46,.02),(1.2,.475,.014),(.52,.645,.018),(.44,.675,.026),(.12,.93,.03)): torus('ring',r,t,(0,0,z),dk,sides=64,tsides=8)
    for i in range(12):                                                 # a round of small raised flames
        a = TAU*i/12; r = .55; d = V((math.sin(a),-math.cos(a),0)); tube('rel',[d*(r+.02)+V((0,0,.68)),d*(r-.0)+V((-d.y*.05,d.x*.05,.8)),d*(r-.045)+V((0,0,.95))],[.035,.03,.008],dk,8,5)
    for a in (0,1.05,2.1): o = torus('crown',.13,.035,(0,0,0),bz,(90,0,0),24,8); place(o,(0,0,1.58),(0,0,math.degrees(a)))
    cyl('cb',.13,.09,.16,(0,0,1.52),bz)
    tube('clap',[(0,0,1.3),(.05,-.04,.6),(.1,-.1,.1)],[.03,.04,.05],bz,12); ball('cl',(.13,.13,.16),(.11,-.12,.02),dk,3)
    barnacles(on_surface(b,30,3,lambda c,n:c.z<.55 and n.z>-.2 and c.x*n.x+c.y*n.y>0 and mnoise.noise(c*2.5)>0),bn,(.03,.075))
    for k in range(6): a=U_(0,TAU); d=V((math.sin(a),-math.cos(a),0)); strand([d*.6+V((0,0,.5)),d*.78+V((0,0,.33)),d*.98+V((0,0,.1)),d*.97+V((0,0,-.25*U_(.6,1.4)))],.05,gr)
    place(join(list(PARTS),'all'),(0,0,.45)); finish(tris=2600,tex=512)
def z2frame():
    w, ir, bn, gr, rp = wood(), mat('iron',(.25,.25,.27),(.28,.13,.07),scale=7,metal=True), barn(), weed(), mat('rope',(.5,.4,.24),(.25,.2,.12),scale=20,bump=.6)
    for sx in (1,-1):
        for sy in (1,-1): plank((.2,.2,3.1),(sx*1.32,sy*.32,1.42),w,(sy*13,-sx*4,U_(-4,4)),.015,.03)
        plank((.22,1.7,.22),(sx*1.42,0,.13),w,(0,0,U_(-3,3)),.015,.03); plank((.13,.9,.14),(sx*1.36,0,1.0),w); plank((.11,.11,1.1),(sx*.95,0,2.55),w,(0,sx*42,0))
        for y in (.32,-.32): torus('strap',.15,.028,(sx*1.27,y*.35,2.55),ir,(0,0,0),20,6)
    plank((3.5,.3,.3),(0,0,2.98),w,(0,1.5,0),.02,.04); plank((3.0,.12,.12),(0,.62,.35),w,(0,-3,2))
    for x in (-.16,.16): torus('hang',.2,.03,(x,0,2.96),ir,(0,90,0),24,8)
    for k in range(7): torus('coil',.21,.026,(.62+k*.05,0,2.98),rp,(U_(-6,6),90,0),20,7)
    tube('rope',[(.8,-.2,2.95),(.86,-.3,2.3),(.8,-.34,1.6),(.9,-.36,.95)],.03,rp,8,8); ball('knot',(.06,.06,.08),(.9,-.36,.92),rp,2)
    for sx in (1,-1):
        for k in range(3): frond((sx*1.4+U_(-.1,.1),U_(-.6,.6),.1),U_(.4,.8),.06,gr)
        barnacles([(V((sx*(1.42+.1*U_(-1,1)),U_(-.75,.75),.25)),V((U_(-.4,.4),U_(-.4,.4),1))) for _ in range(9)],bn,(.03,.06),RR.randrange(99))
    for k in range(4): x=U_(-1.4,1.4); strand([(x,-.1,3.13),(x+.03,-.2,3.0),(x-.02,-.2,2.75),(x+.04,-.18,2.4)],.06,gr)
    finish(tris=1900,tex=512)
def z2pew():
    w, dk, gr, bn = wood(), mat('w2',(.36,.23,.13),(.16,.11,.08),scale=5,bump=.6,edge=.6), weed(), barn()
    end = [(.0,-.3),(.0,.34),(.5,.32),(.72,.24),(1.05,.3),(1.22,.22),(1.42,.16),(1.3,.05),(1.0,.08),(.72,-.1),(.6,-.26)]
    def side(x, rot, k=1):
        P = [V(p) for p in [(0,y,z) for z,y in end]]; C=[]
        for a,b in zip(P,P[1:]+P[:1]): C += [a.lerp(b,i/5) for i in range(5)]
        n=len(C); vs=[c+V((-.055,0,0)) for c in C]+[c+V((.055,0,0)) for c in C]+[V((-.075,.02,.62)),V((.075,.02,.62))]; fs=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[(i,(i+1)%n,2*n) for i in range(n)]+[(n+i,n+(i+1)%n,2*n+1) for i in range(n)]
        o=from_data('end',vs,fs,dk); o=fuse([o],.018,smooth=2); sculpt(o,.012,6); b=blob('poppy',[((0,.17,1.46),.085),((0,.1,1.56),.05),((0,.25,1.56),.05),((0,.18,1.63),.055)],dk,.014,3)
        t=torus('carve',.13,.022,(0,0,0),dk,(0,90,0),24,8)
        for s in (-1,1): q=copy(t); place(q,(s*.065,.0,.62))
        drop(t); return [o,b]
    n0=len(PARTS); side(0,0)
    for p in PARTS[n0:]: place(p,(-1.55,0,0),(0,-3,0))
    n0=len(PARTS); side(0,0)
    for p in PARTS[n0:]: place(p,(1.5,-.06,-.05),(0,11,9))
    plank((1.75,.42,.07),(-.7,-.1,.55),w,(3,2,0)); plank((1.15,.4,.07),(.95,-.12,.36),w,(8,15,5))
    plank((2.1,.07,.3),(-.55,.24,.82),w,(-9,1,0)); plank((1.6,.07,.24),(-.8,.29,1.1),w,(-9,-1,0)); plank((1.2,.07,.27),(.95,.2,.72),w,(-12,14,3)); plank((.7,.06,.16),(.5,-.55,.06),w,(4,0,38))
    plank((2.9,.12,.09),(-.02,.12,.14),w,(0,1,0))
    for k in range(8): x=U_(-1.5,1.2); strand([(x,.32,1.16-.12*abs(x)*(x>0)),(x+.02,.2,1.17-.12*abs(x)*(x>0)),(x-.03,.12,.9),(x+.05,.02,.62)],.055,gr)
    for k in range(5): frond((U_(-1.6,1.6),U_(-.35,.35),0),U_(.25,.5),.05,gr)
    barnacles([(V((-1.62,U_(-.2,.25),U_(.1,.8))),V((-1,0,.2))) for _ in range(8)]+[(V((U_(-1.4,.1),-.1+U_(-.15,.15),.6)),V((0,-.2,1))) for _ in range(9)],bn,(.025,.055))
    finish(tris=1900,tex=512)
def z2stall():
    w, dk, gr, bn, cu = wood(), mat('w2',(.38,.24,.13),(.17,.11,.08),scale=5,bump=.6,edge=.7), weed(), barn(), mat('cush',(.36,.07,.07),(.15,.03,.05),scale=6,edge=.4)
    gd = mat('gild',(.7,.5,.18),(.3,.22,.1),scale=8,metal=True,edge=.7)
    n=3; S=1.05
    plank((n*S+.35,1.0,.22),(0,0,.11),w,k=.018,bev=.04)
    for i in range(n+1):
        x=(i-n/2)*S; a=fuse([tube('p',[(x,.34,.1),(x,.36,1.2),(x,.3,2.15)],[.09,.075,.07],dk,12),tube('p',[(x,.32,1.1),(x,-.1,1.12),(x,-.36,1.02),(x,-.38,.85)],[.07,.075,.09,.04],dk,12),tube('p',[(x,-.3,.1),(x,-.26,.6),(x,-.3,1.0)],[.1,.06,.07],dk,12)],.022,'arm',3); wob(a)
        tube('pin',[(x,.28,2.1),(x,.28,2.55),(x,.28,2.95-.2*(i==2))],[.08,.055,.008],dk,10); ball('kn',.07,(x,.28,2.5),gd,2)
    for i in range(n):
        x=(i-n/2+.5)*S; plank((S*.92,.09,1.9),(x,.4,1.15),w,(-3,0,0)); 
        if i!=1: plank((S*.8,.5,.09),(x,.05,.62),w,(4,0,0)); 
        else: plank((S*.8,.45,.08),(x,.2,.8),w,(-62,6,0))
        if i==0: q=blob('cu',[((x+dx,.03,.71),(.2,.2,.07)) for dx in(-.2,0,.2)],cu,.02,4); sculpt(q,.02,5)
        if i==2: continue                                                  # the last canopy has fallen
        for s in (1,-1): tube('gab',[(x+s*S*.5,.18,2.12),(x+s*S*.36,.1,2.5),(x+s*S*.14,.06,2.78),(x,.05,3.05)],[.06,.055,.05,.045],dk,10,6)
        for s in (1,-1): tube('arch',[(x+s*S*.45,.16,1.95),(x+s*S*.38,.12,2.2),(x+s*S*.16,.1,2.42),(x,.1,2.55)],[.03,.035,.03,.03],gd,8,6)
        plank((S*.62,.07,.45),(x,.22,2.36),w); torus('rose',.11,.026,(x,.06,2.62),gd,(80,0,0),20,8); ball('fin',(.05,.05,.1),(x,.05,3.1),gd,2)
    plank((S*.9,.08,.4),(1.0,-.75,.07),w,(5,0,24)); tube('fg',[(.7,-.6,.08),(1.1,-.9,.12),(1.5,-.78,.06)],[.05,.05,.04],dk,8)
    for k in range(9): x=U_(-1.6,1.6); strand([(x,-.2,1.12),(x,-.42,1.05),(x+.04,-.46,.75),(x-.03,-.5,.35)],.06,gr)
    for k in range(5): frond((U_(-1.7,1.7),U_(-.5,-.4),.1),U_(.3,.6),.06,gr)
    barnacles([(V((U_(-1.7,1.7),-.5,U_(.05,.22))),V((0,-1,.4))) for _ in range(18)],bn,(.03,.06)); finish(tris=2500,tex=512)
def z2pipes():
    tin, ld, dk = mat('tin',(.58,.6,.56),(.28,.4,.38),scale=3,metal=True,edge=.6,bump=.3,low=(.16,.24,.14),lowto=(.3,1.2)), bronze(), mat('hole',(.02,.03,.04),bump=0,edge=0)
    w, gr, bn, gl = wood(), weed(), barn(), glow('breath',(.1,.5,.5),.7)
    b=lathe('case',[(.75,.02),(.75,.72),(.62,.8),(.2,.82),(0,.9)],w,60,lambda r,z,a,s:(r*(1+.05*math.cos(a*8)),z)); sculpt(b,.03,4)
    for z in (.68,.12): torus('mold',.82,.05,(0,0,z),w,sides=40,tsides=8)
    pos=[(0,.1,3.6,.2)]+[(.4*math.sin(a),-.4*math.cos(a)+.02,h,r) for a,h,r in ((0,2.3,.13),(.85,2.7,.15),(1.75,3.1,.17),(2.7,3.35,.18),(3.65,3.2,.17),(4.6,2.55,.15),(5.45,1.7,.14))]+[(.66*math.sin(a),-.66*math.cos(a),h,.085) for a,h in ((.35,1.75),(1.2,2.05),(2.1,2.3),(4.2,2.15),(5.0,1.6))]
    for i,(x,y,h,r) in enumerate(pos):
        lx,ly=x*.13+U_(-.03,.03),y*.13+U_(-.03,.03); o=lathe('pipe',[(.6,.001),(.62,r*.35),(.95,r),(h*.6,r*1.0),(h-.05,r),(h,r*1.12),(h-.03,r*.84),(h-.7,r*.8),(h-.75,.001)],ld if i in(3,6,9) else tin,22,(lambda br:lambda rr,z,a,s:(rr,z+(br*.16*abs(math.sin(a*2.5+i)) if z>h-.1 else 0)))(i%3==1))
        if i in (2,7): dent(o,(-r,0,h*.62),.35,.07)
        def lean(p,lx=lx,ly=ly): q=(p.z-.6); return (p.x+lx*q,p.y+ly*q,p.z)
        z0=1.12; m1=box('mouth',(r*1.1,.05,r*.95),(0,-r*.97,z0),gl if i%4==0 else dk,.01); lp=tube('lip',[(-r*.62,-r*.9,z0-r*.4),(0,-r*1.16,z0-r*.25),(r*.62,-r*.9,z0-r*.4)],.022,ld,8,5); lp2=tube('lip',[(-r*.6,-r*.88,z0+r*.45),(0,-r*1.08,z0+r*1.0),(r*.6,-r*.88,z0+r*.45)],.02,ld,8,5)
        ang=math.degrees(math.atan2(x,-y)) if (x or y<0) else 0
        for q in (o,m1,lp,lp2): shape(q,lean); place(q,(x,y,0),(0,0,-ang if False else 0))
    for k in range(10): a=U_(0,TAU); d=V((math.sin(a),-math.cos(a),0)); strand([d*.6+V((0,0,.85)),d*.84+V((0,0,.8)),d*.9+V((0,0,.5)),d*.95+V((0,0,.12))],.07,gr)
    barnacles([(V((math.sin(a)*.76,-math.cos(a)*.76,z)),V((math.sin(a),-math.cos(a),.2))) for a,z in [(U_(0,TAU),U_(.05,.6)) for _ in range(26)]],bn,(.035,.075)); finish(tris=2800,tex=512)
def z2pillar():
    s, gr, bn, gd = stone(), weed(), barn(), mat('gild',(.6,.42,.16),(.25,.25,.16),scale=8,metal=True)
    flute=lambda r,z,a,q:(r*(1+.17*(abs(math.cos(a*4))**.6-.55)),z)
    def top(r,z,a,q): r,z=flute(r,z,a,q); return r,z+(.55*mnoise.noise(V((math.sin(a)*1.3,math.cos(a)*1.3,2)))+.25*math.sin(a)+.1*mnoise.noise(V((math.sin(a)*5,math.cos(a)*5,r*6))) if z>2.5 else 0)
    c=lathe('shaft',[(.5,.52),(.62,.44),(1.2,.4),(2.0,.4),(2.75,.41),(2.95,.36),(2.9,.2),(2.85,.001)],s,96,top); sculpt(c,.02,5); sculpt(c,.03,3,'ridged',4)
    p=lathe('base',[(.62,.42),(.58,.56),(.46,.62),(.42,.56),(.34,.68),(.24,.74),(.22,.7),(.2,.86),(.0,.9)],s,96,lambda r,z,a,q:(r*(1+(.05*math.cos(a*8) if z<.3 else 0)),z)); sculpt(p,.02,4,seed=3); dent(p,(.6,-.6,.2),.35,.12)
    for z in (1.55,1.68): torus('band',.44,.035,(0,0,z),gd if z>1.6 else s,sides=40,tsides=8)
    for a in (.6,3.6): d=V((math.sin(a),-math.cos(a),0)); t=tube('rib',[d*.33+V((0,0,2.2)),d*.42+V((0,0,2.75)),d*.72+V((0,0,3.15)),d*(1.0 if a<1 else .85)+V((0,0,3.35))],[.13,.12,.11,.1],s,10); sculpt(t,.03,6)
    for i in range(4): a=U_(0,TAU); rock('r',U_(.12,.24),(math.sin(a)*U_(.95,1.15),-math.cos(a)*1.0,.09),s,i+1)
    barnacles(on_surface(c,30,3,lambda q,n:q.z<1.5 and mnoise.noise(q*2)>-.05)+on_surface(p,22,4,lambda q,n:n.z>-.2 and mnoise.noise(q*2)>0),bn,(.035,.085))
    for k in range(9): a=U_(0,TAU); d=V((math.sin(a),-math.cos(a),0)); z=U_(1.0,1.7); strand([d*.47+V((0,0,z)),d*.55+V((0,0,z-.1)),d*.58+V((0,0,z-.5)),d*.62+V((0,0,z-.9))],.07,gr)
    finish(tris=2400,tex=512)
def z2rack():
    ir, wx, bn, gr, fl = mat('iron',(.26,.26,.28),(.3,.15,.08),scale=8,metal=True,edge=.7), wax(), barn(), weed(), glow('flame',(1.,.55,.16),1.3)
    for sx in (1,-1):
        tube('leg',[(sx*.62,.28,0),(sx*.55,.1,.35),(sx*.52,0,.95)],[.04,.03,.028],ir,10); tube('leg',[(sx*.62,-.3,0),(sx*.55,-.1,.35),(sx*.52,0,.95)],[.04,.03,.028],ir,10); tube('scr',[(sx*.52,0,.92),(sx*.72,0,1.05),(sx*.68,0,1.22),(sx*.56,0,1.14)],.02,ir,8,6)
    for y,z in ((-.16,.72),(.14,.95)):
        tr=box('tray',(1.25,.2,.05),(0,y,z),ir,.012); modify(tr,'SUBSURF',subdivision_type='SIMPLE',levels=3,render_levels=3); sculpt(tr,.015,5)
        for i in range(6):
            x=-.5+i*.2+U_(-.02,.02); h=U_(.08,.32); r=U_(.06,.08)
            if RR.random()<.15: continue
            c=blob('cand',[((x,y,z+.03),(r*1.5,r*1.4,.035))]+[((x,y,z+.03+h*t),r*(1.05-.15*t)) for t in (.1,.35,.6,.85)],wx,.012,3)
            if i in ((1,4) if y<0 else (2,)): tube('fl',[(x,y,z+h+.06),(x+.008,y,z+h+.13),(x-.006,y,z+h+.3)],[.035,.055,.006],fl,10,5)
        drips('dr',[(U_(-.55,.55),y-.1,z) for _ in range(9)],wx,(.06,.22),.02,RR.randrange(99))
    barnacles([(V((U_(-.6,.6),-.27,U_(.69,.74))),V((0,-1,.3))) for _ in range(8)]+[(V((sx*.58,-.15*sy,.25)),V((sx,-sy,.2))) for sx in(1,-1) for sy in(1,-1)],bn,(.03,.055))
    for k in range(4): x=U_(-.5,.5); strand([(x,-.1,.76),(x,-.29,.74),(x+.03,-.31,.5),(x-.02,-.32,.22)],.04,gr)
    finish(tris=1300,tex=512)
def z2weed():
    a_, b_ = mat('w1',(.17,.24,.06),(.05,.12,.06),scale=7,edge=.7,bump=.4), mat('w2',(.34,.12,.1),(.14,.05,.07),scale=7,edge=.6,bump=.4); bn=barn(); gl=glow('bud',(.2,.8,.65),.8)
    for k in range(13): frond((U_(-.16,.16),U_(-.16,.16),0),U_(.45,1.05),U_(.05,.08),a_ if k%4 else b_,U_(.15,.55),3)
    for k in range(3): a=U_(0,6); p=V((math.sin(a)*.17,-math.cos(a)*.17,0)); tube('st',[p,p*1.3+V((0,0,.2)),p*1.7+V((0,0,.36))],[.02,.014,.012],b_,6,4); ball('bud',(.026,.026,.045),p*1.7+V((0,0,.39)),gl,2)
    r=rock('r',(.26,.24,.1),(0,0,.04),stone(),3); barnacles([(V((U_(-.18,.18),U_(-.18,.18),.12)),V((U_(-.3,.3),U_(-.3,.3),1))) for _ in range(6)],bn,(.03,.05)); finish(tris=1000,tex=512)
def z2silt():
    sl, st, pg, cv, gr, bn = mat('silt',(.17,.17,.12),(.08,.1,.085),scale=4,bump=.5,edge=.3,dirt=.5), stone(), mat('page',(.5,.47,.37),(.28,.29,.24),scale=8,edge=.3,stretch=(1,1,8)), mat('cover',(.32,.08,.07),(.13,.04,.05),scale=8,edge=.5), weed(), barn()
    h=lathe('heap',[(.24,.001),(.21,.35),(.12,.75),(.03,1.05),(-.05,1.25)],sl,72,lambda r,z,a,s:(r*(1+.22*math.sin(a*2+1)+.1*math.sin(a*5)),z)); sculpt(h,.05,3); sculpt(h,.02,9,stretch=(.4,3,1))
    for i in range(6): a=U_(0,TAU); d=U_(.3,.95); rock('r',(U_(.1,.24),U_(.1,.2),U_(.08,.15)),(math.sin(a)*d,-math.cos(a)*d,.15*(1-d*.6)),st,i+2)
    def book(x,y,z,rz,tilt):
        for s in (1,-1):
            o=box('pg',(.2,.3,.03),(s*.1,0,.02),pg,.006); modify(o,'SUBSURF',subdivision_type='SIMPLE',levels=3,render_levels=3); shape(o,lambda p:(p.x,p.y,p.z+.05*math.sin(min(1,abs(p.x)/.2)*pi)+.01*math.sin(p.y*22))); place(o,(x,y,z),(tilt,0,rz))
        place(box('cv',(.44,.33,.012),(0,0,0),cv,.004),(x,y,z),(tilt,0,rz))
    book(-.3,-.35,.2,20,12); book(.42,.1,.2,-50,-14); book(.1,-.75,.13,75,8)
    sk=blob('skull',[((0,0,.1),(.1,.12,.1)),((0,-.08,.04),(.065,.07,.06))],mat('bone',(.5,.47,.38),(.3,.29,.24),scale=7,edge=.4),.01,3); dent(sk,(.042,-.115,.085),.04,.04); dent(sk,(-.042,-.115,.085),.04,.04); place(sk,(-.05,.25,.2),(-10,14,-30),1.25)
    for k in range(5): a=U_(0,TAU); frond((math.sin(a)*.8,-math.cos(a)*.8,.05),U_(.2,.4),.045,gr)
    finish(tris=1300,tex=512)
def z2wall():
    s, d, gr, bn = stone(), mat('deep',(.12,.16,.18),(.05,.07,.1),scale=4,bump=.5,edge=.2), weed(), barn(); gl=glow('glass',(.03,.2,.24),.75); g2=glow('glass2',(.32,.07,.06),.6); ld=mat('lead',(.1,.1,.1),bump=.1)
    L=4.; topz=lambda x:2.25+.45*mnoise.noise(V((x*.9,3,1)))+.18*mnoise.noise(V((x*3,1,1)))
    core=box('core',(L,.4,2.6),(0,.12,1.3),s,.02); core=fuse([core],.05,smooth=0); shape(core,lambda p:(p.x,p.y,p.z/2.6*topz(p.x))); 
    for i in range(3):
        x=(i-1)*L/3; k=tube('hole',[(x,-.35,.75),(x,-.35,1.3)],.01,s,4); drop(k)
        P=[(-.36,.55),(.36,.55),(.36,1.35),(.2,1.75),(0,1.95),(-.2,1.75),(-.36,1.35)]; vs=[V((x+a,y,z)) for y in(-.4,.05) for a,z in P]; n=len(P); fs=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(j,(j+1)%n,n+(j+1)%n,n+j) for j in range(n)]
        cut(core,from_data('c',vs,fs,s,False)); g=box('g',(.74,.03,1.45),(x,.06,1.25),gl,0); modify(g,'SUBSURF',subdivision_type='SIMPLE',levels=5,render_levels=5); g.data.materials.append(d); g.data.materials.append(g2)
        for p in g.data.polygons: c=mnoise.cell(V((p.center.x*7,p.center.z*6+p.center.x*3,i))); p.material_index=1 if c<-.0 else 2 if c>.62 else 0
        for q in (-.12,.12): tube('ld',[(x+q,.02,.5),(x+q,.02,1.8)],.016,ld,6,3)
        for z in (.85,1.15,1.45): tube('ld',[(x-.36,.02,z),(x+.36,.02,z)],.014,ld,6,3)
        t=tube('mold',[(x-.44,-.12,.55),(x-.44,-.12,1.35),(x-.27,-.12,1.78),(x,-.12,2.06),(x+.27,-.12,1.78),(x+.44,-.12,1.35),(x+.44,-.12,.55)],.06,s,10,6); wob(t,.02)
        plank((.98,.22,.12),(x,-.14,.5),s,k=.015)
    sculpt(core,.03,4)
    for i in range(4):
        x=(i-1.5)*L/3; b=tube('butt',[(x,-.14,0),(x,-.14,1.2),(x,-.1,min(2.1,topz(x)-.1))],[.17,.14,.1],s,12); sculpt(b,.03,5)
    plank((L,.7,.24),(0,-.05,.12),s,k=.03,bev=.05); 
    for i in range(6): rock('r',U_(.12,.28),(U_(-1.9,1.9),U_(-.75,-.5),.1),s,i)
    for k in range(12): x=U_(-1.9,1.9); z=topz(x); strand([(x,.1,z),(x,-.16,z-.03),(x+.04,-.2,z-.4),(x-.03,-.19,z-U_(.6,1.2))],.08,gr)
    barnacles([(V((U_(-1.95,1.95),-.4,U_(.02,.25))),V((0,-1,.4))) for _ in range(24)],bn,(.04,.08)); finish(tris=2600,tex=1024,cage=.02)
def z2lantern():
    bz, bn, gr, gl, dk = bronze(), barn(), weed(), glow('live',(1.,.62,.2),1.3), mat('cap',(.5,.34,.14),(.2,.3,.24),scale=8,metal=True)
    lathe('base',[(.16,.02),(.15,.22),(.08,.25),(.03,.3),(0,.31)],bz,32); lathe('top',[(.92,.02),(.86,.08),(.78,.2),(.7,.3),(.66,.31),(.66,.02)],dk,40,lambda r,z,a,s:(r*(1+.05*math.cos(a*6)),z)); torus('ring',.13,.022,(0,0,1.04),bz,(90,0,20),24,8)
    for i in range(6): a=TAU*i/6; d=V((math.sin(a),-math.cos(a),0)); tube('bar',[d*.23+V((0,0,.14)),d*.27+V((0,0,.4)),d*.25+V((0,0,.68))],.017,bz,8,5)
    tube('fl',[(0,0,.2),(0,0,.33),(.015,0,.45),(-.01,0,.63)],[.07,.13,.09,.01],gl,14,6)
    barnacles([(V((math.sin(a)*.28,-math.cos(a)*.28,z)),V((math.sin(a),-math.cos(a),.4))) for a,z in ((.4,.06),(1.,.05),(2.5,.07),(4.,.05),(5.1,.7),(5.5,.72))],bn,(.03,.05))
    for k in range(3): a=U_(0,6); d=V((math.sin(a),-math.cos(a),0)); strand([d*.05+V((0,0,.92)),d*.24+V((0,0,.8)),d*.34+V((0,0,.5)),d*.4+V((0,0,.1))],.04,gr)
    finish(tris=1100,tex=512)
def z2stone():
    s, gr, bn, sc = stone(), weed(), barn(), glow('scratch',(1.,.72,.35),.9)
    P=[(-.42,0),(.42,0),(.44,.75),(.3,1.1),(0,1.28),(-.32,1.05),(-.43,.7)]; n=len(P); vs=[V((a,y,z)) for y in(-.09,.09) for a,z in P]; fs=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(j,(j+1)%n,n+(j+1)%n,n+j) for j in range(n)]
    o=fuse([from_data('slab',vs,fs,s)],.022,smooth=3); sculpt(o,.03,4); dent(o,(.4,-.1,1.05),.25,.1)
    for r in range(4):                                                    # rows of hurried writing
        x=-.29; z=.92-r*.15
        while x<.27-.1*(r==3): h=U_(.05,.085); tube('sc',[(x,-.115,z),(x+U_(-.01,.03),-.125,z+h)],.0085,sc,5,2); x+=U_(.035,.075)
    place(join(list(PARTS),'t'),(0,0,.02),(-14,4,0)); rock('r',(.3,.22,.14),(-.4,-.15,.06),s,3); rock('r',(.22,.2,.12),(.42,.05,.05),s,5)
    for k in range(4): frond((U_(-.5,.5),U_(-.2,.2),0),U_(.25,.5),.045,gr)
    barnacles([(V((U_(-.4,.4),-.14,U_(.05,.3))),V((0,-1,.2))) for _ in range(9)],bn,(.025,.05)); finish(tris=1100,tex=512)
globals()[WHO]()
