"""Drowned Chorister: head thrown back, mouth open to the sky, a great pleated ruff like a clam shell, faded red cassock under a torn white surplice."""
import sys; sys.path.insert(0, r'tools/blender/z2')
from pal import *
start('z2chorister', zone=2)
red  = mat('red', (.34,.06,.06), (.16,.03,.05), scale=4, bump=.4, edge=.4, dirt=.8, stretch=(1,1,.3), low=(.05,.09,.08), lowto=(0,.4))
lin  = mat('linen', (.54,.53,.45), (.25,.3,.27), scale=5, bump=.4, bumpscale=36, edge=.4, dirt=.9, dirtcolor=(.05,.08,.07), stretch=(1,1,.3), low=(.13,.19,.12), lowto=(.4,.8))
veil = mat('veil', (.13,.27,.3), (.05,.12,.16), scale=5, bump=.35, edge=.6, dirt=.8, stretch=(1,1,.3))
ruff = mat('ruff', (.6,.59,.5), (.33,.39,.37), scale=5, bump=.25, edge=.5, dirt=.95, dirtcolor=(.1,.16,.16))
skin = mat('skin', (.42,.55,.53), (.2,.32,.35), scale=6, bump=.3, edge=.25, dirt=.8, dirtcolor=(.05,.08,.1))
grn, bz, bn = weed(), bronze(), barn()
sing = glow('sing', (.35,1.,.85), 1.15); eye = glow('eye', (.5,1.,.9), 1.1); dark = mat('dark', (.05,.02,.03), bump=0, edge=0)

rig_custom([('Hips',None,(0,0,.42)),('Spine','Hips',(0,0,.75)),('Chest','Spine',(0,0,1.0)),('Head','Chest',(0,0,1.24)),
  ('ArmL','Chest',(.17,-.02,1.1)),('ForeL','ArmL',(.36,-.12,.88)),('ArmR','Chest',(-.17,-.02,1.1)),('ForeR','ArmR',(-.36,-.12,.88)),
  ('HemF','Hips',(0,-.25,.3)),('HemB','Hips',(0,.3,.3)),('HemL','Hips',(.3,0,.3)),('HemR','Hips',(-.3,0,.3))])
hem = ['Hips','HemF','HemB','HemL','HemR','Spine']
# cassock, trailing behind
c = lathe('cassock', [(1.12,.12),(.95,.2),(.7,.24),(.4,.32),(.15,.44),(.03,.58)], red, 72, folds(.085,13,.07,2,.2), thick=.018)
shape(c, lambda p: (p.x, p.y + max(0,.5-p.z)**2*(1.5 if p.y > 0 else .35), p.z)); bind(c, hem)
# surplice
s = lathe('surplice', [(1.17,.13),(1.08,.23),(.9,.29),(.7,.35),(.48,.45)], lin, 72, folds(.075,10,.13,5,.15), thick=.018); bind(s, ['Spine','Chest','Hips'])
# the ruff: a scalloped, deeply pleated shell that stands up behind the head
def pleat(r, z, a, q):
    back = (1 - math.cos(a)) / 2; w = math.sin(a*17)
    return r*(1 + .34*back*q)*(1+.05*q*math.sin(a*5+1)) + q*.012*w, z + q*(.05*w + .34*back**1.5 - .05) + .02*q*math.cos(a*34)
rf = lathe('ruff', [(1.17,.1),(1.2,.18),(1.225,.3),(1.23,.43)], ruff, 170, pleat, thick=.02); bind(rf, 'Chest')
rf2 = lathe('ruff2', [(1.14,.1),(1.15,.2),(1.15,.33)], ruff, 120, lambda r,z,a,q: (r, z+q*(.035*math.sin(a*14)-.05)), thick=.018); bind(rf2, 'Chest')
# head thrown back: face looks up and forward
tilt = Matrix.Translation(V((0,-.01,1.42))) @ Matrix.Rotation(math.radians(-38), 4, 'X')
def on(o): o.data.transform(tilt); o.data.update(); return o
h = blob('head', [((0,0,.06),(.15,.17,.17)),((0,-.05,-.07),(.105,.12,.13)),((0,.07,.05),(.13,.12,.15)),((0,.03,-.16),(.075,.08,.12)),((.07,-.1,-.01),.05),((-.07,-.1,-.01),.05),((0,-.155,.03),(.022,.03,.05))], skin, .009, 5)
dent(h, (.06,-.15,.055), .055, .035); dent(h, (-.06,-.15,.055), .055, .035)
dent(h, (0,-.17,-.1), .11, .11, 3)
sculpt(h, .006, 14); on(h); bind(h, 'Head')
m = on(ball('mouthglow', (.058,.035,.082), (0,-.108,-.1), sing, 3)); bind(m, 'Head')
lips = on(torus('lips', .068, .017, m=skin, rot=(90,0,0))); 
lips.data.transform(tilt.inverted()); shape(lips, lambda p: (p.x*.95, p.y-.142, p.z*1.4-.1)); on(lips); bind(lips, 'Head')
for x in (.06,-.06): e = on(ball('eye', (.026,.016,.017), (x,-.14,.05), eye, 2)); bind(e, 'Head')
# wet veil over the crown, falling down the back
v = lathe('veil', [(.245,.01),(.23,.1),(.14,.185),(.02,.2),(-.12,.2),(-.3,.25),(-.42,.3)], veil, 60, folds(.06,9,.1,8,.3), gap=2.3, thick=.016); on(v)
shape(v, lambda p: (p.x, p.y+max(0,1.4-p.z)*.15, p.z)); bind(v, 'Head')
cr = on(torus('circlet', .178, .014, (0,.005,.12), bz, (8,0,0))); bind(cr, 'Head')
# arms: wide trumpet sleeves, long pale hands turned up
for sx, A, F in ((1,'ArmL','ForeL'),(-1,'ArmR','ForeR')):
    a, b, w = V((sx*.15,-.0,1.1)), V((sx*.34,-.1,.88)), V((sx*.42,-.36,.93))
    sl = tube('sleeve', [a,b,b.lerp(w,.55),w+V((sx*.01,0,-.03))], [.085,.1,.13,.165], lin, 26, 8, cap=False)
    shape(sl, lambda p: (p.x, p.y, p.z - max(0,(-p.y-.12))*.45*(1 if p.z < .93 else .1) + .012*math.sin(p.x*70))); modify(sl,'SOLIDIFY',thickness=.016); bind(sl,[A,F])
    inn = tube('inner', [b.lerp(w,.4),w+V((0,.03,0))], [.07,.085], red, 18, 4); bind(inn, F)
    hd = [tube('palm', [w+V((0,.05,0)),w+V((sx*.01,-.09,.02))], [.042,.062], skin, 12, 4, flat=.55)]
    for i in range(4):
        q = (i-1.5)*.03; hd.append(tube('f', [w+V((q,-.07,.02)),w+V((q*1.5,-.15,.03)),w+V((q*1.7,-.235,.075))], [.022,.02,.013], skin, 8, 4))
    hd.append(tube('th', [w+V((-sx*.03,-.03,.03)),w+V((-sx*.075,-.085,.06)),w+V((-sx*.08,-.12,.09))], [.023,.02,.012], skin, 8, 4))
    hd = fuse(hd, .008, 'hand', 3); bind(hd, F)
