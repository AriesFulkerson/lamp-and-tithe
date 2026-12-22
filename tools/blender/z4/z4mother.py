import sys; sys.path.insert(0, r'tools/blender/z4')
from z4common import *
# THE MOTHER OF MOTHS (last night): a moth the size of a chapel in a gown of cocoons, four arms, one of the lost held to her chest
start('z4mother', 4, 51)
fur = mat('fur', (.60,.59,.62), (.36,.36,.46), scale=9, bump=1., bumpscale=55, stretch=(1,1,.35), edge=.5, dirt=.8, dirtcolor=(.10,.11,.22))
silk = mat("silk", (.17,.18,.34), (.08,.09,.20), scale=6, bump=.5, bumpscale=70, stretch=(1,1,.15), edge=.7, dirt=.85, dirtcolor=(.02,.02,.08), low=(.30,.33,.46), lowto=(0,.28))
veilm = mat("veil", (.17,.13,.26), (.08,.06,.15), scale=6, bump=.4, bumpscale=60, stretch=(1,1,.2), edge=.8)
wingm = mat('wing', (.46,.54,.68), (.24,.32,.52), scale=3, bump=.35, bumpscale=26, edge=.5, dirt=.7)
dark = mat('dark', (.10,.09,.20), (.05,.045,.12), scale=5, bump=.3, edge=.6)
chit = mat("chitin", (.20,.15,.27), (.09,.07,.14), scale=7, bump=.35, edge=.8, metal=False)
rose = mat('rose', (.66,.42,.46), (.42,.26,.34), scale=5, bump=.3, edge=.5)
coco = mat('cocoon', (.84,.78,.64), (.56,.50,.42), scale=12, bump=.8, bumpscale=40, stretch=(1,1,3), edge=.5, dirt=.8)
eye = glow('eye', (.80,.95,1.), 1.25); lite = glow('inner', (1.,.78,.42), 1.0); blue = glow('blue', BLUE, 1.05)
rig_human('organist'); LEG=['Hips','LeftUpLeg','LeftLeg','RightUpLeg','RightLeg']
for s,n in ((1,'L'),(-1,'R')): bone_add('Wing'+n,'Spine2',(s*.07,.16,1.50)); bone_add('Low'+n,'Spine1',(s*.07,.16,1.34)); bone_add('Ant'+n,'Head',(s*.05,.0,1.88))
# the gown: spun silk, belling out, with children asleep in it
g=lathe('gown',[(1.42,.10),(1.30,.15),(1.12,.15),(.98,.21),(.74,.36),(.46,.46),(.18,.52),(.02,.60)],silk,100,folds(.055,21,.10,5,.35)); shape(g,lambda c:V((c.x,c.y*(1+.12*(c.y>0))+.04+max(0,.6-c.z)*.12*(c.y>0),c.z))); sculpt(g,.022,6,'ridged',2,stretch=(1,1,.5)); bind(g,['Spine2','Spine1','Spine']+LEG,3)
rr=random.Random(3); spots=[]
for k in range(200):
    a=rr.uniform(0,TAU); z=rr.uniform(.20,.86); R=.16+.42*min(1,max(0,(1.02-z)/.9))**.75; p=V((math.sin(a)*R,.045-math.cos(a)*R,z))
    if all((p-q).length>.19 for q in spots): spots.append(p)
    if len(spots)>=15: break
for i,p in enumerate(spots):
    L=rr.uniform(.085,.125); w=L*.50; q=lathe('coc',[(L,.004),(L*.7,w*.75),(0,w),(-L*.7,w*.7),(-L,.004)],coco,22,lambda r,z,a,s:(r*(1+.07*math.sin(z*210+a*2)),z))
    if i%3: paint(q,lite,lambda c,n,w=w: c.y<-w*.45 and abs(c.x)<w*.42*(1-abs(c.z)/L) )
    a=math.atan2(p.x,-(p.y-.045)); place(q,(0,0,0),(-16,rr.uniform(-18,18),0)); place(q,p,(0,0,math.degrees(a))); bind(q,LEG,2)
    for s in (1,-1): t=tube('thread',[p+V((0,0,L*.8)),p*1.0+V((s*.05,0,L+.06)),V((p.x*.86,p.y*.86,p.z+L+.13))],.0045,silk,5,3); bind(t,LEG,2)
