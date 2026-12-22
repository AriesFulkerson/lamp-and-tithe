"""The Font-Bearer: a drowned verger bent under a great stone font, both arms up to hold it. The water in the bowl glows, seen from above."""
import sys; sys.path.insert(0, r'tools/blender/z2')
from pal import *
start('z2font', zone=2)
st = mat('fstone', (.44,.47,.43), (.2,.26,.27), scale=3, bump=.55, bumpscale=16, edge=.5, dirt=.85)
skin = mat('skin', (.36,.47,.46), (.2,.3,.33), scale=5, bump=.45, edge=.3, dirt=.85, dirtcolor=(.03,.05,.07))
cloth = mat('cloth', (.1,.17,.24), (.025,.05,.085), scale=6, bump=.45, edge=.45, stretch=(1,1,.3), low=(.1,.13,.07), lowto=(.1,1.0))
sash = mat('sash', (.42,.3,.13), (.17,.12,.06), scale=9, bump=.5, dirt=.9, edge=.4); grn, bz, bn = weed(), bronze(), barn()
iron = mat('iron', (.2,.2,.22), (.22,.11,.06), scale=7, metal=True, edge=.6)
wat = glow('water', (.02,.24,.27), .8, base=(.02,.09,.11)); rip = glow('ripple', (.3,.9,.85), .8); eye = glow('eye', (.55,1.,.9), 1.5)
rig_custom([('Hips',None,(0,.05,.78)),('Bow','Hips',(0,.05,.85)),('Spine','Bow',(0,.03,1.05)),('Chest','Spine',(0,-.095,1.35)),('Head','Chest',(0,-.44,1.48)),
  ('Font','Chest',(0,-.06,1.85)),('ArmL','Chest',(.36,-.16,1.5)),('ForeL','ArmL',(.62,-.32,1.52)),('ArmR','Chest',(-.36,-.16,1.5)),('ForeR','ArmR',(-.62,-.32,1.52)),
  ('LegL','Hips',(.18,.03,.72)),('ShinL','LegL',(.21,-.03,.4)),('LegR','Hips',(-.18,.03,.72)),('ShinR','LegR',(-.21,-.03,.4)),('SkF','Hips',(0,-.25,.6)),('SkB','Hips',(0,.33,.6))])
# body: one heavy hunched mass
body = blob('body', [((0,.05,.85),(.3,.25,.22)),((0,-.02,1.08),(.31,.27,.24)),((0,.06,1.35),(.42,.3,.27)),((.27,.03,1.48),(.2,.2,.18)),((-.27,.03,1.48),(.2,.2,.18)),((0,.16,1.52),(.3,.22,.2)),((0,-.2,1.44),(.14,.16,.13))], skin, .022, 6)
sculpt(body,.035,5,'ridged',2); bind(body,['Hips','Spine','Chest'])
for sx,A,F in ((1,'ArmL','ForeL'),(-1,'ArmR','ForeR')):
    arm = fuse([tube('a',[(sx*.26,.02,1.5),(sx*.46,-.1,1.47),(sx*.64,-.2,1.52)],[.16,.14,.115],skin,16), tube('b',[(sx*.64,-.2,1.52),(sx*.7,-.16,1.72),(sx*.69,-.1,1.93)],[.12,.125,.075],skin,16),
      tube('h',[(sx*.69,-.1,1.9),(sx*.68,-.06,2.02)],[.085,.1],skin,14)]+[tube('f',[(sx*(.68),-.1+i*.055,2.02),(sx*.71,-.12+i*.06,2.13),(sx*.62,-.12+i*.06,2.2)],[.034,.031,.022],skin,8) for i in range(4)],.016,'arm',4)
    sculpt(arm,.012,7,'ridged',3); bind(arm,[A,F])
    for k in range(3): w = torus('wrap',.115-.004*k,.022,(sx*(.7),-.155+k*.012,1.66+k*.07),sash,(8*k-6,sx*6,0)); shape(w,lambda p:(p.x,p.y,p.z+.01*math.sin(p.x*60))); bind(w,F)
for sx,L,S_ in ((1,'LegL','ShinL'),(-1,'LegR','ShinR')):
    leg = fuse([tube('t',[(sx*.16,.04,.8),(sx*.21,-.03,.42)],[.2,.17],skin), tube('s',[(sx*.21,-.03,.42),(sx*.22,.03,.12)],[.175,.14],skin), tube('ft',[(sx*.22,.06,.07),(sx*.24,-.14,.06),(sx*.25,-.24,.045)],[.13,.14,.1],skin,flat=.7)],.02,'leg',4)
    shape(leg,lambda p:(p.x,p.y,max(0,p.z))); sculpt(leg,.012,7,'ridged',5); bind(leg,[L,S_])
