import sys; sys.path.insert(0, r'tools/blender/z4')
from z4common import *
start('z4gardener', 4, 11)
pet = mat('petal', (.74,.80,.88), (.42,.52,.70), scale=5, bump=.15, stretch=(1,1,1), edge=.5, dirt=.75, dirtcolor=(.05,.08,.18))
pet2 = mat("petal2", (.34,.42,.66), (.17,.22,.44), scale=6, bump=.15, edge=.5, dirt=.8, dirtcolor=(.03,.05,.12))
robe = mat("robe", (.055,.085,.15), (.03,.04,.09), scale=5, bump=.5, bumpscale=50, stretch=(1,1,.25), edge=.6, low=(.26,.27,.30), lowto=(0,.3))
leaf = mat('leaf', (.17,.25,.20), (.07,.12,.12), scale=7, bump=.3, edge=.6)
face = mat("face", (.78,.76,.68), (.50,.47,.42), scale=9, bump=.6, bumpscale=40, stretch=(1,1,.3), edge=.5, dirt=.9, dirtcolor=(.03,.03,.06))
skin = mat('bark', (.50,.47,.42), (.25,.22,.21), scale=9, bump=.7, bumpscale=40, stretch=(1,1,.3), edge=.6)
silk = mat('silk', SILK, (.55,.58,.66), scale=8, bump=.2, stretch=(1,1,.2))
brass = mat('brass', (.62,.42,.20), (.30,.22,.14), metal=True, scale=8, bump=.3, edge=.6)
iron = mat('iron', (.45,.50,.58), (.22,.25,.32), metal=True, scale=8, bump=.3, edge=.9)
glowb = glow('sap', BLUE, 1.0); eye = glow('eye', (.55,.9,1.0), 1.4)

# stooped body: the head hangs far forward under a huge flower of a hat
rig_custom([('Hips',None,(0,.05,.62)),('Spine','Hips',(0,.05,.80)),('Chest','Spine',(0,-.02,1.08)),('Head','Chest',(0,-.22,1.26)),
  ('LeftArm','Chest',(.20,-.06,1.16)),('LeftForeArm','LeftArm',(.40,-.16,.92)),('LeftHand','LeftForeArm',(.50,-.42,.80)),
  ('RightArm','Chest',(-.20,-.06,1.16)),('RightForeArm','RightArm',(-.40,-.12,.90)),('RightHand','RightForeArm',(-.50,-.36,.86)),
  ('SkirtL','Hips',(.12,.05,.5)),('SkirtR','Hips',(-.12,.05,.5)),('SkirtB','Hips',(0,.2,.5))])
SK = ['Hips','SkirtL','SkirtR','SkirtB']
r = lathe('robe', [(1.22,.10),(1.12,.21),(.95,.25),(.72,.24),(.45,.33),(.18,.46),(.02,.56)], robe, 80, folds(.075, 13, .10, 3, .3))
shape(r, lambda c: V((c.x*1.0, c.y*.9 + .05 - max(0,c.z-.7)**1.4*.62, c.z)))
sculpt(r, .02, 7, 'ridged', 1); bind(r, ['Chest','Spine']+SK, 3)
# leaf cape: three rows, like shingles
for row,(z,rr,n,L,t) in enumerate([(.72,.24,13,.30,-66),(.90,.22,12,.28,-58),(1.07,.15,10,.27,-44)]):
    c = ring_petals('leafs%d'%row, n, (0,.05-(max(0,z-.7)**1.4)*.62,z), L, .085, leaf if row!=1 else pet2, tilt=t, r0=rr, phase=row*14, seed=row+2, curl=-.25, cup=.3, n=7, k=4, thick=.012, ragged=.12)
    bind(c, ['Chest','Spine','Hips'])
