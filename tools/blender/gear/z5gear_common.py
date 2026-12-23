"""Shared bits for the Penitent Forge clothes (Penitent's and Forgehand): sheets, hoops, chains on cloth, forearm frame. Not an item by itself."""
import sys, os; sys.path.insert(0, 'tools/blender'); sys.path.insert(0, 'tools/blender/z5')
import z5common as zc
from z5common import keep, SHARE
from gear import *
import gear
from mathutils.bvhtree import BVHTree
SHARE[0] = .92                       # hard parts are built light already: they keep their own triangles, cloth gets the rest

def lerpk(K, s):
    """smooth interpolation in a table of rows (s, a, b, c...)"""
    for p, q in zip(K, K[1:]):
        if s <= q[0]: t = (s - p[0]) / (q[0] - p[0]); return [x + (y - x) * t for x, y in zip(p[1:], q[1:])]
    return list(K[-1][1:])
def soft(K, n=8):
    """round the corners of such a table"""
    C = catmull([(k[0], k[1], k[2]) for k in K], n); D = catmull([(k[0], k[3], 0) for k in K], n); return [(c.x, c.y, c.z, d.y) for c, d in zip(C, D)]
def sheet(name, nu, nv, fn, m=None, close=False):
    """a cloth or plate: fn(u -1..1, v 0..1) -> point"""
    n = nu + (0 if close else 1); vs = [fn(-1 + 2 * i / nu, j / nv) for j in range(nv + 1) for i in range(n)]
    fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(nv) for i in range(nu)]
    return from_data(name, vs, fs, m)
def outward(o, c=(0, .03, 0)):
    """turn a sheet's faces away from the axis"""
    c = V(c); s = sum((p.normal.dot(V((p.center.x - c.x, p.center.y - c.y, .15 if p.normal.z > 0 else 0)))) * p.area for p in o.data.polygons)
    if s < 0: o.data.flip_normals()
    return o
def hoop(name, R, z, sec, m, sides=24, fn=None, flat=False, cy=0., sy=1.):
    """a ring with cross section sec [(dr, dz), ...]; few triangles. fn(a) -> (extra r, extra z)"""
    vs = []; fs = []; k = len(sec)
    for i in range(sides):
        a = TAU * i / sides; e = fn(a) if fn else (0, 0)
        for dr, dz in sec: r = R + dr + e[0]; vs.append((math.sin(a) * r, cy - math.cos(a) * r * sy, z + dz + e[1]))
    for i in range(sides):
        for j in range(k): i2, j2 = (i + 1) % sides, (j + 1) % k; fs.append((i * k + j, i2 * k + j, i2 * k + j2, i * k + j2))
    return from_data(name, vs, fs, m, not flat)
def band(w, h, b=.3): w, h = w / 2, h / 2; return [(-w, -h), (w * (1 - b), -h), (w, -h * (1 - b)), (w, h * (1 - b)), (w * (1 - b), h), (-w, h)]
def tree(objs): return [BVHTree.FromPolygons([v.co[:] for v in o.data.vertices], [q.vertices[:] for q in o.data.polygons]) for o in objs]
def on(T, a, z, off=0., cy=.03):
    """point on the outermost of these surfaces at angle a (0 = his back, + = his left) and height z"""
    d = V((math.sin(a), math.cos(a), 0)); best = None
    for t in T:
        h = t.ray_cast(V((0, cy, z)) + d * 1.5, -d)
        if h[0] and (best is None or (h[0] - V((0, cy, z))).dot(d) > best[1]): best = (h[0], (h[0] - V((0, cy, z))).dot(d))
    return (best[0] if best else V((0, cy, z)) + d * .4) + d * off
def frame(z, out, at):
    """matrix that lays local Z along z, local -Y (the front of a hoop) along out"""
    z = V(z).normalized(); o = V(out); o = (o - z * o.dot(z)).normalized(); x = z.cross(o); M = Matrix((x, -o, z)).transposed().to_4x4(); M.translation = V(at); return M
