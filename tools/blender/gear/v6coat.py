# Wren's Road Coat: blue-grey, the cut of his own, a short cape, a bedroll across the back, and strings of the flat stones she scratched her notes on
import sys; sys.path.insert(0, 'tools/blender/gear')
from v6lib import *
begin('v6coat')
COAT = mat('coat', (.135, .245, .29), (.07, .135, .165), scale=5, bump=.3, bumpscale=50, edge=.45, dirt=.55, low=(.16, .125, .085), lowto=(.04, .42))
CAPE = mat('cape', (.19, .32, .365), (.10, .185, .22), scale=5, bump=.3, bumpscale=50, edge=.45, dirt=.55)
TRIM = mat('trim', (.46, .28, .13), (.27, .15, .07), scale=8, bump=.6, bumpscale=50, edge=.5, dirt=.6)
WICK = mat('wick', (.74, .62, .42), (.55, .42, .25), scale=9, bump=.4, bumpscale=50, edge=.2, dirt=.45, dirtcolor=(.3, .17, .08))
OCH = mat('ochre', (.60, .35, .11), (.38, .2, .06), scale=8, bump=.8, bumpscale=80, edge=.4, dirt=.5)
BRN = mat('brn', (.36, .20, .10), (.2, .105, .055), scale=8, bump=.8, bumpscale=80, edge=.4, dirt=.5)
ROLL = mat('roll', (.66, .52, .34), (.46, .34, .2), scale=7, bump=.45, bumpscale=50, edge=.35, dirt=.65, dirtcolor=(.15, .085, .04))
LEA = mat('lea', (.26, .13, .06), (.13, .065, .03), scale=7, bump=.5, bumpscale=40, edge=.5)
STONE = mat('stone', (.50, .47, .42), (.31, .29, .27), scale=9, bump=.5, edge=.6, dirt=.55); CHALK = mat('chalk', (.95, .94, .9), (.8, .8, .78), bump=.1, dirt=.1)
sq = lambda c: V((c.x, c.y * .80 + .02, c.z)); G = 1.45
fo = folds(.030, 8, .03, 11, .25)
def skf(r, z, a, s):
    r, z = fo(r, z, a, s); return r, z + .02 * math.sin(a * 2 + 1) * s
sk = lathe('skirt', [(1.07, .345), (.98, .36), (.88, .375), (.70, .405), (.45, .47), (.25, .52), (.10, .56)], COAT, 150, skf, gap=G); shape(sk, sq); fit_robe(sk, .022); modify(sk, 'SMOOTH', factor=.5, iterations=3); fit_robe(sk, .022); sculpt(sk, .006, 8, seed=3); S = Proj(sk); modify(sk, 'SOLIDIFY', thickness=.02, offset=1)
C = [sk]; CC = (0, .02)
GE = math.atan2(math.sin(G / 2), math.cos(G / 2) * .8) + .03
hz = lambda a: min((v.co.z for v in sk.data.vertices if abs(math.atan2(v.co.x, -(v.co.y - .02)) - a) < .05), default=.12)
HZ = [(-pi + TAU * k / 48) for k in range(49)]; HH = [hz(a) for a in HZ]
def hemz(a): a = (a + pi) % TAU / TAU * 48; i = int(a) % 48; k = a - int(a); return HH[i] * (1 - k) + HH[i + 1] * k
def on(a, z, o=0): return S.around(a, z, CC, o) or V((math.sin(a) * .5, .02 - math.cos(a) * .42, z))
def band(z0, z1, m, o, n=110):
    e = GE; return sheet('band', lambda u, v: on(e + (TAU - 2 * e) * u, hemz(e + (TAU - 2 * e) * u) + z0 + (z1 - z0) * v, o), n, 4, m, .014)
b = band(.012, .075, TRIM, .022); modify(b, 'SMOOTH', factor=.5, iterations=3); C.append(b)
for s in (-1, 1): C.append(tube('edge', [on(s * GE, z, .018) for z in (1.03, .93, .8, .65, .5, .35, .22, .14)], .019, TRIM, 8, 5))
for k in range(16):                                                                  # running stitches of wick over the hem
    a = GE + .1 + (TAU - GE * 2 - .2) * k / 15; z = hemz(a) + .095; p, q = on(a - .055, z, .020), on(a + .055, z + .008, .020); C.append(baked(stitch('hs', p, q, V((p.x, p.y, 0)), WICK, .0135, .004)))
