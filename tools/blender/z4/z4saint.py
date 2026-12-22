import sys; sys.path.insert(0, r'tools/blender/z4')
from z4common import *
# THE SLEEPING SAINT (optional boss): a huge drowsy holy man who still wears his pillow tied to his head, a moon behind it, a quilt trailing on the floor
start('z4saint', 4, 41)
quilt = mat('quilt', (.30,.38,.62), (.16,.20,.42), scale=3, bump=.35, bumpscale=60, edge=.7, dirt=.8, dirtcolor=(.03,.04,.12))
quilt2 = mat("quilt2", (.36,.20,.40), (.20,.11,.26), scale=3, bump=.35, bumpscale=60, edge=.7, dirt=.8, dirtcolor=(.04,.03,.10))
quilt3 = mat("quilt3", (.52,.57,.70), (.34,.38,.54), scale=3, bump=.35, bumpscale=60, edge=.6, dirt=.8, dirtcolor=(.05,.06,.14))
line = mat('lining', (.52,.47,.50), (.34,.30,.36), scale=6, bump=.4, bumpscale=70, edge=.4)
gown = mat('gown', (.44,.45,.52), (.26,.28,.38), scale=5, bump=.3, bumpscale=50, stretch=(1,1,.2), edge=.4, dirt=.8, low=(.40,.40,.46), lowto=(0,.35))
skin = mat('skin', (.70,.60,.56), (.52,.44,.46), scale=4, bump=.12, bumpscale=40, edge=.25, dirt=.8, dirtcolor=(.16,.08,.12))
pil = mat('pillow', (.60,.60,.64), (.40,.40,.50), scale=4, bump=.25, bumpscale=50, edge=.3, dirt=.8, dirtcolor=(.12,.12,.22))
gold = mat('gold', (.85,.58,.24), (.50,.32,.14), metal=True, scale=6, bump=.3, edge=.8)
rope = mat('rope', (.60,.48,.32), (.32,.24,.18), scale=20, bump=.8, stretch=(1,1,3), edge=.5)
moon = glow("moon", (1.,.70,.30), .80, base=(1,.9,.6)); lid = glow('lid', (1.,.70,.28), 1.4); star = glow('star', (.75,.88,1.), 1.0)
rig_human('cantor'); LEG=['Hips','LeftUpLeg','LeftLeg','RightUpLeg','RightLeg']
# night gown over a round belly
g=lathe('gown',[(1.20,.10),(1.10,.24),(.95,.30),(.72,.36),(.45,.40),(.20,.43),(.03,.46)],gown,90,folds(.05,17,.06,3,.35)); shape(g,lambda c:V((c.x,c.y*.92-.05*math.exp(-((c.z-.68)/.2)**2)*(c.y<0),c.z))); sculpt(g,.012,7); bind(g,['Spine2','Spine1','Spine']+LEG,3)
# the quilt: a padded blanket around the shoulders, open in front, dragging far behind
vs=[];fs=[];N=96;K=44
for i in range(N+1):
    a=.52+(TAU-1.04)*i/N; bk=max(0,-math.cos(a))
    for j in range(K+1):
        u=j/K; z=1.24-1.20*min(1,u*1.18)**1.05; R=.20+.30*u**.55+.10*u+max(0,u-.62)*2.1*bk**1.5; f=.035*math.sin(a*9+1)*u+.02*math.sin(a*5)*u
        pad=.020*(abs(math.sin(a*8.0+u*13))*abs(math.sin(a*8.0-u*13)))**.5
        q=R+f+pad; z=max(z,.022+.02*math.sin(a*11+u*9)*(u>.8)+.012)+pad*.5
        vs.append((math.sin(a)*q,-math.cos(a)*q+.02,z))
for i in range(N):
    for j in range(K): p=i*(K+1)+j; fs.append((p,p+1,p+K+2,p+K+1))
q=from_data('quilt',vs,fs,quilt)
def edge(c,n):
    return False
modify(q,'SOLIDIFY',thickness=.035,offset=-1)
def cell(c):
    a=math.atan2(c.x,-(c.y-.02)); R=math.hypot(c.x,c.y-.02); s=(1.24-c.z)+max(0,R-.55)*.9; return (int((a+4)*2.55),int(s*6.0))
