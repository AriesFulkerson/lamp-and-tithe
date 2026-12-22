"""props of the Moth Orchard: blender -b -P props.py -- <name> [draft]"""
import sys; sys.path.insert(0, r'tools/blender/z4')
from z4common import *
WHAT=[a for a in sys.argv[sys.argv.index('--')+1:] if a!='draft'][0]; start(WHAT,4,17)
bark = mat('bark', (.74,.76,.80), (.42,.45,.54), scale=5, bump=.8, bumpscale=30, stretch=(1,1,.28), edge=.5, dirt=.9, dirtcolor=(.07,.08,.16), low=(.36,.40,.46), lowto=(0,.35))
coco = mat('cocoon', (.86,.80,.66), (.58,.52,.44), scale=12, bump=.8, bumpscale=40, stretch=(1,1,3), edge=.5, dirt=.8)
silk = mat('silk', SILK, (.55,.58,.66), scale=8, bump=.3, stretch=(1,1,.2))
moss = mat('moss', (.18,.28,.27), (.08,.14,.18), scale=8, bump=.7, bumpscale=50, edge=.7)
pet = mat('petal', (.74,.80,.88), (.44,.52,.72), scale=5, bump=.15, edge=.4, dirt=.8, dirtcolor=(.05,.08,.18))
ashp = mat('ashp', (.42,.43,.49), (.24,.25,.33), scale=6, bump=.3, edge=.4)
stone = mat('stone', (.46,.49,.56), (.27,.29,.36), scale=5, bump=.7, bumpscale=26, edge=.8, dirt=.9)
brass = mat('brass', (.60,.40,.18), (.26,.20,.14), metal=True, scale=8, bump=.4, edge=.7)
iron = mat('iron', (.30,.30,.36), (.15,.15,.20), metal=True, scale=8, bump=.4, edge=.9)
dark = mat('dark', (.05,.05,.09), (.03,.03,.05), scale=5)
fruit = glow('fruit', (.20,.50,.85), 1.0, base=(.35,.6,.8)); hot = glow('hot', (.55,.85,1.), 1.0, base=(.6,.8,.9)); warm = glow('warm', (1.,.72,.36), 1.0)
rr=random.Random(5)
_fin=finish
def finish(**kw):                                                       # nothing hangs below the ground: the model stands on its own roots
    for o in list(kit.PARTS): shape(o,lambda c:V((c.x,c.y,max(c.z,-.02))))
    _fin(**kw)

def cocoon(p,L,lit=True,sides=14,m=coco):
    w=L*.5; q=lathe('coc',[(L,.004),(L*.7,w*.72),(0,w),(-L*.7,w*.7),(-L,.004)],m,sides,lambda r,z,a,s:(r*(1+.07*math.sin(z*40/L*.2+a*2)),z))
    if lit: paint(q,warm,lambda c,n:c.y<-w*.5 and abs(c.x)<w*.36*(1-abs(c.z)/L))
    place(q,p,(0,0,rr.uniform(0,360))); return q
