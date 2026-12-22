import sys; sys.path.insert(0, r'tools/blender')
from kit import *
start('z1crawler', zone=1, seed=5)
clay=mat('clay',(.46,.2,.11),(.22,.09,.06),scale=4,bump=.4,edge=.55,dirt=.7)
wax=mat('wax',(.7,.6,.42),(.5,.36,.2),scale=8,bump=.2); band=mat('band',(.55,.36,.13),(.28,.17,.06),metal=True,edge=.6)
ash=mat('skin',(.56,.51,.50),(.27,.22,.25),scale=7,bump=.7,edge=.4,dirt=.8,low=(.07,.05,.06),lowto=(.02,.42)); rag=mat('rag',(.42,.12,.08),(.2,.05,.05),scale=9,bump=.6); dark=mat('soot',(.09,.07,.08),(.04,.03,.04),bump=.4); hot=glow('hot',(1,.42,.1),1.3); eye=glow('eye',(1,.75,.3),1.5)
B=.34      # urn floor height
u=lathe('urn',[(B,.01),(B,.2),(B+.05,.22),(B+.1,.2),(B+.28,.36),(B+.48,.43),(B+.66,.35),(B+.76,.25),(B+.8,.25),(B+.85,.31)],clay,48,thick=.045)
# the belly has burst at the front: a jagged hole
cut(u,rock('h',(.31,.3,.24),(.02,-.42,B+.44),clay,3,.4)); sculpt(u,.012,5)
rim=[torus('b1',.43,.022,(0,0,B+.53),band,sides=36,tsides=7),torus('b2',.385,.016,(0,0,B+.63),band,sides=36,tsides=7)]
for q in rim: cut(q,box('hc',(.6,.4,.3),(.02,-.42,B+.45),clay,0))
inn=ball('in',.33,(0,.03,B+.42),dark,3)
# cracks that glow around the hole
for i,(a0,z0,a1,z1) in enumerate(((.5,.55,.95,.68),(.55,.4,1.2,.34),(-.5,.5,-1.0,.62),(-.45,.33,-.9,.2),(.1,.25,.2,.1))):
    f=lambda a,z:(math.sin(a)*r_(z),-math.cos(a)*r_(z),B+z)
    r_=lambda z:.225+.215*math.sin(min(1,max(0,(z-.08)/.4))*pi/2)-(.13*max(0,(z-.48)/.18))
    tube('cr%d'%i,[f(a0,z0),f((a0+a1)/2+.06,(z0+z1)/2+.03),f(a1,z1)],[.017,.013,.004],hot,6,4)
# the face pressing out of the hole
face=blob('face',[((0,0,.05),(.2,.18,.23)),((0,-.05,-.12),(.13,.14,.13)),((0,.02,.17),(.18,.17,.14)),((0,.2,0),(.1,.2,.1))],ash,.014,5)
for k in(-1,1): dent(face,(k*.085,-.17,.08),.085,.085); dent(face,(k*.13,-.13,-.02),.08,-.03)
dent(face,(0,-.2,-.01),.055,-.06); dent(face,(0,-.18,.15),.13,-.03); mo=ball('mo',(.062,.05,.085),(0,-.175,-.14),dark,2); sculpt(face,.018,9,'ridged',seed=2)
eyes=[ball('e%d'%k,.044,(k*.085,-.125,.08),eye,2) for k in(-1,1)]
for q in(face,mo,*eyes): place(q,(0,0,0),(-14,8,4)); place(q,(.02,-.34,B+.47))
lid=[lathe('lid',[(B+.86,.33),(B+.9,.33),(B+.97,.2),(B+1.0,.07),(B+1.05,.1),(B+1.1,.01)],clay,36),torus('w',.3,.04,(0,0,B+.86),wax,sides=30,tsides=8),drips('wd',[(math.sin(a)*.315,-math.cos(a)*.315,B+.835) for a in(.5,1.4,2.4,3.6,4.6,5.6)],wax,(.08,.3),.03,4)]
ember=ball('em',1,(0,0,B+.74),hot,3); place(ember,(0,0,0)); shape(ember,lambda c:(c.x*.2,c.y*.2,B+.76+(c.z-B-.74)*.06))
bones=[('Hips',None,(0,0,B+.4)),('Lid','Hips',(0,.3,B+.86))]; legs=[]
for sd,k in(('L',1),('R',-1)):
    for i,(ang,reach,hy) in enumerate(((-50,.9,.92),(4,.98,.84),(52,.86,.76))):
        a=math.radians(ang); d=V((k*math.cos(a),math.sin(a),0)); s0=d*.26+V((0,0,B+.1)); e0=d*(reach*.56)+V((0,0,hy)); h0=d*reach+V((0,0,.07)); n=sd+str(i)
        bones+=[(n,'Hips',tuple(s0)),(n+'b',n,tuple(e0)),(n+'c',n+'b',tuple(h0))]; legs.append((n,s0,e0,h0,d))