# abdomen rings showing at the waist, a great ruff of fur
for i in range(5): z=1.02+i*.075; t=torus('ring',.150-.010*i+.012*(i==0),.036,(0,.045,z),chit if i%2 else fur); sculpt(t,.012,16,seed=i); bind(t,['Hips','Spine','Spine1'],4)
rf=blob('ruff',[((math.sin(a)*.17,.045-math.cos(a)*.14,1.53+.05*math.cos(a*2)),(.105,.10,.095)) for a in [TAU*i/11 for i in range(11)]]+[((0,.05,1.50),(.17,.13,.15)),((0,-.06,1.42),(.10,.08,.11)),((0,.15,1.42),(.13,.10,.15))],fur,.014,3); sculpt(rf,.030,13,'ridged',2,stretch=(1,1,.45)); sculpt(rf,.012,26,'ridged',3); bind(rf,['Spine2','Spine1'],4)
tuf=[]
for i in range(44):
    a=TAU*i/44+rr.uniform(-.05,.05); R=.20+rr.uniform(-.02,.03); p=V((math.sin(a)*R,.045-math.cos(a)*R*.88,1.52+rr.uniform(-.05,.09))); d=V((math.sin(a),-math.cos(a),-.35+rr.uniform(-.3,.3))); tuf.append(tube('tuft',[p,p+d*.075,p+d*.12+V((0,0,-.05))],[.026,.017,.002],fur,6,3))
t=join(tuf,'tufts'); bind(t,['Spine2'])
# head: small moth face, huge soft eyes, a crown-like brow; a veil of silk falls behind it
hd=blob('head',[((0,.03,1.79),(.105,.11,.115)),((0,-.05,1.74),(.075,.07,.08)),((0,-.085,1.69),(.035,.04,.04)),((0,.02,1.88),(.075,.08,.06))],fur,.008,4); sculpt(hd,.012,22,'ridged',2,lambda c:1 if c.y>-.03 else .2)
for s in (1,-1): dent(hd,(s*.074,-.075,1.775),.07,.035)
bind(hd,'Head')
for s in (1,-1):
    e=ball("eye",(.062,.040,.070),(0,0,0),eye,3); paint(e,dark,lambda c,n:(c.x*s-.004)**2+(c.z+.008)**2<.020**2 and c.y<0); place(e,(s*.070,-.066,1.778),(8,s*-10,s*36)); bind(e,'Head')
    b=tube('brow',[(s*.015,-.115,1.80),(s*.06,-.115,1.845),(s*.115,-.06,1.845),(s*.135,.0,1.80)],[.008,.014,.014,.006],chit,8,6); bind(b,'Head')
pb=tube('tongue',[(0,-.115,1.685),(0,-.155,1.65),(0,-.15,1.60),(0,-.115,1.595),(0,-.105,1.625),(0,-.125,1.635)],[.011,.010,.009,.008,.006,.004],rose,8,6); bind(pb,'Head')
for s,n in ((1,'L'),(-1,'R')):                                            # feather antennae, wide as antlers
    P=[V((s*.045,-.03,1.89)),V((s*.13,-.09,2.02)),V((s*.27,-.10,2.13)),V((s*.42,-.03,2.16)),V((s*.53,.05,2.11))]; ob=[tube('ant',P,[.020,.017,.014,.011,.006],chit,8,8)]; C=catmull(P,8)
    for i in range(4,len(C)):
        q=C[i]; T_=(C[min(i+1,len(C)-1)]-C[i-1]).normalized(); L=.15*math.sin(pi*min(1,(i-2)/(len(C)-1)))**.7+.02; up_=T_.cross(V((0,1,0))).normalized()
        for k in (1,-1): ob.append(tube('f',[q,q+up_*k*L*.55+T_*L*.25,q+up_*k*L*.95+T_*L*.55],[.011,.009,.002],fur,5,2,cap=False))
    o=join(ob,'ant'); bind(o,'Ant'+n)
