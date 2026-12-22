import sys; sys.path.insert(0, r'tools/blender/z4')
from z4common import *
# THE GARDENER (optional boss): a tall quiet woman grown into her own garden. Root skirt, porcelain face, a crown of pruned branches, one arm of shears
start('z4keeper', 4, 31)
bark = mat('bark', (.44,.43,.44), (.20,.18,.21), scale=6, bump=.8, bumpscale=34, stretch=(1,1,.3), edge=.8, dirt=.85)
robe = mat('robe', (.05,.10,.14), (.025,.04,.09), scale=4, bump=.5, bumpscale=44, stretch=(1,1,.25), edge=.6)
moss = mat('moss', (.13,.23,.17), (.06,.11,.11), scale=8, bump=.7, bumpscale=50, edge=.7)
pet = mat('petal', (.78,.83,.90), (.45,.54,.74), scale=5, bump=.15, edge=.4, dirt=.8, dirtcolor=(.05,.08,.18))
pet2 = mat('petal2', (.32,.40,.64), (.17,.22,.44), scale=6, bump=.15, edge=.5, dirt=.8)
porc = mat('porcelain', (.90,.88,.84), (.80,.78,.76), scale=3, bump=.03, edge=.1, dirt=.9, dirtcolor=(.10,.12,.22), fine=.05)
skin = mat('skin', (.62,.62,.60), (.42,.44,.48), scale=8, bump=.3, edge=.4)
iron = mat('iron', (.55,.60,.68), (.25,.28,.36), metal=True, scale=7, bump=.35, edge=1.)
rust = mat('brass', (.60,.38,.18), (.28,.18,.12), metal=True, scale=7, bump=.4, edge=.6)
sap = glow('sap', BLUE, 1.1); fruit = glow('fruit', (.55,.85,1.), 1.0, base=(.7,.9,1.)); warm = glow('warm', (1.,.75,.45), 1.0)
rig_human('organist'); LEG=['Hips','LeftUpLeg','LeftLeg','RightUpLeg','RightLeg']
# under-robe
r = lathe('robe', [(1.50,.07),(1.40,.15),(1.22,.14),(1.06,.155),(.80,.27),(.45,.40),(.10,.50)], robe, 90, folds(.07,15,.12,2,.3)); shape(r,lambda c:V((c.x,c.y+.04,c.z))); sculpt(r,.02,8,'ridged',1); bind(r,['Spine2','Spine1','Spine']+LEG,3)
# the skirt of roots: thick ones braided from the waist, crawling out over the floor
rt = roots('roots', 17, (0,.03,1.05), .82, bark, r=.050, up=-.30, seed=5, twist=.5, sides=11)
def flare(c):
    R=math.hypot(c.x,c.y-.03); a=math.atan2(c.x,-(c.y-.03)); want=.13+.42*(1-min(1,c.z/1.0))**1.3
    if c.z>.08 and R<want: k=want/max(R,.01); return V((c.x*k,(c.y-.03)*k+.03,c.z))
    return c
shape(rt,flare); sculpt(rt,.016,12,'ridged',3); bind(rt,LEG,2)
sm = roots('small', 20, (0,.03,.80), .92, bark, r=.022, up=-.25, seed=9, twist=.9, sides=8); shape(sm,flare); bind(sm,LEG,2)
# moss and pale flowers caught between the roots
rr=random.Random(4)
for i in range(13):
    a=TAU*i/13+rr.uniform(-.2,.2); z=rr.uniform(.18,.72); R=.17+.42*(1-z)**1.3
    p=(math.sin(a)*R,.03-math.cos(a)*R,z)
    if i%2: q=ball('m',(.07,.07,.05),p,moss,3); sculpt(q,.03,14,seed=i)
    else:
        q=join([ring_petals('fl',7,(0,0,0),.085,.032,pet,tilt=28,r0=.008,seed=i,n=5,k=4,thick=.008,cup=.4),ball('c',.022,(0,0,.018),sap,2)],'fl'); place(q,p,(62,0,math.degrees(a)))
    bind(q,LEG,2)
# torso of woven switches, a heavy belt with tools
for k in range(12):
    a0=TAU*k/12; pts=[]
    for j in range(6): z=1.04+j*.085; a=a0+(j*.42)*(1 if k%2 else -1); R=.165-.03*math.sin(j/5*pi)+(.02 if j==5 else 0); pts.append((math.sin(a)*R,.045-math.cos(a)*R*.85,z))
    t=tube('weave',pts,.013,bark,7,5); bind(t,['Hips','Spine','Spine1','Spine2'],3)
