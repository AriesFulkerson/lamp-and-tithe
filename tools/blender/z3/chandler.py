import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tallow import *
start('z3chandler', 3); m = stuffs(); rr = R_.Random(9)
rig_human('bellringer'); slim(); cx = -.015
flesh = mat('flesh', (.74, .50, .36), (.46, .24, .17), scale=5, bump=.4, dirt=.95, dirtcolor=(.10, .02, .015), edge=.55)
apron = mat('apron', (.17, .062, .04), (.06, .022, .02), scale=4, bump=.7, bumpscale=26, edge=.8, dirt=.85, stretch=(1, 1, .4), low=(.62, .42, .18), lowto=(.02, .5))
# a slab of a man, hunched under his own chandelier
body = blob('body', [((cx, .02, .86), (.36, .30, .24)), ((cx, -.08, 1.02), (.38, .33, .24)), ((cx, .02, 1.24), (.42, .30, .24)), ((cx, .14, 1.42), (.36, .22, .20)), ((cx + .27, .05, 1.45), (.20, .19, .17)), ((cx - .27, .05, 1.45), (.20, .19, .17)), ((cx, -.02, 1.52), (.20, .18, .13)),
    ((cx + .13, -.18, 1.32), (.18, .12, .13)), ((cx - .13, -.18, 1.32), (.18, .12, .13))], flesh, .022, 4)
sculpt(body, .02, 5, seed=3)
for s, n in ((1, 'Left'), (-1, 'Right')):
    a, b, c = joint(n + 'Arm'), joint(n + 'ForeArm'), joint(n + 'Hand'); d = (c - b).normalized()
    ar = fuse([tube('ua', [V((cx + .25 * s, .05, 1.45)), a + V((0, 0, .02)), a.lerp(b, .45), b], [.18, .185, .15, .12], flesh, 16, 6), tube('fa', [b, b.lerp(c, .4), c], [.125, .135, .085], flesh, 16, 6)], .018, 'arm', 3)
    # to the elbow he is wax: years of dipping, coat over coat
    wx = fuse([tube('wx', [a.lerp(b, .75), b, b.lerp(c, .4), b.lerp(c, .8), c], [.13, .155, .175, .15, .105], m['wax'], 16, 6), ball('p', (.105, .085, .11), c + d * .07, m['wax'], 3)]
        + [tube('f', [c + d * .12 + V(((i - 1.5) * .05, 0, 0)), c + d * .22 + V(((i - 1.5) * .062, -.03, 0)), c + d * .30 + V(((i - 1.5) * .055, -.09, 0))], [.038, .036, .024], m['wax'], 9, 3) for i in range(4)]
        + [tube('th', [c + d * .03, c + d * .10 + V((-.10 * s, -.05, 0)), c + d * .18 + V((-.11 * s, -.09, 0))], [.042, .036, .024], m['wax'], 9, 3)], .016, 'waxarm', 2); sculpt(wx, .025, 7, 'ridged', 2, None, (1, 1, .4))
    dr = drips('ad', [b.lerp(c, t) + V((math.cos(q) * .13, math.sin(q) * .13, 0)) for t, q in ((0, 0), (.1, 2), (.3, 3.4), (.4, 5), (.6, 1), (.7, 4), (.8, 2.6))], m['pale'], (.12, .34), .034, 5 + s)
    bind(ar, ['Spine2', n + 'Arm', n + 'ForeArm']); bind(wx, [n + 'Arm', n + 'ForeArm', n + 'Hand']); bind(dr, n + 'ForeArm')
# apron, stiff with tallow; trousers and clogs under it
ap = lathe('apron', [(1.36, .30), (1.20, .43), (.95, .47), (.70, .45), (.40, .50), (.14, .58), (.09, .58)], apron, 90, folds(.045, 8, .12, 5, .35), gap=2.2, thick=.035)
ap.data.transform(Matrix.Translation(V((cx, .02, 0))) @ Matrix.Rotation(pi, 4, 'Z')); ap.data.update()   # lathe() opens at the front; the apron opens at the back
tr = blob('trousers', [((cx, .03, .78), (.33, .25, .2))] + [((x, .03, z), (.17, .17, .16)) for x in (.19, -.23) for z in (.62, .46)] + [((x, .05, .28), (.14, .14, .14)) for x in (.235, -.27)], m['cloth'], .024, 3)
for s, n in ((1, 'Left'), (-1, 'Right')):
    f = fuse([tube('ft', [joint(n + 'Leg'), joint(n + 'Foot') + V((0, 0, .02)), joint(n + 'ToeBase') + V((0, -.10, .06))], [.12, .115, .10], m['soot'], 12, 5)], .02, 'boot', 2); bind(f, [n + 'Leg', n + 'Foot'])
