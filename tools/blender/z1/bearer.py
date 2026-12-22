import sys; sys.path.insert(0, r'tools/blender')
from kit import *
start('z1bearer', zone=1, seed=9)
clay=mat('clay',(.46,.2,.11),(.22,.09,.06),scale=4,bump=.4,edge=.55,dirt=.7); clay2=mat('clay2',(.30,.25,.24),(.15,.11,.12),scale=4,bump=.4,edge=.5)
wax=mat('wax',(.7,.6,.42),(.5,.36,.2),scale=8,bump=.2); band=mat('band',(.55,.36,.13),(.28,.17,.06),metal=True,edge=.6)
skin=mat('skin',(.52,.47,.47),(.25,.2,.23),scale=7,bump=.7,edge=.4,dirt=.8); cloth=mat('cloth',(.17,.12,.17),(.07,.05,.08),scale=5,bump=.7,edge=.5,stretch=(1,1,.2),low=(.4,.36,.37),lowto=(.05,.75))
rag=mat('rag',(.30,.07,.06),(.12,.03,.04),scale=9,bump=.6); wood=mat('wood',(.26,.15,.09),(.12,.07,.05),scale=5,bump=.7,stretch=(1,1,.15),edge=.5); rope=mat('rope',(.5,.38,.22),(.28,.2,.11),scale=20,bump=.6)
mask=mat('mask',(.78,.7,.56),(.55,.45,.33),scale=6,bump=.3,edge=.3,dirt=.9); eye=glow('eye',(1,.6,.18),1.5); fl=glow('fl',(1,.58,.2),1.3); paint_=mat('red',(.5,.07,.05),(.3,.04,.04),bump=0)
rig_human('husk',height=2.5); J=joint
bone_add('Rack','Spine2',(0,.45,1.5))
# body: a hill of cloth bent under the load
body=[ball('b',(.5,.42,.42),(0,.02,1.15),cloth,3),ball('b1',(.56,.46,.42),(0,.06,1.5),cloth,3),ball('b2',(.62,.46,.36),(0,.08,1.82),cloth,3),ball('b3',(.3,.34,.27),(0,-.26,1.88),cloth,3)]
for s in('Left','Right'): a=J(s+'Arm'); body.append(tube('sh',[(0,.05,1.85),a.lerp(V((0,.05,1.85)),.3),a,a.lerp(J(s+'ForeArm'),.55)],[.32,.27,.22,.15],cloth,12,5))
b=fuse(body,.03,smooth=6); sculpt(b,.05,3,'ridged',seed=3,stretch=(1,1,.45)); bind(b,['Hips','Spine','Spine1','Spine2','LeftArm','RightArm'],3)
f=folds(.07,13,.14,4,.05); sk=lathe('skirt',[(1.3,.42),(1.05,.52),(.7,.58),(.24,.7)],cloth,90,fn=f,thick=.035); bind(sk,['Hips','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg'],2)
sh=lathe('shawl',[(2.05,.24),(1.95,.5),(1.68,.68),(1.3,.74)],rag,90,fn=folds(.045,11,.32,8,.1),thick=.03); place(sh,(0,-.02,0),(7,0,0),(1,.8,1)); bind(sh,['Spine1','Spine2','LeftArm','RightArm'],3)
for s in('Left','Right'):
    a,e,h=J(s+'Arm'),J(s+'ForeArm'),J(s+'Hand'); d=(h-e).normalized(); arm=[tube('a',[a,a.lerp(e,.5),e,e.lerp(h,.5),h+d*.05],[.15,.12,.1,.1,.07],skin,12,5),ball('p',(.1,.09,.12),h+d*.12,skin,2)]
    for i in range(4): q=V((0,(i-1.5)*.06,0)); arm.append(tube('f',[h+d*.15+q,h+d*.3+q*1.5,h+d*.42+q*1.3+V((0,-.06,0))],[.036,.03,.018],skin,8,4))
    arm.append(tube('t',[h+d*.05+V((0,-.06,0)),h+d*.17+V((0,-.17,0)),h+d*.27+V((0,-.18,0))],[.038,.03,.02],skin,8,4))
    m=fuse(arm,.018,smooth=2); sculpt(m,.018,8,'ridged',seed=5); bind(m,[s+'Arm',s+'ForeArm',s+'Hand'])
    for i in range(7): t=.2+i*.1; c=e.lerp(h,t); w=torus('w',.112-.03*t,.026,(0,0,0),rag if i%3 else rope,sides=16,tsides=6); w.data.transform(Matrix.Translation(c)@(d+V((.12*math.sin(i*2),.1*math.cos(i*3),0))).to_track_quat('Z','X').to_matrix().to_4x4()); bind(w,s+'ForeArm')
    u,k,ft,to=J(s+'UpLeg'),J(s+'Leg'),J(s+'Foot'),J(s+'ToeBase'); g=[tube('l',[u,k,ft],[.2,.14,.1],skin,12,5),blob('ft',[(ft+V((0,0,-.05)),(.12,.14,.1)),(to+V((0,.03,.02)),(.13,.16,.07))],skin,.02,3)]
    m=fuse(g,.02,smooth=2); sculpt(m,.02,8,'ridged',seed=7); shape(m,lambda c:(c.x,c.y,max(c.z,.0))); bind(m,[s+'UpLeg',s+'Leg',s+'Foot',s+'ToeBase'])
