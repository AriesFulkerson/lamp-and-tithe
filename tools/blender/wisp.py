"""The wisp: what is left of a small flame that refused to go out. A wax mask, a shroud that burns away into a tail, hair of cold fire, an ember where the heart was.
  blender -b -t 6 -P tools/blender/wisp.py -- [draft]   -> tools/blender/out/wisp.js, copied to 3d/models/wisp.js
Clips: Idle (loop), Walking (drifting, loop), Cast (throws a spark at .22 s)"""
import sys; sys.path.insert(0, r'tools/blender')
from kit import *
start('wisp', 0, 23); rr = random.Random(9)
wax  = mat('wax', (.86,.84,.80), (.64,.62,.64), scale=6, bump=.15, edge=.5, dirt=.9, dirtcolor=(.10,.14,.28))
cloth= mat('cloth', (.34,.44,.62), (.17,.23,.40), scale=5, bump=.5, bumpscale=60, stretch=(1,1,.18), edge=.9, dirt=.9, dirtcolor=(.02,.04,.12))
trim = mat('trim', (.70,.56,.32), (.40,.28,.14), metal=True, scale=8, bump=.3, edge=.9)
dark = mat('dark', (.03,.04,.09), (.02,.02,.05), scale=5, bump=.1, edge=.1)
f1 = glow('f1', (.05,.20,.52), .8); f2 = glow('f2', (.14,.48,.95), 1.); f3 = glow('f3', (.55,.88,1.), 1.15); eye = glow('eye', (.80,.97,1.), 1.4); heart = glow('heart', (1.,.66,.24), 1.4)
rig_custom([('Hips',None,(0,0,.52)),('Chest','Hips',(0,0,.68)),('Head','Chest',(0,-.01,.82)),('Hair1','Head',(0,.03,1.04)),('Hair2','Hair1',(0,.08,1.20)),
 ('Tail1','Hips',(0,.03,.40)),('Tail2','Tail1',(0,.10,.27)),('Tail3','Tail2',(0,.21,.17)),
 ('LeftArm','Chest',(.125,-.005,.735)),('LeftFore','LeftArm',(.235,-.03,.625)),('LeftHand','LeftFore',(.255,-.135,.575)),
 ('RightArm','Chest',(-.125,-.005,.735)),('RightFore','RightArm',(-.235,-.03,.625)),('RightHand','RightFore',(-.255,-.135,.575))])
TAIL=['Chest','Hips','Tail1','Tail2','Tail3']
bend=lambda c:V((c.x,c.y+max(0,.52-c.z)**1.7*1.25,c.z))
def burn(o,z0,z1):                                                        # cloth turning to cold fire toward its end
    k=lambda c:(z0-c.z)/(z0-z1)+.45*mnoise.noise(c*13)
    paint(o,f1,lambda c,n:k(c)>.30); paint(o,f2,lambda c,n:k(c)>.58); paint(o,f3,lambda c,n:k(c)>.92)

# the shroud: gathered at the neck, open on the ember, torn into tongues below
g=lathe('shroud',[(.80,.070),(.775,.105),(.72,.140),(.62,.165),(.50,.185),(.38,.170),(.26,.125)],cloth,96,folds(.075,13,.10,3,.15),gap=.0,thick=.012)
shape(g,lambda c:bend(V((c.x,c.y*.92,c.z)))); g=dense(g,.008); sculpt(g,.007,10,'ridged',2,stretch=(1,1,.3)); dent(g,(0,-.155,.665),.085,.055); burn(g,.44,.20); bind(g,TAIL,3)
for i in range(11):                                                       # tongues of the hem, long ones behind
    a=TAU*i/11+rr.uniform(-.12,.12); r=.115; back=(1-math.cos(a))/2; L=.15+.20*back+rr.uniform(-.03,.05); p=V((math.sin(a)*r,-math.cos(a)*r*.9,.32))
    P=[p+V((0,0,.05)),p*1.0+V((math.sin(a)*.015,0,-L*.4)),V((p.x*.75+.02*math.sin(i*2),p.y*.7,.32-L*.8)),V((p.x*.35+.05*math.sin(i*3.1),p.y*.4,.32-L*1.15))]
    t=tube('tongue',P,[.045,.046,.028,.003],cloth,10,7,flat=.32); shape(t,bend); burn(t,.36,.32-L*1.05); bind(t,TAIL,3)
c=tube('core',[(0,0,.42),(0,.0,.28),(.02,.02,.14),(-.02,.06,.03),(.02,.10,-.06)],[.06,.075,.055,.03,.003],f2,12,8); shape(c,bend); paint(c,f3,lambda c_,n:mnoise.noise(c_*15)>.05); bind(c,TAIL,3)