def tree(sd,lean,arms,trunkH,cocs,fr):
    R=random.Random(sd); ob=[]
    top=V((lean[0],lean[1],trunkH)); tw=lambda k:V((math.sin(k*3+sd)*.07,math.cos(k*2.4+sd)*.07,0))
    tr=tube('trunk',[(0,0,-.05),V((0,0,.18)),top*.35+tw(1),top*.7+tw(2),top],[.27,.19,.145,.13,.12],bark,14,8); ob.append(tr)
    for i in range(6):                                                    # buttress roots
        a=TAU*i/6+R.uniform(-.3,.3); L=R.uniform(.42,.66); d=V((math.sin(a),math.cos(a),0)); ob.append(tube('root',[V((0,0,.38))+d*.08,d*.24+V((0,0,.13)),d*L*.7+V((0,0,.05)),d*L+V((0,0,-.01))],[.09,.085,.055,.015],bark,8,4))
    ends=[]
    for (a,L,up) in arms:                                                 # few long arms, bent like someone carrying water
        a=math.radians(a); d=V((math.sin(a),math.cos(a),0)); q=[top-V((0,0,.08)),top+d*L*.35+V((0,0,up*.75)),top+d*L*.72+V((0,0,up)),top+d*L+V((0,0,up*.72))]
        ob.append(tube('arm',q,[.105,.075,.05,.022],bark,9,5)); C=catmull(q,5)
        for k in (6,9,12):
            s=C[k]; e=(d+V((R.uniform(-1,1),R.uniform(-1,1),R.uniform(.1,1.)))).normalized(); LL=R.uniform(.22,.42); ob.append(tube('tw',[s,s+e*LL*.5+V((0,0,.04)),s+e*LL],[.032,.02,.004],bark,5,3)); ends.append(s+e*LL*.85)
        ends.append(C[-1])
    t=fuse(ob,.022,'tree',3); sculpt(t,.022,8,'ridged',sd,stretch=(1,1,.3)); dent(t,top*.45+V((0,-.17,0)),.12,.10); 
    for z in (.3,.62): dent(t,top*z+V((.13,-.05,0)),.08,-.03)
    ends.sort(key=lambda e:-(e-top).length)
    for i,e in enumerate(ends[:cocs+fr]):
        if i<cocs: L=R.uniform(.12,.18); z=R.uniform(.12,.3); tube('s',[e,e-V((0,0,z+.02))],.008,silk,4,2); cocoon(e-V((0,0,z+L)),L,i%2==0,12)
        else:
            z=R.uniform(.16,.3); tube('s',[e,e-V((0,0,z-.05))],.010,silk,4,2); f=lathe('f',[(.075,.006),(.045,.05),(-.03,.088),(-.105,.055),(-.13,.004)],fruit,10); paint(f,hot,lambda c,n:c.z<-.02); place(f,e-V((0,0,z+.03))); 
    for i in range(5): a=TAU*i/5+R.random(); L=R.uniform(.18,.4); m=ball('m',(.11,.10,.04),(math.sin(a)*L,math.cos(a)*L,.03),moss,2)

if WHAT=='z4tree1': tree(3,(.10,.05),[(20,.95,.55),(150,.80,.75),(265,1.0,.45)],1.45,4,4); finish(tris=2300,tex=512)
if WHAT=='z4tree2': tree(8,(-.22,.0),[(75,1.15,.35),(230,.75,.85),(310,.6,.6)],1.7,3,4); finish(tris=2300,tex=512)
if WHAT=='z4tree3': tree(14,(.05,-.12),[(0,.7,.8),(100,.9,.5),(190,.8,.35),(280,.85,.65)],1.15,5,3); finish(tris=2300,tex=512)
if WHAT=='z4old':                                                         # the oldest tree: wide, split, a hollow full of small lights
    tree(21,(.0,.05),[(15,1.4,.7),(80,1.2,.5),(150,1.1,.9),(215,1.3,.45),(290,1.35,.75)],1.5,8,7); finish(tris=3000,tex=512)
if WHAT=='z4coc':                                                         # a cocoon grown up from the roots, something warm asleep in it
    r=roots('r',9,(0,0,.34),.62,bark,r=.045,up=.05,seed=3,twist=.8,sides=7)
    q=lathe('c',[(1.16,.01),(1.05,.12),(.80,.25),(.50,.30),(.24,.22),(.08,.10)],coco,48,lambda r,z,a,s:(r*(1+.05*math.sin(z*52+a*2)+.05*math.sin(a*5)*s),z)); sculpt(q,.02,10,'ridged',2,stretch=(1,1,3)); shape(q,lambda c:V((c.x+.10*(c.z-.4)**2,c.y+.05*math.sin(c.z*3),c.z)))
    paint(q,warm,lambda c,n:c.y<-.12 and abs(c.x-.05-.04*math.sin(c.z*13))<.055*(1-abs(c.z-.62)/.42))
    for i in range(7): a=TAU*i/7; tube('t',[(math.sin(a)*.26,math.cos(a)*.26,.55),(math.sin(a+.3)*.40,math.cos(a+.3)*.40,.22),(math.sin(a+.5)*.62,math.cos(a+.5)*.62,.01)],.012,silk,5,4)
    tube('horn',[(.03,0,1.1),(.10,.02,1.28),(.22,.04,1.36)],[.05,.03,.004],coco,8,5); finish(tris=2200,tex=512)