# head: hooded, sunk low in front of the hump, with a clay death mask
P=V((0,-.5,1.93)); hood=lathe('hood',[(-.34,.3),(-.12,.34),(.14,.33),(.33,.22),(.42,.02)],cloth,48,gap=1.75,thick=.06); sculpt(hood,.02,6); place(hood,P+V((0,.07,0)),(20,0,0))
back=ball('hb',(.27,.24,.32),P+V((0,.1,0)),cloth,3)
mk=ball('mk',1,(0,0,0),mask,5); shape(mk,lambda c:(c.x*(.235-.05*max(0,-c.z)),c.y*.14,c.z*(.33 if c.z<0 else .28)))
for k in(-1,1): dent(mk,(k*.09,-.13,.05),.075,.055); dent(mk,(k*.1,-.12,.14),.08,-.025); dent(mk,(k*.12,-.1,-.06),.09,.02)
dent(mk,(0,-.14,-.02),.06,-.07); dent(mk,(0,-.14,.06),.045,-.04); dent(mk,(0,-.12,-.17),.06,.035)
marks=[ball('e',(.05,.02,.02),(k*.09,-.1,.05),eye,2) for k in(-1,1)]+[tube('tr',[(k*.09,-.108,.0),(k*.1,-.112,-.08),(k*.088,-.092,-.19)],[.012,.016,.006],paint_,6,4) for k in(-1,1)]+[tube('br',[(0,-.125,.12),(0,-.115,.24)],.013,paint_,6,3)]
for q in[mk,*marks]: place(q,P+V((0,-.17,-.04)),(12,0,0),1.38)
for q in[hood,back,mk,*marks]: bind(q,'Head')
# the rack of urns, taller than he is
def u(at,h,r,m,t=(0,0,0),sd=0,bone='Rack'):
    o=[lathe('u',[(0,.01),(0,r*.55),(.05*h,r*.58),(.12*h,r*.5),(.3*h,r*.88),(.52*h,r),(.7*h,r*.8),(.8*h,r*.5),(.9*h,r*.62)],m,26),torus('ub',r*.985,r*.055,(0,0,.52*h),band,sides=26,tsides=6),lathe('ul',[(.88*h,r*.68),(.93*h,r*.66),(1.0*h,r*.2),(1.06*h,r*.02)],m,22),torus('uw',r*.6,r*.11,(0,0,.88*h),wax,sides=22,tsides=7)]
    for q in o: place(q,at,t); bind(q,bone)
Y=.62; fr=[tube('r%d'%k,[(k*.5,Y+.02,1.0),(k*.54,Y,1.9),(k*.5,Y-.04,3.1)],[.055,.05,.045],wood,9,5) for k in(-1,1)]
for z in(1.18,2.02,2.78): fr+= [box('pl',(1.35,.56,.07),(0,Y+.1,z),wood,.02,(0,random.uniform(-2,2),0)),tube('pb',[(-.7,Y-.17,z-.05),(.7,Y-.17,z-.02)],.04,wood,8,3)]
yo=tube('yoke',[(-1.02,.3,2.12),(-.5,.2,2.2),(.5,.2,2.2),(1.02,.3,2.1)],[.05,.065,.065,.05],wood,10,6); fr.append(yo)
for q in fr: sculpt(q,.012,9,'ridged'); bind(q,'Rack')
for i in range(4): bone_add('U%d'%i,'Rack',((-.3,.3,-.2,.25)[i],Y+.1,(2.06,2.06,2.82,2.82)[i]))
u((-.36,Y+.1,1.21),.72,.3,clay,sd=1); u((.32,Y+.12,1.21),.78,.32,clay2,sd=2); u((0,Y+.32,1.21),.5,.2,clay)
u((-.33,Y+.1,2.06),.66,.29,clay2,(0,-4,0),bone='U0'); u((.3,Y+.1,2.06),.7,.31,clay,(0,5,0),bone='U1')
u((-.27,Y+.1,2.82),.6,.27,clay,(3,-6,0),bone='U2'); u((.28,Y+.1,2.82),.78,.27,clay2,(0,7,0),bone='U3')
for k,z in((-1,2.12),(1,2.1)):   # one hangs from each end of the yoke
    for a in(0,2.1,4.2): q=tube('ro',[(k*1.0,.3,z),(k*1.02+math.sin(a)*.12,.3+math.cos(a)*.12,z-.33)],.013,rope,6,3); bind(q,'Rack')
    u((k*1.02,.3,z-.78),.48,.21,clay if k>0 else clay2,(0,k*4,0))
for q in[tube('sr%d'%i,p,.03,rope,8,8) for i,p in enumerate(([(-.5,Y-.1,2.2),(-.42,.0,2.24),(-.34,-.42,1.75),(-.42,-.2,1.3),(-.5,Y-.1,1.2)],[(.5,Y-.1,2.2),(.42,.0,2.24),(.34,-.42,1.75),(.42,-.2,1.3),(.5,Y-.1,1.2)]))]: bind(q,['Spine1','Spine2'],2)
q=tube('ch',[(-.3,-.42,1.62),(0,-.5,1.5),(.3,-.42,1.62)],.028,rope,8,6); bind(q,'Spine2')
for x,h in((-.05,.24),(.06,.16)): c=cyl('cn',.05,.045,h,(x,Y+.1,2.84+h/2),wax,sides=10); f_=ball('cf',1,(0,0,0),fl,2); place(f_,(x,Y+.1,2.92+h),(0,0,0),(.035,.035,.08)); bind(c,'Rack'); bind(f_,'Rack')
dr=drips('dr',[(-.6+.13*i,Y-.17,2.0) for i in range(4)]+[(.2+.15*i,Y-.17,2.76) for i in range(3)],wax,(.12,.4),.025,3); bind(dr,'Rack')
finish(tris=9800,tex=1024,cage=.014)