b=torus('belt',.185,.028,(0,.045,1.04),rust); sculpt(b,.012,16); bind(b,'Hips')
for a,L in ((.5,.20),(.85,.26),(-.6,.24)):
    x,y=math.sin(a)*.20,.045-math.cos(a)*.20
    q=join([tube('s',[(x,y,1.03),(x*1.25,y*1.25-.01,1.03-L)],.007,rust,6,3),tube('k',[(x*1.25,y*1.25-.01,1.03-L),(x*1.3,y*1.3-.02,.96-L),(x*1.45,y*1.3-.02,.90-L)],[.018,.02,.002],iron,8,4)],'tool'); bind(q,'Hips')
# chest, neck and the shoulder ring of petals
ch=blob('chest',[((0,.04,1.45),(.14,.10,.10)),((.10,.05,1.53),.07),((-.10,.05,1.53),.07),((0,.04,1.60),.052),((0,.035,1.68),.045)],skin,.012); bind(ch,['Spine2','Neck'],4)
a=ring_petals('col1',13,(0,.05,1.545),.42,.115,pet2,tilt=-20,r0=.07,seed=3,curl=-.55,cup=-.2,n=9,k=6,thick=.013,ragged=.08); bind(a,['Spine2'])
a=ring_petals('col2',11,(0,.05,1.575),.31,.095,pet,tilt=0,r0=.06,phase=14,seed=4,curl=-.6,cup=.3,n=9,k=6,thick=.013,ragged=.06); bind(a,['Spine2'])
# face: smooth, asleep, sap running from closed eyes
hd=blob('head',[((0,.03,1.80),(.105,.115,.125)),((0,-.035,1.76),(.078,.07,.105)),((0,-.065,1.68),(.035,.035,.03))],porc,.008,5)
for s in (1,-1): dent(hd,(s*.040,-.098,1.785),.045,.020); dent(hd,(s*.040,-.088,1.775),.022,-.010); dent(hd,(s*.055,-.085,1.735),.04,-.008)
dent(hd,(0,-.115,1.752),.024,-.028); dent(hd,(0,-.105,1.775),.018,-.012); dent(hd,(0,-.10,1.712),.018,-.012); bind(hd,'Head')
lp=tube('lips',[(-.022,-.108,1.712),(0,-.117,1.710),(.022,-.108,1.712)],[.003,.008,.003],pet2,8,5); bind(lp,'Head')
for s in (1,-1):
    e=tube('lid',[(s*.016,-.104,1.777),(s*.040,-.103,1.768),(s*.066,-.080,1.779)],[.004,.0065,.004],sap,7,6); bind(e,'Head')
d=drips('tears',[(.036,-.112,1.768),(-.036,-.112,1.768),(.056,-.100,1.77)],sap,(.07,.17),.0058,4); bind(d,'Head')
# the face is made a little too big for the body, so it reads from far away
for o in list(PARTS):
    if o.name.split(".")[0] in ("head","lips","lid","tears"): place(o,(0,-.02,-.04)); place(o,(0,0,-1.78*.28),(0,0,0),1.28)
# hair of hanging leaves, then the crown of pruned branches with fruit of light
for i in range(20):
    a=1.25+(TAU-2.5)*i/19; q=petal('hair',.44+.1*math.sin(i*2.3),.052,moss if i%3 else pet2,curl=-.2,cup=.3,n=7,k=4,thick=.012,seed=i,ragged=.15); place(q,(0,-.09,0),(74,0,0)); place(q,(0,.04,1.86-.02*(i%2)),(0,0,math.degrees(a))); bind(q,['Head','Neck','Spine2'],3)
