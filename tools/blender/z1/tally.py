import sys; sys.path.insert(0, r'tools/blender')
from kit import *
start('z1tally', zone=1, seed=12)
robe=mat('robe',(.13,.12,.20),(.05,.045,.09),scale=4,bump=.7,edge=.5,stretch=(1,1,.2),low=(.36,.32,.33),lowto=(0,.5)); trim=mat('trim',(.55,.37,.13),(.3,.18,.07),metal=True,edge=.6)
skin=mat('skin',(.46,.31,.23),(.26,.15,.12),scale=8,bump=.5,edge=.3,dirt=.9); page=mat('page',(.82,.73,.54),(.6,.48,.31),scale=5,bump=.25,edge=.2,dirt=.5); ink=mat('ink',(.05,.03,.04),(.08,.02,.03),bump=0,edge=0); red=mat('red',(.5,.05,.05),(.35,.03,.03),bump=0,edge=0)
lea=mat('leather',(.32,.09,.07),(.14,.04,.04),scale=7,bump=.6,edge=.6); iron=mat('iron',(.24,.22,.25),(.1,.09,.12),metal=True,edge=.7); wax=mat('wax',(.74,.64,.46),(.52,.38,.22),scale=8,bump=.2); fl=glow('fl',(1,.6,.22),1.3); beard=mat('beard',(.7,.66,.6),(.42,.38,.36),scale=6,bump=.8,stretch=(1,1,.12))
rig_custom([('Hips',None,(0,.55,.7)),('Chest','Hips',(0,.5,1.25)),('Head','Chest',(0,-.02,1.92)),('ArmR','Chest',(-.44,.22,1.72)),('ForeR','ArmR',(-.74,-.12,1.42)),('HandR','ForeR',(-.36,-.5,1.36)),('ArmL','Chest',(.44,.22,1.72)),('ForeL','ArmL',(.8,-.1,1.45)),('HandL','ForeL',(.52,-.52,1.25))])
# robe: a wide pool of cloth on the floor, then a back bent like a hook
def bend(c):
    t=max(0,(c.z-.6)/1.4); return (c.x,c.y+.62-.85*t**1.7,c.z)
r=lathe('robe',[(1.78,.06),(1.74,.28),(1.62,.44),(1.4,.52),(1.0,.5),(.5,.62),(.12,.92),(.02,1.08)],robe,110,fn=folds(.05,15,.0,3,.3),thick=.04); shape(r,lambda c:(c.x,c.y*.85,c.z)); shape(r,bend); bind(r,['Hips','Chest'],3)
hump=blob('hump',[((0,.46,1.72),(.46,.4,.34)),((0,.22,1.9),(.36,.32,.24)),((0,.56,1.4),(.46,.36,.36))],robe,.03,6); sculpt(hump,.04,3,'ridged',seed=2,stretch=(1,1,.4)); bind(hump,'Chest')
col=lathe('col',[(0,.52),(.06,.44),(.12,.3),(.2,.27)],trim,60,fn=folds(.03,14,0,5,.0),thick=.03); place(col,(0,.1,1.72),(34,0,0)); bind(col,'Chest')
# head: bald, very old, a strip of ledger paper sealed over the eyes, paper tallies hanging in the beard
H=V((0,-.36,2.04)); hd=blob('hd',[((0,0,.06),(.185,.215,.2)),((0,-.08,-.08),(.13,.14,.14)),((0,.05,.1),(.19,.2,.19))],skin,.012,5)
dent(hd,(0,-.24,.0),.06,-.085); dent(hd,(0,-.22,.1),.13,-.02)
for k in(-1,1): dent(hd,(k*.075,-.2,.04),.07,.04); dent(hd,(k*.12,-.13,-.06),.08,.035); dent(hd,(k*.09,-.19,-.02),.05,-.03)
sculpt(hd,.012,12,'ridged',seed=4,stretch=(.6,1,1.6)); ears=[ball('ea',(.03,.06,.08),(k*.195,.02,.02),skin,2) for k in(-1,1)]
bl=lathe('blind',[(-.02,.2),(.05,.216),(.115,.2)],page,40,thick=.012); shape(bl,lambda c:(c.x*.98,c.y*1.1-.004,c.z)); tl=[tube('tk',[(x,-.232+abs(x)*.38,.02),(x+.004,-.232+abs(x)*.38,.085)],.011,ink,5,2) for x in(-.09,-.06,-.03,0)]+[tube('tk5',[(-.115,-.2,.03),(-.045,-.225,.055),(.02,-.232,.08)],.011,red,5,3)]; seal=ball('seal',(.035,.018,.035),(.1,-.19,.05),red,2)
bd=[tube('b%d'%i,[(x,-.17,-.13),(x*1.5,-.24,-.27),(x*1.7+.02*math.sin(i*2),-.2,-.44-.1*(3-abs(i-3)))],[.05,.045,.008],beard,8,5) for i,x in enumerate((-.12,-.08,-.04,0,.04,.08,.12))]; bdm=fuse(bd,.014,smooth=1); sculpt(bdm,.018,11,'ridged',seed=6,stretch=(1,1,.15))
rim=torus('rim',.2,.022,(0,.05,.21),iron,(-8,0,0),30,7); can=[]
for i in range(7):
    a=i*TAU/7+.2; h=.1+.05*(i%3); x,y=math.sin(a)*.2,.05-math.cos(a)*.2; can+=[cyl('c',.03,.027,h,(x,y,.22+h/2),wax,sides=9)]
    if i%2==0: f=ball('cf',1,(0,0,0),fl,2); place(f,(x,y,.27+h),(0,0,0),(.022,.022,.055)); can.append(f)