# cowl: a rolled collar and a hood pushed half back by the fire
k=torus('collar',.098,.036,(0,.005,.795),cloth,(-10,0,0),48,14); k=dense(k,.008); sculpt(k,.012,12,'ridged',4); bind(k,['Chest','Head'],3)
h=lathe('hood',[(1.075,.085),(1.05,.130),(.98,.158),(.90,.150),(.825,.108)],cloth,72,lambda r,z,a,s:(r*(1+.035*math.sin(a*9)),z+.018*math.sin(a*3)),gap=2.15,thick=.014)
shape(h,lambda c:V((c.x,c.y+.022,c.z))); h=dense(h,.007); sculpt(h,.008,11,'ridged',5,stretch=(1,1,.5)); bind(h,'Head')
# the mask: a wax tear with hollow eyes
m=blob('mask',[((0,-.010,.965),(.112,.100,.105)),((0,-.030,.905),(.086,.080,.075)),((0,-.055,.865),(.040,.042,.035)),((.052,-.062,.918),(.040,.034,.034)),((-.052,-.062,.918),(.040,.034,.034))],wax,.006,6)
for s in (1,-1): dent(m,(s*.047,-.105,.958),.047,.036); dent(m,(s*.050,-.100,1.000),.030,-.007)
dent(m,(0,-.118,.930),.022,-.012); dent(m,(0,-.108,.886),.016,.010); sculpt(m,.003,20,'noise',3); paint(m,dark,lambda c,n:c.y<-.03 and ((abs(c.x)-.050)/.032)**2+((c.z-.957)/.039)**2<1); bind(m,'Head')
for s in (1,-1):
    e=ball('eye',(.0215,.017,.029),(0,0,0),eye,3); place(e,(s*.0485,-.092,.957),(0,s*-16,s*20)); bind(e,'Head')
    t=tube('tear',[(s*.050,-.112,.932),(s*.054,-.112,.905),(s*.053,-.103,.880)],[.0075,.0095,.004],wax,8,5); bind(t,'Head')
b=lathe('mark',[(.020,.001),(.008,.007),(-.004,.009),(-.012,.002)],f3,10); place(b,(0,-.108,1.018),(18,0,0)); bind(b,'Head')

# hair: locks of cold fire, sweeping up and back
for i in range(12):
    a=TAU*i/12+rr.uniform(-.15,.15); r=rr.uniform(.035,.085); L=.20+.16*rr.random()+.10*(math.cos(a)<0); p=V((math.sin(a)*r,-math.cos(a)*r+.012,1.035)); sw=math.sin(i*2.4)*.05
    t=tube('lock',[p,p+V((p.x*.55,-.01,L*.32)),p+V((p.x*.35+sw,.05,L*.68)),p+V((-p.x*.4+sw*1.6,.13+rr.uniform(-.02,.04),L))],[.044,.052,.032,.004],f2,10,7,flat=.6)
    paint(t,f3,lambda c_,n:(c_.z-1.03)/L+.35*mnoise.noise(c_*16)<.36); paint(t,f1,lambda c_,n:(c_.z-1.03)/L+.35*mnoise.noise(c_*16)>.80); bind(t,['Head','Hair1','Hair2'],3)

# the ember where the heart was, in a small ring
e=ball('heart',(.041,.030,.044),(0,-.150,.668),heart,3); sculpt(e,.006,30,'noise',2); bind(e,'Chest')
r=torus('ring',.052,.0085,(0,-.160,.668),trim,(82,0,0),32,8); bind(r,'Chest')
for s in (1,-1): t=tube('cord',[(s*.042,-.148,.70),(s*.070,-.125,.755),(s*.092,-.060,.800)],[.0065]*3,trim,7,6); bind(t,'Chest')

# sleeves too big for it, and small wax hands
for s,n in ((1,'Left'),(-1,'Right')):
    A,F,H=[joint(n+q) for q in ('Arm','Fore','Hand')]; bs=[n+'Arm',n+'Fore',n+'Hand']
    u=tube('sleeve',[A+V((-s*.05,0,.012)),A,A.lerp(F,.55),F,F.lerp(H,.5),F.lerp(H,.86)],[.044,.052,.050,.056,.064,.076],cloth,18,8,cap=False); modify(u,'SOLIDIFY',thickness=.010,offset=-1); sculpt(u,.007,14,'ridged',s+3); bind(u,bs[:2]+['Chest'],4)
    for i in range(4): a=TAU*i/4+.5; q=F.lerp(H,.80)+V((math.cos(a)*.05,0,math.sin(a)*.05)); t=tube('rag',[q,q+V((0,.004,-.035)),q+V((s*.012,.02,-.085-.03*(i%2)))],[.020,.018,.002],cloth,8,4,flat=.3); burn(t,q.z-.01,q.z-.09); bind(t,n+'Fore')
    d=(H-F).normalized(); w=blob('palm',[(H,(.024,.028,.020)),(H+d*.022,(.022,.022,.016)),(H-d*.04,.016)],wax,.005,4); bind(w,n+'Hand')
    for i in range(4): x=(i-1.5)*.0125; f=tube('finger',[H+d*.02+V((x,0,.002)),H+d*.052+V((x*1.5,0,.004)),H+d*.078+V((x*1.7,0,-.010))],[.0085,.0078,.004],wax,7,4); bind(f,n+'Hand')
    f=tube('thumb',[H+V((-s*.016,-.004,.004)),H+d*.022+V((-s*.036,0,.016)),H+d*.044+V((-s*.038,0,.018))],[.0085,.0075,.004],wax,7,4); bind(f,n+'Hand')

