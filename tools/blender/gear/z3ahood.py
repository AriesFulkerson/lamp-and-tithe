import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from z3_common import *
# Apprentice's Cap: a wide floppy chandler's cap, stiff with honey wax, worn like a chandelier: a ring of lit stubs on the brim and his own wick burning up through the middle
begin('z3ahood', 4); rr = random.Random(4)
felt = mat('felt', (.15, .085, .05), (.07, .04, .028), scale=6, bump=.7, bumpscale=60, edge=.6, dirt=.8)
wax = mat('wax', (.86, .60, .26), (.62, .36, .12), scale=5, bump=.12, fine=.1, edge=.5, dirt=.75, dirtcolor=(.25, .09, .02))
pale = mat('pale', (.95, .84, .60), (.80, .60, .34), scale=6, bump=.1, fine=.08, edge=.4, dirt=.6, dirtcolor=(.35, .15, .05))
band = mat('band', (.42, .07, .05), (.22, .03, .03), scale=9, bump=.5, dirt=.7)
wick = mat('wick', (.06, .04, .03), scale=9, bump=0); fire = glow('fire', (1, .36, .045), .62, (.62, .30, .07))
cy = .02
def wave(a): return math.sin(a * 2 + .7) * .045 + math.sin(a * 3 + 2.1) * .028 + math.sin(a * 5) * .012
def edge(a): return 1 + .07 * math.sin(a * 3 + 1.) + .035 * math.sin(a * 7 + 2) + .05 * max(0, -math.cos(a))
def brimpt(a, t):                                     # t 0 at the head, 1 at the rim
    r = .185 + .335 * t * edge(a); return V((math.sin(a) * r, cy - math.cos(a) * r, 1.69 + .035 * t - .115 * t * t + wave(a) * t ** 1.6))
def brimfn(r, z, a, s):
    t = min(1, s / .52) if s < .5 else max(0, 1 - (s - .5) / .5); q = brimpt(a, t); q.y -= cy
    return math.hypot(q.x, q.y), q.z + (.016 if s < .5 else -.016) * (1 if .06 < t < .97 else .4)
brim = place(lathe('brim', [(0, .2), (0, .3), (0, .4), (0, .5), (0, .4), (0, .3), (0, .2)], felt, 72, brimfn), (0, cy, 0)); lo(brim, 360)
# crown: a tall soft cap that has slumped back and to one side
crown = tube('crown', [(0, cy, 1.64), (0, cy + .01, 1.76), (.01, .045, 1.90), (.06, .12, 2.04), (.165, .20, 2.10), (.28, .275, 2.03), (.35, .33, 1.89), (.365, .35, 1.77)], [.196, .194, .168, .132, .10, .075, .052, .028], felt, 40, 12)
sculpt(crown, .030, 5, 'ridged', 3, lambda c: min(1, max(0, (c.z - 1.70) / .1)), (1, 1, 1.7)); lo(crown, 480)
bnd = place(lathe('band', [(1.675, .205), (1.70, .222), (1.735, .222), (1.755, .204)], band, 40), (0, cy, 0)); lo(bnd, 130)
# wax: one thick skin over the inner brim with a melted edge, a second pour over the crown, a few long runs off the rim
def reach(a): return .66 + .20 * math.sin(a * 3 + .5) + .12 * math.sin(a * 5 + 2) + .05 * math.sin(a * 11)
vs = []; fs = []; A, B = 90, 12
for i in range(A):
    for k in range(B + 1):
        a = TAU * i / A; q = k / B; vs.append(brimpt(a, .05 + q * (reach(a) - .05)) + V((0, 0, .030 - .012 * q ** 8 + .006 * mnoise.noise(V((math.sin(a) * 4, math.cos(a) * 4, q * 3))))))
for i in range(A):
    for k in range(B): j = (i + 1) % A; fs.append((i * (B + 1) + k, j * (B + 1) + k, j * (B + 1) + k + 1, i * (B + 1) + k + 1))
skin = from_data('skin', vs, fs, wax); modify(skin, 'SOLIDIFY', thickness=.036, offset=0); runs = [skin]
for a, d in [(TAU * (k + rr.uniform(-.3, .3)) / 8, rr.choice((.05, .09, .13, .20))) for k in range(8)]:
    t = max(.3, reach(a) - .12); w = rr.uniform(.022, .036); up = V((0, 0, .016)); e = brimpt(a, 1.03)
    runs.append(tube('t', [brimpt(a, t) + up, brimpt(a, (t + 1) / 2) + up, brimpt(a, .985) + up * .8, e - V((0, 0, .03)), e - V((0, 0, .03 + d * .6)), e - V((0, 0, .03 + d))], [w * 1.7, w * 1.25, w, w * .7, w * .85, w * .35], wax, 10, 4))
fl = V((.0, -.005, 2.045))                               # where his own wick has burned through
cr = [ball('p', (.085, .08, .045), fl - V((0, -.02, .03)), wax, 3)]
from mathutils.bvhtree import BVHTree
bv = BVHTree.FromObject(crown, bpy.context.evaluated_depsgraph_get())
def hug(a, z, g):                                       # a point on the crown's skin, straight in from outside
    d = V((math.sin(a), -math.cos(a), 0)); c = V((.03, .06, z)); q = bv.ray_cast(c + d * .6, -d)[0]; return (q or c + d * .1) + d * g
for a, z, w in ((-.75, 1.80, .036), (.55, 1.89, .028), (-2.0, 1.92, .028), (1.5, 1.80, .030)):
    cr.append(tube('t', [fl - V((0, 0, .02))] + [hug(a, 2.0 + (z - 2.0) * t, .010) for t in (.12, .4, .7, 1)], [w * 1.4, w * 1.3, w * 1.05, w * .85, w], wax, 9, 5))
cr.append(tube('t', [(.355, .34, 1.79), (.365, .35, 1.74), (.367, .352, 1.68)], [.036, .024, .024], wax, 9, 4))
crust = fuse(runs, .012, 'crust', 3); lo(crust, 740); cap = fuse(cr, .011, 'pour', 3); lo(cap, 300)
P = [brim, crown, bnd, crust, cap]
for k in range(8):
    a = TAU * (k + .5) / 8 + rr.uniform(-.12, .12); h = (.08, .15, .11, .17, .09, .14, .19, .10)[k]; P += taper(brimpt(a, .60) + V((0, 0, .035)), rr.uniform(.030, .040), h, band if k in (1, 4, 6) else pale, fire, wick, (math.sin(a) * .015, -math.cos(a) * .015), k)
P += [lo(tube('wick', [fl, fl + V((0, 0, .05))], [.014, .011], wick, 6, 2), 12), lo(place(lathe('flame', [(0, .004), (.03, .036), (.065, .042), (.12, .024), (.20, .001)], fire, 12), fl + V((0, 0, .03)), (5, -6, 0)), 60)]
for o in P: bind(o, 'Head')
ship()