rig_custom(bones)
for n,s0,e0,h0,d in legs:
    side=d.cross(V((0,0,1)))
    up=tube(n,[s0-d*.05,s0.lerp(e0,.5)+V((0,0,.04)),e0],[.07,.05,.045],ash,10,6); lo=tube(n+'l',[e0,e0.lerp(h0,.35)+d*.06,h0+V((0,0,.02))],[.05,.046,.03],ash,10,6); kn=ball(n+'k',.066,e0,ash,2)
    palm=ball(n+'p',(.065,.065,.04),h0+d*.02,ash,2); arm=[up,lo,kn,palm]
    for f in(-1.2,-.4,.4,1.2):
        q=(d*math.cos(f*.55)+side*math.sin(f*.55)); arm.append(tube(n+'f',[h0+q*.03,h0+q*.11+V((0,0,.035)),h0+q*.2+V((0,0,-.055))],[.024,.021,.012],ash,7,4))
    a=fuse(arm,.013,smooth=2); sculpt(a,.014,9,'ridged',seed=3); bind(a,[n,n+'b',n+'c'],6)
    # a rag around each wrist
    w=tube(n+'w',[h0.lerp(e0,.2),h0.lerp(e0,.36)],[.056,.066],rag,9,3); sculpt(w,.012,9); bind(w,n+'b')
for o in[u,*rim,inn,face,mo,*eyes,ember,*[p for p in PARTS if p.name.startswith('cr')]]: bind(o,'Hips')
for o in lid: place(o,(0,0,.035)); bind(o,'Lid')
W={}; L=.5
for n,*_ in legs:
    k=1 if n[0]=='L' else -1; i=int(n[1]); ph=0 if (i%2==0)==(k>0) else .5
    ks=[];kb=[]
    for q in range(9):
        t=q/8; u_=(t+ph)%1; sw=math.cos(u_*TAU)*24; li=max(0,math.sin(u_*TAU))
        ks.append((t*L,(0,-k*li*20,k*sw))); kb.append((t*L,(0,-k*li*10,0)))
    W[n]=ks; W[n+'b']=kb
W['Hips']=[(0,(4,3,0)),(L/4,(7,0,2)),(L/2,(4,-3,0)),(L*.75,(7,0,-2)),(L,(4,3,0))]; W['Lid']=[(0,(-10,0,0)),(L/4,(-22,0,0)),(L/2,(-10,0,0)),(L*.75,(-22,0,0)),(L,(-10,0,0))]
clip('Walking',L,W,[(0,(0,0,0)),(L/4,(0,0,.05)),(L/2,(0,0,0)),(L*.75,(0,0,.05)),(L,(0,0,0))])
clip('Punch',.6,{'L0':[(0,(0,0,0)),(.2,(-50,-25,-10)),(.36,(22,0,-24)),(.6,(0,0,0))],'R0':[(0,(0,0,0)),(.26,(-50,25,10)),(.42,(22,0,24)),(.6,(0,0,0))],'L0b':[(0,(0,0,0)),(.2,(-30,0,0)),(.36,(10,0,0)),(.6,(0,0,0))],'R0b':[(0,(0,0,0)),(.26,(-30,0,0)),(.42,(10,0,0)),(.6,(0,0,0))],'Hips':[(0,(0,0,0)),(.2,(-16,0,0)),(.38,(14,0,0)),(.6,(0,0,0))],'Lid':[(0,(-10,0,0)),(.25,(-45,0,0)),(.45,(-4,0,0)),(.6,(-10,0,0))]})
# Fold: legs tucked under the urn, sitting on the floor (the game blends from this when it wakes)
F={}
for n,*_ in legs:
    k=1 if n[0]=='L' else -1; F[n]=[(0,(0,k*62,0)),(1,(0,k*62,0))]; F[n+'b']=[(0,(0,k*70,0)),(1,(0,k*70,0))]
F['Hips']=[(0,(0,0,0)),(1,(0,0,0))]; F['Lid']=[(0,(0,0,0)),(1,(0,0,0))]
clip('Fold',1,F,[(0,(0,0,-.32)),(1,(0,0,-.32))])
finish(tris=5600,tex=1024,cage=.02)
