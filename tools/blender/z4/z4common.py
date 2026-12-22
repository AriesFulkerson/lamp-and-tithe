"""shared shapes for the Moth Orchard: petals, wings, roots, silk"""
import sys; sys.path.insert(0, r'tools/blender')
from kit import *
import kit
_R = random.Random(4)
# the zone's colors (linear)
PALE = (.62, .70, .80); BONE = (.72, .69, .62); SILK = (.80, .80, .78); INK = (.045, .055, .10); MOSS = (.10, .15, .13); BARK = (.42, .43, .46); ASHC = (.26, .25, .28); BLUE = (.35, .75, 1.0); GOLD = (1.0, .62, .22)

def petal(name, L, W, m, curl=.5, cup=.25, tip=.55, n=9, k=6, thick=.012, ragged=.05, seed=0):
    """leaf shape from the origin along -Y, face up; curl lifts (+) or droops (-) the tip, cup folds the sides up"""
    r = random.Random(seed); vs = []; fs = []; ph = r.random() * 9
    for i in range(n + 1):
        u = i / n; w = W * (math.sin(pi * min(1, u ** .8)) ** .7 * (1 - .15 * u) + .12 * (1 - u)); a = curl * u; y = -L * (math.sin(a) / a if abs(a) > 1e-3 else 1) * u; z = L * u * math.sin(a * .5) * (1 if True else 0)
        for j in range(k + 1):
            v = j / k * 2 - 1; q = 1 + ragged * math.sin(i * 2.1 + ph + j * 5) * (abs(v) > .9)
            vs.append((v * w * q, y - ragged * L * (.5 * math.sin(j * 3 + ph)) * (i == n), z + cup * W * v * v + .012 * L * math.cos(v * 9)))
    for i in range(n):
        for j in range(k): a = i * (k + 1) + j; fs.append((a, a + 1, a + k + 2, a + k + 1))
    o = from_data(name, vs, fs, m); modify(o, 'SOLIDIFY', thickness=thick, offset=0); return o

def ring_petals(name, cnt, at, L, W, m, tilt=0, r0=0., phase=0, var=.15, seed=0, **kw):
    """a ring of petals around the axis at `at`. tilt in degrees: + lifts the tips"""
    rr = random.Random(seed); ob = []
    for i in range(cnt):
        a = 360 * i / cnt + phase + rr.uniform(-6, 6); s = 1 + rr.uniform(-var, var); p = petal(name, L * s, W * s, m, seed=seed * 31 + i, **kw)
        place(p, (0, -r0, 0), (-tilt + rr.uniform(-6, 6), 0, 0)); place(p, at, (0, 0, a)); ob.append(p)
    return join(ob, name)

def wing(name, outline, m, L=1., thick=.02, veins=7, vdepth=.02, n=26, k=16, wave=.04, seed=0):
    """a wing sheet in the XZ... plane: outline = [(angle deg, radius)...] seen from the front, hinge at the origin, lies in X (out) / Z (up); normal along Y"""
    r = random.Random(seed); A = [a for a, _ in outline]; vs = []; fs = []
    def rad(a):
        for (a0, r0), (a1, r1) in zip(outline, outline[1:]):
            if a <= a1: q = (a - a0) / (a1 - a0); q = q * q * (3 - 2 * q); return r0 + (r1 - r0) * q
        return outline[-1][1]
    for i in range(n + 1):
        a = A[0] + (A[-1] - A[0]) * i / n; R = rad(a) * L; ar = math.radians(a)
        for j in range(k + 1):
            u = (j / k) ** .8; q = R * u * (1 + (.035 * math.sin(i * 1.9 + seed)) * (u > .97))
            vv = abs(math.sin(i / n * pi * veins)) ** .5; y = -vdepth * (1 - vv) * math.sin(pi * min(1, u * 1.05)) - wave * math.sin(u * 2.6) * L + wave * .5 * math.sin(a * .06 + u * 5)
            vs.append((math.cos(ar) * q, y, math.sin(ar) * q))
    for i in range(n):
        for j in range(k): a = i * (k + 1) + j; fs.append((a, a + 1, a + k + 2, a + k + 1))
    o = from_data(name, vs, fs, m); modify(o, 'SOLIDIFY', thickness=thick, offset=0); return o

def roots(name, n, at, reach, m, r=.05, up=.3, seed=0, down=0., a0=0., a1=TAU, twist=.6, sides=9):
    """roots or twigs that spill out from a point and crawl over the floor"""
    rr = random.Random(seed); ob = []; at = V(at)
    for i in range(n):
        a = a0 + (a1 - a0) * (i + rr.uniform(.1, .9)) / n; L = reach * rr.uniform(.65, 1.15); t = rr.uniform(-twist, twist); d = lambda q, b: V((math.sin(b) * L * q, -math.cos(b) * L * q, 0))
        p = [at + V((0, 0, up * .4)), at + d(.25, a) + V((0, 0, up * rr.uniform(.2, .5) - down * .3)), at + d(.55, a + t * .4) + V((0, 0, -at.z + r * rr.uniform(.8, 1.6))), at + d(.8, a + t * .8) + V((0, 0, -at.z + r * .5)), at + d(1, a + t) + V((0, 0, -at.z + r * .1))]
        ob.append(tube(name, p, [r * 1.5, r * 1.2, r * .85, r * .5, r * .12], m, sides, 5))
    return join(ob, name)

def twigs(name, base, dirs, m, r=.02, seed=0, split=2, sides=7):
    """bare branches: dirs = [(vector, length)...]; each splits a few times"""
    rr = random.Random(seed); ob = []; tips = []
    def grow(p, d, L, r, k):
        d = d.normalized(); q = [p]; dd = d.copy()
        for _ in range(3): dd = (dd + V((rr.uniform(-.35, .35), rr.uniform(-.35, .35), rr.uniform(-.1, .3)))).normalized(); q.append(q[-1] + dd * L / 3)
        ob.append(tube(name, q, [r, r * .8, r * .6, r * (.45 if k else .15)], m, sides, 3))
        if k:
            for s in range(2): grow(q[-1 - s], dd + V((rr.uniform(-1, 1), rr.uniform(-1, 1), rr.uniform(-.2, .7))) * .9, L * rr.uniform(.5, .75), r * .5, k - 1)
        else: tips.append(q[-1])
    for d, L in dirs: grow(V(base), V(d), L, r, split)
    return join(ob, name), tips

def fin(tris, tex=1024, nm=512, **kw):
    """finish(), with a smaller dent picture and without the finger tracks nobody sees: keeps the zone light to load"""
    old = kit._jpg; nm = nm if min(tex, 512 if kit.DRAFT else tex) % nm == 0 else 256
    def j(a, tag, q, size=None): return old(a, tag, 80 if tag != 'map' else 82, min(nm, a.shape[0]) if tag == 'nmap' else size)
    kit._jpg = j; R = kit.RIG
    if R and R.src:
        used = set(g.name for o in kit.PARTS for g in o.vertex_groups)
        for c in R.src['clips'].values(): c['tr'] = [t for t in c['tr'] if not any(f in R.names[t[0]] for f in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb', 'Bone_'))]
    finish(tris=tris, tex=tex, **kw); kit._jpg = old