def patch(a0, z0, ha, hz_, m, tilt=0):
    f = lambda u, v, o: on(a0 + (u - .5) * 2 * ha + tilt * (v - .5), z0 + (v - .5) * 2 * hz_ + tilt * .25 * (u - .5), o)
    C.append(baked(sheet('patch', lambda u, v: f(u, v, .030), 14, 14, m, .014)))
    for k in range(3):
        e = (k + .5) / 3
        for (u, v), (x, y) in (((e, .12), (e, -.12)), ((e, .88), (e, 1.12)), ((.12, e), (-.12, e)), ((.88, e), (1.12, e))): p, q = f(u, v, .036), f(x, y, .026); C.append(baked(stitch('ps', p, q, V((p.x, p.y - .02, 0)), WICK, .0125, .006)))
patch(2.62, .40, .16, .085, OCH, .1); patch(-2.35, .32, .13, .07, BRN, -.12); patch(-1.75, .52, .10, .07, OCH, .08)
# pockets full of flat stones
def slate(r, seed, loc, rot, thick=.02):
    b = ball('st', (r, thick, r * 1.12), (0, 0, 0), STONE, 4); sculpt(b, r * .07, 2.2 / r * .5, seed=seed); rr = random.Random(seed); n = rr.choice((3, 4)); lx = [(-.45 + .27 * k) * r for k in range(n)]
    paint(b, CHALK, lambda c, n_: abs(n_.y) > .4 and (abs(c.z) < r * .42 and min(abs(c.x - x + c.z * .1) for x in lx) < r * .085 or seed % 2 and abs(c.x * .55 + c.z) < r * .085 and abs(c.x) < r * .6)); budget(b, 34); return place(b, loc, rot)
for s in (-1, 1):
    a = s * 1.02; f = lambda u, v, o: on(a + (u - .5) * .52, .72 - .20 * v, o)
    C.append(sheet('pocket', lambda u, v: f(u, v, .03 + .062 * math.sin(max(0, min(1, u)) * pi) ** .6 * math.sin((.22 + .78 * v) * pi) ** .5), 22, 18, CAPE, .016)); C.append(tube('lip', [f(k / 10, 0, .042 + .05 * math.sin(k / 10 * pi) ** .6) for k in range(11)], .015, TRIM, 8, 3))
    for k in range(3): p = f(.24 + .26 * k, -.06, .052); C.append(slate(.05, 5 + k + (s > 0) * 3, p, (0, (-14, 6, 20)[k], math.degrees(a))))
# the short cape
fc = folds(.020, 9, .03, 21, .3)
def cap(r, z, a, s): r, z = fc(r, z, a, s); return r, z + .05 * s * max(0, -math.cos(a) - .2) * -1
cp = lathe('cape', [(1.455, .27), (1.41, .35), (1.31, .445), (1.18, .515), (1.03, .565)], CAPE, 120, cap, gap=1.3); shape(cp, lambda c: V((c.x, c.y * .73 + .03, c.z))); fit(cp, .06, 3); modify(cp, 'SMOOTH', factor=.5, iterations=4); fit(cp, .058); PC = Proj(cp); 
def cz(a): return min(v.co.z for v in cp.data.vertices if abs(((math.atan2(v.co.x, -(v.co.y - .03)) - a) + pi) % TAU - pi) < .06)
CZ = [cz(.86 + (TAU - 1.72) * k / 48) for k in range(49)]; con = lambda k, dz, o: PC.around(.86 + (TAU - 1.72) * k / 48, CZ[k] + dz, (0, .03), o)
rimp = [p for p in (con(k, .014, .012) for k in range(49)) if p]; rim = tube('rim', rimp, .019, TRIM, 9, 3); modify(cp, 'SOLIDIFY', thickness=.02, offset=1); U = [cp, rim]
for k in range(1, 47, 3):
    p, q = con(k, .055, .022), con(k + 2, .058, .022)
    if p and q: q = p.lerp(q, .75); U.append(baked(stitch('cs', p, q, V((p.x, p.y, .3)), WICK, .013, .004)))
