"""Shared shapes for zone 7's two sets (Sun-Woven and Unlit). Not an item."""
import gear, kit, math, random
from kit import *
from gear import begin, shell, fit, wear, done, CLOAK
rad = math.radians


def lerpt(t, s):
    """t = [(s, value), ...] -> smooth value at s"""
    if s <= t[0][0]: return t[0][1]
    for (a, x), (b, y) in zip(t, t[1:]):
        if s <= b: q = (s - a) / (b - a); q = q * q * (3 - 2 * q) * .5 + q * .5; return x + (y - x) * q
    return t[-1][1]


def sheet(name, fn, nu, nv, mats, cls=None, thick=.018, weld=False, lining=None):
    """cloth from fn(u, v) -> point, u and v 0..1. cls(u, v) -> which of mats that spot gets. lining = material of the inside"""
    mats = mats if isinstance(mats, (list, tuple)) else [mats]
    vs = [fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]; n = nu + 1
    fs = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(nv) for i in range(nu)]
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs], [], fs); o = kit.add(name, me)
    for m in mats: me.materials.append(m)
    if cls:
        for k, p in enumerate(me.polygons): p.material_index = cls((k % nu + .5) / nu, (k // nu + .5) / nv)
    if weld:
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0005); bm.to_mesh(me); bm.free()
    if thick:
        if lining: me.materials.append(lining); k = len(mats); modify(o, 'SOLIDIFY', thickness=thick, offset=0, material_offset=k)
        else: modify(o, 'SOLIDIFY', thickness=thick, offset=0)
    for p in o.data.polygons: p.use_smooth = True
    return o




def leaf(name, pts, widths, m, edge=None, up=(0, 0, 1), camber=.25, ew=.16, thick=.012, nu=10, n=7, wob=0, seed=0, root=None):
    """a blade, feather or tatter along pts; widths = half widths along it. edge = material of its rim"""
    C = catmull(pts, n); W = [v.x for v in catmull([(w, 0, 0) for w in widths], n)]; up = V(up); F = []; r = random.Random(seed); ph = r.random() * 9
    for i, c in enumerate(C):
        t = (C[min(i + 1, len(C) - 1)] - C[max(i - 1, 0)]).normalized(); s = t.cross(up); s = s.normalized() if s.length > .05 else V((1, 0, 0)); F.append((s, s.cross(t).normalized()))
    nv = len(C) - 1
    def f(u, v):
        i = round(v * nv); x = u * 2 - 1; s, b = F[i]; w = max(W[i], .001) * (1 + wob * mnoise.noise(V((v * 7 + ph, (x > 0) * 5.1, seed))))
        return C[i] + s * x * w + b * camber * (1 - x * x) * w
    if root: return sheet(name, f, nu, nv, [m, edge, root], lambda u, v: 2 if v < .30 + .12 * math.sin(u * pi) else int(min(u, 1 - u) < ew or v > .93), thick)      # dark where it grows out of the shoulder
    return sheet(name, f, nu, nv, [m, edge] if edge else [m], (lambda u, v: int(min(u, 1 - u) < ew or v > .93)) if edge else None, thick)


def braid(name, path, R, r, mats, turns=8, sides=6, step=5):
    """three threads twisted around a path"""
    C = catmull(path, step); ob = []; L = len(C) - 1
    for k, m in enumerate(mats):
        P = []
        for i, c in enumerate(C):
            t = (C[min(i + 1, L)] - C[max(i - 1, 0)]).normalized(); s = t.cross(V((.13, .2, 1))).normalized(); b = t.cross(s); a = TAU * (turns * i / L + k / len(mats)); P.append(c + (s * math.cos(a) + b * math.sin(a)) * R)
        ob.append(tube(name + str(k), P, r, m, sides, 1))
    return join(ob, name)


def aim(o, a, b, roll=0):
    """a part built along +Z from z=0: put its foot at a, pointing to b"""
    a, b = V(a), V(b); o.data.transform(Matrix.Translation(a) @ (b - a).to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation(rad(roll), 4, 'Z')); o.data.update(); return o


def spot(at, away=.4):
    """the point of his surface nearest to `at`, and the way it faces"""
    B = gear.BODY.data; at = V(at); v = min(B.vertices, key=lambda q: (q.co - at).length_squared); return v.co.copy(), v.normal.copy()


def both(o, bones):
    """bind a left-side part stiffly or softly, and make its right-side twin"""
    q = mirror(o); R = [b.replace('Left', 'Right') for b in ([bones] if isinstance(bones, str) else bones)]; bind(o, bones); bind(q, R); return o, q


def sunmats():
    M = dict(gold=mat('gold', (.76, .255, .012), (.54, .150, .007), scale=5, bump=.15, bumpscale=30, fine=.14, edge=.12, dirt=.6, dirtcolor=(.12, .025, .01)),
                metal=mat('sunmetal', (.78, .30, .025), (.50, .15, .010), scale=6, metal=True, bump=.06, bumpscale=20, fine=.12, edge=.2, dirt=.65, dirtcolor=(.16, .04, .01)),
                red=mat('red', (.60, .014, .008), (.36, .008, .008), scale=9, bump=.15, bumpscale=36, fine=.15, edge=.3, dirt=.5),
                blue=mat('blue', (.045, .25, .72), (.02, .14, .48), scale=9, bump=.15, bumpscale=36, fine=.15, edge=.3, dirt=.5),
                pale=mat('pale', (.86, .46, .11), (.65, .28, .05), scale=8, bump=.12, bumpscale=36, fine=.12, edge=.25, dirt=.5, dirtcolor=(.2, .05, .02)),
                spoke=mat('spoke', (.85, .36, .035), (.60, .20, .015), scale=6, metal=True, bump=.06, bumpscale=20, fine=.12, edge=.2, dirt=.5, dirtcolor=(.16, .04, .01)), root=mat('root', (.20, .045, .006), (.10, .02, .005), scale=6, bump=.1),
                line=mat('lining', (.30, .03, .03), (.16, .015, .03), scale=7, bump=.2),
                shine=glow('shine', (1., .38, .05), .6), gred=glow('gred', (1., .07, .015), .55), gblue=glow('gblue', (.08, .38, 1.), .55))


    for k, g in dict(spoke=(.13, .045, .003), red=(.02, 0, 0), blue=(0, .006, .02)).items(): M[k]['_g'] = list(g)      # only the halo's spokes carry light
    return M


def darkmats():
    M = dict(cloth=mat('unlit', (.060, .040, .150), (.028, .019, .075), scale=5, bump=.3, bumpscale=26, stretch=(1, 1, .35), fine=.22, edge=.5, dirt=.6, dirtcolor=(.008, .005, .022)),
                deep=mat('deep', (.030, .021, .075), (.015, .010, .038), scale=5, bump=.25, bumpscale=26, stretch=(1, 1, .35), fine=.2, edge=.4, dirt=.6),
                horn=mat('horn', (.085, .068, .15), (.03, .022, .06), scale=7, bump=.35, bumpscale=20, fine=.25, edge=.9, dirt=.7, dirtcolor=(.008, .006, .018)), wan=mat('wan', (.17, .15, .25), (.10, .085, .16), scale=6, bump=.2, bumpscale=20, fine=.12, edge=.4, dirt=.25, dirtcolor=(.04, .025, .09)), ash=mat('ash', (.24, .20, .34), (.13, .105, .20), scale=6, bump=.25, bumpscale=20, fine=.15, edge=.5, dirt=.8, dirtcolor=(.015, .008, .04)),
                rim=glow('rim', (.26, .10, .85), .36, (.16, .08, .40)), violet=glow('violet', (.38, .13, 1.), .75), eye=glow('eye', (.22, .62, 1.), .95, (.10, .30, .5)))
    M['wan']['_g'] = [.018, .014, .036]; return M                       # his dead face stays readable inside the hood


# ---- the kit shares triangles out over the whole piece, so thin blades crumple next to a big cloak. Here every group of parts gets its own number.
_mod, _jp = kit.modify, kit._jpg
def finish_parts(budget, q=74, **kw):
    """budget = {'part name prefix': triangles, ..., '': the rest}"""
    keys = sorted(budget, key=len, reverse=True)
    for o in list(PARTS):
        k = next(i for i, p in enumerate(keys) if o.name.startswith(p)); a = o.data.attributes.new('pt', 'INT', 'FACE'); a.data.foreach_set('value', [k] * len(o.data.polygons))
    def modify_(o, kind, **k):
        if kind != 'DECIMATE' or not o.name.startswith('low'): return _mod(o, kind, **k)
        out = []
        for i, key in enumerate(keys):
            c = o.copy(); c.data = o.data.copy(); bpy.context.scene.collection.objects.link(c); bm = bmesh.new(); bm.from_mesh(c.data); L = bm.faces.layers.int['pt']
            bmesh.ops.delete(bm, geom=[f for f in bm.faces if f[L] != i], context='FACES'); n = len(bm.faces); bm.to_mesh(c.data); bm.free()
            if n > budget[key]: _mod(c, 'DECIMATE', ratio=budget[key] / n, use_collapse_triangulate=True)
            print('  part', key or 'rest', n, '->', len(c.data.polygons)); out.append(c)
        kit._only(out[0])
        for c in out[1:]: c.select_set(True)
        bpy.ops.object.join(); o.data = out[0].data; assert len(o.vertex_groups); bpy.data.objects.remove(out[0]); return o
    kit.modify = modify_; kit._jpg = lambda a, tag, ql, size=None: _jp(a, tag, q if tag != 'emap' else 70, size)
    done(tris=sum(budget.values()), **kw)