paint(q,quilt2,lambda c,n:(cell(c)[0]*3+cell(c)[1]*5)%7 in (1,4)); paint(q,quilt3,lambda c,n:(cell(c)[0]*3+cell(c)[1]*5)%7==2)
paint(q,line,lambda c,n: (n.x*c.x+n.y*(c.y-.02))<-.2*math.hypot(c.x,c.y) and c.z>.06)
bind(q,['Spine2','Spine1','Hips','LeftUpLeg','RightUpLeg'],2.5)
# gold binding along the two front edges and stars stitched on the back
for i in (0,N):
    pts=[vs[i*(K+1)+j] for j in range(0,K+1,4)]; t=tube('trim',[V(p)+V((0,-.01,.0)) for p in pts],.020,gold,8,4); bind(t,['Spine2','Spine1','Hips','LeftUpLeg','RightUpLeg'],2.5)
rr=random.Random(5)
for k in range(15):
    i=rr.randrange(14,N-14); j=rr.randrange(8,K-9); p=V(vs[i*(K+1)+j]); a=V(vs[(i+1)*(K+1)+j])-p; b=V(vs[i*(K+1)+j+1])-p; n=a.cross(b).normalized(); n=n if n.dot(V((p.x,p.y,0)))>0 else -n
    s=rr.uniform(.030,.055); sv=[(0,0,.008)]+[(math.sin(TAU*m/8)*(s if m%2==0 else s*.36),math.cos(TAU*m/8)*(s if m%2==0 else s*.36),0) for m in range(8)]
    st=from_data('star',sv,[(0,1+m,1+(m+1)%8) for m in range(8)],star,False); st.data.transform(Matrix.Translation(p+n*.014) @ n.to_track_quat('Z','Y').to_matrix().to_4x4()); 
    bind(st,['Spine2','Spine1','Hips','LeftUpLeg','RightUpLeg'],2.5)
sh=blob('shoulders',[((0,.03,1.10),(.24,.16,.10)),((.20,.02,1.12),.10),((-.20,.02,1.12),.10),((0,.0,1.2),(.12,.11,.08))],quilt,.018); sculpt(sh,.02,9,'cells'); bind(sh,['Spine2','LeftShoulder','RightShoulder'],3)
# the head: far too big, bald, chin on the chest, fast asleep
HC=V((0,-.06,1.47))
h=blob('head',[(HC,(.245,.25,.25)),(HC+V((0,-.10,-.12)),(.19,.16,.13)),(HC+V((0,-.13,-.20)),(.12,.10,.07)),(HC+V((.12,-.12,-.09)),.09),(HC+V((-.12,-.12,-.09)),.09),(HC+V((0,-.25,-.045)),(.045,.045,.05)),(HC+V((.24,.0,-.03)),(.035,.05,.075)),(HC+V((-.24,.0,-.03)),(.035,.05,.075))],skin,.014,6)
for s in (1,-1):
    dent(h,HC+V((s*.095,-.235,.030)),.085,.030); dent(h,HC+V((s*.095,-.215,.010)),.062,-.040)
    dent(h,HC+V((s*.10,-.235,.095)),.07,-.022)
dent(h,HC+V((0,-.255,-.135)),.05,.035); sculpt(h,.006,9); sculpt(h,.010,5,'ridged',4,lambda c:1 if c.z>1.56 and c.y<-.12 else 0); bind(h,'Head')
for s in (1,-1):                                                       # light leaks from under the closed lids
    e=tube('seam',[HC+V((s*.038,-.262,-.014)),HC+V((s*.075,-.270,-.034)),HC+V((s*.115,-.252,-.032)),HC+V((s*.150,-.212,-.008))],[.005,.011,.010,.005],lid,8,6); bind(e,'Head')
    for k in range(4): x=.055+k*.028; t=tube('lash',[HC+V((s*x,-.268+k*.010,-.030)),HC+V((s*(x+.006),-.288+k*.012,-.062))],[.005,.001],rope,5,2); bind(t,'Head')
m=ball('mouth',(.035,.018,.022),HC+V((0,-.245,-.145)),mat('dark',(.10,.04,.06)),3); bind(m,'Head'); li=torus('lip',.036,.012,HC+V((0,-.257,-.145)),skin,(80,0,0),18,8); shape(li,lambda c:V((c.x*1.05,c.y,HC.z-.145+(c.z-HC.z+.145)*.75))); bind(li,'Head')
bd=join([tube('beard',[HC+V((x,-.20,-.21)),HC+V((x*1.3,-.27,-.32)),HC+V((x*1.1+.02*math.sin(x*60),-.27,-.44-.05*math.cos(x*20)))],[.03,.026,.004],pil,9,5) for x in (-.075,-.045,-.015,.015,.045,.075)],'beard'); sculpt(bd,.01,18,'ridged'); bind(bd,'Head')
# the pillow, tied on with rope
p=ball('pillow',1,(0,0,0),pil,5)
def puff(c):
    x,y,z=c; f=lambda t:math.copysign(abs(t)**.55,t); X,Y=f(x)*.40,f(y)*.29; k=(1-abs(x)**5)*(1-abs(y)**5); return V((X*(1+.10*abs(f(y))**4),Y*(1+.10*abs(f(x))**4),z*.115*(.45+.55*k)))
