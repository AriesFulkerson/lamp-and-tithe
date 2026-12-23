"""helpers shared by the two Moth Orchard sets (Gardener's, Moth-Wing)"""
import sys; sys.path[:0] = ['tools/blender', 'tools/blender/z4']
from gear import *
import gear, kit
from z4common import petal, ring_petals

def body(): return gear.BODY
def sheet(name, nu, nv, fn, m, thick=0.):
    """a cloth or petal from fn(u 0..1, v -1..1) -> point"""
    vs = [fn(i / nu, j / nv * 2 - 1) for i in range(nu + 1) for j in range(nv + 1)]; k = nv + 1
    o = from_data(name, vs, [(i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j) for i in range(nu) for j in range(nv)], m)
    if thick: modify(o, 'SOLIDIFY', thickness=thick, offset=0)
    return o
def forearm(side='Left'):
    """matrix: z runs from the elbow to the wrist, x points outward/up (the back of the arm)"""
    a, b = joint(side + 'ForeArm'), joint(side + 'Hand'); z = (b - a).normalized(); x = V((.55, .35, 1)); x = (x - z * x.dot(z)).normalized(); y = z.cross(x)
    m = Matrix((x, y, z)).transposed().to_4x4(); m.translation = a; return m, (b - a).length
def on(o, m): o.data.transform(m); o.data.update(); return o
def near(p):
    """nearest point and normal of his skin"""
    from mathutils.bvhtree import BVHTree
    if not hasattr(near, 't') or near.t[0] != kit.NAME: near.t = (kit.NAME, BVHTree.FromObject(begin.weld, bpy.context.evaluated_depsgraph_get()))
    c, n, i, d = near.t[1].find_nearest(V(p)); return c, n
def tuft(name, at, d, L, r, m, droop=.4, sides=5):
    at = V(at); d = V(d).normalized(); return tube(name, [at, at + d * L * .55, at + d * L + V((0, 0, -L * droop))], [r, r * .75, r * .1], m, sides, 2, cap=False)
def twoside(o, bones):
    """bind the left piece, make the right one and bind that"""
    q = mirror(o); f = lambda n: n.replace('Left', 'Right')
    if bones is None: wear(o); wear(q)
    else: bind(o, bones); bind(q, f(bones) if isinstance(bones, str) else [f(b) for b in bones])
    return o, q
def lock(at, d, L, W, m, droop=.5, seed=0):
    """one soft lock of fur: a flat, curved, pointed clump"""
    d = V(d).normalized(); sd = d.cross(V((0, 0, 1))); sd = sd.normalized() if sd.length > .1 else V((1, 0, 0)); up = sd.cross(d); at = V(at); r = random.Random(seed); k = r.uniform(-.35, .35)
    def f(u, v): w = W * (1 - u) ** .7 * (.75 + .9 * u * (1 - u) * 2); return at + d * L * u + sd * (v * w + k * W * u * u * 2) + up * (.35 * W * (1 - v * v) * (1 - u * .6)) - V((0, 0, droop * L * u * u))
    return facing(sheet('lock', 3, 2, f, m), up)
def budget(o, n): o['tris'] = n; return o
def pack(tris, tex, cage, nm=256, emap=0):
    """done(), but every part keeps its own share of the triangles (budget()), and the dent picture is small so the file stays light"""
    parts = list(kit.PARTS); T = {}
    for i, o in enumerate(parts):
        a = o.data.attributes.new('pid', 'INT', 'FACE'); a.data.foreach_set('value', [i] * len(o.data.polygons)); ar = sum(p.area for p in o.data.polygons); nt = sum(len(p.vertices) - 2 for p in o.data.polygons); T[i] = [o.get('tris'), ar ** .75, nt]
    left = tris - sum(min(t[0], t[2]) for t in T.values() if t[0]); sa = sum(t[1] for t in T.values() if not t[0]) or 1
    for t in T.values(): t[0] = min(t[2], t[0] or max(12, left * t[1] / sa))
    print('SHARES', {o.name: int(T[i][0]) for i, o in enumerate(parts)}); real, jpg = kit.modify, kit._jpg
    def mod(o, kind, **kw):
        if kind != 'DECIMATE': return real(o, kind, **kw)
        out = []
        for i, t in T.items():
            q = o.copy(); q.data = o.data.copy(); bpy.context.scene.collection.objects.link(q); bm = bmesh.new(); bm.from_mesh(q.data); l = bm.faces.layers.int['pid']
            bmesh.ops.delete(bm, geom=[f for f in bm.faces if f[l] != i], context='FACES'); bm.to_mesh(q.data); bm.free()
            if t[0] < t[2] * .98: real(q, 'DECIMATE', ratio=t[0] / t[2], use_collapse_triangulate=True)
            out.append(q)
        kit._only(out[0])
        for q in out: q.select_set(True)
        bpy.ops.object.join(); old = o.data; o.data = out[0].data.copy(); bpy.data.objects.remove(out[0]); nw = sum(1 for v in o.data.vertices if not v.groups); print('POINTS WITHOUT BONES', nw, [g.name for g in o.vertex_groups]); return o
    kit.modify = mod; kit._jpg = lambda a, tag, q, size=None: jpg(a, tag, 82 if tag == 'map' else 78, min(nm, a.shape[0]) if tag == 'nmap' else min(512, a.shape[0]) if tag == 'map' or emap else size)
    try: gear.done(tris=tris, tex=tex, cage=cage)
    finally: kit.modify = real; kit._jpg = jpg
def leaf(name, L, W, m, curl=.5, cup=.3, n=4, k=2, seed=0, **kw):
    """a light one-sided leaf from the origin along -Y, face up: the game draws both sides"""
    r = random.Random(seed); b = r.uniform(-.25, .25)
    def f(u, v): w = W * (math.sin(pi * min(1, u ** .75)) ** .75 if 0 < u < 1 else .14 * (1 - u)); return V((v * w + b * W * u * u, -L * u, L * curl * u * u * .5 + cup * w * v * v + .05 * W * math.sin(u * 7 + seed)))
    return facing(sheet(name, n, k, f, m), (0, 0, 1))
def facing(o, d):
    """turn a one-sided sheet so its painted side looks toward d (the paint darkens undersides)"""
    if sum((p.normal * p.area for p in o.data.polygons), V()).dot(V(d)) < 0: o.data.flip_normals()
    return o
def drape(o):
    """for big stiff shapes on the back: follow the spine only, blended by height, so arms and shoulders never bend a wing or a leaf"""
    kit.bake_xf(o); o.vertex_groups.clear(); H = [(.70, 'Hips'), (.95, 'Spine'), (1.10, 'Spine1'), (1.27, 'Spine2')]; G = {n: o.vertex_groups.new(name=n) for _, n in H}
    for v in o.data.vertices:
        z = min(max(v.co.z, .70), 1.27)
        for (a, m), (b, n) in zip(H, H[1:]):
            if a <= z <= b: q = (z - a) / (b - a); G[m].add([v.index], 1 - q, 'REPLACE'); G[n].add([v.index], q, 'REPLACE'); break
    return o
