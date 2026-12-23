# Banner Cloak: the last standard still hangs from its broken pole, tied across his shoulders; the painted sun face looks out from his back
import sys; sys.path.insert(0, 'tools/blender/gear')
from v6lib import *
begin('v6cloak')
RED = mat('red', (.50, .030, .024), (.21, .013, .014), scale=4, bump=.25, bumpscale=50, edge=.4, dirt=.6, low=(.13, .035, .025), lowto=(.05, .5))
PAINT = mat('paint', (.80, .55, .20), (.52, .27, .08), scale=9, bump=.3)
FLAG = marked(RED, PAINT)
GOLD = mat('gold', (.74, .43, .11), (.38, .17, .045), scale=7, bump=.5, bumpscale=40, stretch=(1, 1, .3), edge=.6, dirt=.7, dirtcolor=(.09, .035, .01))
THREAD = mat('thread', (.70, .40, .10), (.48, .23, .06), scale=7, bump=.2, edge=.3, dirt=.1)
IRON = mat('iron', (.30, .26, .27), (.13, .09, .085), scale=6, bump=.5, bumpscale=22, metal=True, edge=.8, dirt=.7, dirtcolor=(.05, .02, .015))
SUN = mat('sun', (.46, .125, .022), (.20, .045, .016), scale=7, bump=.35, bumpscale=20, metal=True, edge=.4, dirt=.65, dirtcolor=(.06, .018, .01))
WOOD = mat('wood', (.34, .2, .1), (.16, .085, .04), scale=6, bump=.8, bumpscale=18, stretch=(.15, 1, 1), edge=.6)
LEA = mat('lea', (.2, .1, .05), (.09, .045, .025), scale=7, bump=.5, bumpscale=40, edge=.5)

# the pole, snapped at one end, a spear point on the other
P0, P1 = V((-.60, .355, 1.335)), V((.60, .345, 1.435)); D = (P1 - P0).normalized(); pole = lambda f, o=(0, 0, 0): P0.lerp(P1, f) + V(o)
S = []; S.append(sculpt(tube('pole', [pole(0), pole(.3, (0, 0, -.006)), pole(.7, (0, 0, .006)), pole(1)], [.027, .03, .028, .026], WOOD, 12, 8), .006, 14))
for a, l in ((0, .13), (2.1, .08), (4.2, .1)): S.append(ray('spl', pole(1, (0, math.cos(a) * .012, math.sin(a) * .012)) - D * .03, D + V((0, math.cos(a) * .12, math.sin(a) * .12)), V((0, -math.sin(a), math.cos(a))), l, .016, WOOD, .01))
S.append(ray('tip', pole(0) - D * .03, -D, V((0, .3, 1)), .24, .062, SUN, .02, tip=1.3)); S.append(tube('sock', [pole(-.03), pole(.05)], [.036, .04], IRON, 10, 3))

# the banner: tied to the pole at the top, wrapped round him further down, torn at the hem
W, TOPZ, HEM = 1.62, 1.385, .085
def cloth(u, v):
    q = u * 2 - 1; s = min(1, v / .42); s = s * s * (3 - 2 * s); ragged = .05 * abs(math.sin(u * 23 + 1)) + .035 * abs(math.sin(u * 57)) + .15 * max(0, math.sin(u * 9.3 + 2.2)) ** 6 + .10 * abs(q) ** 3
    p = pole(.5 + q * .40, (0, .034, .01)); z0 = p.z; hem = HEM + ragged; z = z0 + (hem - z0) * v
    a = q * 1.42; ry = .40 + .14 * v; rx = .47 + .13 * v; w = V((math.sin(a) * rx, math.cos(a) * ry - .015, z))
    c = V((p.x, p.y + .05 * v, z)).lerp(w, s); f = math.sin(q * 12.5 + .6 + .8 * math.sin(v * 3)) * .6 + math.sin(q * 21 + 2) * .25
    n = V((math.sin(a), math.cos(a), 0)); c += n * f * (.012 + .040 * v); c.z -= .02 * (1 - v) ** 3 * abs(math.sin(q * 11)); return c
