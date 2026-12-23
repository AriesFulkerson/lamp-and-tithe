"""Clothes for the Lamplighter, on top of kit.py. One script makes one piece (a hood, a cloak or a pair of gloves).

  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P tools/blender/gear/my_hood.py -- [draft]

  import sys; sys.path.insert(0, 'tools/blender')
  from gear import *
  begin('z3ahood')                         # the item id. gear.BODY (import gear) is now the real hero (1.9 tall, faces -Y, arms out in an A-pose), only there to model around
  felt = mat('felt', (.5,.33,.12), (.2,.1,.04))
  cap = shell('cap', 'head', .02, felt)    # a copy of that part of his real surface, moved outward: the best start for anything tight
  brim = lathe(...); place(brim, ...)      # anything from kit.py works
  fit(brim, .01)                           # pushes out every point that is inside him, so he never pokes through
  wear(cap)                                # moves exactly like the body under it (cloth, gloves, tight hoods)
  bind(brim, 'Head')                       # or stiff on one bone (hats, crowns, shoulder plates)
  done(tris=2500, tex=512)                 # writes 3d/models/gear/z3ahood.js and tools/blender/out/z3ahood_sheet.png (drawn on the hero)

Regions for shell(): 'head' (hood and head), 'robe' (body, legs, upper arms, cape), 'arms' (forearms and hands, both sides), 'hands' (hands only),
'chest' (shoulders and chest down to the belt), or your own test: lambda co, w: ... with co the point and w {bone: weight}.
Clips and bones are not saved: the game hangs the piece on the hero's own skeleton. Never use rig_human or rig_custom here."""
import kit, json, base64, os
from kit import *
import numpy as np
BODY = None


def begin(name, seed=7):
    global BODY
    kit.start(name, 0, seed); R = kit.rig_human('lamplighter')
    s = open(os.path.join(ROOT, '3d', 'models', 'lamplighter.js'), encoding='utf-8').read(); m = json.loads(s[s.index('hero={') + 5:s.rindex('}') + 1])
    g = lambda k, t: np.frombuffer(base64.b64decode(m[k]), t); P = g('pos', np.float32).reshape(-1, 3); F = g('idx', np.uint16).reshape(-1, 3); ji = g('ji', np.uint8).reshape(-1, 4); jw = g('jw', np.uint8).reshape(-1, 4) / 255.; uv = g('uv', np.float32).reshape(-1, 2)
    me = bpy.data.meshes.new('BODY'); me.from_pydata([(x, -z, y) for x, y, z in P.tolist()], [], F.tolist()); me.update()
    ul = me.uv_layers.new(name='uv'); vi = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', vi); q = uv[vi].copy(); q[:, 1] = 1 - q[:, 1]; ul.data.foreach_set('uv', q.ravel())
    BODY = bpy.data.objects.new('BODY', me); bpy.context.scene.collection.objects.link(BODY)
    for p in me.polygons: p.use_smooth = True
    f = os.path.join(HERE, 'out', '%s_body.jpg' % name); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(base64.b64decode(m['map'].split(',')[1]))
    mt, nt = kit._nt('BODYM'); o = nt.nodes.new('ShaderNodeOutputMaterial'); b = nt.nodes.new('ShaderNodeBsdfPrincipled'); t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f); nt.links.new(t.outputs[0], b.inputs['Base Color']); nt.links.new(b.outputs[0], o.inputs[0]); me.materials.append(mt)
    W = [{} for _ in range(len(P))]; G = {}
    for i in range(len(P)):
        for j, w in zip(ji[i], jw[i]):
            if w > 0: n = R.names[j]; W[i][n] = W[i].get(n, 0) + float(w)
    for i, d in enumerate(W):
        for n, w in d.items():
            if n not in G: G[n] = BODY.vertex_groups.new(name=n)
            G[n].add([i], w, 'REPLACE')
    BODY['_'] = 1; begin.W = W; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); wb = bpy.data.meshes.new('WELD'); bm.to_mesh(wb); bm.free()
    begin.weld = bpy.data.objects.new('WELD', wb); bpy.context.scene.collection.objects.link(begin.weld); begin.weld.hide_render = True
    for vg in BODY.vertex_groups:
        if vg.name not in begin.weld.vertex_groups: begin.weld.vertex_groups.new(name=vg.name)
    a = np.array([v.co[:] for v in me.vertices]); print('BODY size', a.min(0).round(3), a.max(0).round(3))
    for r in ('head', 'chest', 'robe', 'hands'):
        q = a[[_in(r, me.vertices[i].co, W[i]) for i in range(len(a))]]; print('  region', r, 'from', q.min(0).round(3), 'to', q.max(0).round(3))


def _in(r, co, w):
    if callable(r): return bool(r(co, w))
    s = lambda *k: sum(v for n, v in w.items() if any(q in n for q in k)); h, a, d = s('Neck', 'Head'), s('ForeArm', 'Hand'), s('Hand')
    return {'head': h > .5, 'arms': a > .5, 'hands': d > .5, 'robe': h <= .5 and a <= .5, 'chest': h <= .5 and a <= .5 and co.z > joint('Spine')[2]}[r]