hump = blob('hump', [((0,.09,1.05),(.22,.18,.18)),((.13,.02,1.13),.13),((-.13,.02,1.13),.13),((0,-.10,1.19),.11)], robe, .018); sculpt(hump,.02,8); bind(hump,'Chest')
# head: a long pale bark mask pushed out under the brim, slit eyes, sap running from them
h = blob('head', [((0,-.30,1.24),(.135,.13,.15)),((0,-.40,1.16),(.095,.08,.14)),((0,-.45,1.02),(.052,.05,.13)),((0,-.445,1.20),(.03,.05,.12)),((.07,-.40,1.27),(.05,.045,.03)),((-.07,-.40,1.27),(.05,.045,.03))], face, .009, 4)
for s in (1,-1): dent(h, (s*.062,-.455,1.205), .068, .055)
sculpt(h, .010, 15, 'ridged', 2); bind(h, 'Head')
for s in (1,-1):
    e = ball('eye', (.040,.02,.020), (0,0,0), eye, 2); place(e, (s*.060,-.435,1.205), (0, s*-22, 0)); bind(e,'Head')
d = drips('tears', [(.055,-.468,1.185),(-.055,-.468,1.185),(.074,-.455,1.18)], glowb, (.10,.2), .010, 3); bind(d,'Head')
# the hat: a ragged pale flower, drooping, three layers and a bud that glows
hat=[]
def hatfix(c):
    a=math.atan2(c.x, -(c.y+.22)); R=math.hypot(c.x,c.y+.22); k=1-.46*max(0,math.cos(a))**3*min(1,R/.5); x=c.x*k; y=(c.y+.22)*k; z=c.z-1.4; t=-.30
    return V((x, -.13+y*math.cos(t)-z*math.sin(t), 1.50+z*math.cos(t)+y*math.sin(t)))
HC=(0,-.22,1.40)
hat.append(ring_petals('hat0', 11, (0,-.22,1.375), .60, .165, pet2, tilt=-17, r0=.06, seed=5, curl=-.42, cup=-.2, n=10, k=7, thick=.014, ragged=.09))
hat.append(ring_petals('hat1', 10, (0,-.22,1.42), .47, .15, pet, tilt=-3, r0=.05, phase=17, seed=6, curl=-.45, cup=.35, n=10, k=7, thick=.014, ragged=.07))
hat.append(ring_petals('hat2', 8, (0,-.22,1.46), .30, .115, pet, tilt=24, r0=.03, phase=5, seed=7, curl=-.2, cup=.6, n=9, k=6, thick=.013))
hat.append(ring_petals('hat3', 6, (0,-.22,1.47), .19, .075, pet2, tilt=52, r0=.02, phase=33, seed=8, curl=-.1, cup=.8, n=8, k=5, thick=.012))
for o in hat: shape(o, hatfix); bind(o,"Head")
bud = blob("bud", [((0,-.10,1.62),(.09,.09,.11)),((.07,-.13,1.60),.05),((-.065,-.10,1.60),.05),((0,-.04,1.60),.05)], glowb, .012, 3); bind(bud,"Head")
# silk veil strands under the hat brim
rr=random.Random(3); st=[]
for i in range(15):
    a=TAU*i/15+.2; R=.40+rr.uniform(-.05,.07); x=math.sin(a)*R; y=-.22-math.cos(a)*R; z=1.44+(y+.22)*-.22-.09; L=rr.uniform(.16,.42)
    if abs(x)<.26 and y<-.3: continue
    st.append(tube('strand',[(x,y,z),(x*1.02,y,z-L*.5),(x*1.0+rr.uniform(-.03,.03),y+.01,z-L)],[.007,.006,.002],silk,5,4))
    if i%3==0: st.append(ball('bead',.018,(x,y,z-L),silk,2))