def put(o, M): o.data.transform(M); o.data.update(); return o
def forearm():
    """his LEFT forearm: local Z runs from elbow (0) to wrist (.28) to knuckles (.45), local -Y is the back of the hand"""
    A, H = joint('LeftForeArm'), joint('LeftHand'); return frame(H - A, (.72, .12, .7), A)
def both(o, bone=None, k=1.):
    q = mirror(o)
    for x, s in ((o, 'Left'), (q, 'Right')):
        if bone: bind(x, s + bone)
        else: wear(x)
        keep(x, k)
    return o, q
def stiffb(o, bone, k=1.): bind(o, bone); return keep(o, k)
def cloth(o, k=0., only=CLOAK): wear(o, only); return keep(o, k)
def lchain(name, pts, m, link=.12, thick=.026, sides=7, tsides=3):
    """fat links, very few triangles"""
    C = catmull(pts, 16); L = [0.]
    for a, b in zip(C, C[1:]): L.append(L[-1] + (b - a).length)
    ob = []; n = max(1, round(L[-1] / (link * 1.2)))
    for k in range(n + 1):
        d = min(L[-1] * k / n, L[-1] - 1e-6); i = max(j for j in range(len(L) - 1) if L[j] <= d); a = C[i].lerp(C[i + 1], (d - L[i]) / max(L[i + 1] - L[i], 1e-9)); t = (C[i + 1] - C[i]).normalized()
        q = torus(name, link * .5, thick, m=m, sides=sides, tsides=tsides); q.data.transform(Matrix.Translation(a) @ t.to_track_quat('X', 'Z').to_matrix().to_4x4() @ Matrix.Rotation(pi / 2 * (k % 2) + .3, 4, 'X') @ Matrix.Diagonal((1.45, .9, 1, 1))); ob.append(q)
    return join(ob, name) if len(ob) > 1 else ob[0]
def plate(name, w, h, t, m, bend=0): 
    """a small tag: rounded corners, hangs down from its hole at (0,0,0), faces -Y"""
    c = .25 * min(w, h); q = [(-w / 2 + c, 0), (w / 2 - c, 0), (w / 2, -c), (w / 2, -h), (-w / 2, -h), (-w / 2, -c)]; n = 6
    return from_data(name, [(x, -t / 2, z) for x, z in q] + [(x, t / 2, z) for x, z in q], [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], m, False)
def strokes(name, n, w, h, m, r=.006, y=0.):
    """a tally: n strokes, the fifth crosses the others; centred, on the plane y, faces -Y"""
    ob = []
    for k in range(n):
        g, j = divmod(k, 5); x = -w / 2 + g * w * .62 + j * w * .115
        a, b = ((x, y, -h / 2), (x + .15 * r, y, h / 2)) if j < 4 else ((x - w * .5, y - r * .5, -h * .32), (x + w * .03, y - r * .5, h * .34))
        ob.append(tube(name, [a, b], [r, r * .7], m, 4, 1, cap=False))
    return join(ob, name) if len(ob) > 1 else ob[0]
def flame(at, h=.2, r=.055, m=None, lean=0., core=None):
    p = V(at); o = tube('flame', [p, p + V((0, 0, h * .22)), p + V((lean * .4, 0, h * .5)), p + V((lean * 1.6, 0, h * .78)), p + V((lean, 0, h))], [r * .55, r, r * .74, r * .34, r * .04], m, 10, 3)
    return paint(o, core, lambda c, n: c.z < p.z + h * (.60 + .10 * math.sin(math.atan2(c.x - p.x, c.y - p.y) * 3))) if core else o