if WHAT=='z4shell':                                                       # the same one, opened and empty
    roots('r',9,(0,0,.12),.62,bark,r=.045,up=.05,seed=3,twist=.8,sides=7)
    for s in (1,-1):
        q=lathe('c',[(.92,.16),(.78,.25),(.50,.30),(.24,.22),(.06,.10)],coco,30,lambda r,z,a,s:(r*(1+.05*math.sin(z*52+a*2)),z+.10*math.sin(a*6)*(1-min(1,s*3)))); 
        bm=bmesh.new(); bm.from_mesh(q.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.calc_center_median().x*s<.03],context='FACES'); bm.to_mesh(q.data); bm.free(); modify(q,'SOLIDIFY',thickness=.03,offset=0); place(q,(s*.06,0,0),(0,s*24,0))
    ball('glow',(.13,.13,.05),(0,0,.20),warm,2); finish(tris=1500,tex=512)
if WHAT=='z4fruit':                                                       # a sapling bent to the ground by one heavy fruit
    t=tube('stem',[(0,.25,-.03),(.03,.25,.5),(.0,.12,1.05),(-.02,-.18,1.32),(0,-.42,1.20),(0,-.46,1.05)],[.10,.075,.06,.045,.032,.02],bark,10,7); r=roots('r',7,(0,.25,.14),.42,bark,r=.04,up=.1,seed=8,sides=6); f=fuse([t,r],.02,'stem',2); sculpt(f,.014,12,'ridged',stretch=(1,1,.3))
    q=lathe('fr',[(.17,.02),(.13,.09),(.0,.19),(-.14,.17),(-.22,.07),(-.235,.004)],fruit,28,lambda r,z,a,s:(r*(1+.05*abs(math.sin(a*2.5))),z)); paint(q,hot,lambda c,n:c.z<-.07+.05*math.sin(math.atan2(c.x,c.y)*5)); place(q,(0,-.46,.86)); 
    l=ring_petals('cal',6,(0,-.46,1.03),.22,.07,pet,tilt=-38,r0=.02,seed=4,curl=-.4,n=6,k=4,thick=.012)
    for p,a in (((.03,.25,.55),70),((.0,.10,1.08),-60),((-.02,-.12,1.30),20),((0,.2,.8),190)): q=petal('lf',.30,.075,pet,curl=-.5,cup=.3,n=6,k=4,seed=a); place(q,p,(12,0,a))
    finish(tris=1500,tex=512)
if WHAT=='z4hedge':                                                       # border: a wall of pale roots and thorns. Long side is x
    ob=[]
    for i in range(15):
        x=-1.2+2.4*i/14; h=rr.uniform(.8,1.45); a=rr.uniform(-.5,.5); y=rr.uniform(-.13,.13)
        ob.append(tube('v',[(x-a*.3,y,-.05),(x+rr.uniform(-.12,.12),y+rr.uniform(-.1,.1),h*.35),(x+a*.35,y+rr.uniform(-.12,.12),h*.7),(x+a*.65,y+rr.uniform(-.1,.1),h)],[.13,.10,.075,.012],bark,9,5))
    for i in range(6):
        z=.18+.14*i; ph=rr.uniform(0,6); ob.append(tube('h',[(-1.3+2.6*k/6,.13*math.sin(k*1.9+ph),z+.10*math.sin(k*1.4+ph)) for k in range(7)],[.075-.006*i]*7,bark,8,4))
    t=fuse(ob,.03,'hedge',2); sculpt(t,.03,7,'ridged',stretch=(.6,1,.6))
    for i in range(26): x=rr.uniform(-1.15,1.15); z=rr.uniform(.2,.95); s=rr.choice((-1,1)); d=V((rr.uniform(-.5,.5),s,rr.uniform(-.1,.7))).normalized(); p=V((x,s*.10,z)); tube('th',[p,p+d*.13,p+d*.24],[.026,.015,.001],bark,5,2)
    for i in range(5): cocoon(V((rr.uniform(-1.,1.),rr.choice((-.2,.2)),rr.uniform(.35,.8))),.12,i%2==0,10)
    for i in range(7): x=-1.1+2.2*i/6; q=ball('m',(.22,.24,.07),(x,rr.uniform(-.12,.12),.04),moss,2)
    finish(tris=2600,tex=512)