vl=lathe('veil',[(1.93,.03),(1.90,.10),(1.78,.145),(1.55,.24),(1.30,.33),(1.05,.38)],veilm,64,folds(.06,13,.14,8,.3),gap=2.9,thick=.010); shape(vl,lambda c:V((c.x,c.y+.05,c.z))); bind(vl,['Head','Spine2','Spine1'],3)
# four arms: two long ones that reach, two that hold a child
for s,side in ((1,'Left'),(-1,'Right')):
    A,F,H=[joint(side+n) for n in ('Arm','ForeArm','Hand')]; bs=[side+'Arm',side+'ForeArm',side+'Hand']
    u=tube('arm',[A+V((-s*.08,0,.0)),A,A.lerp(F,.5),F,F.lerp(H,.5),H],[.05,.045,.040,.028,.032,.022],chit,12,7); sculpt(u,.005,16); bind(u,bs,5)
    c=blob('muff',[(A.lerp(F,.1),.075),(A.lerp(F,.45),.068),(A.lerp(F,.8),.05)],fur,.012,3); sculpt(c,.022,16,'ridged',s+3); bind(c,bs[:2],5)
    w=blob('wrist',[(F.lerp(H,.72),.045),(F.lerp(H,.88),.052)],fur,.011,3); sculpt(w,.016,18,'ridged',s+6); bind(w,[side+'ForeArm',side+'Hand'],5)
    d=(H-F).normalized()
    for i in range(4): x=(i-1.5)*.028; f=tube('claw',[H+V((x*.5,0,0)),H+d*.10+V((x*1.4,-.03,0)),H+d*.17+V((x*1.9,-.05,-.05)),H+d*.21+V((x*1.7,-.02,-.12))],[.017,.013,.010,.002],chit,8,5); bind(f,side+'Hand')
    a=tube('arm2',[(s*.13,-.02,1.38),(s*.27,-.12,1.24),(s*.19,-.25,1.17),(s*.05,-.285,1.17+.05*s)],[.035,.030,.024,.018],chit,11,7); bind(a,'Spine1')
    a=blob('muff2',[((s*.17,-.05,1.345),.045),((s*.23,-.09,1.29),.045)],fur,.011,3); sculpt(a,.015,18,'ridged',s+9); bind(a,'Spine1')
    for i in range(3): f=tube('fg',[(s*.05,-.285,1.17+.05*s),(-s*.01,-.305,1.15+.05*s+i*.022),(-s*.045,-.29,1.14+.05*s+i*.028)],[.013,.010,.003],chit,7,4); bind(f,'Spine1')
b=lathe('babe',[(.17,.006),(.13,.055),(.03,.085),(-.09,.066),(-.17,.006)],coco,30,lambda r,z,a,s:(r*(1+.06*math.sin(z*160+a*2)),z)); paint(b,lite,lambda c,n:c.y<-.03 and abs(c.x)<.030*(1-abs(c.z-.03)/.11)); place(b,(.0,-.235,1.21),(-12,40,0)); bind(b,'Spine1')
# wings: enormous, pale, with moons for eyes and torn tails
up=[(-16,.70),(-2,1.02),(14,1.22),(30,1.36),(42,1.28),(56,.92),(72,.55)]; lo=[(-86,.95),(-74,1.12),(-64,.92),(-50,.90),(-34,.86),(-18,.62)]
def band(o,cx,cz,rs,sd):
    def ring(m,r0,r1): paint(o,m,lambda c,n:r0<=math.hypot(c.x-cx,(c.z-cz)*1.0)<r1)
    ring(dark,0,rs); ring(blue,rs*.50,rs*.68); ring(eye,0,rs*.22); ring(rose,rs,rs*1.22)
for s,n in ((1,'L'),(-1,'R')):
    w=wing('up',up,wingm,1.0,.018,8,.035,n=90,k=52,wave=.09,seed=3); paint(w,dark,lambda c,n:math.hypot(c.x,c.z)>.0 and (lambda a,r:r>(.86+.035*math.sin(a*26))*max(.6,1.36-abs(a-.52)*.9) )(math.atan2(c.z,c.x),math.hypot(c.x,c.z))); paint(w,rose,lambda c,n:abs(math.hypot(c.x,c.z)-.52-.03*math.sin(math.atan2(c.z,c.x)*19))<.014); band(w,.74,.40,.150,1)
    v=wing('lo',lo,wingm,1.0,.018,7,.035,n=76,k=44,wave=.07,seed=6); paint(v,rose,lambda c,n:abs(math.hypot(c.x,c.z)-.70-.03*math.sin(math.atan2(c.z,c.x)*17))<.013); band(v,.36,-.42,.115,2)
    for o,ax,at,bn in ((w,(-30,-6,0),(.07,.16,1.50),'Wing'),(v,(-14,0,0),(.07,.18,1.36),'Low')):
        place(o,(0,0,0),ax); place(o,(0,0,0),(0,0,20)); place(o,at)
        if s<0: o.data.transform(Matrix.Scale(-1,4,(1,0,0))); o.data.flip_normals()
        bind(o,bn+n)
    lead=tube('lead',[(0,0,0),(.5,-.06,.30),(1.02,-.08,.66),(1.13,-.06,.80)],[.034,.026,.014,.003],chit,9,7); place(lead,(0,0,0),(-30,-6,0)); place(lead,(0,0,0),(0,0,20)); place(lead,(.07,.15,1.50))
    if s<0: lead.data.transform(Matrix.Scale(-1,4,(1,0,0))); lead.data.flip_normals()
    bind(lead,'Wing'+n)
fin(13000)
