import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from z5common import *
start('z5chained', 5, 11); R = rig_human('husk', stretch={'LeftUpLeg': 1.2, 'RightUpLeg': 1.2, 'LeftLeg': 1.2, 'RightLeg': 1.2}); P = palette(); J = joint
sk = mat('sk', (.52, .40, .34), (.20, .13, .12), scale=5, bump=.55, edge=.45, dirt=.95, dirtcolor=(.05, .015, .012), low=(.045, .03, .03), lowto=(-.1, .75))
LOW = J('LeftFoot').z
# a starved, stooping body
ob = [ball('t', (.25, .19, .3), (0, .0, 1.27), sk, 3), ball('t', (.17, .14, .2), (0, -.03, 1.0), sk, 3), ball('t', (.21, .16, .14), (0, -.01, .76), sk, 3), ball('t', (.33, .15, .13), (0, .05, 1.42), sk, 3),
      tube('t', [(0, .06, 1.4), (0, -.03, 1.56), (0, -.12, 1.68)], [.13, .095, .09], sk, 12, 5)]
for s in ('Left', 'Right'): ob += arm(s, sk, (.105, .07, .075, .045)) + leg(s, sk, (.115, .07, .066, .042)) + hand(s, sk, 1.35, .75) + foot(s, sk, 1.25)
b = fuse(ob, .014, 'body', 4)
sculpt(b, .02, 5); sculpt(b, .045, 3.2, 'ridged', 2, lambda c: 1. if 1.02 < c.z < 1.42 and abs(c.x) < .26 else .0, (.25, .25, 5))      # ribs
for x in (-.1, .1): dent(b, (x, -.17, 1.02), .13, .045)
bind(b, BODY)
hd = blob('head', [((0, -.12, 1.72), (.115, .13, .15)), ((0, -.17, 1.63), (.075, .085, .08)), ((0, -.07, 1.76), (.12, .12, .12))], sk, .011)
for x in (-.05, .05): dent(hd, (x, -.235, 1.735), .05, .04)
dent(hd, (0, -.25, 1.635), .055, .045); bind(hd, 'Head')
for x in (-.05, .05): e = ball('eye', (.028, .02, .022), (x, -.222, 1.733), P['eye'], 2); stiff(e, 'Head')
# the cage on its head: a small iron gate of its own
for k in range(8):
    a = TAU * k / 8 + .39; c = V((math.sin(a), -math.cos(a), 0)); o = V((0, -.12, 0))
    stiff(tube('bar', [o + c * .2 + V((0, 0, 1.53)), o + c * .235 + V((0, 0, 1.72)), o + c * .19 + V((0, 0, 1.9)), o + c * .05 + V((0, 0, 1.99))], .02, P['iron'], 6, 4), 'Head', .8)
for z, r in ((1.53, .205), (1.8, .235)): stiff(torus('band', r, .026, (0, -.12, z), P['iron'], sides=20, tsides=6), 'Head', .8)
stiff(torus('loop', .06, .02, (0, -.12, 2.05), P['iron'], (90, 0, 25), 12, 6), 'Head')
# the great hoop: what you see from above
hz = 1.36; HR = .56; tilt = (9, -7, 0); hoop = lathe('hoop', [(-.055, HR), (0, HR + .02), (.055, HR)], P['rust'], 40, thick=.04)
sculpt(hoop, .012, 9); place(hoop, (0, -.02, hz), tilt); stiff(hoop, 'Spine2', .5)
M = Euler([math.radians(a) for a in tilt]).to_matrix()
for k in range(10):
    a = TAU * k / 11 + .2; p = M @ V((math.sin(a) * HR, -math.cos(a) * HR, 0)) + V((0, -.02, hz)); stiff(ball('rivet', .032, p * 1. + V((math.sin(a) * .02, -math.cos(a) * .02, 0)), P['iron'], 1), 'Spine2')
    if k in (3, 7): continue
    L = random.uniform(.32, .78); x = math.sin(a) * .04; lchain('hang', [p + V((0, 0, -.04)), p + V((x, 0, -L * .5)), p + V((x * .3, 0, -L))], P['chain'], .105, .027, 'Spine2')
for s in (1, -1): lchain('stay', [(s * .1, .02, 1.5), (s * .34, .0, 1.47), (s * .54, -.02, hz + .02 - s * .06)], P['chain'], .09, .024, 'Spine2')
# rag, belt
rag = lathe('rag', [(.86, .2), (.76, .23), (.6, .27), (.42, .31)], P['cloth'], 72, folds(.06, 9, .2, 3, .1), thick=.018); shape(rag, lambda c: V((c.x, c.y * .82 - .01, c.z))); bind(rag, ['Hips', 'LeftUpLeg', 'RightUpLeg'], 3)
stiff(place(torus('belt', .215, .035, (0, 0, 0), P['leather'], sides=26, tsides=7), (0, -.01, .83), (0, 0, 0), (1, .85, 1.3)), 'Hips', .4)
# the hook it throws: as big as its chest, and the chain wound on that arm
h, f = J('RightHand'), J('RightForeArm'); c = h + V((-.02, -.05, -.13))
hook = tube('hook', [c + V((0, .08, .12)), c + V((0, .02, -.06)), c + V((0, -.03, -.26)), c + V((0, -.17, -.37)), c + V((0, -.34, -.30)), c + V((0, -.40, -.13)), c + V((0, -.33, -.02))], [.038, .04, .055, .062, .052, .035, .008], P['iron'], 9, 6); stiff(hook, 'RightHand', .7)
paint(hook, P['molten'], lambda q, n: q.y < c.y - .3 and q.z > c.z - .24)
stiff(torus('eye2', .07, .026, c + V((0, .1, .19)), P['iron'], (0, 90, 0), 12, 6), 'RightHand')
d = (h - f); s_ = d.normalized().cross(V((0, 1, 0))).normalized(); u_ = d.normalized().cross(s_)
lchain('wound', [f + d * (.05 + t * .8) + (s_ * math.cos(t * TAU * 2.6) + u_ * math.sin(t * TAU * 2.6)) * .105 for t in [i / 14 for i in range(15)]], P['chain'], .1, .027, 'RightForeArm')
g, i = J('LeftForeArm'), J('LeftHand')
for t in (.62,): q = lathe('cuff', [(-.07, .085), (0, .095), (.07, .085)], P['rust'], 18, thick=.03); q.data.transform(Matrix.Translation(g.lerp(i, t)) @ (i - g).to_track_quat('Z', 'Y').to_matrix().to_4x4()); stiff(q, 'LeftForeArm', .5)
lchain('cuffch', [g.lerp(i, .7) + V((.05, 0, -.05)), g.lerp(i, .7) + V((.12, .02, -.25)), g.lerp(i, .7) + V((.12, .02, -.42))], P['chain'], .1, .026, 'LeftForeArm')
brand = P['hot']
for x, z in ((-.12, 1.36), (.02, 1.30), (.14, 1.36)):
    p = surf(b, (x, -1, z), (0, 1, 0)); stiff(tube('brand', [p + V((-.03, 0, .04)), p, p + V((.03, 0, -.04))], .009, brand, 5, 2), 'Spine2', 0)
finish(tris=6800, tex=1024)
