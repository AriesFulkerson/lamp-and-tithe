"""Shared bits for the Penitent Forge models: palette, bodies on the pro skeletons, chunky chains, nails."""
import sys; sys.path.insert(0, r'tools/blender')
import kit
from kit import *

# --- keep small important parts (chains, bars, fingers) alive when the mesh is made light: a 'keep' weight that the decimator respects
_mod = kit.modify; SHARE = [.42]
def _modify(o, kind, **kw):
    """the light mesh: chains and other 'keep' parts get their own share of the triangles, the soft body gets the rest"""
    if kind == 'DECIMATE' and o.name.startswith('low') and 'keep' in o.vertex_groups:
        gi = o.vertex_groups['keep'].index; kv = [any(g.group == gi and g.weight > .1 for g in v.groups) for v in o.data.vertices]; n = len(o.data.polygons); nk = sum(kv[p.vertices[0]] for p in o.data.polygons); tot = n * kw['ratio']
        a = min(nk, SHARE[0] * tot); b = tot - a; q = o.copy(); q.data = o.data.copy(); q.name = 'lk'; bpy.context.scene.collection.objects.link(q)
        for ob, want, cnt, tgt in ((o, False, n - nk, b), (q, True, nk, a)):
            bm = bmesh.new(); bm.from_mesh(ob.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[v for v in bm.verts if kv[v.index] != want], context='VERTS'); bm.to_mesh(ob.data); bm.free()
            if tgt < cnt: _mod(ob, kind, ratio=tgt / cnt, use_collapse_triangulate=True)
        print('LOW keep', nk, '->', len(q.data.polygons), 'body', n - nk, '->', len(o.data.polygons))
        bpy.ops.object.select_all(action='DESELECT'); q.select_set(True); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.join(); o.vertex_groups.remove(o.vertex_groups['keep']); return o
    return _mod(o, kind, **kw)
kit.modify = _modify
def keep(o, w=1.):
    g = o.vertex_groups.get('keep') or o.vertex_groups.new(name='keep'); g.add(list(range(len(o.data.vertices))), w, 'REPLACE'); return o
def stiff(o, bone, w=1.): bind(o, bone); return keep(o, w)

