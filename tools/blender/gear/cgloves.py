"""Cantor's Gloves: pale silk to the elbow, two tiers of stiff wet lace that flare like a shell, a bracelet of pearls that keeps time."""
import sys; sys.path.insert(0, 'tools/blender')
import gear
from gear import *
begin('cgloves')
silk = mat('silk', (.16,.38,.46), (.06,.19,.28), scale=6, bump=.25, edge=.6, dirt=.9, dirtcolor=(.02,.08,.14))
lace = mat('lace', (.52,.6,.56), (.25,.42,.46), scale=8, bump=.3, bumpscale=60, edge=.4, dirt=.95, dirtcolor=(.05,.17,.24))
deep = mat('deep', (.05,.18,.3), (.02,.09,.17), scale=5, bump=.4, edge=.7, dirt=.7)
pearl= mat('pearl', (.7,.72,.66), (.5,.6,.63), scale=9, bump=0, fine=.05, edge=.1, dirt=.5, dirtcolor=(.12,.25,.32))
wet  = glow('wet', (.12,.62,.85), .55)
E0, H0 = joint('LeftForeArm'), joint('LeftHand'); ax = (E0 - H0).normalized(); Q = ax.to_track_quat('Z', 'Y').to_matrix().to_4x4()
def onarm(o, t):
    """z of the part = along the forearm toward the elbow, starting t of the way from the wrist"""
    o.data.transform(Matrix.Translation(H0.lerp(E0, t)) @ Q); o.data.update(); return o
def both(o, part):
    bind(o, 'Left' + part); bind(mirror(o), 'Right' + part)
g = shell('glove', 'arms', .016, silk, 4); wear(g)
def ruffle(n, up): return lambda r, z, a, s: (r * (1 + .07 * s * math.sin(a * n)), z + s * s * up * (.5 - .5 * math.cos(a * n / 2)))
t1 = lathe('lace1', [(.03,.1),(.07,.13),(.115,.17),(.145,.215)], lace, 130, ruffle(20, .035), thick=.014); onarm(t1, .1); both(t1, 'ForeArm')
t2 = lathe('lace2', [(.0,.095),(.02,.13),(.04,.165),(.05,.19)], lace, 130, ruffle(16, .03), thick=.014); onarm(t2, .02); both(t2, 'ForeArm')
bd = lathe('band', [(-.02,.092),(0,.108),(.03,.108),(.05,.095)], deep, 40); onarm(bd, .02); both(bd, 'ForeArm')
for k in range(10):
    a = TAU * k / 10; p = ball('pearl', .021, (math.cos(a)*.112, math.sin(a)*.112, .012), pearl, 2); onarm(p, .02); both(p, 'ForeArm')
for k in range(3):                                            # torn lace that drips
    a = [2.4, 3.1, 3.9][k]; x, y = .2 * math.sin(a), .1 * math.cos(a); o = V((.55 + x * .3, .05 + .05 * k, .86)); L = (.2, .27, .17)[k]
    s = tube('tatter', [o, o + V((.01,.015,-L*.5)), o + V((-.01,.01,-L))], [.035,.03,.006], lace, 8, 6, flat=.25, twist=2); both(s, 'ForeArm')
    d = lathe('drop', [(-.045,.002),(-.028,.022),(0,.021),(.035,.004)], wet, 12); place(d, o + V((-.01,.01,-L-.02))); both(d, 'ForeArm')
sys.path.insert(0, 'tools/blender/gear'); from _z4 import pack      # keeps a fair share of triangles for small parts
gear.done = lambda _d=gear.done, **k: _d(hide='gloves', **k)      # the glove replaces his forearm and hand
pack(2600, 512, .03)