# sodden robe skirt, knotted sash
sk = lathe('skirt',[(1.12,.3),(.95,.34),(.75,.4),(.5,.47),(.2,.58)],cloth,80,folds(.1,9,.09,3,.1),thick=.025); shape(sk,lambda p:(p.x,p.y*(.92)+.03+max(0,.6-p.z)*(.25 if p.y>0 else -.05),p.z)); bind(sk,['Hips','SkF','SkB','LegL','LegR'])
bl = lathe('belt',[(1.02,.33),(.98,.365),(.92,.36)],sash,60,lambda r,z,a,s:(r,z+.02*math.sin(a*3)),thick=.04); bind(bl,'Hips')
for k,x in enumerate((-.06,.05)): t = tube('tail',[(x,-.37,.97),(x*1.8,-.44,.75),(x*2.2,-.5,.42-.1*k)],[.05,.065,.075],sash,10,6,flat=.25); bind(t,['Hips','SkF'])
# capelet over the shoulders
cp = lathe('cape',[(1.62,.18),(1.6,.36),(1.47,.5),(1.2,.56),(.86,.55)],cloth,72,folds(.09,8,.07,7,.2),gap=1.1,thick=.022); shape(cp,lambda p:(p.x,p.y*.82+.05,p.z)); bind(cp,['Chest','Spine'])
bc = barnacles(on_surface(cp,22,6,lambda c,n:n.z>-.1 and (c.x**2+c.y**2)>.12 and mnoise.noise(c*4)>0),bn,(.03,.06)); bind(bc,['Chest','Spine'])
_r = random.Random(8)
for k in range(8):
    a=-2.4+k*.62; d=V((math.sin(a),-math.cos(a)*.82,0)); w=strand([d*.34+V((0,.05,1.63)),d*.53+V((0,.05,1.48)),d*.62+V((0,.05,1.2)),d*.62+V((0,.05,1.2-_r.uniform(.25,.6)))],.06,grn,2); bind(w,['Chest','Spine'])
# head pushed forward under the bowl: an iron grille mask with light behind it
tl = Matrix.Translation(V((0,-.47,1.43))) @ Matrix.Rotation(math.radians(-16),4,'X') @ Matrix.Scale(1.25,4)
def on(o): o.data.transform(tl); o.data.update(); return o
hd = blob('head',[((0,.03,.02),(.15,.17,.17)),((0,-.03,-.1),(.115,.13,.11)),((0,.14,-.02),.13)],skin,.012,5); dent(hd,(.06,-.13,.02),.06,.03); dent(hd,(-.06,-.13,.02),.06,.03); sculpt(hd,.008,12); on(hd); bind(hd,'Head')
for x in (.06,-.06): e = on(ball('eye',(.042,.03,.032),(x,-.12,.02),eye,2)); bind(e,'Head')
hood = lathe('hood',[(.24,.01),(.215,.12),(.1,.205),(-.05,.215),(-.2,.27)],cloth,56,folds(.05,8,.08,4,.4),gap=1.7,thick=.022); on(hood); bind(hood,'Head')
for i in range(5):
    x=(i-2)*.052; b=on(tube('bar',[(x,-.165+abs(x)*.35,.1),(x*1.05,-.2+abs(x)*.35,-.03),(x*.8,-.16+abs(x)*.3,-.17)],.0115,iron,8,6)); bind(b,'Head')
for z in (.1,-.165): b=on(tube('band',[(-.17,-.04,z),(-.1,-.15,z),(0,-.185,z),(.1,-.15,z),(.17,-.04,z)],.018,iron,8,8)); bind(b,'Head')
# the font: octagonal bowl with a carved rim, a stub of its pillar, thick walls
oc = lambda a,k: math.cos(TAU/16)/math.cos(((a+TAU/16)%(TAU/8))-TAU/16)*1.04
bowl = lathe('bowl',[(1.6,.16),(1.7,.24),(1.76,.22),(1.84,.42),(2.0,.66),(2.2,.8),(2.26,.86),(2.38,.87),(2.42,.8),(2.36,.7),(2.2,.66),(2.1,.4),(2.08,.001)],st,96,lambda r,z,a,s:(r*oc(a,1)*(1+.012*math.sin(a*24)*(1 if .3<s<.5 else 0)),z))
modify(bowl,'SUBSURF',levels=1,render_levels=1); sculpt(bowl,.011,7,seed=2); dent(bowl,(.62,-.5,2.42),.26,.12); dent(bowl,(-.3,.75,2.42),.2,.08); place(bowl,(0,.12,0)); bind(bowl,'Font')
for i in range(8):                      # carved lancets and knobs around the bowl
    a=TAU*(i+.5)/8; d=V((math.sin(a),-math.cos(a),0)); q=V((0,.12,0))
    ar=tube('arch',[q+d*.69+V((-d.y*-.13,d.x*-.13,2.0)),q+d*.79+V((d.y*.12,-d.x*.12,2.16)),q+d*.845+V((0,0,2.24)),q+d*.79+V((-d.y*.12,d.x*.12,2.16)),q+d*.69+V((-d.y*.13,d.x*.13,2.0))],.032,bz,8,5); bind(ar,'Font')