st = [tube('strap', [(cx + .24 * s, -.30, 1.34), (cx + .20 * s, -.16, 1.56), (cx + .06 * s, .24, 1.50), (cx - .16 * s, .36, 1.10)], .032, m['leather'], 8, 6, .5) for s in (1, -1)]
tools = [torus('belt', .475, .036, (cx, 0, .93), m['leather'], (4, 0, 0), 44, 8)]
for a, k in ((.55, 0), (-.5, 1), (1.0, 0), (-1.0, 0)):
    x, y = cx + math.sin(a) * .50, -math.cos(a) * .50
    if k: tools += [torus('sp', .075, .03, (x, y - .04, .80), m['pale'], (90, 0, 0), 18, 8), tube('wk', [(x + .06, y - .06, .76), (x + .10, y - .08, .60), (x + .06, y - .08, .46)], .009, m['pale'], 5, 5)]
    else: tools += [tube('kn', [(x, y - .02, .92), (x, y - .04, .76)], [.022, .026], m['wood'], 8, 2), box('bl', (.055, .012, .20), (x, y - .045, .66), m['iron'], .004)]
# small head sunk between the shoulders: brow and beard are running wax, two unequal eyes
hd = blob('head', [((cx, -.11, 1.70), (.15, .16, .16)), ((cx, -.17, 1.61), (.13, .12, .10)), ((cx, -.255, 1.68), (.035, .05, .045)), ((cx, -.02, 1.58), (.16, .14, .14))], flesh, .012, 3)
for s in (1, -1): dent(hd, (cx + .062 * s, -.25, 1.735), .05, .055)
dent(hd, (cx, -.29, 1.60), .06, .05)
hp = [join([ball('eye', r, (cx + x, -.232, 1.735), m['ember'], 2) for x, r in ((.06, .032), (-.062, .02))], 'eyes'), ball('mo', (.055, .025, .02), (cx, -.262, 1.598), m['fire'], 2),
    blob('brow', [((cx + x, -.215 + abs(x) * .4, 1.79 + abs(x) * .1), (.05, .04, .035)) for x in (-.11, -.05, 0, .06, .11)] + [((cx, -.10, 1.83), (.14, .14, .05))], m['wax'], .012, 2),
    drips('beard', [(cx + x, -.235 + abs(x) * .6 + y, 1.585) for x in (-.13, -.095, -.06, -.02, .02, .055, .09, .13) for y in (0, .04)], m['wax'], (.20, .46), .036, 4),
    blob('bbase', [((cx + x, -.215 + abs(x) * .55, 1.555), (.05, .05, .045)) for x in (-.12, -.06, 0, .06, .12)], m['wax'], .012, 2)]
cap = lathe('cap', [(1.76, .178), (1.83, .175), (1.89, .13), (1.915, .05), (1.917, .005)], m['leather'], 36); place(cap, (cx, -.09, 0)); p, q = candle((cx + .02, -.09, 1.93), .05, .15, m['pale'], m['fire'], (.02, 0), 3); hp += [cap] + p + q
# the bold idea: a wheel of iron stands over his back like a halo; candles burn along its front, and behind him hang the ones he has not finished
RZ, RR, RY = 1.86, .82, .12; ring = [torus('ring', RR, .042, (cx, RY, RZ), m['iron'], (-9, 0, 0), 64, 9), torus('ring2', RR * .55, .026, (cx, RY, RZ + .02), m['iron'], (-9, 0, 0), 44, 8)]
rz = lambda y: RZ - (y - RY) * math.tan(math.radians(9))
at_ = lambda a, r=RR: (cx + math.sin(a) * r, RY - math.cos(a) * r, rz(RY - math.cos(a) * r))
for k in range(8): a = TAU * k / 8 + .2; ring.append(tube('spoke', [at_(a, RR * .5), at_(a)], .026, m['iron'], 7, 2))
ring += [tube('post', [(cx + .16 * s, .30, 1.30), (cx + .22 * s, .40, 1.62), (cx + .24 * s, RY + .38, rz(RY + .38))], [.05, .042, .035], m['iron'], 9, 5) for s in (1, -1)]
for k in range(13):
    x, y, z = at_(-2.0 + 4.0 * k / 12); p, q = candle((x, y, z), rr.uniform(.04, .06), rr.uniform(.13, .30), m['pale'] if k % 3 else m['red'], m['fire'], (0, 0), k, True, 9); ring += p + q; ring.append(cyl('cup', .05, .085, .05, (x, y, z + .01), m['iron'], sides=12))