# seaweed stole, bronze pectoral, barnacles
r_ = random.Random(4)
for sx in (1,-1):
    for k in range(2 if sx > 0 else 3):
        x = sx*(.1+.055*k+.02*(k%2)); st = strand([(x*.9,-.2-.02*k,1.13),(x*1.15,-.31,.95),(x*1.2+.03*r_.uniform(-1,1),-.385,.72),(x*1.3,-.46,.5+.13*k*sx),(x*1.35,-.5,.4+.13*k*sx)], .032, grn, r_.uniform(-2,2)); bind(st, ['Chest','Spine','Hips'])
for k in range(4):
    a = 2.5+k*.45; st = strand([(math.sin(a)*.22,-math.cos(a)*.22,1.2),(math.sin(a)*.34,-math.cos(a)*.34,.95),(math.sin(a)*.42,-math.cos(a)*.44,.62-.06*k)], .035, grn, 2); bind(st, ['Chest','Spine','Hips'])
pc = cyl('pect', .055, .05, .02, (0,0,0), bz, sides=24); place(pc, (0,-.345,.9), (76,0,0)); bind(pc,'Spine')
bb = barnacles(on_surface(s, 16, 2, lambda c,n: c.z < .75 and n.z > -.2 and (c.x**2+c.y**2) > .11), bn, (.022,.045)); bind(bb, ['Spine','Hips'])
b2 = barnacles(on_surface(rf, 9, 5, lambda c,n: c.y > .1 and n.z > .3), bn, (.018,.034)); bind(b2, 'Chest')

sw = lambda b, d, ax=1, ph=0, n=8, L=2.: (b, [(L*i/n, tuple(d*math.sin(TAU*i/n+ph) if j == ax else 0 for j in range(3))) for i in range(n+1)])
def two(b, x, y, z=0, px=0, py=0, pz=0, L=2., base=(0,0,0), f=1):
    return b, [(L*i/12, (base[0]+x*math.sin(TAU*f*i/12+px), base[1]+y*math.sin(TAU*i/12+py), base[2]+z*math.sin(TAU*i/12+pz))) for i in range(13)]
def move(b0, L, k=1):
    return dict([two('Hips',2*k,5*k,6*k,L=L,base=(b0,0,0)), two('Spine',3*k,-4*k,-4*k,.6,L=L), two('Chest',3*k,-3*k,0,1.2,L=L),
      two('ArmL',7*k,4,0,0,.5,L=L), two('ArmR',7*k,4,0,1.5,.5,L=L), two('ForeL',9*k,0,0,.8,L=L), two('ForeR',9*k,0,0,2.3,L=L),
      two('HemF',9*k,0,0,0,L=L,base=(b0*1.2,0,0)), two('HemB',10*k,0,0,1.8,L=L,base=(b0*1.8,0,0)), two('HemL',0,9*k,0,0,1,L=L,base=(b0,0,0)), two('HemR',0,9*k,0,0,2,L=L,base=(b0,0,0))])
bob = lambda L, h: [(L*i/8, (0,0,h*math.sin(TAU*i/8))) for i in range(9)]
clip('Walking', 2.4, move(7, 2.4), bob(2.4,.035)); clip('Running', 1.2, move(17, 1.2, 1.5), bob(1.2,.05))
clip('Punch', 1.0, {'Hips':[(0,(4,0,0)),(.3,(-8,0,0)),(.5,(20,0,0)),(1,(4,0,0))],'ArmL':[(0,(0,0,0)),(.3,(-30,0,20)),(.5,(-55,0,-20)),(1,(0,0,0))],'ArmR':[(0,(0,0,0)),(.3,(-30,0,-20)),(.5,(-55,0,20)),(1,(0,0,0))],
  'HemB':[(0,(5,0,0)),(.5,(25,0,0)),(1,(5,0,0))]})
finish(tris=6500, tex=1024)
