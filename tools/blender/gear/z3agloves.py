import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from z3_common import *
# Dipping Gloves: hands dipped again and again in clean wax. Three step lines, ivory at the hand to deep honey at the elbow, a dark cloth lining, one red seal
begin('z3agloves', 5); rr = random.Random(5)
W = dict(bump=.05, bumpscale=14, fine=.05, edge=.3, dirt=.7)
ivory = mat('ivory', (.86, .75, .55), (.78, .63, .41), scale=3, dirtcolor=(.36, .20, .08), **W)
cream = mat('cream', (.80, .62, .36), (.70, .50, .25), scale=3, dirtcolor=(.30, .14, .04), **W)
honey = mat('honey', (.68, .44, .17), (.56, .33, .11), scale=3, dirtcolor=(.22, .09, .02), **W)
deep = mat('deep', (.50, .28, .085), (.38, .19, .05), scale=3, dirtcolor=(.14, .05, .01), **W)
cloth = mat('cloth', (.075, .055, .065), (.035, .028, .035), scale=9, bump=.6, bumpscale=70, edge=.6, dirt=.7)
red = mat('red', (.55, .05, .045), (.32, .02, .03), scale=8, bump=.2, dirt=.5)
e, h = joint('LeftForeArm'), joint('LeftHand'); ax = (h - e).normalized(); off = V((0, -.04, .008))
out = V((.75, -.25, .6)); out = (out - ax * out.dot(ax)).normalized(); Y = ax.cross(out); F = Matrix((out, Y, ax)).transposed().to_4x4()
L = lambda co, w: co.x > 0 and sum(v for n, v in w.items() if 'ForeArm' in n or 'Hand' in n) > .5
hand = shell('hand', L, .013, ivory, 7); wear(hand); trim(hand, lambda c: (c - e).dot(ax) < .225); lo(hand, 520)          # the coats take over above the wrist; his own hands are hidden, so nothing pokes through
def rad(t): return .110 + .056 * min(1, max(0, (.30 - t) / .36)) ** .85
def lie(o): o.data.transform(Matrix.Translation(e + off) @ F); return o
def on(t, a, g=0): d = out * math.cos(a) + Y * math.sin(a); return e + off + ax * t + d * (rad(t) + g), d
def dip(t0, t1, g, m, seed):
    """one coat from t0 (elbow side) to its rounded lip at t1, g thicker than the arm"""
    ph = seed * 1.7
    def f(r, z, a, s): q = max(0, (s - .5) / .5); return r, z + q * .010 * (math.sin(a * 2 + ph) + .5 * math.sin(a * 5 + ph * 2))
    return lo(lie(lathe('dip', [(t0, rad(t0) + g), ((t0 + t1) / 2, rad((t0 + t1) / 2) + g), (t1 - .022, rad(t1) + g + .004), (t1 - .006, rad(t1) + g + .004), (t1 + .004, rad(t1) + g - .008), (t1, rad(t1) * .72)], m, 48, f)), 215)
A = [dip(.10, .275, .0, cream, 1), dip(.01, .185, .013, honey, 2), dip(-.065, .090, .027, deep, 3)]
A.append(lo(lie(lathe('lining', [(-.025, .04), (-.060, .11), (-.086, rad(-.08) + .014), (-.094, rad(-.08) + .026), (-.080, rad(-.08) + .034), (-.045, rad(-.05) + .033)], cloth, 40)), 230))
# long tapered drips, only from the underside of the last coat
low = min([i * .05 for i in range(126)], key=lambda q: on(.06, q)[0].z)
sg = 1 if on(.06, low + .3)[1].dot(out) > on(.06, low - .3)[1].dot(out) else -1          # toward the outside of the arm
for a, n, r in ((low + sg * .15, .15, .017), (low + sg * .55, .25, .022), (low + sg * .95, .17, .018)):
    p, d = on(.070, a, .024); A.append(lo(tube('drip', [p - ax * .035 - d * .004, p + d * .002, p - V((0, 0, n * .35)), p - V((0, 0, n * .75)), p - V((0, 0, n))], [r * 1.5, r * 1.25, r * .8, r * .62, r * .22], deep, 10, 5), 60))
p, d = on(.005, -.15, .030); s = blob('seal', [((math.sin(k * TAU / 7) * .030, 0, math.cos(k * TAU / 7) * .030), (.021, .013, .021)) for k in range(7)] + [((0, 0, 0), (.032, .012, .032))], red, .006, 2)
dent(s, (0, -.012, 0), .024, .007); stick(s, p, d, -ax); A.append(lo(s, 110))
for o in A: bind(o, 'LeftForeArm')
twin([hand] + A)
ship(hide='gloves')
