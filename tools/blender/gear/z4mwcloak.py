import sys; sys.path[:0] = ['tools/blender', 'tools/blender/gear']
from _z4 import *
# THE MOTH-WING CLOAK: two whole wings sewn together down his spine, moons for eyes, torn scalloped edges wider than he is
begin('z4mwcloak', 35)
wm = mat('wing', (.74,.80,.95), (.48,.56,.80), scale=4, bump=.4, bumpscale=30, edge=.5, dirt=.6, dirtcolor=(.10,.12,.30))
hind = mat('wing2', (.56,.62,.86), (.34,.40,.68), scale=4, bump=.4, bumpscale=30, edge=.5, dirt=.6, dirtcolor=(.07,.08,.25))
dark = mat('border', (.13,.12,.34), (.07,.06,.20), scale=6, bump=.4, edge=.8, dirt=.6); rose = mat('rose', (.86,.42,.36), (.62,.26,.30), scale=5, bump=.3, edge=.4); cream = mat('cream', (.98,.92,.74), (.85,.74,.56), scale=6, bump=.2, edge=.3, dirt=.3)
fur = mat('fur', (.50,.47,.66), (.27,.25,.44), scale=9, bump=1., bumpscale=55, stretch=(1,1,.4), edge=.5, dirt=.8, dirtcolor=(.14,.13,.28)); thread = mat('thread', (.90,.66,.30), (.62,.40,.16), scale=20, bump=.4, edge=.5)
eye = glow('eye', (.50,.80,1.), .85); veinm = mat('veins', (.34,.36,.66), (.22,.23,.48), scale=8, bump=.3, edge=.8)
rr = random.Random(2)
def skin(x, z, off=0.):
    """the sheet he wears the wings on: x out from the spine, z height -> point behind him"""
    a = abs(x); k = max(0, 1.25 - z); y = .375 + .20 * k ** 1.3 - .30 * max(0, a - .22) ** 1.6 + .02 * math.sin(a * 16 + z * 3) * min(1, k * 2)
    if z > 1.22: y -= (z - 1.22) * .75
    return V((x, y + off, z))
def wing(name, root, edge, m, off, nr=80, na=200, veins=9):
    """edge: outline points (x, z) going around; the wing is spun from its root to the edge, with scallops"""
    E = [V((v.x, v.y)) for v in catmull([(x, z, 0) for x, z in edge], 20)]; Ls = [0.]
    for a, b in zip(E, E[1:]): Ls.append(Ls[-1] + (b - a).length)
    def at(t): d = t * Ls[-1]; i = min(max(0, int(np.searchsorted(Ls, d)) - 1), len(E) - 2); return E[i].lerp(E[i+1], (d - Ls[i]) / max(1e-9, Ls[i+1] - Ls[i]))
    root = V(root); vs = []; tag = []
    for i in range(na + 1):
        t = i / na; e = at(t); sc = abs(math.sin(t * pi * 11)) ** .55; rim = 1 - .085 * (1 - sc) * min(1, t * 8, (1 - t) * 8)
        for j in range(nr + 1):
            u = j / nr; p = root.lerp(e, u * (1 + (rim - 1) * u ** 5)); vf = 1 - abs(math.sin(t * pi * veins)) ** .35; q = skin(p.x, p.y, off + .016 * vf * (1 - u * .5) + .028 * math.sin(t * pi * veins * 1) ** 2 * u * .8); vs.append(q); tag.append((t, u))
    k = nr + 1; F = [(i*k+j, i*k+j+1, (i+1)*k+j+1, (i+1)*k+j) for i in range(na) for j in range(nr)]
    o = from_data(name, vs, F, m); o['n'] = 1; idx = {}
    for x in (dark, rose, cream, eye, veinm): o.data.materials.append(x)
    for p, f in zip(o.data.polygons, F):
        t = sum(tag[i][0] for i in f) / 4; u = sum(tag[i][1] for i in f) / 4; w = .82 + .03 * math.sin(t * 60); c = p.center; z_ = 0
        if abs(math.sin(t * pi * veins)) < .10 and u > .1: z_ = 5
        if w - .05 < u: z_ = 2
        if u > w: z_ = 1
        if u > .945 and math.sin(t * pi * 22) > -.2: z_ = 3
        if abs(u - (.36 + .02 * math.sin(t * 40))) < .022: z_ = 1
        for (ex, ez, R) in wing.eyes:
            d = math.hypot(c.x - ex, (c.z - ez) * .92)
            if d < R: z_ = 3 if d > R * .84 else 1 if d > R * .58 else 4 if d > R * .36 else 1 if d > R * .16 else 4
        p.material_index = z_
    return o