wd = lathe('water',[(2.3,.001),(2.3,.35),(2.3,.68)],wat,64,lambda r,z,a,s:(r*oc(a,1),z+.006*math.sin(r*30+a*2))); place(wd,(0,.12,0)); bind(wd,'Font')
for r in (.2,.4,.57): t=torus('rip',r,.009,(.03*r,.12,2.305),rip,sides=48,tsides=6); shape(t,lambda p:(p.x+.01*math.sin(p.y*20),p.y+.01*math.sin(p.x*17),p.z)); bind(t,'Font')
# water running over the broken lip
dr = drips('runs',[(.6,-.52,2.4),(.5,-.6,2.38),(.7,-.42,2.38),(.55,-.62,2.3)],wat,(.2,.5),.035,3); bind(dr,'Font')
# chains from the bowl to the belt
for sx in (1,-1): ch=chain('ch',[(sx*.62,-.38,2.2),(sx*.52,-.45,1.75),(sx*.33,-.4,1.35),(sx*.26,-.36,1.02)],iron,.085,.02); bind(ch,['Chest','Spine'])
bb=barnacles(on_surface(bowl,26,4,lambda c,n:c.z>1.75 and c.z<2.28 and mnoise.noise(c*3)>.05 and (c.y-.12)*n.y+c.x*n.x>.15),bn,(.03,.065)); bind(bb,'Font')
r_=random.Random(3)
for k in range(9):
    a=.9+k*.55; d=V((math.sin(a),-math.cos(a),0)); w=strand([d*.72+V((0,.12,2.41)),d*.9+V((0,.12,2.36)),d*.88+V((0,.12,2.05)),d*.8+V((.05,.12,1.7+.12*r_.random()))],.06,grn,r_.uniform(-2,2)); bind(w,'Font')
W=2.0
def K(*v): return [(W*i/8,q) for i,q in enumerate(v+(v[0],))]
def walk(k):
    leg=lambda o:[(W*i/12,(-24*k*math.sin(TAU*i/12+o),0,0)) for i in range(13)]; shin=lambda o:[(W*i/12,(30*k*max(0,math.cos(TAU*i/12+o))+4,0,0)) for i in range(13)]
    s=lambda b,x,y,z,p=0:(b,[(W*i/12,(x*math.sin(2*TAU*i/12+p),y*math.sin(TAU*i/12+p),z*math.sin(TAU*i/12+p))) for i in range(13)])
    return dict([('LegL',leg(0)),('LegR',leg(pi)),('ShinL',shin(0)),('ShinR',shin(pi)),s('Hips',1,5,6),s('Spine',2,-3,-6,.3),s('Chest',2,-4,-3,.5),s('Font',1.5,4,0,1.2),s('Head',3,3,6,.8),s('SkF',8,3,0,.5),s('SkB',8,3,0,1.5)])
clip('Walking',W,walk(1),[(W*i/12,(.035*math.sin(TAU*i/12),0,-.025*math.cos(2*TAU*i/12))) for i in range(13)])
clip('Punch',1.2,{'Hips':[(0,(0,0,0)),(.35,(-10,0,0)),(.6,(16,0,0)),(1.2,(0,0,0))],'Head':[(0,(0,0,0)),(.35,(15,0,0)),(.6,(-20,0,0)),(1.2,(0,0,0))],'SkF':[(0,(0,0,0)),(.6,(-15,0,0)),(1.2,(0,0,0))]},[(0,(0,0,0)),(.35,(0,.08,0)),(.6,(0,-.16,-.04)),(1.2,(0,0,0))])
# heavier: wider and squatter below the bowl
for o in PARTS:
    if any(g.name=='Font' for g in o.vertex_groups): continue
    shape(o, lambda p: (p.x*(1.22 if p.z<1.7 else 1.22-.2*min(1,(p.z-1.7)/.35)), p.y*1.18-.02, p.z))
# bent: everything above the belt leans forward under the load
for o in PARTS:
    shape(o, lambda p: (p.x, p.y - .16*max(0, min(1, (p.z-.95)/.6))**1.3, p.z))
finish(tris=9500, tex=1024)
