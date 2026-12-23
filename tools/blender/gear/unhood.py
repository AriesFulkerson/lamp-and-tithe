"""Unlit Hood: a tall crooked hood that ends in a snuffed wick, two broken horns, and a burnt-black candle face with cold eyes."""
import sys; sys.path[:0] = ['tools/blender', 'tools/blender/gear']
from z7lib import *
begin('unhood'); M = darkmats()
# ---- his face: a candle burnt down unevenly, ash grey, long runs of wax over brow and cheeks
def rim(a): return .035 * math.sin(a * 2 + .7) + .022 * math.sin(a * 3 + 2.1) + .012 * math.sin(a * 7)
def melt(r, z, a, s): t = max(0, (z - 1.55) / .23); return r * (1 + .05 * math.sin(a * 3 + 1) * t + .025 * math.sin(a * 5 + z * 9)), z + rim(a) * min(1, t) * min(1, r / .08)
PR = [(1.24, .0), (1.245, .09), (1.27, .165), (1.42, .178), (1.55, .168), (1.66, .150), (1.735, .134), (1.768, .112), (1.755, .085), (1.725, .05), (1.72, .0)]
f = lathe('face', PR, M['wan'], 96, melt); place(f, (0, -.045, 0)); sculpt(f, .010, 6, seed=2)
def rad_at(z): return lerpt([(1.24, .17), (1.42, .178), (1.55, .168), (1.66, .150), (1.735, .134), (1.80, .115)], z)
dr = []
for a, z1, w in ((.05, 1.575, .021), (-.30, 1.50, .015), (.33, 1.52, .017), (-.62, 1.685, .020), (.60, 1.695, .018), (-.98, 1.43, .021), (.92, 1.46, .023), (-1.35, 1.54, .018), (1.32, 1.41, .019), (-1.9, 1.5, .02), (1.85, 1.55, .02), (2.6, 1.55, .02), (-2.7, 1.5, .02)):
    z0 = 1.752 + rim(a); q = []
    for k in range(6):
        z = z0 + (z1 - z0) * k / 5; b_ = a + .05 * math.sin(k * 1.7 + a * 5); R = rad_at(z) + (.002 if k else -.022); q.append((math.sin(b_) * R, -.045 - math.cos(b_) * R, z))
    dr.append(tube('dr', q, [w * 1.3, w * 1.1, w * .85, w * .75, w * 1.15, w * .8], M['wan'], 10, 5))
f = fuse([f] + dr, .0075, 'face', 3); EY = [V((s * .076, -.178, 1.62)) for s in (-1, 1)]
for e in EY: dent(f, e, .066, .042)
paint(f, M['deep'], lambda c, n: any((e - c).length < .046 for e in EY))
paint(f, M['rim'], lambda c, n: abs(mnoise.noise(V((c.x * 6, c.y * 6, c.z * 3.4 + 3)))) < .018 and c.z < 1.74)
bind(f, 'Head')
for s, p in zip((-1, 1), EY):
    e = ball('eye', 1, (0, 0, 0), M['eye'], 3); place(e, p + V((0, .012, 0)), (0, s * 22, 0), (.034, .02, .022)); bind(e, 'Head')
# ---- a scarf of torn cloth closes his throat
def scarf(u, v):
    a = rad(-115 + 230 * u); r = .19 + .17 * v ** 1.2; k = 1 + .05 * math.sin(a * 5 + v * 9) + .03 * math.sin(a * 2 + v * 14)
    return V((math.sin(a) * r * k * 1.12, -math.cos(a) * r * k - .02, 1.50 - .26 * v - max(0, v - .75) * .4 * abs(math.sin(a * 4)) + .012 * math.sin(v * 22 + a)))