# --- smaller pictures: dents need less than color does
_jp = kit._jpg
def _jpg(a, tag, q, size=None): return _jp(a, tag, {'map': 80, 'nmap': 72, 'emap': 72}[tag], a.shape[0] // 2 if tag == 'nmap' and a.shape[0] > 512 else size)
kit._jpg = _jpg
# --- palette (linear)
def palette():
    P = {}
    P['iron'] = mat('iron', (.20, .19, .21), (.085, .08, .095), scale=7, bump=.5, metal=True, edge=.75, dirt=.7, dirtcolor=(.05, .02, .008))
    P['chain'] = mat('chain', (.30, .27, .27), (.13, .11, .115), scale=6, bump=.3, metal=True, edge=.12, dirt=.6, dirtcolor=(.09, .035, .012))
    P['rust'] = mat('rust', (.36, .15, .06), (.13, .07, .05), scale=9, bump=.6, edge=.5, dirt=.7)
    P['gold'] = mat('gold', (.78, .50, .13), (.42, .22, .04), scale=6, bump=.25, metal=True, edge=.7, dirt=.6)
    P['skin'] = mat('skin', (.62, .46, .38), (.36, .23, .20), scale=4, bump=.35, edge=.3, dirt=.75, dirtcolor=(.10, .03, .025))
    P['ash'] = mat('ash', (.42, .38, .37), (.20, .17, .18), scale=5, bump=.5, edge=.35, dirt=.8, dirtcolor=(.035, .02, .025))
    P['leather'] = mat('leather', (.34, .16, .075), (.16, .07, .035), scale=8, bump=.5, edge=.45, dirt=.7)
    P['cloth'] = mat('cloth', (.40, .30, .17), (.20, .13, .07), scale=6, bump=.6, bumpscale=70, edge=.3, dirt=.7, low=(.05, .025, .02), lowto=(0, .5))
    P['molten'] = glow('molten', (1., .40, .055), 1.2, (1, .5, .1))
    P['hot'] = glow('hot', (1., .25, .03), .8, (.9, .3, .08))
    P['eye'] = glow('eye', (1., .72, .25), 1.5)
    P['dark'] = mat('dark', (.045, .035, .04), (.02, .015, .02), scale=6, bump=.3, edge=.2, dirt=.4)
    return P

def lchain(name, pts, m, link=.1, thick=.026, bone=None, w=1., sag=0):
    """fat low-poly links, so they survive as links on a small game mesh"""
    C = [V(p) for p in pts]
    if sag and len(C) == 2: C = [C[0].lerp(C[1], t) - V((0, 0, sag * 4 * t * (1 - t))) for t in (0, .25, .5, .75, 1)]
    C = catmull(C, 16); L = [0.]
    for a, b in zip(C, C[1:]): L.append(L[-1] + (b - a).length)
    ob = []; step = link * 1.18; n = max(1, int(L[-1] / step))
    for k in range(n + 1):
        d = min(k * step, L[-1] - 1e-6); i = max(j for j in range(len(L) - 1) if L[j] <= d); a = C[i].lerp(C[i + 1], (d - L[i]) / max(L[i + 1] - L[i], 1e-9)); t = (C[i + 1] - C[i]).normalized()
        q = torus(name, link * .5, thick, m=m, sides=8, tsides=4)
        q.data.transform(Matrix.Translation(a) @ t.to_track_quat('X', 'Z').to_matrix().to_4x4() @ Matrix.Rotation(pi / 2 * (k % 2) + .3, 4, 'X') @ Matrix.Diagonal((1.45, .9, 1, 1))); ob.append(q)
    o = join(ob, name) if len(ob) > 1 else ob[0]
    if bone:
        if isinstance(bone, str): stiff(o, bone, w)
        else: bind(o, bone); keep(o, w)
    return o

def nail(name, a, d, L, r, m, head=2.2, tip=None):
    """a big square forge nail: from a, along d, length L. head = width of its hammered head at the near end (0 = none)"""
    d = V(d).normalized(); a = V(a); b = a + d * L; ob = [tube(name, [a, a.lerp(b, .5), b], [r, r * .75, r * .12], m, 5, 3)]
    if head:
        h = cyl(name, r * head, r * head * .8, r * 1.1, (0, 0, 0), m, sides=7, bevel=0); h.data.transform(Matrix.Translation(a) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()); ob.append(h)
    o = join(ob, name) if len(ob) > 1 else ob[0]
    if tip: paint(o, tip, lambda c, n: (c - a).length > L * .55)
    return o

def hand(side, m, size=1., curl=.7, spread=.25, voxel=.012):
    """a real hand with bent fingers, laid along the forearm. side 'Left' or 'Right'"""
    h, f = joint(side + 'Hand'), joint(side + 'ForeArm'); d = (h - f).normalized(); s = 1 if side == 'Left' else -1
    inn = V((-s, -.15, 0)); inn = (inn - d * inn.dot(d)).normalized(); fw = d.cross(inn) * s; fw = fw if fw.y < 0 else -fw; q = size * .1
    ob = [tube('h', [h - d * q * .4, h + d * q * .7, h + d * q * 1.4], [q * .5, q * .72, q * .62], m, 12, 5)]
    for k in range(4):
        u = (k - 1.5); base = h + d * q * 1.3 + fw * -u * q * .36; dd = (d + fw * -u * spread * .35).normalized(); l = q * (1.15 if k in (1, 2) else .95)
        p1 = base + dd * l * .55 + inn * q * .1 * curl; p2 = p1 + (dd * (1 - curl * .7) + inn * curl).normalized() * l * .6; p3 = p2 + (dd * (.6 - curl) + inn * (.4 + curl)).normalized() * l * .45
        ob.append(tube('h', [base, p1, p2, p3], [q * .23, q * .2, q * .17, q * .11], m, 8, 4))
    t0 = h + d * q * .5 + fw * q * .5; t1 = t0 + (d * .5 + fw * .8 + inn * .3).normalized() * q * .7; t2 = t1 + (d * .8 + inn * .7).normalized() * q * .6
    ob.append(tube('h', [t0, t1, t2], [q * .28, q * .22, q * .13], m, 8, 4)); return ob

def foot(side, m, size=1.):
    a, t = joint(side + 'Foot'), None
    try: t = joint(side + 'ToeBase')
    except ValueError: t = a + V((0, -.17, 0))
    q = size * .1; d = V((t.x - a.x, t.y - a.y, 0)).normalized(); t = V((t.x, t.y, q * .5)); ob = [tube('f', [a + V((0, .02, 0)), V((a.x, a.y - .01, q * .75)) - d * q * .5, t], [q * .55, q * .8, q * .62], m, 10, 5, flat=.8)]
    for k in range(4): u = (k - 1.5) * .42; sd = V((-d.y, d.x, 0)); p = t + sd * u * q; ob.append(tube('f', [p, p + d * q * .55, p + d * q * .95 - V((0, 0, q * .22))], [q * .26, q * .24, q * .16], m, 7, 3))
    return ob

BODY = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot']
def arm(side, m, r=(.12, .1, .085, .06), end=True):
    s = 1 if side == 'Left' else -1; sh, a, f, h = joint(side + 'Shoulder'), joint(side + 'Arm'), joint(side + 'ForeArm'), joint(side + 'Hand')
    mid = a.lerp(f, .45) + V((s * .012, .015, 0)); fm = f.lerp(h, .3) + V((s * .012, 0, 0))
    return [tube('arm', [sh.lerp(a, .4), a, mid, f, fm, h], [r[0] * .8, r[0], r[1], r[2] * .82, r[2], r[3]], m, 16, 6)]
def leg(side, m, r=(.14, .11, .085, .055)):
    a, k, f = joint(side + 'UpLeg'), joint(side + 'Leg'), joint(side + 'Foot')
    return [tube('leg', [a + V((0, 0, .06)), a.lerp(k, .4) + V((0, -.015, 0)), k + V((0, -.02, 0)), k.lerp(f, .35) + V((0, .03, 0)), f], [r[0], r[1], r[2], r[2] * .95, r[3]], m, 16, 6)]
def surf(o, p, d, off=0.):
    """where a ray from p along d first meets part o (its near side), pushed out by off. Falls back to p"""
    d = V(d).normalized(); from mathutils.bvhtree import BVHTree
    k = o.name; t = surf.c.get(k) or BVHTree.FromPolygons([v.co[:] for v in o.data.vertices], [q.vertices[:] for q in o.data.polygons]); surf.c[k] = t
    h = t.ray_cast(V(p), d); return (h[0] - d * off) if h[0] else V(p)
surf.c = {}
def strap(name, body, pts, m, r=.035, bone='Spine2', off=.0, dirs=None):
    """a flat belt lying on the body: pts are places outside it, each shot inward toward the spine axis"""
    q = []
    for p in pts: p = V(p); q.append(surf(body, p, V((0, .05, p.z)) - p, off))
    o = tube(name, q, r, m, 8, 5, flat=.42); bind(o, bone); return o
