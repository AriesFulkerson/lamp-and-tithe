"""Small helpers for the zone 6 clothes (v6helm, v6cloak, v6gaunt, v6hood, v6coat, v6wraps)."""
import sys; sys.path.insert(0, 'tools/blender')
import gear
from gear import *
from kit import _n, _mix, _ramp
from mathutils.bvhtree import BVHTree


def body(): return gear.begin.weld
class Proj:
    """shoot at a part from outside: hit(from, direction) -> (point, normal) or None"""
    def __init__(s, *obs):
        kit.bpy.context.view_layer.update(); s.t = []
        for o in obs: kit.bake_xf(o); s.t.append(BVHTree.FromPolygons([v.co[:] for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons]))
    def hit(s, a, d, reach=2.):
        a = V(a); d = V(d).normalized(); b = None
        for t in s.t:
            c, n, i, q = t.ray_cast(a, d, reach)
            if c is not None and (b is None or q < b[2]): b = (c, -n if n.dot(d) > 0 else n, q)
        return b[:2] if b else None
    def around(s, ang, z, c=(0, 0), out=.0, R=1.2):
        """the outermost point at this angle (0 = front, + = toward +X) and height"""
        d = V((math.sin(ang), -math.cos(ang), 0)); h = s.hit(V((c[0], c[1], z)) + d * R, -d, R)
        return (h[0] + h[1] * out) if h else None


def sheet(name, fn, nu, nv, m, thick=.014, keep=None):
    """cloth or plate from fn(u, v) -> point (u, v 0..1); keep(u, v) false leaves a hole"""
    vs = []; ix = {}; fs = []
    for i in range(nu + 1):
        for j in range(nv + 1):
            p = fn(i / nu, j / nv)
            if p is not None: ix[i, j] = len(vs); vs.append(p)
    for i in range(nu):
        for j in range(nv):
            q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
            if all(k in ix for k in q) and (not keep or keep((i + .5) / nu, (j + .5) / nv)): fs.append([ix[k] for k in q])
    o = from_data(name, vs, fs, m); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(o.data); bm.free()
    if thick: modify(o, 'SOLIDIFY', thickness=thick, offset=0)
    return o


def ray(name, at, d, side, L, w, m, t=.02, wave=0., tip=.75, bend=(0, 0, 0), snap=0, n=9):
    """a hammered sun ray: a flat blade with a ridge down its middle. d = where it points, side = its width direction; snap 0..1 breaks it off there"""
    at = V(at); d = V(d).normalized(); side = V(side); side = (side - d * side.dot(d)).normalized(); up = d.cross(side); bend = V(bend); vs = []; fs = []; e = snap or 1
    for i in range(n + 1):
        f = i / n * e; k = w * (1 - max(0, (f - .12) / .88) ** tip) + .002; k *= 1 + .1 * math.sin(i * 2.3 + L * 40); c = at + d * L * f + side * wave * w * math.sin(f * 5.6) + bend * f * f
        if snap and i == n: vs += [c - side * k + d * .02, c + up * t * .5, c + side * k - d * .02, c - up * t * .5]
        else: vs += [c - side * k, c + up * t * (1.1 - .8 * f), c + side * k, c - up * t * (1.1 - .8 * f)]
    for i in range(n):
        for k in range(4): q = (k + 1) % 4; fs.append((i * 4 + k, i * 4 + q, i * 4 + 4 + q, i * 4 + 4 + k))
    fs += [(0, 1, 2, 3), tuple(n * 4 + k for k in (3, 2, 1, 0))]; o = from_data(name, vs, fs, m, smooth=False); modify(o, 'BEVEL', width=.003, segments=1, limit_method='ANGLE'); return o


def stitch(name, p, q, n, m, r=.008, lift=.008):
    """one thick thread from p to q, lying on a surface with normal n"""
    p, q, n = V(p), V(q), V(n).normalized(); return tube(name, [p - n * .004, p.lerp(q, .25) + n * lift, p.lerp(q, .75) + n * lift, q - n * .004], r, m, 6, 2)


def marked(m, m2, name='mark'):
    """m, with m2's two colors where the point attribute is high: soft painted signs on cloth"""
    q = m.copy(); q.name = m.name + '>' + m2.name; nt = q.node_tree; nd, s = m['_c'].split('|'); col = nt.nodes[nd].outputs[int(s)]
    b = [e.default_value[:3] for n in m2.node_tree.nodes if n.type == 'MIX' for e in n.inputs if e.enabled and e.type == 'RGBA' and not e.is_linked][:2]
    at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = name; at.attribute_type = 'GEOMETRY'; nz = _n(nt, 'ShaderNodeTexNoise', Scale=11, Detail=7)
    r = _mix(nt, _ramp(nt, at.outputs['Fac'], .3, .7), col, _mix(nt, _ramp(nt, nz.outputs[0], .35, .65), b[0], b[1])); nt.links.new(r, nt.nodes[q['_n']].inputs['Base Color'])
    q['_c'] = '%s|%d' % (r.node.name, list(r.node.outputs).index(r)); return q