st=join(st,'veil'); bind(st,'Head')
# arms: thin bark limbs in wide sleeves, twig fingers
for s,side in ((1,'Left'),(-1,'Right')):
    A=joint(side+'Arm'); F=joint(side+'ForeArm'); H=joint(side+'Hand'); bs=[side+'Arm',side+'ForeArm']
    sl=tube('sleeve',[A+V((-s*.06,.02,0)),A+V((s*.05,0,-.06)),F+V((0,0,.02)),F.lerp(H,.45)],[.10,.10,.095,.13],robe,18,8,cap=True); sculpt(sl,.025,8,'ridged',4+s); bind(sl,bs)
    ar=tube('arm',[F,F.lerp(H,.6)+V((0,0,.012)),H],[.045,.034,.032],skin,10); sculpt(ar,.008,18,'ridged'); bind(ar,[side+'ForeArm'])
    fg=[ball('palm',(.045,.05,.03),H+V((0,-.02,0)),skin,3)]
    for i in range(4): x=(i-1.5)*.024; fg.append(tube('fing',[H+V((x,-.03,0)),H+V((x*1.6,-.085,-.004)),H+V((x*1.5,-.10,-.055)),H+V((x*1.2,-.065,-.085))],[.014,.012,.010,.005],skin,7,4))
    fg.append(tube('th',[H+V((-s*.03,0,0)),H+V((-s*.07,-.03,-.03)),H+V((-s*.05,-.055,-.06))],[.014,.011,.005],skin,7,4)); fg=join(fg,'hand'); bind(fg,side+'Hand')
# left hand: a round watering can full of light, right hand: a long pruning hook
H=joint('LeftHand'); c=V((H.x+.02,H.y-.06,H.z-.30))
can=lathe('can',[(-.12,.02),(-.115,.10),(-.03,.14),(.06,.115),(.10,.085)],brass,32,thick=.014); sculpt(can,.006,9); place(can,c); bind(can,'LeftHand')
liq=ball('liq',(.085,.085,.03),c+V((0,0,.085)),glowb,3); bind(liq,'LeftHand')
sp=tube('spout',[c+V((0,-.11,-.05)),c+V((0,-.22,.0)),c+V((0,-.30,.12))],[.034,.022,.017],brass,12); bind(sp,'LeftHand')
ro=lathe('rose',[(0,.004),(.0,.045),(-.045,.02)],brass,20,thick=.006); place(ro,c+V((0,-.315,.135)),(55,0,0)); bind(ro,'LeftHand')
ha=tube('handle',[c+V((0,.09,.08)),c+V((0,.07,.24)),c+V((0,-.03,.27)),c+V((0,-.09,.09))],.013,brass,9); bind(ha,'LeftHand')
dd=drips('spill',[c+V((0,-.335,.12)),c+V((.02,-.33,.12)),c+V((-.018,-.325,.12))],glowb,(.06,.16),.009,5); bind(dd,'LeftHand')
H=joint('RightHand'); x,y=H.x,H.y-.045
po=tube('pole',[(x,y+.03,.10),(x+.012,y,.55),(x-.01,y,1.1),(x,y-.02,1.66)],[.018,.02,.018,.016],skin,10); sculpt(po,.006,14,'ridged'); bind(po,'RightHand')
bl=[]; 
def hook(n=14):
    vs=[];fs=[]
    for i in range(n+1):
        u=i/n; a=-.5+u*3.6; R=.17*(1-.15*u); w=.055*math.sin(pi*min(1,u*.92+.08))**.8+.002; cy=-math.sin(a)*R-.05; cz=math.cos(a)*R*-1+.17
        n1=V((0,-math.sin(a),-math.cos(a)))
        for q,t in ((w,0),(0,.011),(-w*.6,0),(0,-.011)): p=V((0,cy,cz))+n1*q; vs.append((t,p.y,p.z))
    for i in range(n):
        for j in range(4): fs.append((i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j))
    return from_data('hook',vs,fs,iron)