can.append(drips('cd',[(math.sin(a)*.212,.05-math.cos(a)*.212,.21) for a in(.3,1.2,2.2,3.0,4.1,5.2)],wax,(.05,.16),.016,4))
for q in[hd,*ears,bl,*tl,seal,bdm,rim,*can]: place(q,(0,0,0),(9,0,0),1.3); place(q,H); bind(q,'Head')
nk=tube('nk',[(0,.2,1.8),(0,-.08,1.9),(0,-.28,1.97)],[.19,.14,.12],skin,12,5); bind(nk,['Chest','Head'],2)
# the ledger: huge, open, on a stack of older ledgers
def bk(q): place(q,(0,0,0),(24,0,0)); place(q,(0,-.72,1.08))
cov=box('cov',(1.72,1.12,.05),(0,0,-.03),lea,.02); parts=[cov]
for k in(-1,1):
    vs=[];fs=[];n=14
    for j in range(2):
        for i in range(n+1): t=i/n; x=k*t*.8; z=.03+.17*math.sin(min(1,t*2.2)*pi/2)*(1-.55*t); vs+=[(x,(-.5 if j==0 else .5),z)]
    for i in range(n+1): t=i/n; vs+=[(k*t*.8,-.5,-.01)]
    for i in range(n+1): t=i/n; vs+=[(k*t*.8,.5,-.01)]
    m=n+1; 
    for i in range(n): fs+=[(i,i+1,m+i+1,m+i),(2*m+i,2*m+i+1,i+1,i),(m+i,m+i+1,3*m+i+1,3*m+i)]
    fs.append((n,2*m+n,3*m+n,m+n)); parts.append(from_data('pg',vs,fs,page)); rr=random.Random(3+k)
    zf=lambda t:.03+.17*math.sin(min(1,t*2.2)*pi/2)*(1-.55*t)+.004
    for row in range(8):
        y=.39-row*.108; t=.14
        while t<(.86 if row<6 or k>0 else .4):
            for q in range(4): parts.append(tube('m',[(k*(t+q*.022)*.8,y-.03,zf(t+q*.022)),(k*(t+q*.022)*.8,y+.03,zf(t+q*.022))],.0065,ink,4,1,cap=False))
            parts.append(tube('m5',[(k*(t-.012)*.8,y-.025,zf(t)+.002),(k*(t+.078)*.8,y+.025,zf(t+.07)+.002)],.0065,red if rr.random()<.35 else ink,4,1,cap=False)); t+=.125
for x in(-.82,.82):
    for y in(-.52,.52): parts.append(box('cor',(.16,.16,.075),(x,y,-.03),trim,.02))
rib=tube('rib',[(.05,.45,.05),(.04,-.2,.06),(.06,-.56,.05),(.08,-.66,-.18),(.03,-.7,-.42)],[.028,.028,.028,.026,.02],red,6,6,flat=.3); parts.append(rib)
for q in parts: bk(q); bind(q,'Hips')
z=.0
for i,(w,d,h,a) in enumerate(((1.15,.86,.24,4),(1.05,.8,.2,-7),(1.1,.74,.22,9),(.95,.7,.2,-3))):
    P=[box('bp',(w,d,h*.72),(0,0,h/2),page,.02),box('bt',(w+.07,d+.07,h*.15),(0,0,h*.93),lea if i%2 else robe,.015),box('bb',(w+.07,d+.07,h*.15),(0,0,h*.07),lea if i%2 else robe,.015),box('bs',(w+.05,.06,h),(0,-d/2-.03,h/2),lea if i%2 else robe,.025),box('bn',(.07,.075,h*1.02),(-w*.28,-d/2-.035,h/2),trim,.01),box('bn',(.07,.075,h*1.02),(w*.28,-d/2-.035,h/2),trim,.01)]
    for q in P: place(q,(random.uniform(-.03,.03),-.72,z),(0,0,a)); bind(q,'Hips')
    z+=h
