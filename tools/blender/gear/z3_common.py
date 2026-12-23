"""Helpers shared by the six zone 3 pieces (z3ahood z3shroud z3agloves z3chood z3ccloak z3grips)."""
import sys; sys.path.insert(0, 'tools/blender')
import kit, gear
from gear import *
from mathutils.kdtree import KDTree
LO = {}


def lo(o, n):
    """triangles this part may keep in the game mesh, so small charms are not melted to feed the big cloth"""
    LO[o.name] = n; return o


def ship(tex=512, cage=.012, hide=None, less=0):
    parts = list(kit.PARTS); cp = []
    for o in parts:
        bake_xf(o); q = o.copy(); q.data = o.data.copy(); bpy.context.scene.collection.objects.link(q); modify(q, 'TRIANGULATE'); n = len(q.data.polygons); k = LO.get(o.name, n)
        if n > k: modify(q, 'DECIMATE', ratio=k / n, use_collapse_triangulate=True)
        print('PART', o.name, n, '->', len(q.data.polygons)); cp.append(q)
    kit._only(cp[0]); [c.select_set(True) for c in cp]
    if len(cp) > 1: bpy.ops.object.join()
    L = cp[0]; me = L.data; L.hide_render = True; L.hide_set(True); real = kit.modify

    def patched(o, kind, **kw):
        if o.name == 'low' and kind == 'TRIANGULATE': o.data = me; return o
        return real(o, kind, **kw)
    kit.modify = patched; jp = kit._jpg; kit._jpg = lambda a, t, q, *k: jp(a, t, q - less, *k)
    try: done(tris=6000, tex=tex, cage=cage, hide=hide)
    finally: kit.modify = real; kit._jpg = jp


def follow(o, src, at=None):
    """stiff charm on soft cloth: the whole part takes the weights the cloth has at one point"""
    bake_xf(o); c = V(at) if at is not None else sum((v.co for v in o.data.vertices), V()) / len(o.data.vertices); k = KDTree(len(src.data.vertices)); [k.insert(v.co, i) for i, v in enumerate(src.data.vertices)]; k.balance(); w = {}
    for _, i, d in k.find_n(c, 4):
        for g in src.data.vertices[i].groups: n = src.vertex_groups[g.group].name; w[n] = w.get(n, 0) + g.weight / (d + .01)
    s = sum(w.values()); o.vertex_groups.clear(); ids = list(range(len(o.data.vertices)))
    for n, x in w.items():
        if x / s > .02: o.vertex_groups.new(name=n).add(ids, x / s, 'REPLACE')
    return o


def calm(o, near=.10, far=.40, bone='Hips'):
    """cloth that hangs away from him follows the legs less, so a train does not kick up"""
    P = [v.co.copy() for v in gear.BODY.data.vertices]; k = KDTree(len(P)); [k.insert(p, i) for i, p in enumerate(P)]; k.balance(); h = o.vertex_groups.get(bone) or o.vertex_groups.new(name=bone)
    for v in o.data.vertices:
        t = min(1, max(0, (k.find(v.co)[2] - near) / (far - near)))
        if t <= 0: continue
        for g in list(v.groups): o.vertex_groups[g.group].add([v.index], g.weight * (1 - t), 'REPLACE')
        h.add([v.index], t, 'ADD')
    return o


def drape(name, back, side, front, m, opening, nu=90, nv=34, fn=None):
    """cloth round him from three hanging profiles [(z, r), ...] of equal length. opening(v) = half angle left open at the front. Returns (object, point(u -1..1, v 0..1) -> (co, outward normal))"""
    C = [catmull([(z, r, 0) for z, r in p], 8) for p in (back, side, front)]; N = len(C[0]) - 1

    def pt(u, v):
        a = pi + u * (pi - opening(v)); w = (max(0, -math.cos(a)) ** 2, math.sin(a) ** 2, max(0, math.cos(a)) ** 2); x = min(max(v, 0), 1) * N; i = min(int(x), N - 1); q = V()
        for k, c in zip(w, C): q += c[i].lerp(c[i + 1], x - i) * k
        z, r = q.x, q.y
        if fn: r, z = fn(r, z, a, v)
        return V((math.sin(a) * r, -math.cos(a) * r, z))

    def at(u, v):
        e = .012; p = pt(u, v); n = (pt(u + e, v) - pt(u - e, v)).cross(pt(u, v + e) - pt(u, v - e)).normalized()
        return p, (n if n.dot(V((p.x, p.y, .15))) > 0 else -n)
    vs = [pt(i / nu * 2 - 1, k / nv) for k in range(nv + 1) for i in range(nu + 1)]; W = nu + 1
    o = from_data(name, vs, [(k * W + i, k * W + i + 1, (k + 1) * W + i + 1, (k + 1) * W + i) for k in range(nv) for i in range(nu)], m)
    s = sum(p.normal.dot(V((p.center.x, p.center.y, .15))) for p in o.data.polygons)
    if s < 0: o.data.flip_normals()
    return o, at


def stick(o, p, n, up=(0, 0, 1), roll=0):
    """a charm modelled facing -Y with Z up is put at p, facing along n"""
    n = V(n).normalized(); z = (V(up) - n * V(up).dot(n)).normalized(); x = z.cross(-n) * -1; x = (-n).cross(z)
    M = Matrix((x, -n, z)).transposed().to_4x4(); o.data.transform(Matrix.Translation(V(p)) @ M @ Matrix.Rotation(math.radians(roll), 4, 'Y')); o.data.update(); return o