hk=hook(); place(hk,(x,y-.02,1.60)); bind(hk,'RightHand')
wrap=[torus('wr',.022,.007,(x,y-.02,1.50+i*.016),silk,(8*(-1)**i,0,0),14,6) for i in range(6)]; wrap=join(wrap,'wrap'); bind(wrap,'RightHand')
# a belt of silk with little cocoons on strings
bt=torus('belt',.245,.022,(0,.045,.70),silk); sculpt(bt,.01,14); bind(bt,'Hips')
for i,(a,L) in enumerate([(.5,.18),(.95,.26),(-.7,.22),(-1.2,.15)]):
    px,py=math.sin(a)*.29,.045-math.cos(a)*.29
    q=join([tube('s',[(px*.9,py*.9,.70),(px,py,.70-L)],.005,silk,5,3),ball('c',(.035,.035,.062),(px*1.03,py*1.03,.66-L),silk,3)],'coc'); sculpt(q,.006,20,'ridged'); bind(q,'Hips')
W={'Hips':[(0,(0,0,-5)),(.35,(3,0,0)),(.7,(0,0,5)),(1.05,(3,0,0)),(1.4,(0,0,-5))],'Spine':[(0,(4,4,0)),(.7,(4,-4,0)),(1.4,(4,4,0))],
 'Head':[(0,(4,-5,4)),(.35,(-2,0,0)),(.7,(4,5,-4)),(1.05,(-2,0,0)),(1.4,(4,-5,4))],
 'LeftArm':[(0,(-14,0,0)),(.7,(10,0,0)),(1.4,(-14,0,0))],'RightArm':[(0,(8,0,0)),(.7,(-10,0,0)),(1.4,(8,0,0))],'LeftForeArm':[(0,(-4,0,0)),(.8,(8,0,0)),(1.4,(-4,0,0))],
 'LeftHand':[(0,(10,0,0)),(.8,(-8,0,0)),(1.4,(10,0,0))],
 'SkirtL':[(0,(-16,0,0)),(.7,(14,0,0)),(1.4,(-16,0,0))],'SkirtR':[(0,(14,0,0)),(.7,(-16,0,0)),(1.4,(14,0,0))],'SkirtB':[(0,(4,8,0)),(.7,(4,-8,0)),(1.4,(4,8,0))]}
clip('Walking',1.4,W,[(0,(0,0,0)),(.35,(.012,0,.03)),(.7,(0,0,0)),(1.05,(-.012,0,.03)),(1.4,(0,0,0))])
clip('Running',.8,{k:[(t*.8/1.4,tuple(1.5*x for x in v)) for t,v in ks] for k,ks in W.items()},[(0,(0,0,0)),(.2,(0,0,.05)),(.4,(0,0,0)),(.6,(0,0,.05)),(.8,(0,0,0))])
clip('Punch',1.1,{'Spine':[(0,(0,0,0)),(.35,(-12,0,-30)),(.6,(22,0,25)),(.8,(20,0,22)),(1.1,(0,0,0))],'RightArm':[(0,(0,0,0)),(.35,(-60,0,-20)),(.6,(-35,0,30)),(.8,(-30,0,30)),(1.1,(0,0,0))],'RightHand':[(0,(0,0,0)),(.35,(-25,0,0)),(.6,(70,0,0)),(.8,(70,0,0)),(1.1,(0,0,0))],'Head':[(0,(0,0,0)),(.6,(-10,0,-12)),(1.1,(0,0,0))]})
clip('Pour',1.6,{'Spine':[(0,(0,0,0)),(.4,(10,0,-10)),(1.2,(10,0,-6)),(1.6,(0,0,0))],'LeftArm':[(0,(0,0,0)),(.4,(-55,0,0)),(1.2,(-50,0,0)),(1.6,(0,0,0))],'LeftHand':[(0,(0,0,0)),(.4,(55,0,0)),(1.2,(50,0,0)),(1.6,(0,0,0))],'Head':[(0,(0,0,0)),(.4,(-8,0,-10)),(1.2,(-8,8,-8)),(1.6,(0,0,0))]})
fin(6500,768,384)