shape(p,puff); sculpt(p,.018,6,seed=2); sculpt(p,.012,14,'ridged',3,lambda c:min(1,(abs(c.x)/.4)**3+(abs(c.y)/.29)**3)); dent(p,(0,0,-.1),.24,.06)
place(p,HC+V((.03,.17,.155)),(-52,6,0)); bind(p,'Head')
for x in (1,-1):
    for y in (1,-1):
        q=V((x*.352,y*.247,0)); t=join([ball('k',.026,q,gold,2)]+[tube('t',[q,q+V((x*.03+.012*i,y*.05,-.03)),q+V((x*.05+.02*i,y*.07,-.10))],[.007,.006,.003],gold,5,3) for i in (-1,0,1)],'tas'); place(t,HC+V((.03,.17,.155)),(-52,6,0)); bind(t,'Head')
for k,(dz,ti) in enumerate(((.075,-14),(.02,-6))):
    t=torus('rope',.268,.016,HC+V((0,.03,dz)),rope,(ti-10,0,0),44,8); shape(t,lambda c:V((c.x*.98,c.y*1.18+.02,c.z))); bind(t,'Head')
kn=blob('knot',[(HC+V((.05,-.27,.11)),.028),(HC+V((.08,-.255,.12)),.022),(HC+V((.03,-.27,.085)),.020)],rope,.008); bind(kn,'Head')
# the crescent moon that hangs behind him like a halo
vs=[];fs=[];n=48
for i in range(n+1):
    a=math.radians(-128+256*i/n); w=.115*math.cos(a*.70)**.9+.004; 
    for (dr,dy) in ((w*.55,0),(0,.030*w/.12),(-w*.75,0),(0,-.030*w/.12)): R=.52+dr; vs.append((math.sin(a)*R,dy,math.cos(a)*R))
for i in range(n):
    for j in range(4): fs.append((i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j))
mo=from_data('moon',vs,fs,moon); rays=[]
for i in range(11):
    a=math.radians(-100+20*i); L=.09+.05*(i%2); rays.append(tube('ray',[(math.sin(a)*.585,0,math.cos(a)*.585),(math.sin(a)*(.60+L),0,math.cos(a)*(.60+L))],[.014,.002],gold,7,3))
for o in [mo]+rays: place(o,HC+V((0,.30,.12)),(-34,0,0)); bind(o,'Head')
rim=[torus('rim',.0,.0,(0,0,0),gold)] if False else []
# arms: sleeves far too long, hands lost in them
for s,side in ((1,'Left'),(-1,'Right')):
    A,F,H=[joint(side+n) for n in ('Arm','ForeArm','Hand')]; bs=[side+'Arm',side+'ForeArm',side+'Hand']; d=(H-F).normalized()
    sl=tube('sleeve',[A+V((-s*.05,.0,.0)),A+V((s*.03,0,-.01)),F,H,H+d*.10+V((0,0,-.05)),H+d*.15+V((0,-.02,-.22)),H+d*.16+V((0,-.02,-.42))],[.13,.13,.125,.14,.15,.13,.09],gown,22,8,flat=.8); sculpt(sl,.016,9,"ridged",5+s,stretch=(1,1,.35)); bind(sl,bs,4)
    t=torus('cuff',.135,.020,H+V((0,0,.0)),gold,(0,s*60,-s*20)); bind(t,side+'Hand')
    # fingers poke out, holding prayer beads
    hd=join([tube('f',[H+d*.13+V((x,-.05,-.36)),H+d*.13+V((x*1.3,-.09,-.46)),H+d*.13+V((x*1.2,-.05,-.53))],[.024,.021,.010],skin,8,4) for x in (-.045,-.015,.015,.045)],'fing'); bind(hd,side+'Hand')
H=joint('LeftHand')+(joint('LeftHand')-joint('LeftForeArm')).normalized()*.13
for i in range(15): a=TAU*i/15; q=ball('bead',.020 if i else .034,H+V((math.sin(a)*.085,-.09,-.62+math.cos(a)*.13)),gold if i%4 else star,2); bind(q,'LeftHand')
fin(12000)