if WHAT=='z4tuft':                                                        # pale grass and one small shut flower
    for i in range(17):
        a=rr.uniform(0,TAU); L=rr.uniform(.28,.6); b=rr.uniform(.05,.12); q=petal('g',L,.026,moss if i%3 else ashp,curl=.0,cup=.3,n=5,k=2,thick=.006,seed=i); place(q,(0,0,0),(-90+rr.uniform(8,42),0,0)); place(q,(math.sin(a)*b,-math.cos(a)*b,0),(0,0,math.degrees(a)))
    for x,y,h in ((.05,.02,.62),(-.08,-.04,.48)):
        tube('s',[(x*.5,y*.5,0),(x,y,h*.6),(x*1.8,y*1.6,h)],[.012,.010,.008],moss,5,4); f=ring_petals('f',5,(0,0,0),.15,.05,pet,tilt=66,r0=.008,seed=int(h*100),curl=-.3,cup=.7,n=4,k=3,thick=.008); place(f,(x*1.8,y*1.6,h)); ball('c',.03,(x*1.8,y*1.6,h+.04),fruit,1)
    finish(tris=700,tex=512)
if WHAT=='z4drift':                                                       # a drift of ash petals, blown into a loose comma
    for i in range(46):
        u=rr.random(); a=u*4.2+rr.uniform(-.25,.25); R=.16+.42*u+rr.uniform(-.14,.14)*(1-.3*u); q=petal('p',rr.uniform(.13,.24),rr.uniform(.045,.07),ashp if i%4 else pet,curl=rr.uniform(-.3,.5),cup=rr.uniform(-.1,.25),n=4,k=2,thick=.008,seed=i); place(q,(0,0,0),(rr.uniform(-9,9),rr.uniform(-12,12),rr.uniform(0,360))); place(q,(math.sin(a)*R,math.cos(a)*R,.012+.045*(1-u)*rr.random()))
    finish(tris=900,tex=512)
if WHAT=='z4limb':                                                        # a pruned limb left on the ground, cut clean
    t,tips=twigs('l',(-.6,0,.07),[(V((1,.15,.03)),1.1)],bark,.075,seed=9,split=2,sides=8); shape(t,lambda c:V((c.x,c.y,max(.0,c.z*.45+.03)))); c=cyl('cut',.085,.085,.05,(-.62,-.01,.065),coco,(0,90,8),16,.01); tube('w',[(-.1,-.02,.1),(0,.05,.16),(.12,-.03,.1)],.012,silk,5,3); finish(tris=600,tex=512)
if WHAT=='z4note':                                                        # Sister Wren's stone: a leaning slab the roots are slowly taking back
    sq=lambda v,p:math.copysign(abs(v)**p,v)
    q=ball('slab',(1,1,1),(0,0,0),stone,5); shape(q,lambda c:V((sq(c.x,.45)*.40*(1-.14*c.z),sq(c.y,.6)*.10,sq(c.z,.45)*.60+.54+.05*c.x))); sculpt(q,.022,7,'ridged'); shape(q,lambda c:V((c.x,max(c.y,-.105),c.z))); shape(q,lambda c:V((c.x+.05*c.z,c.y+.16*c.z,c.z)))
    front=lambda x,z:V((x+.05*z,-.112+.16*z,z))
    for i in range(6):
        z=.95-.115*i; L=.27-.12*(i%3==2); k=0; x=-.27
        while x<-.27+2*L-.03: w=rr.uniform(.04,.10); h=rr.uniform(-.018,.018); tube('scr',[front(x,z+h),front(x+w*.5,z-h),front(x+w,z+h*.6)],[.004,.013,.004],dark if (i+k)%4 else hot,5,3); x+=w+.03; k+=1
    ob=[]
    for x0,a in ((-.42,.3),(.42,-.35),(-.30,.9)): ob.append(tube('r',[(x0*1.7,-.34,.0),(x0*1.15,-.16,.10),(x0*.98,-.04,.42),(x0*.7+a*.1,-.02+.05,.80),(x0*.25+a*.3,.13,1.10),(a*.5,.24,1.16)],[.03,.055,.05,.04,.03,.006],bark,8,6))
    roots('r',8,(0,.03,.13),.62,bark,r=.045,up=.06,seed=4,twist=.9,sides=8); fuse(ob,.02,'grip',2)
    for x,y in ((-.3,-.2),(.25,-.22),(.05,.2)): ball('m',(.17,.13,.04),(x,y,.015),moss,3)
    finish(tris=1800,tex=512)