sc = sheet('scarf', scarf, 96, 26, [M['deep'], M['rim']], lambda u, v: int(v > .97), .02, weld=True); fit(sc, .014); wear(sc, ['Spine2', 'Neck', 'Head'])
# ---- the hood: rings along a crooked spine. angle from his back
P = [(0, .02, 1.29), (0, .02, 1.40), (0, .025, 1.55), (0, .045, 1.73), (.005, .08, 1.89), (.04, .13, 2.05), (.12, .20, 2.18), (.17, .30, 2.24), (.13, .41, 2.21)]
R = [.43, .36, .305, .285, .225, .15, .092, .056, .026]; OP = [150, 142, 128, 124, 141, 178, 180, 180, 180]
C = catmull(P, 9); RR = [v.x for v in catmull([(r, 0, 0) for r in R], 9)]; AA = [v.x for v in catmull([(r, 0, 0) for r in OP], 9)]; L = len(C) - 1
def hood(u, v):
    i = round((1 - v) * L); t = (C[min(i + 1, L)] - C[max(i - 1, 0)]).normalized(); t = (t * (i / L) + V((0, 0, 1)) * (1 - i / L)).normalized(); x = V((1, 0, 0)); x = (x - t * x.dot(t)).normalized(); y = t.cross(x)
    a = rad(min(180, AA[i])) * (u * 2 - 1); r = RR[i]; k = 1 + .05 * math.cos(a * 9 + i * .12) * (1 - .3 * i / L) + .045 * mnoise.noise(V((math.sin(a) * 2, math.cos(a) * 2, i * .16)))
    r *= 1 - .27 * max(0, math.cos(a)) ** .7 * min(1, max(0, (v - .68) / .18)); p = C[i] + (x * math.sin(a) + y * math.cos(a)) * r * k          # the back hem tucks in, clear of any cloak
    if v > .86: q = (v - .86) / .14; p.z -= q * .10 * (abs(math.sin(a * 4.5 + .6)) ** .6 + .5 * abs(math.sin(a * 11))); p += (x * math.sin(a) + y * math.cos(a)) * q * (.03 if math.cos(a) < 0 else 0)
    return p
h = sheet('hood', hood, 170, L, [M['cloth'], M['rim'], M['deep']], lambda u, v: 1 if v > .985 else 2 if abs(mnoise.noise(V((u * 9, v * 2.2, 4)))) < .05 else 0, 0, weld=True); fit(h, .032); modify(h, 'SMOOTH', factor=.5, iterations=2); modify(h, 'SOLIDIFY', thickness=.022, offset=0)
E1 = [hood(0, v) for v in [k / 34 for k in range(34, -1, -1)] if rad(AA[round((1 - v) * L)]) < pi * .998]; E2 = [hood(1, v) for v in [k / 34 for k in range(35)] if rad(AA[round((1 - v) * L)]) < pi * .998]
top = (E1[-1] + E2[0]) / 2 + V((0, 0, .02)); rm = tube('brim', E1 + [top] + E2, .021, M['cloth'], 8, 2); ln = tube('brimline', [p + V((0, -.017, .004)) for p in E1 + [top] + E2], .0095, M['rim'], 6, 2)
for o in (h, rm, ln): wear(o, ['Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder'])
# ---- the wick at its tip, still a little warm
w = tube('wick', [C[-1] - V((.01, -.02, 0)), C[-1] + V((-.03, .05, .0)), C[-1] + V((-.055, .075, .05)), C[-1] + V((-.045, .06, .10))], [.022, .016, .015, .012], M['ash'], 8, 5); e = ball('ember', .024, C[-1] + V((-.045, .06, .11)), M['violet'], 2)
sm = leaf('smoke', [C[-1] + V(p) for p in ((-.045, .06, .12), (-.01, .08, .19), (-.07, .09, .26), (-.03, .12, .35))], [.012, .02, .014, .001], M['rim'], thick=.008, nu=4)
# ---- horns
hl = tube('hornL', [(.17, .06, 1.72), (.31, .06, 1.77), (.42, .02, 1.90), (.40, .02, 2.03), (.47, .07, 2.13), (.455, .10, 2.25)], [.062, .055, .043, .034, .021, .003], M['horn'], 12, 7)
hr = tube('hornR', [(-.17, .06, 1.72), (-.32, .07, 1.76), (-.44, .05, 1.87), (-.43, .03, 1.99), (-.48, .05, 2.05)], [.062, .055, .045, .036, .026], M['horn'], 12, 7, cap=True)
for o in (hl, hr):
    sculpt(o, .012, 9, 'ridged', 3); paint(o, M['ash'], lambda c, n: c.z > 1.97 + .03 * mnoise.noise(c * 20)); paint(o, M['rim'], lambda c, n: mnoise.noise(V((c.x * 3, c.y * 3, c.z * 26))) > .45)
t = []
for s in (-1, 1): t.append(torus('band', .066, .013, (s * .292, .06, 1.762), M['rim'], (0, 74 * s, 0), 18, 6))
for o in [w, e, sm, hl, hr] + t: bind(o, 'Head')
finish_parts({'hood': 1050, 'face': 980, 'eye': 90, 'scarf': 300, 'brim': 420, 'horn': 460, 'smoke': 70, '': 180}, tex=512, hide='hood')