HO = ((.24, .70, .035, .06), (.80, .55, .025, .045), (.70, .86, .03, .05), (.12, .42, .022, .05))
keep = lambda u, v: not any(((u - a) / r) ** 2 + ((v - b) / t) ** 2 < 1 + .35 * math.sin(math.atan2(v - b, u - a) * 5) for a, b, r, t in HO)
fl = sheet('flag', cloth, 150, 130, FLAG, .016, keep)
# the painted face: a tired sun whose eyes have slid to one side
CX, CZ, RR = .0, .80, .43
def face(x, z):
    x = (x - CX) / RR; z = (z - CZ) / RR; d = math.hypot(x, z); a = math.atan2(z, x)
    if d < .56:
        if .47 < d < .515: return 0
        for s in (-1, 1):
            ex, ez = (x - s * .2) / .13, (z - .08) / .10; e = ex * ex + ez * ez
            if e < 1: return 1 if (e > .55 and ez > -.2) or (ex - .35) ** 2 + (ez + .1) ** 2 > .32 and ez < .35 else 0
            if abs(z - .235 - .05 * math.cos((x - s * .2) * 9) + s * x * .12) < .026 and abs(x - s * .2) < .14: return 0
        if abs(x - .05 * (z < 0) - .02) < .022 and -.1 < z < .12 or (abs(z + .1) < .02 and -.02 < x < .09): return 0
        if abs(z + .27 + .9 * x * x) < .03 and abs(x) < .2: return 0
        return 1
    k = int(((a + TAU) * 12 / TAU + .5)) % 2; b = (a + .10 * math.sin(d * 11) * (1 - k)) * 12
    return .6 < d < (1.0 if k == 0 else .84) and math.cos(b) > -.15 + 2.1 * (d - .6)
def worn(x, z):
    return face(x, z) * max(0, min(1, 1.35 - 1.0 * max(0, mnoise.noise(V((x * 7, z * 7, 3))) + .5 * mnoise.noise(V((x * 19, z * 19, 5))) + .12)))
mark(fl, worn, .003); PB = Proj(fl)
C = [fl]
# gold band and a fringe that has lost half its threads
def onhem(u, dv, out):
    p = cloth(u, 1); q = cloth(u, .97); n = V((p.x, p.y, 0)).normalized(); return p + (q - p).normalized() * dv + n * out
C.append(sheet('band', lambda u, v: onhem(u, .045 * v, .010), 150, 3, GOLD, .010))
C.append(sheet('band2', lambda u, v: onhem(u, .045 * v, -.012), 110, 2, GOLD, .008))
for e in (.004, .996): C.append(tube('side', [cloth(e, k / 14) for k in range(15)], .013, GOLD, 7, 3))
rr = random.Random(3); u = .01; miss = 0
while u < .99:
    if not (.3 < u < .36 or .62 < u < .655 or .87 < u < .9):
        l = min(.085, onhem(u, 0, 0).z - .035) * rr.uniform(.75, 1.05)
        if l > .02: p = onhem(u, .004, .006); C.append(tube('fr', [p, p - V((0, 0, l * .5)), p - V((rr.uniform(-.008, .008), 0, l))], [.014, .016, .021], THREAD, 6, 2, flat=.6))
    u += .0195
# loops that hold it to the pole
for k in range(6):
    f = .12 + .152 * k; c = pole(f); S.append(sculpt(tube('loop', [c + V((0, math.sin(TAU * j / 10) * .047, math.cos(TAU * j / 10) * .047 - .004)) for j in range(11)], [.02] * 11, RED if k % 2 else GOLD, 8, 2, flat=1.), .004, 18))