def shell(name, region, gap, m=None, smooth=6, voxel=0):
    """a copy of part of his surface, `gap` outside it. smooth irons out his own folds; voxel (for example .012) turns it into clean solid clay for sculpt()"""
    bm = bmesh.new(); bm.from_mesh(BODY.data); dl = bm.verts.layers.deform.active; vg = [g.name for g in BODY.vertex_groups]
    kill = [v for v in bm.verts if not _in(region, v.co, {vg[i]: w for i, w in v[dl].items()})]; bmesh.ops.delete(bm, geom=kill, context='VERTS'); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = kit.add(name, me, None); me.materials.clear()
    if m: me.materials.append(m)
    for p in me.polygons: p.material_index = 0; p.use_smooth = True
    if smooth: modify(o, 'SMOOTH', factor=.5, iterations=smooth)
    modify(o, 'DISPLACE', strength=gap, mid_level=0)
    if voxel: modify(o, 'SOLIDIFY', thickness=voxel * 2.2, offset=0); fuse(o, voxel, name, 3)
    fit(o, gap * .7); return o


def fit(o, gap=.012, times=2):
    """push every point that is inside him (or closer than gap) out to gap"""
    kit.bake_xf(o); from mathutils.bvhtree import BVHTree
    if not hasattr(begin, 'bvh') or begin.bvh[0] != BODY.name + NAMEOF(): begin.bvh = (BODY.name + NAMEOF(), BVHTree.FromObject(begin.weld, bpy.context.evaluated_depsgraph_get()))
    t = begin.bvh[1]
    for _ in range(times):
        for v in o.data.vertices:
            c, n, i, d = t.find_nearest(v.co)
            if c is None: continue
            s = (v.co - c).dot(n)
            if s < gap and d < .12: v.co = c + n * gap if s < 0 or d < 1e-6 else c + (v.co - c).normalized() * gap
    o.data.update(); return o
def NAMEOF(): return kit.NAME or ''


def wear(o, only=None):
    """follow the body exactly: each point takes the bone weights of the nearest point of his surface. only=['Spine','Hips',...] limits which bones count
    (a long cloak that must not follow the arms: only=CLOAK)"""
    kit.bake_xf(o); from mathutils.kdtree import KDTree
    if getattr(begin, 'kd', (None,))[0] != NAMEOF():
        k = KDTree(len(BODY.data.vertices)); [k.insert(v.co, i) for i, v in enumerate(BODY.data.vertices)]; k.balance(); begin.kd = (NAMEOF(), k)
    k = begin.kd[1]; o.vertex_groups.clear(); G = {}
    for v in o.data.vertices:
        w = {}
        for c, i, d in k.find_n(v.co, 60 if only else 6):
            q = {n: x for n, x in begin.W[i].items() if not only or n in only}
            for n, x in q.items(): w[n] = w.get(n, 0) + x / (d + .01) ** 2
        if not w: w = {(only or ['Spine1'])[0]: 1}
        s = sum(w.values())
        for n, x in w.items():
            if x / s > .02:
                if n not in G: G[n] = o.vertex_groups.new(name=n)
                G[n].add([v.index], x / s, 'REPLACE')
    return o
CLOAK = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftShoulder', 'RightShoulder']


def done(tris=2500, tex=512, cage=.03, hide=None):
    """bake, then keep only what the game needs. hide='hood' (or 'gloves' or 'cloak'): the game hides the part of him under it (whole head for a hood, forearms and hands for gloves,
    ALL the rest including belt, legs and feet for a cloak), so only use it when the piece really replaces that part"""
    if hide:
        b = BODY; bm = bmesh.new(); bm.from_mesh(b.data); dl = bm.verts.layers.deform.active; vg = [g.name for g in b.vertex_groups]; r = {'hood': 'head', 'gloves': 'arms', 'cloak': 'robe'}[hide]
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if _in(r, v.co, {vg[i]: w for i, w in v[dl].items()})], context='VERTS'); bm.to_mesh(b.data); bm.free()
    begin.weld.hide_set(True); n = kit.NAME; kit.ZONE = 0; real = kit._preview; kit._preview = _sheet
    try: kit.finish(tris=tris, tex=tex, cage=cage)
    finally: kit._preview = real
    f = os.path.join(HERE, 'out', n + '.js'); s = open(f).read(); m = json.loads(s[s.index(n + '=') + len(n) + 1:].rstrip().rstrip(';'))
    for k in ('clips', 'inv'): m.pop(k, None)
    m['bones'] = [b[0] for b in m['bones']]; m.update({'hide': 1} if hide else {}); d = os.path.join(ROOT, '3d', 'models', 'gear'); os.makedirs(d, exist_ok=True); g = os.path.join(d, n + '.js')
    open(g, 'w').write('(window.MODELS=window.MODELS||{}).g_%s=%s;' % (n, json.dumps(m, separators=(',', ':')))); os.remove(f); print('GEAR', g, os.path.getsize(g) // 1024, 'KB')


def _sheet(hi, lo, nt, ti, hn, hg):
    """the piece on the hero: front, side, back, all of him"""
    kit._preview0(hi, _Frame(lo), nt, ti, hn, hg)
class _Frame:
    """looks like lo, but asks the camera to frame the whole hero"""
    def __init__(s, lo): s.lo = lo; s.bound_box = [(x, y, z) for x in (-.78, .78) for y in (-.45, .45) for z in (0, 2.15)]; s.matrix_world = Matrix()
kit._preview0 = kit._preview
