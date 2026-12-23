# Sunray Helm: half a sun hammered out of a plow stands behind a battered open iron helm; his flame burns out of the top and the wax runs over the brow
import sys; sys.path.insert(0, 'tools/blender/gear')
from v6lib import *
begin('v6helm')
IRON = mat('iron', (.22, .19, .20), (.10, .065, .06), scale=6, bump=.35, bumpscale=22, metal=True, edge=.8, dirt=.7, dirtcolor=(.05, .02, .015))
SUN = mat('sun', (.46, .125, .022), (.20, .045, .016), scale=7, bump=.35, bumpscale=20, metal=True, edge=.4, dirt=.65, dirtcolor=(.06, .018, .01))
BRASS = mat('brass', (.78, .47, .14), (.42, .2, .06), scale=6, bump=.35, metal=True, edge=.7, dirt=.7, dirtcolor=(.08, .03, .01))
WAX = mat('wax', (.66, .52, .31), (.48, .33, .17), scale=5, bump=.2, bumpscale=20, edge=.2, dirt=.6, dirtcolor=(.3, .14, .05))
HOT = glow('hot', (1., .42, .08), .6, (.8, .3, .06))

# the bowl: open face, open crown, long cheeks, short at the back where his own hood lies
F = .74
def edge(a): return 1.585 - .165 * max(0, math.cos(a)) ** .6                       # lower edge: cheeks long, nape short
prof = [(0, .238), (.12, .226), (.35, .222), (.6, .226), (.78, .214), (.9, .19), (1, .142)]
R = catmull([(z, r, 0) for z, r in prof], 6)
def rad(s):
    i = min(len(R) - 2, max(j for j in range(len(R) - 1) if R[j].x <= s + 1e-9)); k = (s - R[i].x) / max(R[i + 1].x - R[i].x, 1e-9); return R[i].y + (R[i + 1].y - R[i].y) * k
TOP = 1.785
def bowl(a, z, out=0):
    s = min(1, max(0, (z - 1.42) / (TOP - 1.42))); r = rad(s) + out; return V((math.sin(a) * r, .006 - math.cos(a) * r * 1.03, z))
def brow(a): return 1.655 + .02 * math.cos(a * 2.2) - .035 * math.exp(-(a / .13) ** 2)
def fn(u, v):
    a = TAU * u; b = a if a < pi else a - TAU; lo = edge(b) if abs(b) > F else brow(b); return bowl(b, lo + (TOP - lo) * v)
# two plates (skull and cheeks) that share their edges, so the opening has a clean outline
def skull(u, v):
    b = TAU * u - pi; lo = brow(max(-F, min(F, b))); return bowl(b, lo + (TOP - lo) * v)
def cheek(u, v):
    b = F + (TAU - 2 * F) * u; b2 = b if b < pi else b - TAU; hi = brow(F) + .004; lo = min(edge(b2), hi - .03); k = min(u, 1 - u) * (TAU - 2 * F)
    lo += .05 * max(0, 1 - k / .22) ** 2; return bowl(b, lo + (hi - lo) * v, .004 * (1 - v))
sk = sheet('skull', skull, 90, 26, IRON, .02); bm = None
ck = sheet('cheek', cheek, 80, 22, IRON, .02)
for o, s in ((sk, 1), (ck, 2)): sculpt(o, .0045, 13, 'cells', s); fit(o, .006)
dent(sk, bowl(.95, 1.74), .075, .011); dent(sk, bowl(-2.1, 1.72), .08, .010)
P = [sk, ck]
# brow band, nasal, rivets
def band(u, v):
    b = TAU * u - pi; z = brow(max(-F, min(F, b))) + .001 + .05 * v; return bowl(b, z, .016 + .007 * math.sin(v * pi))
P.append(sheet('band', band, 90, 5, BRASS, .014))
P.append(sheet('nasal', lambda u, v: bowl((u - .5) * .2 * (1 - .35 * math.sin(v * pi) + .15 * v), 1.655 - .14 * v, .02 + .014 * (1 - abs(u - .5) * 2) + .012 * v), 10, 12, BRASS, .012))
for k in range(12):
    b = -pi + TAU * (k + .5) / 12
    if abs(b) > .1: P.append(baked(ball('riv', .0125, bowl(b, brow(max(-F, min(F, b))) + .026, .03), IRON, 2)))
