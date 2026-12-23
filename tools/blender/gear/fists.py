"""Ringer's Fists: scorched leather, a forged iron cuff that flares like a bell's mouth, and a heavy bar of worn iron knuckles."""
import sys; sys.path.insert(0, 'tools/blender')
import gear
from gear import *
begin('fists')
hide_ = mat('hide', (.17,.085,.045), (.075,.035,.02), scale=6, bump=.4, edge=.8, dirt=.8)
iron = mat('iron', (.17,.16,.16), (.08,.075,.075), scale=8, bump=.25, fine=.2, metal=True, edge=.8, dirt=.8)
brz  = mat('brz', (.45,.25,.075), (.22,.11,.035), scale=5, bump=.25, fine=.2, metal=True, edge=.8, dirt=.8)
hemp = mat('hemp', (.42,.28,.13), (.22,.13,.05), scale=6, bump=.4, bumpscale=50, edge=.8, dirt=1.)
E0, H0 = joint('LeftForeArm'), joint('LeftHand'); ax = (E0 - H0).normalized(); Q = ax.to_track_quat('Z', 'Y').to_matrix().to_4x4()
def onarm(o, t): o.data.transform(Matrix.Translation(H0.lerp(E0, t)) @ Q); o.data.update(); return o
def both(o, part): bind(o, 'Left' + part); bind(mirror(o), 'Right' + part)
g = shell('glove', 'arms', .017, hide_, 4); wear(g)
cuff = lathe('cuff', [(-.03,.1),(.0,.112),(.05,.118),(.1,.135),(.15,.17),(.18,.215),(.185,.225)], iron, 72, lambda r,z,a,s: (r*(1+.02*math.sin(a*4)*s), z), thick=.022); onarm(cuff, .06); both(cuff, 'ForeArm')
for z, r, t, m in ((.18,.222,.02,brz),(.085,.13,.014,brz),(-.02,.106,.017,brz)): o = torus('ring', r, t, (0,0,z), m, sides=40, tsides=9); onarm(o, .06); both(o, 'ForeArm')
for k in range(8):
    a = TAU*k/8; o = ball('rivet', .018, (math.cos(a)*.152,math.sin(a)*.152,.125), brz, 2); onarm(o, .06); both(o, 'ForeArm')
# the knuckles: one forged bar over the first joints, worn bright, tied down with cord. n points out of the back of the hand
n = V((.69,0,.72)); I, K = joint('LeftHandIndex1'), joint('LeftHandPinky1'); A, B = I + (I - K) * .14, K + (K - I) * .14
bar = tube('bar', [A + n*.028, A.lerp(B,.33) + n*.05, A.lerp(B,.67) + n*.05, B + n*.028], [.03,.036,.036,.028], iron, 12, 6); bars = [bar]
for k in range(4):
    p = A.lerp(B, .1 + .267*k) + n*.052; bars.append(tube('stud', [p, p + n*.035, p + n*.062 + V((.012,0,-.012))], [.037,.031,.012], iron, 10, 4))
kn = fuse(bars, .008, 'knuckles', 3); sculpt(kn, .003, 30); fit(kn, .006); both(kn, 'Hand')
w = H0.lerp((I + K) / 2, .45); pl = blob('plate', [(w + n*.045, (.07,.062,.03))], iron, .008, 3); pl.data.transform(Matrix.Translation(w + n*.045) @ Matrix.Rotation(math.radians(44), 4, 'Y') @ Matrix.Translation(-(w + n*.045))); fit(pl, .02); both(pl, 'Hand')
b = ball('boss', .024, w + n*.078, brz, 3); both(b, 'Hand')
# two turns of bell rope round the wrist, with its ends hanging
for t, r in ((-.045,.1),(-.0,.112)):
    o = torus('cord', r, .02, (0,0,0), hemp, sides=48, tsides=9)
    shape(o, lambda p: p * (1 + .035 * math.sin(math.atan2(p.y, p.x) * 22 + p.z * 90))); onarm(o, .02); o.data.transform(Matrix.Translation(ax * t)); fit(o, .012, 1); both(o, 'ForeArm')
sys.path.insert(0, 'tools/blender/gear'); from _z4 import pack      # keeps a fair share of triangles for small parts
gear.done = lambda _d=gear.done, **k: _d(hide='gloves', **k)      # the glove replaces his forearm and hand
pack(2400, 512, .03)