ring.append(drips('rd', [V(at_(rr.uniform(-2.2, 2.2))) - V((0, 0, .02)) for _ in range(16)], m['wax'], (.10, .34), .028, 6))
def dipped(at, h, mt, seed, n):
    k = h / 1.05; bone_add(n, 'Spine2', at)
    b = [((0, -.01, -.42), (.085, .095, .11)), ((0, 0, -.57), (.05, .05, .08)), ((0, 0, -.70), (.14, .09, .10)), ((0, 0, -.88), (.11, .085, .15)), ((0, 0, -1.08), (.105, .08, .16)), ((0, 0, -1.28), (.07, .065, .15)), ((.135, 0, -.80), (.042, .05, .13)), ((-.135, 0, -.80), (.042, .05, .13)), ((0, -.07, -.92), (.10, .045, .05))]
    o = blob('person', b, mt, .02, 3)
    for s in (1, -1): dent(o, (.034 * s, -.10, -.41), .03, .035)
    o2 = drips('pd', [(.0, 0, -1.36), (.03, 0, -1.34)], mt, (.1, .22), .028, seed); w = tube('w', [(0, 0, 0), (0, 0, -.38)], [.014, .016], m['soot'], 6, 2)
    for q in (o, o2, w): place(q, at, (0, 0, seed * 50), k); bind(q, n)
for i, a in enumerate((2.45, 3.0, 3.55)): dipped(at_(a), (1.0, 1.08, .86)[i], (m['wax'], m['pale'], m['red'])[i], i + 1, 'Hang%d' % i)
for o in ring: bind(o, 'Spine2')
# ladle like a spade in the right hand, a hook on a cord in the left
g = joint('RightHand') + V((0, -.06, -.12)); lad = [tube('lad', [g + V((.02, .55, .42)), g, g + V((-.02, -.62, -.22)), g + V((-.02, -.80, -.24))], [.036, .034, .032, .03], m['wood'], 9, 6)]
cup = lathe('cup', [(-.17, .03), (-.15, .14), (0, .20), (.07, .215), (.055, .18)], m['iron'], 32); place(cup, g + V((-.02, -.95, -.20)))
lad += [cup, ball('hot', (.18, .18, .04), g + V((-.02, -.95, -.17)), m['fire'], 3), drips('ld', [g + V((-.02 + math.cos(k) * .205, -.95 + math.sin(k) * .205, -.14)) for k in (.4, 1.5, 2.8, 3.9, 5.2)], m['wax'], (.10, .24), .032, 2)]
for o in lad: bind(o, 'RightHand')
g = joint('LeftHand') + V((0, -.05, -.15))
for o in [tube('hook', [g + V(q) for q in ((0, 0, .1), (0, 0, -.28), (0, -.04, -.42), (0, -.16, -.46), (0, -.24, -.36), (0, -.22, -.27))], [.028, .028, .032, .03, .022, .004], m['iron'], 10, 6), ball('hg', (.045, .045, .09), g, m['wood'], 3)]: bind(o, 'LeftHand')
bind(body, ['Hips', 'Spine', 'Spine1', 'Spine2']); bind(ap, ['Hips', 'Spine', 'Spine1', 'Spine2', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'], 2.2); bind(tr, ['Hips', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'])
for o in st: bind(o, ['Spine', 'Spine1', 'Spine2'])
for o in tools: bind(o, 'Hips')
for o in [hd] + hp: bind(o, 'Head')
finish(tris=14000, tex=1024, cage=.02)