# chains: from the ledger's corners around his neck and across the floor
for p in([(-.8,-.3,1.27),(-.72,.02,1.3),(-.45,.12,1.62),(-.2,.02,1.84)],[(.8,-.3,1.27),(.72,.02,1.3),(.45,.12,1.62),(.2,.02,1.84)]): q=chain('ch',p,iron,.1,.022); bind(q,['Hips','Chest'],2)
for p in([(-.82,-1.15,.82),(-.95,-1.2,.4),(-1.0,-1.1,.04),(-1.3,-.7,.03),(-1.15,-.1,.03),(-1.0,.3,.06)],[(.82,-1.15,.82),(.92,-1.25,.38),(.85,-1.3,.04),(1.25,-1.2,.03),(1.4,-.8,.03)]): q=chain('cf',p,iron,.13,.028); bind(q,'Hips')
# arms: wide sleeves, thin old hands. The right one writes
def arm(S,k,qu):
    a,e,h=joint('Arm'+S),joint('Fore'+S),joint('Hand'+S); d=(h-e).normalized(); up=d.cross(V((0,0,1))).normalized()
    s=tube('sl'+S,[a-V((k*.12,-.05,0)),a,a.lerp(e,.6),e,e.lerp(h,.45)],[.2,.2,.17,.17,.21],robe,20,6); sculpt(s,.03,5,'ridged',stretch=(1,1,.5)); bind(s,['Arm'+S,'Fore'+S],3); q=torus('cu',.205,.022,(0,0,0),trim,sides=26,tsides=7); q.data.transform(Matrix.Translation(e.lerp(h,.47))@d.to_track_quat('Z','X').to_matrix().to_4x4()); bind(q,'Fore'+S)
    P=[tube('f',[e.lerp(h,.3),h],[.06,.045],skin,10,5),ball('p',(.065,.075,.04),h+d*.06,skin,2)]
    for i in range(4): o=up*(i-1.5)*.036; P.append(tube('fi',[h+d*.09+o,h+d*.19+o*1.2+V((0,0,.025 if not qu else .01)),h+d*(.29-.02*abs(i-1.5))+o*(1.3 if not qu else .4)+V((0,0,-.03 if not qu else -.06))],[.02,.017,.009],skin,7,4))
    P.append(tube('th',[h+d*.03-up*.05*k,h+d*.12-up*.09*k,h+d*.2-up*(.06 if not qu else .02)*k+V((0,0,-.03))],[.022,.018,.01],skin,7,4)); m=fuse(P,.0105,smooth=1); bind(m,['Fore'+S,'Hand'+S],5)
    if qu:
        t=h+d*.27+V((0,0,-.13)); g=tube('q',[t,t+V((-.05,.06,.3)),t+V((-.16,.16,.75))],[.004,.012,.006],page,7,5); v=[];F=[]
        for i in range(9): u=i/8; c=t+V((-.05-.12*u,.06+.12*u,.26+.5*u)); w=.085*math.sin(pi*min(1,u*.9+.1)); v+=[c+V((-w,-w*.4,.03)),c,c+V((w,w*.4,.03))]
        for i in range(8): b=i*3; F+=[(b,b+1,b+4,b+3),(b+1,b+2,b+5,b+4)]
        fe=from_data('fe',v,F,red); modify(fe,'SOLIDIFY',thickness=.012,offset=0); bind(g,'HandR'); bind(fe,'HandR')
arm('R',-1,True); arm('L',1,False)
# candle on the hump, old wax down his back
dr=[cyl('hc',.09,.075,.26,(.12,.42,2.12),wax,sides=14),cyl('hc',.07,.06,.16,(-.06,.5,2.08),wax,sides=14),drips('hd',[(.12+math.sin(a)*.1,.45+math.cos(a)*.12,2.05) for a in(0,.8,1.6,2.6,3.9,5)]+[(-.06,.66,1.98),(.0,.72,1.9)],wax,(.18,.5),.04,8)]; f=ball('hf',1,(0,0,0),fl,2); place(f,(.12,.42,2.33),(0,0,0),(.045,.045,.11))
for q in[*dr,f]: bind(q,'Chest')
# slow writing: stroke, stroke, stroke, stroke, then the long fifth one
k=[(0,(0,0,-8))]; hk=[(0,(0,0,0))]
for i in range(4): t=.4+i*.55; k+=[(t,(-3,0,-8+i*4)),(t+.2,(3,0,-7+i*4)),(t+.42,(-4,0,-5+i*4))]; hk+=[(t,(0,0,i*3)),(t+.2,(8,0,i*3)),(t+.42,(-6,0,i*3+2))]
k+=[(2.9,(-5,0,10)),(3.5,(1,0,-10)),(4.2,(-6,0,-12)),(5,(0,0,-8))]; hk+=[(2.9,(-6,0,10)),(3.5,(8,0,-6)),(4.2,(-6,0,-4)),(5,(0,0,0))]
br=lambda a:[(0,(0,0,0)),(1.25,(a,0,0)),(2.5,(0,0,0)),(3.75,(a,0,0)),(5,(0,0,0))]
clip('Write',5,{'ArmR':k,'HandR':hk,'Chest':br(-2.2),'Head':[(0,(4,0,6)),(2.2,(5,0,2)),(2.9,(3,0,-2)),(3.5,(6,0,8)),(5,(4,0,6))],'ArmL':br(1.5)})
clip('Look',4,{'ArmR':[(0,(-14,0,-16)),(2,(-12,0,-16)),(4,(-14,0,-16))],'Chest':[(0,(-7,0,0)),(2,(-9,0,0)),(4,(-7,0,0))],'Head':[(0,(-15,0,0)),(1.6,(-13,5,3)),(2.8,(-17,-4,-2)),(4,(-15,0,0))]})
finish(tris=11000,tex=1024,cage=.012)