wing.eyes = [(.49, 1.10, .135)]
fore = wing('fore', (.02, 1.30), [(.02,1.42),(.20,1.47),(.42,1.49),(.68,1.52),(.93,1.40),(.92,1.13),(.76,.86),(.52,.70),(.30,.66),(.02,.74)], wm, .045)
wing.eyes = [(.36, .40, .10)]
lo = wing('hind', (.02, .95), [(.02,1.05),(.36,1.0),(.60,.86),(.70,.64),(.66,.40),(.54,.20),(.44,.07),(.33,.16),(.18,.12),(.02,.20)], hind, .0, veins=8)
for o in (lo, fore):
    for v in o.data.vertices: v.co.x = max(v.co.x, .004)
    q = mirror(o)
    for a in (o, q): facing(a, (0, 1, 0)); drape(a); budget(a, 390 if o is lo else 470)
# the seam: a raised ridge and big crossed stitches, gold thread
zs = np.linspace(1.36, .22, 24); rd = tube('ridge', [skin(0, z, .075 if z > .72 else .03) for z in zs], .024, dark, 8, 2, flat=.7); drape(rd); S = []
for i, z in enumerate(np.linspace(1.30, .28, 13)):
    o = .098 if z > .74 else .055; w = .075
    for k in (1, -1): S.append(tube('x', [skin(-w, z - k * .032, o - .028), skin(0, z, o + .006 * k), skin(w, z + k * .032, o - .028)], [.010,.013,.010], thread, 5, 3))
S = budget(join(S, 'stitches'), 270); drape(S)
# shoulders: a deep fur mantle that the wings grow from
def yk(co, w): return sum(x for n, x in w.items() if 'Head' in n) < .3 and co.z > 1.16 and abs(co.x) < .42 and not any(q in n and x > .3 for n, x in w.items() for q in ('ForeArm', 'Hand'))
y = shell('mantle', yk, .036, fur, 10, .015); sculpt(y, .030, 12, 'ridged', 4, stretch=(1,1,.45)); wear(y); budget(y, 640); T = []
for row, (z, n, L) in enumerate(((1.19, 28, .16), (1.32, 20, .14))):
    for i in range(n):
        a = TAU * (i + row * .5) / n + rr.uniform(-.05,.05); d = V((math.sin(a), -math.cos(a), 0)); c, nn = near(d * .5 + V((0,.03,z + rr.uniform(-.02,.02)))); T.append(lock(c + d * .015, d * .75 + V((0,0,-.65)), L * rr.uniform(.9,1.4), .060, fur, .3, i + row * 50))
T = budget(join(T, 'tufts'), 9999); drape(T)
# a little moth pinned at the throat holds it shut
M_ = [tube('b', [(0,-.325,1.27),(0,-.345,1.22),(0,-.335,1.15)], [.016,.024,.008], fur, 8, 4)]
for s in (1,-1):
    a = petal('w', .125, .05, cream, curl=.2, cup=.2, n=7, k=5, thick=.010, seed=2); paint(a, dark, lambda c, n: c.y < -.10 or (c.x**2 + (c.y + .062)**2) < .018**2); place(a, (0,0,0), (0,0,s*68)); place(a, (0,-.325,1.235), (72, 0, 0)); M_.append(a)
    b = petal('w', .09, .036, rose, curl=.2, cup=.2, n=6, k=4, thick=.010, seed=3); place(b, (0,0,0), (0,0,s*30)); place(b, (0,-.322,1.205), (72, 0, 0)); M_.append(b)
q = budget(join(M_, 'brooch'), 190); wear(q, ['Spine2','Spine1'])
budget(rd, 80)
pack(3500, 1024, .010, 256)
