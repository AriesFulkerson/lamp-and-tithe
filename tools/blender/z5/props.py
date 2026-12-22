"""Still things of the Penitent Forge. blender -b -P props.py -- z5pillar [draft]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from z5common import *
W = next(a for a in sys.argv if a.startswith('z5') and not a.endswith('.py')); start(W, 5, 17); P = palette(); ir, go, mo, ru, ch, ho = (P[k] for k in ('iron', 'gold', 'molten', 'rust', 'chain', 'hot'))
stone = mat('stone', (.155, .135, .15), (.07, .06, .075), scale=3, bump=.8, edge=.7, dirt=.8, dirtcolor=(.02, .01, .01))
wood = mat('wood', (.24, .13, .07), (.10, .055, .03), scale=4, bump=.7, edge=.6, dirt=.7, stretch=(1, 1, .2))
sk = mat('sk', (.50, .38, .32), (.20, .13, .12), scale=5, bump=.55, edge=.4, dirt=.9, dirtcolor=(.05, .015, .012))
def K(o, w=1.): return keep(o, w)
rr = random.Random(3)
def slab(name, size, loc, m, rot=(0, 0, 0), amt=.03, sc=3, bev=.05):
    o = box(name, size, (0, 0, 0), m, bev, segs=2); dense(o, .026); sculpt(o, amt, sc); sculpt(o, amt * .5, 7, 'cells', 2); return place(o, loc, rot)
if W == 'z5pillar':
    SHARE[0] = .4; z = 0
    for i, (w, h) in enumerate(((1.12, .30), (.86, .55), (.80, .52), (.84, .50), (.70, .42))): slab('s', (w, w, h), (rr.uniform(-.03, .03), rr.uniform(-.03, .03), z + h / 2), stone, (rr.uniform(-2, 2), rr.uniform(-2, 2), rr.uniform(-9, 9) + 45 * (i == 0) * 0), .035); z += h * .96
    for zz, w in ((.86, .92), (1.92, .92)):
        o = torus('b', .46, .05, (0, 0, 0), ir, sides=4, tsides=6); place(o, (0, 0, zz), (0, 0, 45), (1.36 * w, 1.36 * w, 1.5)); K(o)
        for k in range(8): a = TAU * k / 8 + pi / 8; c = max(abs(math.sin(a)), abs(math.cos(a))); K(ball('r', .035, (math.sin(a) / c * .47, math.cos(a) / c * .47, zz), go, 1), .5)
    for s, rz in ((0, 0), (1, 90), (2, 180), (3, 270)):      # furnace mouths on every side
        M = Matrix.Rotation(math.radians(rz), 4, 'Z')
        f = ball('fire', (.17, .05, .2), (0, -.42, .60), mo, 3); f.data.transform(M)
        for x in (-.12, 0, .12): b = tube('bar', [(x, -.49, .38), (x, -.50, .6), (x, -.49, .82)], .024, ir, 6, 2); b.data.transform(M); K(b)
        b = tube('arch', [(-.2, -.46, .36), (-.2, -.47, .66), (0, -.48, .85), (.2, -.47, .66), (.2, -.46, .36)], .045, ru, 7, 4); b.data.transform(M); K(b)
    lchain('c', [(math.sin(t * TAU * 1.6) * .57, -math.cos(t * TAU * 1.6) * .57, 1.0 + t * 1.0) for t in [i / 22 for i in range(23)]], ch, .2, .05)
    K(bpy.data.objects['c']) if 'c' in bpy.data.objects else 0
    for k in range(4): a = TAU * k / 4 + .8; nail('n', (math.sin(a) * .22, math.cos(a) * .22, z - .05), (math.sin(a) * .35, math.cos(a) * .35, 1), .5, .06, ir, 0, mo); K(PARTS[-1])
    f = ball('top', (.26, .26, .08), (0, 0, z - .02), ho, 3); finish(tris=2600, tex=512)
if W == 'z5crucible':
    SHARE[0] = .35
    pot = lathe('pot', [(.62, .05), (.64, .55), (.86, .95), (1.25, 1.14), (1.62, 1.06), (1.80, 1.12), (1.88, 1.24)], ir, 80, thick=.09); sculpt(pot, .03, 3); sculpt(pot, .02, 6, 'cells', 2)
    m = lathe('metal', [(1.70, .01), (1.70, .5), (1.68, 1.05)], mo, 48); sculpt(m, .05, 3)
    for a in (0, pi / 2, pi, 3 * pi / 2):   # pouring lips toward the channels
        d = V((math.sin(a), -math.cos(a), 0)); s = tube('lip', [d * 1.0 + V((0, 0, 1.76)), d * 1.32 + V((0, 0, 1.72)), d * 1.5 + V((0, 0, 1.5))], [.16, .14, .1], ir, 10, 4, flat=.7); f = tube('fall', [d * 1.0 + V((0, 0, 1.80)), d * 1.36 + V((0, 0, 1.75)), d * 1.52 + V((0, 0, 1.45)), d * 1.56 + V((0, 0, .8)), d * 1.6 + V((0, 0, .02))], [.10, .10, .085, .08, .15], mo, 9, 5); K(f, 1)
    for z, r in ((1.22, 1.18), (.92, 1.02)): K(torus('band', r, .06, (0, 0, z), ru, sides=36, tsides=6), .6)
    for k in range(12): a = TAU * k / 12; K(ball('r', .055, (math.sin(a) * 1.23, math.cos(a) * 1.23, 1.22), go, 1), .4)
    for k in range(4): a = TAU * k / 4 + pi / 4; d = V((math.sin(a), math.cos(a), 0)); l = tube('leg', [d * 1.0 + V((0, 0, 1.15)), d * 1.36 + V((0, 0, .8)), d * 1.22 + V((0, 0, .35)), d * 1.5 + V((0, 0, .02))], [.12, .15, .11, .2], ir, 9, 5); K(l, .6); K(lchain('c', [d * 1.18 + V((0, 0, 1.25)), d * 1.62 + V((0, 0, .75)), d * 1.9 + V((0, 0, .1))], ch, .24, .06))
    base = lathe('hearth', [(.02, 1.0), (.12, .95), (.22, .7), (.24, .02)], stone, 40); sculpt(base, .08, 3); f = ball('coal', (.62, .62, .2), (0, 0, .28), ho, 4); sculpt(f, .12, 5); finish(tris=5200, tex=1024)
if W == 'z5anvil':
    SHARE[0] = .2; slab('s', (1.0, .8, .26), (0, 0, .13), stone, (0, 0, 4)); lg = cyl('log', .36, .33, .5, (0, 0, .48), wood, sides=28); dense(lg, .02); sculpt(lg, .03, 5, 'ridged', 1, None, (1, 1, .2))
    for z in (.36, .62): K(torus('b', .36, .035, (0, 0, z), ru, sides=22, tsides=6), .5)
    o = [box('a', (.62, .40, .12), (0, 0, .80), ir, .03), box('a', (.42, .24, .26), (0, 0, .94), ir, .05), box('a', (.86, .36, .24), (.04, 0, 1.16), ir, .04), tube('a', [(-.3, 0, 1.17), (-.62, 0, 1.19), (-.92, 0, 1.25)], [.15, .11, .02], ir, 14, 6), box('a', (.18, .34, .12), (.52, 0, 1.21), ir, .03)]
    a = fuse(o, .015, 'anvil', 3); sculpt(a, .012, 6); sculpt(a, .01, 9, 'cells', 3)
    def hp(c):      # the handprint, deep as a bowl
        x, y = c.x - .06, c.y; q = math.hypot(x / .11, (y - .02) / .10) < 1
        for k in range(4): fx = -.075 + k * .05; q = q or (abs(x - fx) < .021 and -.185 < y < 0)
        return q or math.hypot((x - .135) / .07, (y + .015) / .028) < 1
    for v in a.data.vertices:
        if v.co.z > 1.255 and hp(v.co): v.co.z -= .05
    a.data.update(); paint(a, mo, lambda c, n: 1.15 < c.z < 1.262 and hp(c)); finish(tris=1900, tex=512)
def figure(m, z0=0., s=1., bow=0):      # a kneeling person, seen from above mostly as a back
    ob = [ball('f', (.17, .14, .2), (0, .02, .56), m, 3), ball('f', (.21, .13, .10), (0, -.02, .74), m, 3), ball('f', (.17, .17, .13), (0, .12, .36), m, 3)]
    for x in (-1, 1): ob += [tube('f', [(x * .1, .1, .36), (x * .15, -.2, .30), (x * .15, -.22, .1)], [.1, .085, .06], m, 10, 4), tube('f', [(x * .15, -.2, .09), (x * .14, .1, .07), (x * .13, .34, .06)], [.065, .055, .04], m, 10, 4)]
    return ob
if W == 'z5captive':
    SHARE[0] = .3; ob = figure(sk) + [tube('f', [(0, .0, .74), (0, -.09, .84), (0, -.16, .88)], [.07, .055, .05], sk, 9, 4), ball('f', (.09, .11, .11), (0, -.19, .90), sk, 3)]
    for x in (-1, 1): ob.append(tube('f', [(x * .2, -.02, .75), (x * .27, -.14, .56), (x * .12, -.31, .50), (x * .04, -.35, .60)], [.055, .05, .045, .04], sk, 9, 5))
    b = fuse(ob, .012, 'body', 4); sculpt(b, .016, 6); sculpt(b, .02, 4, 'ridged', 2, lambda c: 1. if .45 < c.z < .72 else 0, (.3, .3, 5))
    r = lathe('rag', [(.62, .19), (.45, .24), (.25, .30), (.05, .36)], P['cloth'], 70, folds(.06, 9, .1, 3, .1), thick=.016); shape(r, lambda c: V((c.x, c.y * 1.0 + .06, c.z)))
    for x in (-.035, .035): ball('eye', (.018, .012, .014), (x, -.288, .905), P['eye'], 1)
    K(torus('col', .1, .025, (0, -.08, .82), ir, (35, 0, 0), 14, 6)); K(lchain('c', [(0, -.18, .76), (.05, -.32, .4), (.2, -.42, .04), (.42, -.36, .03)], ch, .1, .026)); K(torus('cu', .06, .02, (0, -.34, .57), ir, (70, 0, 0), 12, 5)); finish(tris=2400, tex=512)
if W == 'z5cage':
    SHARE[0] = .9; slab('s', (1.5, 1.5, .16), (0, 0, .08), stone, (0, 0, 3)); n = 12
    for k in range(n):
        a = TAU * k / n + .13; d = V((math.sin(a), -math.cos(a), 0)); K(tube('bar', [d * .60 + V((0, 0, .1)), d * .66 + V((0, 0, .9)), d * .60 + V((0, 0, 1.55)), d * .32 + V((0, 0, 1.98)), d * .05 + V((0, 0, 2.12))], .032, ir, 6, 4))
    for z, r in ((.22, .62), (.95, .67), (1.55, .61)): K(torus('b', r, .045, (0, 0, z), ru, sides=24, tsides=6))
    K(torus('loop', .13, .04, (0, 0, 2.22), ir, (90, 0, 20), 14, 6)); K(lchain('c', [(0, 0, 2.3), (.2, .15, 2.5), (.55, .3, 2.1), (.8, .4, 1.0), (.85, .5, .05)], ch, .17, .042))
    lk = blob('lock', [((0, -.72, .93), (.11, .06, .11))], go, .012, 2); K(lk, .3); K(torus('sh', .07, .02, (0, -.72, 1.05), ir, (90, 0, 0), 12, 5)); K(ball('kh', (.028, .02, .035), (0, -.775, .93), mo, 1)); finish(tris=3000, tex=512)
if W == 'z5smith':
    SHARE[0] = .3; j = (0, .55, 0); lt = P['leather']      # an old giant of a smith, blindfolded, sitting behind his anvil with one hand on it
    ob = [ball('f', (.42, .34, .46), (0, .62, .95), sk, 3), ball('f', (.55, .30, .24), (0, .52, 1.30), sk, 3), ball('f', (.44, .40, .28), (0, .68, .5), sk, 3), tube('f', [(0, .5, 1.35), (0, .34, 1.52), (0, .24, 1.6)], [.17, .13, .12], sk, 12, 4)]
    ob += [tube('f', [(.46, .48, 1.32), (.66, .3, 1.0), (.42, -.02, .96), (.22, -.12, 1.02)], [.17, .14, .12, .09], sk, 14, 6), tube('f', [(-.46, .48, 1.32), (-.74, .36, 1.08), (-.82, .1, 1.32), (-.80, .02, 1.5)], [.17, .15, .125, .09], sk, 14, 6)]
    for x in (-1, 1): ob += [tube('f', [(x * .25, .6, .42), (x * .55, .1, .44), (x * .55, -.05, .12)], [.2, .16, .1], sk, 12, 5)]
    b = fuse(ob, .018, 'body', 5); sculpt(b, .03, 4); paint(b, lt, lambda c, n: c.z < .52)
    h = blob('head', [((0, .16, 1.70), (.145, .16, .17)), ((0, .08, 1.60), (.10, .11, .11)), ((0, .24, 1.70), (.15, .15, .15))], sk, .012); dent(h, (0, .0, 1.66), .05, -.03); sculpt(h, .012, 9)
    bl = torus('blind', .152, .035, (0, .175, 1.72), P['cloth'], (4, 0, 0), 22, 6); shape(bl, lambda c: V((c.x, c.y, c.z + (c.z - 1.72) * .8)))
    for k in range(7): x = -.09 + .03 * k; tube('bd', [(x, .02 + abs(x) * .5, 1.56), (x * 1.5, -.02, 1.40), (x * 1.2, .02, 1.16 + abs(x) * 1.2)], [.035, .035, .008], P['ash'], 7, 4)
    fuse([tube('h', [(.24, -.10, 1.02), (.10, -.18, 1.06), (.0, -.2, 1.05)], [.1, .1, .07], sk, 10, 4)] + [tube('h', [(.04, -.14 - .045 * k + .08, 1.06), (-.08, -.15 - .05 * k + .08, 1.09), (-.16, -.15 - .05 * k + .08, 1.03)], [.034, .03, .022], sk, 7, 3) for k in range(4)], .012, 'hand', 2)
    ap = lathe('apron', [(1.28, .30), (1.0, .47), (.6, .52), (.25, .56)], lt, 60, folds(.03, 7, .08, 8, .3), gap=TAU * .62, thick=.025); shape(ap, lambda c: V((-c.x, -c.y + 0, c.z)) + V((0, .55, 0)))
    K(tube('haft', [(-.80, .1, 1.35), (-.80, .0, 1.58), (-.79, -.12, 1.9)], [.045, .045, .045], wood, 8, 3)); hm = slab('ham', (.26, .5, .26), (0, 0, 0), ir, (0, 0, 0), .015, 6, .05); place(hm, (-.79, -.16, 2.0), (18, 0, 0)); K(hm, .15)
    ab = fuse([box('a', (.5, .36, .2), (0, -.18, .62), ir, .04), box('a', (.34, .22, .3), (0, -.18, .78), ir, .05), box('a', (.74, .34, .2), (0, -.18, .93), ir, .04), tube('a', [(.3, -.18, .94), (.6, -.18, .98), (.84, -.18, 1.04)], [.12, .09, .02], ir, 12, 5)], .015, 'anvil', 3); slab('bl', (.9, .7, .5), (0, -.18, .27), stone, (0, 0, 3))
    K(tube('work', [(-.36, -.24, 1.05), (-.15, -.27, 1.06), (.0, -.27, 1.06)], [.03, .04, .035], mo, 6, 3)); slab('seat', (1.1, .7, .3), (0, .85, .15), stone); K(lchain('c', [(.5, .2, .1), (.9, .1, .05), (1.1, .4, .05), (.8, .9, .05)], ch, .15, .036)); finish(tris=5600, tex=1024)
if W == 'z5chains':
    SHARE[0] = .97
    for k in range(5): a0 = rr.uniform(0, TAU); r0 = .14 + .09 * k; lchain('c', [(math.sin(a0 + t * 4.6) * r0 * (1 + .15 * math.sin(t * 9)), math.cos(a0 + t * 4.6) * r0, .04 + (.24 - .05 * k) * (.5 + .5 * math.sin(t * 7 + k)) * .8) for t in [i / 9 for i in range(10)]], ch if k % 2 else ru, .17, .042); K(PARTS[-1])
    hk = tube('hook', [(.3, 0, .1), (.55, .05, .08), (.7, .25, .1), (.55, .42, .14), (.42, .36, .2)], [.04, .05, .055, .045, .01], ir, 8, 5); K(hk); finish(tris=1500, tex=512)
if W == 'z5ingots':
    SHARE[0] = .9
    def bar(x, y, z, rz, m):
        o = box('i', (.52, .2, .13), (0, 0, 0), m, .02, segs=1); shape(o, lambda c: V((c.x * (1 - .9 * (c.z + .065) * .8), c.y * (1 - 2.4 * (c.z + .065)), c.z))); K(place(o, (x, y, z), (0, 0, rz)))
    for i in range(3): bar(0, -.24 + .24 * i, .07, rr.uniform(-6, 6), go if i != 1 else ir)
    for i in range(2): bar(-.13 + .27 * i, 0, .2, 90 + rr.uniform(-8, 8), go)
    bar(.0, .02, .33, 25, mo); bar(.5, .25, .07, 60, go); K(tube('tong', [(-.45, -.45, .03), (-.1, -.42, .06), (.25, -.5, .03)], .025, ir, 6, 4)); K(tube('tong', [(-.45, -.38, .03), (-.1, -.42, .05), (.25, -.36, .03)], .025, ir, 6, 4)); finish(tris=700, tex=512)
if W == 'z5nails':
    SHARE[0] = .9; slab('s', (.8, .7, .16), (0, 0, .06), stone, (0, 0, 20), .06)
    for k in range(9): a = k * 2.4; r = .06 + .032 * k; d = V((math.sin(a) * .35 + rr.uniform(-.2, .2), math.cos(a) * .35 + rr.uniform(-.2, .2), 1)); K(nail('n', V((math.sin(a) * r, math.cos(a) * r, .05)), d, rr.uniform(.5, 1.0), .055, ir if k % 3 else ru, 0, mo if k in (0, 3, 5) else None))
    finish(tris=900, tex=512)
if W == 'z5wall':      # long side along x
    SHARE[0] = .4
    for i, (x, z, w, h) in enumerate(((-.82, .32, .9, .62), (.05, .30, .84, .58), (.86, .33, .82, .64), (-.45, .92, 1.1, .56), (.58, .93, .98, .56), (-.86, 1.47, .72, .5), (.02, 1.5, .96, .56), (.88, 1.46, .72, .48))): slab('s', (w, .55, h), (x, rr.uniform(-.03, .03), z), stone, (0, 0, rr.uniform(-2, 2)), .04)
    for z in (.62, 1.22): K(box('b', (2.5, .66, .09), (0, 0, z), ir, .02, segs=1), .8)
    for x in (-1.05, -.35, .35, 1.05):
        K(box('v', (.11, .70, 1.75), (x, 0, .9), ru, .02, segs=1), .8)
        for z in (.62, 1.22): K(ball('r', .055, (x, -.37, z), go, 1), .4); K(ball('r', .055, (x, .37, z), go, 1), .4)
        K(nail('n', (x, 0, 1.7), (0, -.12, 1), .55, .065, ir, 0), 1)
    for s in (-1, 1): ball('f', (.2, .05, .13), (0, s * .30, .93), mo, 3); [K(tube('gb', [(q, s * .34, .74), (q, s * .35, 1.12)], .024, ir, 5, 2)) for q in (-.13, 0, .13)]
    finish(tris=1500, tex=512)
if W == 'z5grate':      # a bridge over a channel: walks across along x
    SHARE[0] = .97
    for y in (-.62, .62): K(box('e', (2.6, .13, .13), (0, y, .07), ru, .02, segs=1))
    for k in range(9): K(box('b', (.12, 1.24, .07), (-1.12 + .28 * k, 0, .06), ir, .015, segs=1))
    for x in (-1.2, 1.2):
        for y in (-.62, .62): K(ball('r', .085, (x, y, .14), go, 1))
    finish(tris=700, tex=512)