# the mantle under the plates: more of the same flag, wrapped round his neck and shoulders
fo = folds(.022, 9, .04, 5, .2)
def man(r, z, a, s): r, z = fo(r, z, a, s); return r, z + .13 * s * s * max(0, math.cos(a)) ** 2
mt = lathe('mantle', [(1.455, .245), (1.40, .315), (1.30, .40), (1.19, .455), (1.09, .485)], RED, 110, man, gap=.62); shape(mt, lambda c: V((c.x, c.y * .72 + .03, c.z))); fit(mt, .022, 3); modify(mt, 'SMOOTH', factor=.5, iterations=4); fit(mt, .02); modify(mt, 'SOLIDIFY', thickness=.018, offset=1); calm(wear(mt))
PM = Proj(mt, body()); rim = [PM.around(.34 + (TAU - .68) * k / 40, 1.12 if 6 < k < 34 else 1.1, (0, .03), .008) for k in range(41)]
PMT = Proj(mt)
# straps over the shoulders to a sun clasp on his chest
def front(x, z, o): h = Proj.hit(PM, (x, -1, z), (0, 1, 0)); return h[0] + V((0, -o, 0)) if h else V((x, -.25, z))
CL = V((0, 0, 1.205)); cl = front(0, 1.205, .022); T = []
for s in (-1, 1): T.append(sculpt(tube('strap', [front(s * .235, 1.215, .012), front(s * .225, 1.27, .014), front(s * .215, 1.33, .014), *[h[0] + V((0, 0, .012)) for h in (PMT.hit((s * x, y, 2), (0, 0, -1)) for x, y in ((.25, -.03), (.265, .09), (.26, .2))) if h], V((s * .25, .335, 1.385 + s * .02))], .026, LEA, 9, 5, flat=.45), .002, 9))
for s in (-1, 1): T.append(tube('strap2', [front(0, 1.205, .010), front(s * .09, 1.235, .012), front(s * .17, 1.27, .012), front(s * .25, 1.28, .008)], .024, LEA, 9, 5, flat=.45)); T.append(ball('knot', (.034, .026, .034), front(s * .235, 1.25, .016), SUN, 3))
for o in T: wear(o, ['Spine', 'Spine1', 'Spine2', 'LeftShoulder', 'RightShoulder', 'Hips'])
K = [cyl('clasp', .078, .066, .03, cl, SUN, (90, 0, 0), 24, .006), ball('boss', (.036, .02, .036), cl + V((0, -.014, 0)), GOLD, 3)]
for k in range(10): a = TAU * k / 10; d = V((math.cos(a), 0, math.sin(a))); K.append(ray('cr', cl + d * .062, d, V((-d.z, 0, d.x)), .07 if k % 2 else .048, .022, SUN, .009))
for o in K: bind(o, 'Spine1')

# plates: three hammered lames on each shoulder, the top one with rays
J = joint('LeftArm'); AX = (joint('LeftForeArm') - J).normalized(); N = V((.55, 0, .8)); N = (N - AX * N.dot(AX)).normalized(); F = AX.cross(N); F = -F if F.y > 0 else F
def pt(t, a, r, lift=.018):
    b = J + AX * t; k = N * math.cos(a) + F * math.sin(a); h = PM.hit(b + k * .6, -k, .6); return b + k * max(r, (h[0] - b).length + lift if h else r)
Q = []
for i, (t0, t1, r0, r1, w) in enumerate(((.13, .205, .185, .208, 1.15), (.055, .15, .195, .222, 1.3), (-.075, .075, .085, .238, 1.5))):
    fnp = lambda u, v: pt(t0 + (t1 - t0) * v + .02 * math.cos((u - .5) * pi) * v, (u - .5) * 2 * w, r0 + (r1 - r0) * (v ** .55 if i == 2 else v))
    o = sheet('lame', fnp, 40, 12, IRON, .014); sculpt(o, .005, 15, 'cells', i); modify(o, 'SMOOTH', factor=.5, iterations=3); Q.append(o)
    Q.append(tube('lr', [fnp(k / 20, 1) for k in range(21)], .0115, SUN, 8, 2))
for a, l in ((-1.0, .10), (-.5, .15), (.0, .2), (.5, .15), (1.0, .10)):
    p = pt(.045, a, .225, .03); d = AX * .55 + (N * math.cos(a) + F * math.sin(a)); Q.append(ray('sp', p, d, AX.cross(d), l, .043, SUN, .015, tip=1.1)); Q.append(baked(ball('rv', .013, pt(.02, a, .226, .022), GOLD, 2)))
for o in list(Q):
    bind(o, ['LeftShoulder', 'LeftArm'], 3); q = mirror(o)
    for g in q.vertex_groups: g.name = g.name.replace('Left', 'Right')
for o in C: wear(o, CLOAK)
for o in S: bind(o, 'Spine2')
# the top of the cloth must stay on the pole
i2 = fl
for o in C[:1] + C[3:5]:
    g = o.vertex_groups.get('Spine2') or o.vertex_groups.new(name='Spine2')
    for v in o.data.vertices:
        k = max(0, min(1, (v.co.z - .95) / .3))
        if k > 0:
            for e in v.groups: e.weight *= 1 - k
            g.add([v.index], k, 'ADD')
pack(tris=3000, tex=1024, cage=.034)
