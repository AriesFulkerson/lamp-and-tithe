import sys; sys.path.insert(0, r'tools/blender')
from kit import *
import kit
RED, BLU, YEL, WHT = (1, .16, .05), (.25, .62, 1), (1, .72, .08), (1, .82, .5)

def orient(nrm, up):
    """matrix whose local Z looks along nrm and local Y along up"""
    z = V(nrm).normalized(); y = V(up); y = (y - z * y.dot(z)).normalized(); x = y.cross(z)
    return Matrix((x, y, z)).transposed()

def pages(name, spots, m, size=(.22, .3), curl=.25, seed=1, thick=.012, jit=12):
    """many sheets of paper. spots = [(top center, outward normal, direction the sheet runs), ...]"""
    rr = random.Random(seed); vs = []; fs = []; nx, ny = 3, 4
    for c, n, d in spots:
        w = size[0] * rr.uniform(.8, 1.2); h = size[1] * rr.uniform(.8, 1.25); M = orient(n, -V(d)); c = V(c)
        M = M @ Euler([math.radians(rr.uniform(-jit, jit)) for _ in range(3)]).to_matrix(); cu = curl * rr.uniform(.3, 1.6); tw = rr.uniform(-.6, .6)
        for side in (0, 1):
            b = len(vs)
            for j in range(ny):
                for i in range(nx):
                    u = i / (nx - 1) - .5; v = j / (ny - 1)
                    zz = cu * h * v * v + tw * u * v * w * .8 + abs(u) * w * .15 + (thick if side else 0)
                    vs.append(c + M @ V((u * w, -v * h, zz)))
            for j in range(ny - 1):
                for i in range(nx - 1):
                    q = (b + j * nx + i, b + j * nx + i + 1, b + (j + 1) * nx + i + 1, b + (j + 1) * nx + i); fs.append(q if side else q[::-1])
        a = b - nx * ny; rim = [i for i in range(nx)] + [j * nx + nx - 1 for j in range(1, ny)] + [(ny - 1) * nx + i for i in range(nx - 2, -1, -1)] + [j * nx for j in range(ny - 2, 0, -1)]
        for p, q in zip(rim, rim[1:] + rim[:1]): fs.append((a + p, a + q, b + q, b + p))
    return from_data(name, vs, fs, m, smooth=False)

def flame(name, at, h, r, m, lean=(0, 0), seed=0, twist=1.2, sides=12):
    """a hand-shaped tongue of fire"""
    rr = random.Random(seed); a = V(at); p = []
    for i in range(6): t = i / 5; p.append(a + V((lean[0] * t * t + math.sin(t * 5 + seed) * r * .35 * t, lean[1] * t * t + math.cos(t * 4 + seed * 2) * r * .3 * t, h * t)))
    return tube(name, p, [r * .55, r, r * .85, r * .5, r * .22, .004], m, sides, 5, .8, True, twist)

def shard(name, base, tip, r, m, seed=0, sides=6, flat=.45):
    """a splinter of black glass: hard facets, broken edge"""
    rr = random.Random(seed); b, t = V(base), V(tip); ax = t - b; L = ax.length; M = orient(ax, (rr.uniform(-1, 1), rr.uniform(-1, 1), .1)); vs = []; fs = []
    ks = [rr.uniform(.75, 1.2) for _ in range(sides)]; prof = [(0, .8), (.3, 1.), (.62, .72), (.86, .36)]
    for s, q in prof:
        for k in range(sides): an = TAU * k / sides; vs.append(b + M @ V((math.cos(an) * r * q * ks[k], math.sin(an) * r * q * ks[k] * flat, L * (s + (rr.uniform(-.05, .05) if s else 0)))))
    vs += [t, b]; n = len(prof)
    for j in range(n - 1):
        for k in range(sides): k2 = (k + 1) % sides; fs.append((j * sides + k, j * sides + k2, (j + 1) * sides + k2, (j + 1) * sides + k))
    for k in range(sides): k2 = (k + 1) % sides; fs += [((n - 1) * sides + k, (n - 1) * sides + k2, n * sides), (k2, k, n * sides + 1)]
    o = from_data(name, vs, fs, m, smooth=False); modify(o, 'SUBSURF', levels=3, render_levels=3, subdivision_type='SIMPLE'); return o

def glass(name='glass', c=(.045, .04, .07), c2=(.012, .01, .025), edge=1.0): return mat(name, c, c2, scale=2.2, bump=.12, bumpscale=9, rough=.25, metal=True, edge=edge, dirt=.25, fine=.12)

def cracks(o, mats, scale=2.2, width=.07, seed=0, pick=None, mask=None):
    """light in the cracks: faces close to a voronoi border take a glow material"""
    off = V((seed * 3.3, seed * 7.1, seed)); names = []
    for m in mats: 
        if m.name not in [x.name for x in o.data.materials if x]: o.data.materials.append(m)
    idx = [[x.name for x in o.data.materials].index(m.name) for m in mats]
    for p in o.data.polygons:
        c = p.center
        if mask and not mask(c): continue
        q = c + V([mnoise.noise(c * 2.7 + V((k * 9, 0, 0))) * .16 for k in range(3)])
        d, pt = mnoise.voronoi(q * scale + off)
        if d[1] - d[0] < width: p.material_index = idx[pick(c) if pick else int(abs(pt[0].x * 13.7 + pt[0].y * 7.3)) % len(mats)]
    return o

def dead_lantern(name, at, s, iron, pane):
    """a small unlit lantern"""
    x, y, z = at; o = [lathe(name, [(0, .02), (.0, .1), (.03, .11), (.05, .085)], iron, 12), lathe(name, [(.27, .1), (.29, .11), (.33, .07), (.4, .02), (.42, .012)], iron, 12), lathe(name, [(.04, .07), (.16, .095), (.27, .075)], pane, 10)]
    for k in range(5): a = TAU * k / 5; o.append(tube(name, [(math.cos(a) * .09, math.sin(a) * .09, .03), (math.cos(a) * .115, math.sin(a) * .115, .16), (math.cos(a) * .09, math.sin(a) * .09, .29)], .011, iron, 6, 3))
    o.append(torus(name, .035, .009, (0, 0, .44), iron, (90, 0, 0), 12, 6))
    q = join(o, name); return place(q, (x, y, z - .46 * s), (0, 0, 0), s)