band=torus('band',.118,.022,(0,.022,1.865),bark,(-8,0,0)); sculpt(band,.012,18); bind(band,'Head')
dirs=[]
for i in range(9): a=TAU*i/9+.35; dirs.append((V((math.sin(a)*1.5,-math.cos(a)*1.3+.2,.62+.25*math.cos(a+pi))),.40+.06*math.sin(i*2)))
tw,tips=twigs('crown',(0,.03,1.88),dirs,bark,.024,seed=6,split=2,sides=7); bind(tw,'Head')
rr=random.Random(8); rr.shuffle(tips)
for i,p in enumerate(tips[:26]):
    if i<13: f=lathe('fruit',[(.03,.004),(.018,.018),(-.01,.032),(-.042,.022),(-.052,.003)],fruit,12); place(f,p-V((0,0,.02)),(0,0,0),1.05)
    else: f=ring_petals('bl',6,p,.075,.03,pet,tilt=30,seed=i,n=4,k=3,thick=.007,cup=.5)
    bind(f,'Head')
# arms
for s,side in ((1,'Left'),(-1,'Right')):
    A,F,H=[joint(side+n) for n in ('Arm','ForeArm','Hand')]; bs=[side+'Arm',side+'ForeArm']
    u=tube('arm',[A+V((-s*.05,0,.02)),A,F,F.lerp(H,.5),H],[.06,.055,.042,.038,.03],skin,14,8); sculpt(u,.006,14,'ridged'); bind(u,bs+[side+'Hand'],5)
    # sleeves that hang open
    def sf(rad,z,a,q,s=s): return (rad*(1+.10*math.sin(a*7)*q),z)
    sl=lathe('sleeve',[(0,.07),(-.12,.085),(-.26,.13),(-.40,.21)],robe,44,folds(.10,9,.10,7+s,.2),thick=.012); dr=(H-A).normalized(); sl.data.transform(Matrix.Translation(A+V((0,0,.02))) @ (-dr).to_track_quat('Z','Y').to_matrix().to_4x4()); bind(sl,bs,4)
    for k in range(5): z=.12+.09*k; c=A.lerp(H,min(1,z*1.25)); t=torus('vine',.05-.006*k*.5,.008,c,bark,(30*(-1)**k,40*s,0),14,6); bind(t,bs,5)
H=joint('LeftHand')
for i in range(5): x=(i-2)*.022; f=tube('fing',[H+V((x*.6,-.01,-.01)),H+V((x*1.6+.02,-.06,-.07)),H+V((x*2+.03,-.075,-.15)),H+V((x*2.1+.03,-.05,-.21))],[.018,.014,.011,.004],skin,8,4); bind(f,'LeftHand')
# a seed lantern that hangs from the left hand
c=H+V((.04,-.05,-.36)); q=[tube('cord',[H+V((.03,-.06,-.1)),c+V((0,0,.12))],.006,bark,6,3)]
for i in range(7): a=TAU*i/7; q.append(tube('rib',[c+V((0,0,.12)),c+V((math.sin(a)*.085,math.cos(a)*.085,.03)),c+V((math.sin(a)*.07,math.cos(a)*.07,-.08)),c+V((0,0,-.13))],[.012,.011,.010,.012],bark,7,5))
q=join(q,'cage'); bind(q,'LeftHand'); g=ball('light',(.055,.055,.075),c+V((0,0,-.01)),sap,3); bind(g,'LeftHand')
# the shears: the right hand is gone, two long blades have grown in its place
H=joint('RightHand'); F=joint('RightForeArm'); dr=(H-F).normalized()
def blade(sd):
    vs=[];fs=[];n=18
    for i in range(n+1):
        u=i/n; y=u*.95; w=.115*(1-u)**.65*(1+.4*math.sin(u*pi)); off=sd*(.012+.17*math.sin(u*pi*.62)*(1-.55*u)); 
        for px,pz in ((off+sd*w,0),(off+sd*w*.5,.013),(off-sd*w*.35,.004),(off+sd*w*.5,-.013)): vs.append((px,-y,pz))
    for i in range(n):
        for j in range(4): fs.append((i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j))
    return from_data('blade',vs,fs,iron)
bl=[blade(1),blade(-1)]; j=ball('bolt',(.045,.045,.045),(0,-.03,0),rust,3); knot=blob('knot',[((0,.03,0),.055),((.05,-.03,0),.032),((-.05,-.03,0),.032),((0,-.02,.02),.035)],bark,.01); sculpt(knot,.01,16,'ridged')
m=Matrix.Translation(H) @ (dr*.8+V((0,-.55,.1))).to_track_quat('-Y','Z').to_matrix().to_4x4()
for o in bl+[j,knot]: o.data.transform(m); bind(o,'RightHand')
fin(12500)