for s in (-1, 1):                                                                 # a hinge and two rivets on each cheek
    for z in (1.6, 1.52): P.append(baked(ball('riv', .013, bowl(s * (F + .14), z, .014), BRASS, 2)))
# ribs over the skull, front to back
for b in (0, 1.05, -1.05, 2.1, -2.1, pi): P.append(tube('rib', [bowl(b, z, .012) for z in (1.70, 1.725, 1.75, 1.77, 1.784)], [.013, .013, .012, .011, .009], BRASS, 8, 4, flat=.7))

# the half sun: tilted back, so the high camera sees its whole face
C = V((0, .13, 1.70)); T = math.radians(33); UP = V((0, math.sin(T), math.cos(T))); NN = V((0, -math.cos(T), math.sin(T))); X = V((1, 0, 0))
pol = lambda g, r, o=0: C + X * math.cos(g) * r + UP * math.sin(g) * r + NN * o
A0, A1 = -.30, pi + .30
P.append(sculpt(sheet('disc', lambda u, v: pol(A0 + (A1 - A0) * u, .15 + .135 * v, .012 * math.sin(v * pi)), 70, 10, SUN, .022), .006, 14, 'cells', 4))
for r, w in ((.288, .015), (.232, .009)): P.append(tube('rim', [pol(A0 + (A1 - A0) * k / 24, r, .012) for k in range(25)], w, BRASS, 8, 2))
rr = random.Random(6); L = [.27, .36, .31, .44, .35, .53, .33, .46, .28, .39, .25]; n = len(L)
for i in range(n):
    g = A0 + .1 + (A1 - A0 - .2) * i / (n - 1) + rr.uniform(-.035, .035); d = X * math.cos(g) + UP * math.sin(g); s = X * -math.sin(g) + UP * math.cos(g); big = i % 2
    P.append(ray('ray', pol(g, .265), d, s, L[i], .064 if big else .043, SUN, .018, wave=0 if big else .55, tip=1.15 if big else .9, bend=UP * -.02 + NN * (.07 if i == 7 else -.03) + s * (.07 if i == 7 else 0), snap=.55 if i == 8 else 0))
    P.append(baked(ball('riv', .015, pol(g, .262, .02), IRON, 2))); P.append(baked(ball('riv', .015, pol(g, .262, -.016), IRON, 2)))
# hot slits in the disc: the candle shines through
for k in range(9):
    g = A0 + .32 + (A1 - A0 - .64) * k / 8
    P.append(baked(tube('slit', [pol(g, .195, .018), pol(g, .222, .018)], .0085, HOT, 6, 2))); P.append(baked(tube('slit', [pol(g, .2, -.012), pol(g, .222, -.012)], .008, HOT, 6, 2)))
# the plow it was: two irons down the back of the helm
for s in (-1, 1): P.append(tube('iron', [pol(pi / 2 - s * .55, .27, -.022), pol(pi / 2 - s * .7, .14, -.03), V((s * .085, .232, 1.66)), V((s * .08, .235, 1.6))], [.017, .02, .02, .016], IRON, 8, 5, flat=.6))

# wax: brims over the crown and runs down the iron
wx = [torus('w', .142, .02, (0, .006, TOP), WAX, sides=30, tsides=10)]
for b, z, w in ((.42, 1.66, .023), (-.3, 1.71, .021), (-1.15, 1.62, .025), (1.55, 1.70, .022), (2.7, 1.71, .022)):
    zs = [TOP + .005, TOP - .015, TOP - .05, (TOP - .05 + z) / 2, z]; wx.append(tube('w', [bowl(b + .05 * math.sin(k), q, .008 + (.02 if abs(q - 1.675) < .04 else 0)) for k, q in enumerate(zs)], [w, w * 1.1, w * .9, w * .75, w * 1.15], WAX, 9, 4))
wx = fuse(wx, .008, 'wax', 3); P.append(wx)
for o in P: bind(o, 'Head')
pack(tris=3000, tex=512, cage=.034)