for o in U: wear(o)
# standing collar and a wooden toggle
cl = lathe('collar', [(1.38, .275), (1.415, .285), (1.45, .305)], COAT, 70, lambda r, z, a, s: (r, z + .02 * s * math.sin(a * 4)), gap=2.2, thick=.022); shape(cl, lambda c: V((c.x, c.y * .92 + .045, c.z))); fit(cl, .012); wear(cl, ['Neck', 'Spine2', 'LeftShoulder', 'RightShoulder', 'Spine1'])
# the bedroll: slung slantwise, tied with two straps
A0, A1 = V((-.40, .435, .985)), V((.40, .435, 1.185)); DD = (A1 - A0).normalized(); r0 = .098
def rollp(u, v):
    a = TAU * u; b = (V((0, 1, 0)) * math.cos(a) + DD.cross(V((0, 1, 0))) * math.sin(a)); pin = 1 - .16 * sum(math.exp(-((v - q) / .035) ** 2) for q in (.24, .76)) + .03 * math.sin(v * 15 + a * 2); return A0.lerp(A1, v) + b * r0 * pin * (1 + .05 * (u > .93)) + V((0, -.05 * (2 * v - 1) ** 2, 0))
Bd = []; ro = sheet('roll', rollp, 40, 60, ROLL, .01); paint(ro, OCH, lambda c, n: any(abs((c - A0).dot(DD) / .827 - q) < .016 for q in (.07, .93, .5))); paint(ro, BRN, lambda c, n: any(abs((c - A0).dot(DD) / .827 - q) < .012 for q in (.12, .88, .455, .545))); Bd.append(ro)
for e, sg in ((0, -1), (1, 1)):                                                      # the rolled ends
    c = rollp(0, e) - V((0, 1, 0)) * r0; X2 = DD.cross(V((0, 1, 0))); Bd.append(place(cyl('end', r0 * .97, r0 * .97, .012, (0, 0, 0), BRN, sides=24, bevel=.003))); Bd[-1].data.transform(Matrix.Translation(c - DD * sg * .008) @ DD.to_track_quat('Z', 'Y').to_matrix().to_4x4())
    Bd.append(baked(tube('spiral', [c + DD * sg * .004 + (V((0, 1, 0)) * math.cos(k * .62) + X2 * math.sin(k * .62)) * r0 * (.97 - .88 * k / 26) for k in range(27)], .0125, ROLL, 7, 2)))
for q in (.24, .76): Bd.append(tube('strap', [A0.lerp(A1, q) + (V((0, 1, 0)) * math.cos(TAU * k / 14) + DD.cross(V((0, 1, 0))) * math.sin(TAU * k / 14)) * (r0 * .95) + V((0, -.05 * (2 * q - 1) ** 2, 0)) for k in range(15)], .017, LEA, 8, 3)); Bd.append(box('bk', (.045, .014, .05), A0.lerp(A1, q) + V((0, .085, .01)), TRIM, .005, (0, -14, 0)))
# strings of stones, longer and shorter, swinging against the coat
St = []
for k, (u, n) in enumerate(((.13, 3), (.37, 4), (.61, 5), (.83, 4))):
    p = A0.lerp(A1, u) + V((0, -.02, -r0 * .9)); z = p.z - .05; a = pi - math.asin(max(-.9, min(.9, p.x / .47))); pts = [p + V((0, .0, .05)), p]
    for j in range(n):
        r = (.058, .050, .062, .047, .054)[(j + k) % 5]; z -= r
        if z - r < hemz(a) + .02: break
        c = on(a + .02 * math.sin(j * 2 + k), z, .052 + .008 * (j % 2)); St.append(slate(r, 20 + k * 6 + j, c, (-8, (12, -9, 5, -14, 8)[(j + k) % 5], math.degrees(a)), .018)); pts.append(c + V((0, 0, r * .8))); z -= r * 1.12 + .012
    St.append(tube('string', pts, .009, WICK, 6, 5))
for o in Bd: bind(o, 'Spine1')
for o in C + St: wear(o, CLOAK)
pack(tris=3500, tex=1024, cage=.032)
