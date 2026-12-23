import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from z3_common import *
# Merchant's Grips: dark leather plated with overlapping clipped coins, three great ones standing up along the forearm like a fin
begin('z3grips', 11); rr = random.Random(11)
hide_ = mat('hide', (.15, .095, .05), (.075, .045, .025), scale=8, bump=.5, edge=.7, dirt=.9, dirtcolor=(.02, .012, .008))
gold = mat('gold', (.70, .46, .13), (.40, .23, .06), scale=9, bump=.12, metal=True, edge=.12, dirt=.4, dirtcolor=(.14, .06, .01))
red = mat('red', (.36, .055, .04), (.20, .03, .025), scale=9, bump=.4, dirt=.7)
e, h = joint('LeftForeArm'), joint('LeftHand'); ax = (h - e).normalized(); off = V((0, -.045, .012))
L = lambda co, w: co.x > 0 and sum(v for n, v in w.items() if 'ForeArm' in n or 'Hand' in n) > .5
hand = shell('hand', L, .012, hide_, 6); lo(hand, 420); wear(hand)
out = V((.75, -.25, .6)); out = (out - ax * out.dot(ax)).normalized(); Y = ax.cross(out)
def rad(t): return .176 - .062 * min(1, max(0, (t + .05) / .33)) + .008 * max(0, (-t) / .06)
def on(t, a, g=0): d = out * math.cos(a) + Y * math.sin(a); return e + ax * t + off + d * (rad(t) + g), d
cuff = lathe('cuff', [(-.02, .04), (-.05, .11)] + [(t, rad(t)) for t in (-.075, -.04, .02, .10, .18, .26, .285)] + [(.300, .085), (.292, .04)], hide_, 36); cuff.data.transform(Matrix.Translation(e + off) @ Matrix((out, Y, ax)).transposed().to_4x4()); lo(cuff, 170); A = [cuff]
for t, q in ((-.075, .017), (.285, .010)): o = torus('ring', rad(t), q, (0, 0, 0), gold, sides=32, tsides=7); o.data.transform(Matrix.Translation(e + off + ax * t) @ Matrix((out, Y, ax)).transposed().to_4x4()); A.append(lo(o, 90))
s = 0
for t, n, r in ((.225, 5, .048), (.135, 6, .062), (.045, 6, .068)):
    for k in range(n):
        s += 1; a = (k - (n - 1) / 2) * (.72 if n == 6 else .76) + rr.uniform(-.04, .04); p, d = on(t, a, .012); c = coin(r, gold, s, .13, 10); stick(c, p, d + ax * .28, -ax, rr.uniform(-30, 30)); A.append(lo(c, 26))
for t, r in ((.205, .058), (.10, .078), (-.02, .10)): c = coin(r, gold, 50 + int(r * 1000), .15, 12); p, d = on(t, 0, r * .62); stick(c, p, Y, (d - ax * .55), 0); A.append(lo(c, 44))
for o in A: bind(o, 'LeftForeArm')
# hand plate and knuckles, set on the glove itself
from mathutils.bvhtree import BVHTree
bv = BVHTree.FromObject(hand, bpy.context.evaluated_depsgraph_get()); m1 = joint('LeftHandMiddle1'); ha = (m1 - h).normalized(); hn = V((.75, -.25, .6)); hn = (hn - ha * hn.dot(ha)).normalized(); hs = ha.cross(hn); B = []
def skin(p):
    q = bv.ray_cast(p + hn * .3, -hn); return (q[0], q[1] if q[1].dot(hn) > 0 else -q[1]) if q[0] else (p + hn * .06, hn)
p, n = skin(h.lerp(m1, .62)); c = coin(.066, gold, 60, .16, 13); stick(c, p + hn * .012, (n + hn).normalized(), -ha); B.append(lo(c, 44)); g = ball('gem', (.022, .012, .022), p + hn * .028, red, 2); B.append(lo(g, 24))
for i, f in enumerate(('Index', 'Middle', 'Ring', 'Pinky')):
    q, n = skin(joint('LeftHand%s1' % f) - ha * .008); c = coin(.030, gold, 70 + i, .3, 9); stick(c, q + n * .010, n + ha * .3, -ha); B.append(lo(c, 30))
for o in B: bind(o, 'LeftHand')
print('HAND', [round(x, 3) for x in ha], [round(x, 3) for x in hn], len(B)); twin([hand] + A + B)
ship(less=4)