def coin(r, m, seed=0, thick=.16, sides=11):
    """a clipped coin facing -Y: slivers cut off its edge, a raised rim, a little flame stamped on it"""
    rr = random.Random(seed); cuts = [(rr.random() * TAU, rr.uniform(.72, .9)) for _ in range(rr.choice((1, 2, 2)))]; vs = []; fs = []; t = r * thick
    def rad(a): return min([1.] + [c / max(.2, math.cos(a - b)) if math.cos(a - b) > .2 else 1. for b, c in cuts])
    rings = [(1., t * .5), (1., -t * .5), (.92, -t), (.80, -t), (.74, -t * .72), (.0, -t * .72)]
    for q, y in rings:
        for k in range(sides): a = TAU * k / sides; g = rad(a) * q * r; vs.append((math.sin(a) * g, y, math.cos(a) * g))
    for i in range(len(rings) - 1):
        for k in range(sides): j = (k + 1) % sides; fs.append((i * sides + k, i * sides + j, (i + 1) * sides + j, (i + 1) * sides + k))
    fs.append(tuple(range(sides))); o = from_data('coin', vs, fs, m, False); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(o.data); bm.free()
    f = ball('coin', (r * .2, t * .5, r * .36), (0, -t * .7, 0), m, 1)
    return join([o, f], 'coin')


def taper(base, r, h, wax, fire, wick, lean=(0, 0), seed=0, lit=True):
    """a small melted candle: [wax, wick, flame]"""
    rr = random.Random(seed); b = V(base); L = V((lean[0], lean[1], 0)); top = b + L + V((0, 0, h))
    c = tube('candle', [b - V((0, 0, .015)), b + L * .3 + V((0, 0, h * .4)), top], [r * 1.25, r * 1.02, r], wax, 10, 4)
    d = drips('candle', [top + V((math.cos(a) * r * .95, math.sin(a) * r * .95, -.004)) for a in [rr.random() * TAU for _ in range(3)]], wax, (h * .35, h * .8), r * .3, seed)
    o = [lo(join([c, d], 'candle'), 90), lo(tube('wick', [top, top + V((0, 0, r * .8))], [.007, .006], wick, 5, 2), 10)]
    if lit:
        p = top + V((0, 0, r * .75)); s = r * 1.15
        o.append(lo(lathe('flame', [(-.1 * s, .02 * s), (.35 * s, .55 * s), (1. * s, .62 * s), (1.9 * s, .34 * s), (3.0 * s, .01 * s)], fire, 10), 44)); place(o[-1], p, (rr.uniform(-8, 8), rr.uniform(-8, 8), 0))
    return o


def twin(parts):
    """the same parts on his right side, following the right-hand bones"""
    for o in parts:
        k = LO.get(o.name); q = mirror(o); q.vertex_groups.clear(); G = {}
        if k: lo(q, k)
        for g in o.vertex_groups:
            n = g.name.replace('Left', 'Right')
            for a, b in (('028', '026'), ('024', '022'), ('014', '013')): n = 'Bone_' + b if n == 'Bone_' + a else n
            G[g.index] = q.vertex_groups.new(name=n)
        for v in o.data.vertices:
            for g in v.groups: G[g.group].add([v.index], g.weight, 'REPLACE')


def trim(o, fn):
    """throw away the faces for which fn(center) is true (cloth hidden under another layer)"""
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if fn(f.calc_center_median())], context='FACES'); bm.to_mesh(o.data); bm.free(); return o


def noarms():
    """from here on fit() ignores his arms (they hang down in the game, not out as in the A-pose), so a cloak gets no elbows"""
    from mathutils.bvhtree import BVHTree
    bm = bmesh.new(); bm.from_mesh(gear.BODY.data); bm.verts.ensure_lookup_table(); arm = lambda i: sum(x for n, x in begin.W[i].items() if 'Arm' in n or 'Hand' in n or n in ('Bone_022', 'Bone_024', 'Bone_026', 'Bone_028')) > .5
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < 1.19 and arm(v.index)], context='VERTS'); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); begin.bvh = (gear.BODY.name + gear.NAMEOF(), BVHTree.FromBMesh(bm)); bm.free()


def even(o, times=25):
    """blur the bone weights over the cloth, so neighbors never tear apart"""
    n = len(o.data.vertices); names = [g.name for g in o.vertex_groups]; W = np.zeros((n, len(names))); E = np.array([e.vertices[:] for e in o.data.edges])
    for v in o.data.vertices:
        for g in v.groups: W[v.index, g.group] = g.weight
    for _ in range(times):
        S = W.copy(); c = np.ones((n, 1))
        for a, b in ((0, 1), (1, 0)): np.add.at(S, E[:, a], W[E[:, b]]); np.add.at(c, E[:, a], 1.)
        W = S / c
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9); o.vertex_groups.clear()
    for j, nm in enumerate(names):
        g = o.vertex_groups.new(name=nm)
        for i in np.nonzero(W[:, j] > .015)[0]: g.add([int(i)], float(W[i, j]), 'REPLACE')
    return o


def follow_all(o, src):
    """every point of o takes the weights of the nearest point of the cloth it is sewn to"""
    bake_xf(o); k = KDTree(len(src.data.vertices)); [k.insert(v.co, i) for i, v in enumerate(src.data.vertices)]; k.balance(); o.vertex_groups.clear(); G = [o.vertex_groups.new(name=g.name) for g in src.vertex_groups]
    for v in o.data.vertices:
        for g in src.data.vertices[k.find(v.co)[1]].groups: G[g.group].add([v.index], g.weight, 'REPLACE')
    return o