def mark(o, fn, st=.004, name='mark'):
    """fill the attribute for marked(): fn(x, z) -> bool or 0..1, softened over st"""
    A = o.data.attributes.new(name, 'FLOAT', 'POINT')
    for k, p in enumerate(o.data.vertices): A.data[k].value = sum(float(fn(p.co.x + a * st, p.co.z + b * st)) for a in (-1, 0, 1) for b in (-1, 0, 1)) / 9


class Arm:
    """space along a forearm: at(t, angle, r); angle 0 = the back of the hand, positive turns toward the thumb/front"""
    def __init__(s, side='Left'):
        s.a = joint(side + 'ForeArm'); s.b = joint(side + 'Hand'); s.d = (s.b - s.a).normalized(); s.L = (s.b - s.a).length; x = 1 if side == 'Left' else -1
        n = V((.66 * x, 0, .75)); s.n = (n - s.d * n.dot(s.d)).normalized(); f = V((0, -1, 0)); s.f = (f - s.d * f.dot(s.d) - s.n * f.dot(s.n)).normalized()
    def dir(s, g): return s.n * math.cos(g) + s.f * math.sin(g)
    def at(s, t, g=0, r=0): return s.a + s.d * t + s.dir(g) * r
    def skin(s, P, t, g, out=0, R=.32):
        """the point on the surface P at t and angle"""
        k = s.dir(g); h = P.hit(s.at(t, g, R), -k, R); return (h[0] + k * out) if h else s.at(t, g, .06 + out)


def baked(*obs):
    """these parts (stitches, rivets, cord, patches) only get baked into the picture and dents of the surface they lie on; the game mesh leaves them out"""
    for o in obs: a = o.data.attributes.new('bo', 'INT', 'FACE'); a.data.foreach_set('value', [1] * len(o.data.polygons))
    return obs[0]
_mod = kit.modify
def _modify(o, kind, **kw):
    a = o.data.attributes.get('bo') if kind == 'TRIANGULATE' and o.name.startswith('low') else None
    if a:
        bm = bmesh.new(); bm.from_mesh(o.data); l = bm.faces.layers.int['bo']; bmesh.ops.delete(bm, geom=[f for f in bm.faces if f[l] == 1], context='FACES'); bm.to_mesh(o.data); bm.free()
    return _mod(o, kind, **kw)
kit.modify = _modify


def calm(o, x0=.20, x1=.36, to='Spine2'):
    """near the middle of his chest and back the arms must not drag this part around: fade their pull in from |x| = x0 to x1"""
    g = o.vertex_groups.get(to) or o.vertex_groups.new(name=to); arm = {q.index for q in o.vertex_groups if 'Arm' in q.name or 'Hand' in q.name or q.name.startswith('Bone')}
    for v in o.data.vertices:
        k = max(0, min(1, (abs(v.co.x) - x0) / (x1 - x0))); k = k * k * (3 - 2 * k); s = 0
        for e in v.groups:
            if e.group in arm: s += e.weight * (1 - k); e.weight *= k
        if s > 0: g.add([v.index], s, 'ADD')
    return o


from _z4 import pack, budget                                                       # shares the triangles fairly between the parts, small dent picture
_baked = baked
def baked(*obs):
    for o in obs: o['tris'] = 1
    return _baked(*obs)


def ring(A, P):
    """r(t) = how far the widest point of the glove P is from the arm's axis at t, smoothed: round cuffs and wraps built on it can never be poked through"""
    T = [-.04 + .01 * k for k in range(52)]; q = []
    for t in T:
        h = [P.hit(A.at(t, TAU * k / 36, .26), -A.dir(TAU * k / 36), .26) for k in range(36)]; q.append(max([(x[0] - A.at(t)).length for x in h if x] or [0]))
    for _ in range(3): q = [b or a for a, b in zip(q[1:] + q[-1:], q)]
    q = [max(q[max(0, k - 1):k + 2]) for k in range(len(q))]; q = [sum(q[max(0, k - 1):k + 2]) / len(q[max(0, k - 1):k + 2]) for k in range(len(q))]
    return lambda t: (lambda f: q[int(f)] * (1 - f % 1) + q[min(51, int(f) + 1)] * (f % 1))(min(50.99, max(0, (t + .04) / .01)))


def fit_robe(o, gap=.02, times=3):
    """fit(), but only against his body and legs: the A-pose arms must not push a coat's skirt around"""
    kit.bake_xf(o); b = gear.BODY.data; ok = [not any('Arm' in n or 'Hand' in n or n in ('Bone_026', 'Bone_028', 'Bone_022', 'Bone_024') for n, w in begin.W[i].items() if w > .3) for i in range(len(b.vertices))]
    t = BVHTree.FromPolygons([v.co[:] for v in b.vertices], [tuple(p.vertices) for p in b.polygons if all(ok[i] for i in p.vertices)])
    for _ in range(times):
        for v in o.data.vertices:
            c, n, i, d = t.find_nearest(v.co)
            if c is None: continue
            s = (v.co - c).dot(n)
            if s < gap and d < .12: v.co = c + n * gap if s < 0 or d < 1e-6 else c + (v.co - c).normalized() * gap
    o.data.update(); return o