def loop(L,amp,ph,ax,n=8,mul=1): return [(L*i/n,tuple(b+a*math.sin(TAU*(mul*i/n)+ph) for a,b in zip(amp,ax))) for i in range(n+1)]
def drift(name,L,lean,tail,arm,k):
    clip(name,L,{'Hips':loop(L,(3*k,3,4),0,(lean,0,0)),'Chest':loop(L,(2,2.5,3),.8,(lean*.3,0,0)),'Head':loop(L,(3,4,5),1.7,(-lean*.9,0,0)),
     'Hair1':loop(L,(7,6,0),.4,(-lean*.9,0,0),16,2),'Hair2':loop(L,(13,12,0),-.9,(-lean*1.1,0,0),16,2),
     'Tail1':loop(L,(6*k,7,5),-.6,(tail*.4,0,0)),'Tail2':loop(L,(10*k,13,8),-1.6,(tail*.5,0,0)),'Tail3':loop(L,(14*k,20,14),-2.7,(tail*.6,0,0)),
     'LeftArm':loop(L,(6,5,3),.3,(arm,-8,0)),'RightArm':loop(L,(6,5,3),1.4,(arm,8,0)),'LeftFore':loop(L,(8,3,3),-.7,(arm*.5-6,0,0)),'RightFore':loop(L,(8,3,3),.5,(arm*.5-6,0,0)),'LeftHand':loop(L,(12,0,6),-1.6,(8,0,0)),'RightHand':loop(L,(12,0,6),-.4,(8,0,0))},loop(L,(0,0,.022),0,(0,0,0)))
drift('Idle',2.4,0,0,0,1.); drift('Walking',1.2,20,26,24,1.25)
Z0=(0,0,0)
clip('Cast',.6,{'Hips':[(0,Z0),(.14,(-13,0,12)),(.24,(17,0,-8)),(.36,(11,0,-4)),(.6,Z0)],'Chest':[(0,Z0),(.14,(-9,0,12)),(.24,(12,0,-12)),(.38,(7,0,-6)),(.6,Z0)],'Head':[(0,Z0),(.14,(11,0,-14)),(.25,(-14,0,12)),(.6,Z0)],
 'Hair1':[(0,Z0),(.16,(12,0,0)),(.30,(-26,0,0)),(.45,(8,0,0)),(.6,Z0)],'Hair2':[(0,Z0),(.18,(18,0,0)),(.33,(-38,0,0)),(.48,(14,0,0)),(.6,Z0)],'Tail1':[(0,Z0),(.16,(12,0,0)),(.3,(-18,0,0)),(.6,Z0)],'Tail2':[(0,Z0),(.2,(16,0,0)),(.34,(-24,0,0)),(.6,Z0)],'Tail3':[(0,Z0),(.24,(20,0,0)),(.38,(-30,0,0)),(.6,Z0)],
 'RightArm':[(0,Z0),(.14,(52,18,-30)),(.23,(-66,0,16)),(.36,(-48,0,10)),(.6,Z0)],'RightFore':[(0,Z0),(.14,(-34,0,0)),(.23,(6,0,0)),(.36,(0,0,0)),(.6,Z0)],'RightHand':[(0,Z0),(.14,(-26,0,0)),(.25,(26,0,0)),(.6,Z0)],
 'LeftArm':[(0,Z0),(.14,(-26,0,0)),(.25,(30,-14,0)),(.6,Z0)],'LeftFore':[(0,Z0),(.14,(-16,0,0)),(.25,(8,0,0)),(.6,Z0)],'LeftHand':[(0,Z0),(.6,Z0)]},[(0,Z0),(.14,(0,.03,.02)),(.24,(0,-.05,0)),(.6,Z0)])
finish(tris=4400, tex=1024, cage=.02)