if WHAT=='z4wren':                                                        # Sister Wren's lamp: a leaning staff with a cold lantern, wound in silk
    st=tube('staff',[(-.10,.05,-.05),(-.05,.03,.6),(0,0,1.25),(.06,-.05,1.75),(.22,-.16,1.92),(.34,-.24,1.80)],[.045,.04,.038,.034,.028,.02],bark,10,7); sculpt(st,.008,16,'ridged')
    c=V((.34,-.24,1.42)); ob=[]
    ob.append(lathe('cap',[(.30,.012),(.26,.05),(.19,.10),(.15,.17),(.13,.175)],brass,20,thick=.012)); ob.append(lathe('foot',[(-.20,.13),(-.16,.165),(-.13,.13)],brass,20,thick=.012)); ob.append(torus('ring',.045,.010,(0,0,.33),iron,(90,0,0),14,6))
    for i in range(6): a=TAU*i/6; ob.append(tube('bar',[(math.sin(a)*.145,math.cos(a)*.145,.15),(math.sin(a)*.165,math.cos(a)*.165,0),(math.sin(a)*.14,math.cos(a)*.14,-.16)],.012,iron,6,4))
    ob.append(lathe('candle',[(.03,.02),(.02,.055),(-.12,.06),(-.16,.09)],silk,14)); ob.append(tube('wick',[(0,0,.02),(.01,0,.06),(.03,0,.085)],.008,dark,5,3))
    for o in ob: place(o,c,(6,-8,0))
    for i in range(7): z=1.0+i*.10; t=torus('sw',.05+.004*i,.010,(-.02+.012*i,-.01*i*.4,z),silk,(18*(-1)**i,10,0),12,5)
    for i in range(6): a=TAU*i/6; p=c+V((math.sin(a)*.16,math.cos(a)*.16,.12)); tube('web',[p,p*1.0+V((.03,.02,-.2)),V((.05,0,.95-.1*i))],.006,silk,4,4)
    r=roots('r',7,(-.08,.04,.16),.5,bark,r=.035,up=.1,seed=12,sides=7); ball('m',(.3,.26,.05),(-.05,.03,.0),moss,3)
    for i in range(3): cocoon(V((.10-.05*i,-.02+.05*i,.45+.23*i)),.085,False,10)
    finish(tris=2200,tex=512)
if WHAT=='z4cradle':                                                      # stone cradle the Saint got out of: solid
    b=lathe('bowl',[(.62,.98),(.70,1.0),(.66,.86),(.42,.80),(.30,.55),(.26,.02)],stone,60,lambda r,z,a,s:(r*(1+.04*math.sin(a*9)),z+.05*math.sin(a*3)*(1-s))); o=lathe('out',[(.68,.99),(.45,1.02),(.20,.86),(.06,.7),(-.02,.72)],stone,60,lambda r,z,a,s:(r*(1+.04*math.sin(a*9)),z+.05*math.sin(a*3)*(1-s))); sculpt(o,.03,7,'ridged'); sculpt(b,.02,7)
    for i in range(16): a=TAU*i/16; q=petal('q',.40,.15,pet if i%2 else ashp,curl=-.5,cup=.3,n=6,k=4,seed=i,thick=.02); place(q,(0,-.80,.40),(-58,0,0)); place(q,(0,0,0),(0,0,math.degrees(a)))
    p=ball('p',(.42,.30,.12),(.1,.25,.48),silk,4); sculpt(p,.03,7); roots('r',10,(0,0,.2),1.15,bark,r=.05,up=.1,seed=14,sides=7)
    for s in (1,-1): m=torus('m',.20,.05,(s*.0,-1.0*s,.36),warm if s>0 else brass,(90,0,0),24,8); shape(m,lambda c:V((c.x*(1-.25*(c.x>0)),c.y,c.z)))
    finish(tris=2600,tex=512)
