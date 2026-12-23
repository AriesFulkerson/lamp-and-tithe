"""Unlit Shroud: smoke cut into cloth. Long tapering tatters, raven shards on the shoulders, a thin violet light along the torn edges."""
import sys; sys.path[:0] = ['tools/blender', 'tools/blender/gear']
from z7lib import *
begin('unshroud'); M = darkmats(); r = random.Random(11)
Z = [(0, 1.24), (.22, 1.10), (.5, .76), (1, .22)]; RX = [(0, .33), (.22, .41), (.5, .455), (1, .54)]; RY = [(0, .33), (.22, .35), (.5, .375), (1, .47)]; A = [(0, 88), (.22, 74), (.5, 74), (1, 90)]
def under(u, v):
    a = rad(lerpt(A, v)) * (u * 2 - 1); k = 1 + (.02 + .05 * v) * math.cos(a * 10 + math.sin(a * 3)); z = lerpt(Z, v)
    if v > .7: z -= (v - .7) / .3 * (.17 * abs(math.sin(a * 5.3)) ** .7 - .10 + .05 * abs(math.sin(a * 13)))
    return V((math.sin(a) * lerpt(RX, v) * k, math.cos(a) * lerpt(RY, v) * k, z))
c = sheet('under', under, 170, 60, [M['deep'], M['rim']], lambda u, v: int(v > .975), .02); fit(c, .016); wear(c, CLOAK)
# ---- tatters, each a tongue of smoke
T = []
for row, (n, sp, z0, w) in enumerate(((9, 82, 1.02, .085), (8, 72, 1.20, .098))):
    for k in range(n):
        a0 = -sp + 2 * sp * k / (n - 1) + r.uniform(-4, 4); L = r.uniform(.93, 1.06) if row == 0 else r.uniform(.5, .92); z1 = max(.07, z0 - L * (1.02 if row == 0 else .95)); P = []; sw = r.choice((-1, 1)) * r.uniform(5, 9); out = .03 + .035 * row
        for i, q in enumerate((0, .22, .45, .68, .86, 1)):
            z = z0 + (z1 - z0) * q; vv = min(1, max(0, (1.43 - z) / 1.13)); a = rad(a0 + sw * math.sin(q * 5) * q); f = max(0, q - .55) / .45
            R = .39 + .16 * max(0, 1.05 - z) + out + f * f * .16; P.append(V((math.sin(a) * R * 1.08, math.cos(a) * R * .98, z + f ** 3 * .05)))
        mid = V((P[2].x, P[2].y, 0)).normalized()
        T.append(leaf('tat', P, [w * .9, w * 1.1, w, w * .74, w * .4, .003], M['cloth'], M['rim'], up=mid, camber=.28, ew=.055, thick=.014, nu=18, n=8, wob=.55, seed=k + 20 * row))
t = join(T, 'tatters'); shape(t, lambda c: V((c.x, c.y, max(c.z, .055)))); wear(t, CLOAK)
# ---- torn cape over the shoulders
def cape(u, v):
    a = rad(146 - 26 * v) * (u * 2 - 1); c = math.cos(a); k = 1 + .045 * math.cos(a * 9 + 1) + .02 * mnoise.noise(V((a * 3, v * 4, 0))); q = max(0, (v - .55) / .45)
    z = 1.455 - .37 * v ** 1.2 - q * (.17 * abs(math.sin(a * 4.7 + .4)) ** 1.6 - .07 + .03 * abs(math.sin(a * 15)))
    return V((math.sin(a) * (.27 + .23 * v ** .75) * k, c * (.33 + (.10 if c > 0 else .03) * v ** .7) * k, z))
cp = sheet('cape', cape, 190, 40, [M['cloth'], M['rim'], M['deep']], lambda u, v: 1 if v > .965 else 2 if abs(mnoise.noise(V((u * 11, v * 1.7, 2)))) < .045 else 0, .022); fit(cp, .018); wear(cp, CLOAK + ['LeftArm', 'RightArm'])
# ---- raven shards
def wing(side, n, big, seed):
    rr = random.Random(seed); O = V((.30, .05, 1.33)); W = []
    for row in range(2):
        m = n - row
        for k in range(m):
            q = k / (m - 1); g = rad(-28 + 118 * q); el = rad((52 - 24 * q) - 20 * row); L = big * (1 - .45 * row) * (.62 + .5 * math.sin(pi * min(1, q * .9 + .12))) * rr.uniform(.85, 1.12); d = V((math.cos(g) * math.cos(el), math.sin(g) * math.cos(el), math.sin(el))); b = O + V((0, .10 * q - .05, -.02 - .03 * row)); w = .05 * rr.uniform(.85, 1.15)
            W.append(leaf('sh', [b, b + d * L * .35, b + d * L * .7 + V((0, .03, -.005)), b + d * L + V((0, .09, -.03))], [w * .55, w, w * .8, .002], M['deep'] if row == 0 else M['cloth'], M['rim'], up=(.25, -.25, 1), camber=.5, ew=.11, thick=.014, nu=12, n=5, wob=.35, seed=k))
    o = join(W, 'wing')
    if side < 0: o.data.transform(Matrix.Scale(-1, 4, (1, 0, 0))); o.data.flip_normals()
    bind(o, 'LeftShoulder' if side > 0 else 'RightShoulder')
wing(1, 6, .50, 3); wing(-1, 6, .42, 8)
# ---- two tatters down each side of his front
FT = []
for s in (-1, 1):
    for k, (x, z0, z1, w) in enumerate(((.20, 1.34, .62, .055), (.30, 1.30, .42, .06))):
        FT.append(leaf('ft', [(s * (x + dx), y - .012 * k, z0 + (z1 - z0) * q) for q, dx, y in ((0, 0, -.25), (.25, .01, -.28), (.5, .0, -.315), (.75, .025, -.325), (1, .06, -.35))], [w * .8, w, w * 1.05, w * .7, .003], M['cloth'], M['rim'], up=(0, -1, 0), camber=.2, ew=.08, thick=.014, nu=12, n=9, wob=.5, seed=k + s))
ft = join(FT, 'front'); fit(ft, .016, 2); wear(ft, CLOAK)
# ---- a cold clasp: a claw holding a violet spark
cw = [ball('sp', (.026, .018, .036), (0, -.28, 1.315), M['violet'], 3)] + [tube('cl', [(s * .11, -.235, 1.375), (s * .075, -.285, 1.345), (s * .04, -.31, 1.30 + dz), (s * .008, -.30, 1.275 + dz)], [.016, .017, .013, .002], M['horn'], 8, 5) for s in (-1, 1) for dz in (0, .05)]
cw = join(cw, 'clasp'); bind(cw, 'Spine2')
finish_parts({'under': 380, 'tatters': 1200, 'cape': 420, 'wing': 960, 'front': 220, 'clasp': 200}, tex=512, cage=.02)