def pal():
    P = {}
    P['iron'] = mat('iron', (.185, .17, .19), (.085, .075, .088), scale=7, bump=.45, metal=True, edge=.42, dirt=.75, dirtcolor=(.12, .04, .012))
    P['chain'] = mat('chain', (.25, .23, .245), (.13, .105, .11), scale=6, bump=.3, metal=True, edge=.2, dirt=.65, dirtcolor=(.14, .05, .015))
    P['verd'] = mat('verd', (.12, .43, .38), (.05, .22, .215), scale=6, bump=.55, metal=True, edge=.45, dirt=.75, dirtcolor=(.10, .045, .015))
    P['brass'] = mat('brass', (.44, .185, .03), (.21, .085, .014), scale=6, bump=.25, metal=True, edge=.6, dirt=.7, dirtcolor=(.07, .03, .01))
    P['wax'] = mat('wax', (.86, .72, .40), (.66, .46, .19), scale=6, bump=.25, edge=.2, dirt=.6, dirtcolor=(.30, .13, .04))
    P['paper'] = mat('paper', (.78, .66, .43), (.50, .36, .19), scale=9, bump=.3, edge=.2, dirt=.5)
    P['ink'] = mat('ink', (.10, .02, .015), (.05, .01, .01), bump=0, edge=0, dirt=0)
    P['seal'] = mat('seal', (.55, .045, .03), (.32, .02, .02), scale=7, bump=.3, edge=.5, dirt=.6)
    P['fire'] = glow('fire', (1., .30, .02), 1., (.8, .24, .03)); P['core'] = glow('core', (1., .52, .10), .9, (1, .62, .18)); P['ember'] = glow('ember', (1., .27, .02), .85, (.85, .28, .04)); P['hot'] = glow('hot', (.75, .10, .004), .8, (.5, .10, .015)); P['score'] = glow('score', (1., .42, .08), .4, (.75, .42, .14))
    return P

def hbind(o, k=0.):
    """for a stiff cloak: weights only by height along the spine, then slowly to the two legs, so pleats never shear"""
    kit.bake_xf(o); o.vertex_groups.clear(); G = {n: o.vertex_groups.new(name=n) for n in ('Hips', 'Spine', 'Spine1', 'Spine2', 'LeftUpLeg', 'RightUpLeg')}; Z = [('Hips', .70), ('Spine', .90), ('Spine1', 1.05), ('Spine2', 1.25)]
    for v in o.data.vertices:
        z = v.co.z; w = {}
        if z >= 1.25: w['Spine2'] = 1.
        elif z >= .70:
            for (a, x), (b, y) in zip(Z, Z[1:]):
                if x <= z <= y: t = (z - x) / (y - x); w = {a: 1 - t, b: t}; break
        else:
            l = min(1, (.70 - z) / .5) * .55; s = min(1, max(0, .5 + v.co.x * 1.6)); w = {'Hips': 1 - l, 'LeftUpLeg': l * s, 'RightUpLeg': l * (1 - s)}
        for n, x in w.items():
            if x > .01: G[n].add([v.index], x, 'REPLACE')
    return keep(o, k)

def fitb(o, gap=.02):
    """fit() against his body without the arms: a cloak must not be moulded over arms that are somewhere else in the game"""
    W = begin.W; B = bpy.data.objects['BODY'].data; ok = [sum(x for n, x in w.items() if n.endswith(('LeftArm', 'RightArm')) or 'ForeArm' in n or 'Hand' in n) < .5 for w in W]
    t = BVHTree.FromPolygons([v.co[:] for v in B.vertices], [p.vertices[:] for p in B.polygons if all(ok[i] for i in p.vertices)]); fit(o, -9, 0); old = begin.bvh; begin.bvh = (old[0], t)
    try: fit(o, gap)
    finally: begin.bvh = old
    return o

def rigid(o, n):
    """every n points in a row (one chain link) share one set of weights, so links swing but never stretch"""
    names = [g.name for g in o.vertex_groups if g.name != 'keep']; W = [{o.vertex_groups[g.group].name: g.weight for g in v.groups} for v in o.data.vertices]
    for i in range(0, len(W), n):
        ids = list(range(i, min(i + n, len(W)))); m = {k: sum(W[j].get(k, 0) for j in ids) / len(ids) for k in names}
        for k, x in m.items(): o.vertex_groups[k].add(ids, x, 'REPLACE') if x > .01 else o.vertex_groups[k].remove(ids)
    return o
