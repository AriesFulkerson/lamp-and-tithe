"""Sculpt, bake and pack kit for The Lamp and the Tithe. Every new model is a small script that imports this.

  (from the repo folder) "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P tools/blender/zN/my_model.py -- [draft]

Blender axes while you model: X right, Y back (the model FACES -Y), Z up, feet at z=0. Sizes are in metres-ish units.
Typical script:

  import sys; sys.path.insert(0, r'tools/blender')
  from kit import *
  start('hound', zone=3)
  wax  = mat('wax', (.75,.6,.35), (.45,.3,.14), scale=6, bump=.4)
  eye  = glow('eye', (1,.6,.2), 1)
  body = blob('body', [((0,0,.6),.3),((0,.4,.6),.25)], wax)
  sculpt(body, .03, 5)
  rig_custom([('Hips',None,(0,0,.6)), ('Head','Hips',(0,-.4,.8)) ...])
  bind(body, ['Hips','Head'])
  clip('Walking', 1.0, {'Head':[(0,(0,0,0)),(.5,(10,0,0)),(1,(0,0,0))]})
  finish(tris=6000, tex=1024)          # writes 3d/models/z3/hound.js and a picture tools/blender/out/hound_sheet.png
"""
import bpy, bmesh, math, random, json, os, sys, time, base64
import numpy as np
from mathutils import Vector, Matrix, Euler, Quaternion, noise as mnoise
V = Vector; pi = math.pi; TAU = 2 * pi
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
DRAFT = 'draft' in sys.argv
NAME = None; ZONE = 0; RIG = None; CLIPS = {}; PARTS = []
C3 = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1)))       # Blender -> three.js: (x, z, -y)


def start(name, zone=0, seed=7):
    """name becomes MODELS[name]; use names that are unique in the whole game"""
    global NAME, ZONE
    NAME, ZONE = name, zone; random.seed(seed); PARTS.clear(); CLIPS.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'
    try:
        pr = bpy.context.preferences.addons['cycles'].preferences
        for t in ('OPTIX', 'CUDA'):
            try:
                pr.compute_device_type = t; pr.get_devices()
                for d in pr.devices: d.use = True
                s.cycles.device = 'GPU'; break
            except Exception: pass
    except Exception: pass


# ------------------------------------------------------------------ materials
def _nt(name):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    m.node_tree.nodes.clear(); return m, m.node_tree
def _n(nt, t, **inp):
    n = nt.nodes.new(t)
    for k, v in inp.items(): n.inputs[k.replace('_', ' ')].default_value = v
    return n
def _mix(nt, fac, a, b, blend='MIX'):
    n = nt.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = blend
    ins = [i for i in n.inputs if i.enabled]                       # Factor, A, B of the color version
    for sock, val in zip(ins, (fac, a, b)):
        if hasattr(val, 'is_output'): nt.links.new(val, sock)
        else: sock.default_value = val if isinstance(val, (int, float)) else (*val[:3], 1)
    return [o for o in n.outputs if o.enabled][0]
def _ramp(nt, src, a, b, va=0., vb=1.):
    r = nt.nodes.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = a; r.inputs['From Max'].default_value = b
    r.inputs['To Min'].default_value = va; r.inputs['To Max'].default_value = vb; nt.links.new(src, r.inputs['Value']); return r.outputs['Result']


def mat(name, color, color2=None, scale=5, bump=.25, bumpscale=30, rough=.75, metal=False, edge=.35, dirt=.6, stretch=(1, 1, 1),
        fine=.3, dirtcolor=None, low=None, lowto=(0, .6)):
    """A painted-looking surface. color/color2 blend by noise; `edge` brightens worn edges, `dirt` darkens creases (0..1);
    metal=True paints fake shine (the game has no reflections); `low` is a color the surface fades to near the ground between heights lowto.
    stretch=(1,1,.15) makes vertical streaks. Colors are linear RGB, 0..1; the game is dark, so stay a bit brighter than feels natural."""
    m, nt = _nt(name); L = nt.links
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; L.new(tc.outputs['Object'], mp.inputs['Vector'])
    n1 = _n(nt, 'ShaderNodeTexNoise', Scale=scale, Detail=9, Roughness=.62); L.new(mp.outputs[0], n1.inputs['Vector'])
    n2 = _n(nt, 'ShaderNodeTexNoise', Scale=bumpscale, Detail=8, Roughness=.6); L.new(mp.outputs[0], n2.inputs['Vector'])
    col = _mix(nt, _ramp(nt, n1.outputs[0], .35, .65), color, color2 or tuple(c * .55 for c in color))
    if low:
        sp = nt.nodes.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0]); col = _mix(nt, _ramp(nt, sp.outputs['Z'], lowto[0], lowto[1], .9, 0.), col, low)
    col = _mix(nt, 1., col, _mix(nt, _ramp(nt, n2.outputs[0], .3, .7), (1 - fine,) * 3, (1 + fine * .6,) * 3), 'MULTIPLY')
    geo = nt.nodes.new('ShaderNodeNewGeometry'); sn = nt.nodes.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'], sn.inputs[0])
    if metal:                                                        # bands of light and dark that read as polished metal
        w = nt.nodes.new('ShaderNodeValToRGB'); e = w.color_ramp; e.elements[0].color = (.35, .35, .38, 1); e.elements[1].color = (1.25, 1.2, 1.1, 1)
        for p, c in ((.3, .6), (.48, .5), (.62, 1.5), (.75, .85)): e.elements.new(p).color = (c, c, c, 1)
        L.new(_ramp(nt, sn.outputs['Z'], -1, 1), w.inputs[0]); col = _mix(nt, 1., col, w.outputs[0], 'MULTIPLY')
    col = _mix(nt, 1., col, _mix(nt, _ramp(nt, sn.outputs['Z'], -1, 1), (.72, .72, .78), (1.12, 1.1, 1.05)), 'MULTIPLY')   # soft light from above
    ao = nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.samples = 8; ao.inputs['Distance'].default_value = .25
    dc = dirtcolor or tuple(c * .16 for c in (color2 or color))
    col = _mix(nt, _ramp(nt, ao.outputs['AO'], .15, .85, dirt, 0.), col, dc)
    pt = _ramp(nt, geo.outputs['Pointiness'], .51, .6, 0., edge)
    col = _mix(nt, pt, col, tuple(min(1, c * 1.9 + .08) for c in color))
    b = nt.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = rough; L.new(col, b.inputs['Base Color'])
    if bump:
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02; L.new(n2.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    o = nt.nodes.new('ShaderNodeOutputMaterial'); L.new(b.outputs[0], o.inputs[0]); m['_c'] = '%s|%d' % (col.node.name, list(col.node.outputs).index(col)); m['_n'] = b.name; return m


def glow(name, color, strength=1., base=None):
    """Part that shines by itself in the game (eyes, embers, molten cracks). strength up to ~1.5"""
    m, nt = _nt(name); r = nt.nodes.new('ShaderNodeRGB'); r.outputs[0].default_value = (*[min(1, c) for c in (base or color)], 1)
    e = _n(nt, 'ShaderNodeEmission', Color=(*color, 1), Strength=strength); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0])
    m['_c'] = r.name + '|0'; m['_g'] = [float(c * strength) for c in color]; return m


# ------------------------------------------------------------------ shapes (all return objects, remembered as parts of the model)
def add(name, mesh, m=None, smooth=True):
    o = bpy.data.objects.new(name, mesh); bpy.context.scene.collection.objects.link(o)
    if m: mesh.materials.append(m)
    for p in mesh.polygons: p.use_smooth = smooth
    PARTS.append(o); return o
def from_data(name, verts, faces, m=None, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.validate(); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return add(name, me, m, smooth)
def _only(o):
    bpy.ops.object.select_all(action='DESELECT'); o.hide_set(False); o.select_set(True); bpy.context.view_layer.objects.active = o
def modify(o, kind, **kw):
    """add a modifier and apply it at once: modify(o,'BEVEL',width=.02,segments=3)"""
    _only(o); md = o.modifiers.new('m', kind)
    for k, v in kw.items(): setattr(md, k, v)
    bpy.ops.object.modifier_apply(modifier=md.name); return o
def bake_xf(o):
    o.data.transform(o.matrix_basis); o.matrix_basis = Matrix(); return o
def place(o, loc=(0, 0, 0), rot=(0, 0, 0), scale=1):
    """move, turn (degrees) and scale a part about the origin, and apply it"""
    s = (scale,) * 3 if isinstance(scale, (int, float)) else scale
    o.data.transform(Matrix.LocRotScale(V(loc), Euler([math.radians(a) for a in rot]), V(s))); o.data.update(); return o
def copy(o, name=None):
    q = o.copy(); q.data = o.data.copy(); bpy.context.scene.collection.objects.link(q); PARTS.append(q)
    if name: q.name = name
    return q
def mirror(o, name=None):
    """a copy on the other side (x -> -x). Bind the copy to the other side's bones."""
    q = copy(o, name); q.data.transform(Matrix.Scale(-1, 4, (1, 0, 0))); q.data.flip_normals(); return q
def drop(o):
    PARTS[:] = [p for p in PARTS if p is not o and p != o]; bpy.data.objects.remove(o, do_unlink=True)
def join(objs, name=None):
    gone = set(o.name for o in objs[1:]); PARTS[:] = [p for p in PARTS if p.name not in gone]
    _only(objs[0])
    for o in objs[1:]: o.hide_set(False); o.select_set(True)
    bpy.ops.object.join()
    if name: objs[0].name = name
    return objs[0]
def fuse(objs, voxel=.02, name=None, smooth=6):
    """melt several parts into ONE continuous organic surface (they must overlap). Keeps the first part's material.
    This is the key to not looking like stuck-together pieces."""
    if not isinstance(objs, (list, tuple)): objs = [objs]
    m0 = objs[0].data.materials[0] if objs[0].data.materials else None
    o = join(objs, name) if len(objs) > 1 else objs[0]
    modify(o, 'REMESH', mode='VOXEL', voxel_size=voxel, use_smooth_shade=True)
    if smooth: modify(o, 'SMOOTH', factor=.5, iterations=smooth)
    o.data.materials.clear()
    if m0: o.data.materials.append(m0)
    for p in o.data.polygons: p.material_index = 0; p.use_smooth = True
    return o
def blob(name, balls, m=None, voxel=.02, smooth=8):
    """organic mass from overlapping balls [((x,y,z), r or (rx,ry,rz)), ...]"""
    return fuse([ball(name, r, c, m, 3) for c, r in balls], voxel, name, smooth)
def catmull(pts, n=8):
    P = [V(p) for p in pts]; P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]; out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for k in range(n): t = k / n; out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [P[-2]]
def tube(name, pts, radii, m=None, sides=14, n=8, flat=1., cap=True, twist=0):
    """smooth limb, horn, rope or root through points. radii: one number or one per point; flat<1 squashes it (tail, ribbon)"""
    if isinstance(radii, (int, float)): radii = [radii] * len(pts)
    C = catmull(pts, n); R = [v.x for v in catmull([(r, 0, 0) for r in radii], n)]
    if cap:                                                         # rounded ends, so limbs melt cleanly into a body
        a, b = (C[0] - C[1]).normalized(), (C[-1] - C[-2]).normalized(); r0, r1 = max(R[0], .001), max(R[-1], .001); q = [(.35, .94), (.7, .71), (.95, .3)]
        C = [C[0] + a * r0 * d for d, _ in q[::-1]] + C + [C[-1] + b * r1 * d for d, _ in q]; R = [r0 * k for _, k in q[::-1]] + R + [r1 * k for _, k in q]
    vs = []; fs = []; up = V((0, 0, 1)); t0 = (C[1] - C[0]).normalized()
    s = t0.cross(up); s = s.normalized() if s.length > .1 else V((1, 0, 0))
    for i, c in enumerate(C):
        t = (C[min(i + 1, len(C) - 1)] - C[max(i - 1, 0)]).normalized(); s = (s - t * s.dot(t)).normalized(); b = t.cross(s); a0 = twist * i / len(C)
        for k in range(sides): a = TAU * k / sides + a0; vs.append(c + (s * math.cos(a) + b * math.sin(a) * flat) * max(R[i], .0005))
    for i in range(len(C) - 1):
        for k in range(sides): k2 = (k + 1) % sides; fs.append((i * sides + k, i * sides + k2, (i + 1) * sides + k2, (i + 1) * sides + k))
    if cap: fs += [tuple(range(sides))[::-1], tuple(range((len(C) - 1) * sides, len(C) * sides))]
    return from_data(name, vs, fs, m)
def lathe(name, prof, m=None, sides=64, fn=None, gap=0., thick=0.):
    """spin a profile [(z, r), ...] about Z. fn(r, z, angle, s 0..1 along the profile) -> (r, z) adds folds, ragged hems and so on.
    angle 0 is the FRONT (-Y). gap = opening at the front, in radians. thick makes cloth or a pot wall."""
    P = catmull([(z, r, 0) for z, r in prof], 6); vs = []; fs = []; n = sides + (1 if gap else 0); N = len(P)
    for i, p in enumerate(P):
        for k in range(n):
            a = gap / 2 + (TAU - gap) * k / sides; r, z = max(p.y, .0005), p.x
            if fn: r, z = fn(r, z, a, i / (N - 1))
            vs.append((math.sin(a) * r, -math.cos(a) * r, z))
    for i in range(N - 1):
        for k in range(sides): k2 = k + 1 if gap else (k + 1) % sides; fs.append((i * n + k, i * n + k2, (i + 1) * n + k2, (i + 1) * n + k))
    o = from_data(name, vs, fs, m); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0008); bm.to_mesh(o.data); bm.free()
    if thick: modify(o, 'SOLIDIFY', thickness=thick, offset=0)
    return o
def folds(depth=.06, n=11, ragged=.05, seed=0, start=.25):
    """fn for lathe: cloth folds that deepen toward the profile's end (put the hem LAST in prof), with a torn hem"""
    r_ = random.Random(seed); ph = [r_.random() * TAU for _ in range(4)]
    def f(r, z, a, s):
        q = max(0, (s - start) / (1 - start)); w = math.sin(a * n + ph[0] + math.sin(a * 3 + ph[1]) * 1.3) * .6 + math.sin(a * (n // 2 + 1) + ph[2]) * .4
        tear = (abs(math.sin(a * 9 + ph[3])) + .6 * abs(math.sin(a * 23 + ph[1]))) * ragged * max(0, (s - .85) / .15)
        return r * (1 + w * depth * q * 3), z + tear
    return f
def box(name, size, loc=(0, 0, 0), m=None, bevel=.02, rot=(0, 0, 0), segs=2):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.to_mesh(me); bm.free(); me.transform(Matrix.Diagonal((*size, 1))); o = add(name, me, m)
    if bevel: modify(o, 'BEVEL', width=bevel, segments=segs, limit_method='NONE')
    return place(o, loc, rot)
def cyl(name, r1, r2, h, loc=(0, 0, 0), m=None, rot=(0, 0, 0), sides=32, bevel=.01):
    """r1 bottom, r2 top, centred on loc"""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=sides, radius1=r1, radius2=max(r2, .0001), depth=h); bm.to_mesh(me); bm.free(); o = add(name, me, m)
    if bevel: modify(o, 'BEVEL', width=bevel, segments=2, limit_method='ANGLE')
    return place(o, loc, rot)
def ball(name, r, loc=(0, 0, 0), m=None, sub=4):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); bm.to_mesh(me); bm.free()
    me.transform(Matrix.LocRotScale(V(loc), None, V((r,) * 3 if isinstance(r, (int, float)) else r))); return add(name, me, m)
def rock(name, size, loc=(0, 0, 0), m=None, seed=0, rough=.25):
    o = ball(name, 1, (0, 0, 0), m, 4); off = V((seed * 13.7, seed * 3.1, 5))
    for v in o.data.vertices: v.co *= 1 + rough * (mnoise.noise(v.co * 1.3 + off) + .5 * mnoise.noise(v.co * 3 + off))
    modify(o, 'DECIMATE', ratio=.35); s = (size,) * 3 if isinstance(size, (int, float)) else size
    return place(o, loc, (0, 0, seed * 77), s)
def torus(name, R, r, loc=(0, 0, 0), m=None, rot=(0, 0, 0), sides=36, tsides=12):
    vs = []; fs = []
    for i in range(sides):
        a = TAU * i / sides
        for k in range(tsides): b = TAU * k / tsides; q = R + r * math.cos(b); vs.append((math.cos(a) * q, math.sin(a) * q, r * math.sin(b)))
    for i in range(sides):
        for k in range(tsides): i2, k2 = (i + 1) % sides, (k + 1) % tsides; fs.append((i * tsides + k, i2 * tsides + k, i2 * tsides + k2, i * tsides + k2))
    return place(from_data(name, vs, fs, m), loc, rot)
def chain(name, pts, m=None, link=.05, thick=.012):
    """real chain links along a path"""
    C = catmull(pts, 24); L = [0.]
    for a, b in zip(C, C[1:]): L.append(L[-1] + (b - a).length)
    ob = []; step = link * 1.2; n = max(1, int(L[-1] / step))
    for k in range(n + 1):
        d = min(k * step, L[-1] - 1e-6); i = max(j for j in range(len(L) - 1) if L[j] <= d); a = C[i].lerp(C[i + 1], (d - L[i]) / max(L[i + 1] - L[i], 1e-9)); t = (C[i + 1] - C[i]).normalized()
        q = torus(name, link * .5, thick, m=m, sides=14, tsides=7)
        q.data.transform(Matrix.Translation(a) @ t.to_track_quat('X', 'Z').to_matrix().to_4x4() @ Matrix.Rotation(pi / 2 * (k % 2), 4, 'X') @ Matrix.Diagonal((1.45, .85, 1, 1))); ob.append(q)
    return join(ob, name) if len(ob) > 1 else ob[0]
def drips(name, spots, m, length=(.08, .25), r=.02, seed=1):
    """wax or slime runs hanging from points [(x,y,z), ...]: thin neck, fat bead at the end"""
    rr = random.Random(seed); ob = []
    for p in spots:
        L = rr.uniform(*length); q = r * rr.uniform(.7, 1.3); p = V(p)
        ob.append(tube(name, [p + V((0, 0, q)), p - V((0, 0, L * .4)), p - V((0, 0, L * .8)), p - V((0, 0, L))], [q * 1.3, q * .7, q * 1.05, q * .35], m, 10, 5))
    return join(ob, name) if len(ob) > 1 else ob[0]


# ------------------------------------------------------------------ sculpting
def dense(o, voxel=.015):
    """even, dense points for sculpting (this fuses the part)"""
    return fuse([o], voxel, smooth=0)
def sculpt(o, amount=.02, scale=4, kind='noise', seed=0, mask=None, stretch=(1, 1, 1)):
    """push the surface along its normals. kind: noise (lumps), ridged (wrinkles, cracks, bark), cells (scales, hammered metal). mask(co)->0..1"""
    me = o.data; off = V((seed * 7.3, seed * 1.9, seed * 4.1)); st = V(stretch); nn = [v.normal.copy() for v in me.vertices]
    for v, n in zip(me.vertices, nn):
        p = V((v.co.x * st.x, v.co.y * st.y, v.co.z * st.z)) * scale + off
        if kind == 'ridged': q = 1 - 2 * abs(mnoise.noise(p)) + .4 * (1 - 2 * abs(mnoise.noise(p * 2.3))) - .7
        elif kind == 'cells': d = mnoise.voronoi(p)[0]; q = min(1, (d[1] - d[0]) * 2.2) - .6
        else: q = mnoise.noise(p) + .5 * mnoise.noise(p * 2.1) + .25 * mnoise.noise(p * 4.3)
        v.co += n * (q * amount * (mask(v.co) if mask else 1))
    me.update(); return o
def shape(o, fn):
    """move every point: fn(co) -> new co"""
    for v in o.data.vertices: v.co = V(fn(v.co.copy()))
    o.data.update(); return o
def dent(o, at, r, depth, power=2):
    """push in (depth>0: eye sockets, mouths) or pull out (depth<0: brows, cheeks) around a point"""
    at = V(at); nn = [v.normal.copy() for v in o.data.vertices]
    for v, n in zip(o.data.vertices, nn):
        d = (v.co - at).length / r
        if d < 1: v.co -= n * depth * (1 - d ** power) ** 2
    o.data.update(); return o
def cut(o, cutter, keep_cutter=False):
    _only(o); md = o.modifiers.new('b', 'BOOLEAN'); md.object = cutter; md.operation = 'DIFFERENCE'; md.solver = 'EXACT'; bpy.ops.object.modifier_apply(modifier=md.name)
    if not keep_cutter: drop(cutter)
    return o
def paint(o, m, fn):
    """give the faces for which fn(center, normal) is true another material (blood on the hem, gold trim, glowing cracks)"""
    if m.name not in [x.name for x in o.data.materials if x]: o.data.materials.append(m)
    i = [x.name if x else '' for x in o.data.materials].index(m.name)
    for p in o.data.polygons:
        if fn(p.center, p.normal): p.material_index = i
    return o


# ------------------------------------------------------------------ skeleton, weights, motions
class Rig: pass
def rig_human(src='organist', height=None, stretch=None):
    """Stand on a skeleton that already has pro motions. src: organist (tall slim boss), bellringer (huge broad boss), cantor (short legs, robed boss), kiln, abbot, snuffer (these two are lopsided): all have (Walking Running Slam Charge Roar Cast Kneel Hit),
    husk (Walking Running Punch_Forward_with_Both_Fists Hit), knight (Walking Running Punch_...), thief (Running only).
    It rests in an A-pose: model AROUND joint('LeftArm') and friends. LeftArm is at +X.
    stretch={'LeftUpLeg':1.3,...} lengthens a bone (the offset of its children). height rescales the whole skeleton (head joint near height)."""
    global RIG
    d = json.load(open(os.path.join(HERE, 'rigs', src + '.json'))); R = Rig(); R.src = d; R.names = [b[0] for b in d['bones']]; R.par = [b[1] for b in d['bones']]
    inv = np.array(d['inv']).reshape(-1, 4, 4).transpose(0, 2, 1); G = [Matrix(np.linalg.inv(m).tolist()) for m in inv]
    R.loc = [(G[p].inverted() @ g) if p >= 0 else g for g, p in zip(G, R.par)]
    for i, p in enumerate(R.par):
        k = (stretch or {}).get(R.names[p]) if p >= 0 else None
        if k: R.loc[i].translation *= k
    R.k = 1; _pose(R)
    if height:
        R.k = height / max(g.translation.y for g in R.G) * .93
        for m in R.loc: m.translation *= R.k
        _pose(R)
    R.kind = 'human'; RIG = R; fing = ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb')
    print('RIG', src, {n: [round(c, 3) for c in joint(n)] for n in R.names if not any(f in n for f in fing)}); return R
def _pose(R):
    """rest places; any scale in the source is folded away so moves and turns alone rebuild them"""
    for i, l in enumerate(R.loc): R.loc[i] = Matrix.Translation(l.translation) @ l.to_quaternion().to_matrix().to_4x4()
    R.G = []
    for l, p in zip(R.loc, R.par): R.G.append(R.G[p] @ l if p >= 0 else l.copy())
def rig_custom(bones):
    """[(name, parent or None, (x,y,z) joint in Blender space), ...] parents first. Call the first bone 'Hips'.
    All rest turns are zero, so clip() turns are about the model's own axes."""
    global RIG
    R = Rig(); R.src = None; R.names = [b[0] for b in bones]; R.par = [R.names.index(b[1]) if b[1] else -1 for b in bones]; R.k = 1; P = [C3 @ V(b[2]) for b in bones]
    R.loc = [Matrix.Translation(p - (P[q] if q >= 0 else V())) for p, q in zip(P, R.par)]; _pose(R); R.kind = 'custom'; RIG = R; return R
def bone_add(name, parent, at):
    """extra bone on any skeleton (jaw, cape, tail, hat, weapon). Animate it with clip_add"""
    R = RIG; p = R.names.index(parent); g = Matrix.Translation(C3 @ V(at)); R.names.append(name); R.par.append(p); R.loc.append(R.G[p].inverted() @ g); _pose(R)
def joint(n):
    """a joint's place in Blender space, to model around"""
    t = RIG.G[RIG.names.index(n)].translation; return V((t.x, -t.z, t.y))
def bind(o, bones, soft=4.):
    """follow these bones, each point mostly the nearest one. One name = stiff. Give only bones this part should follow
    (a hat: 'Head'; a sleeve: ['LeftArm','LeftForeArm'])."""
    R = RIG; bones = [bones] if isinstance(bones, str) else list(bones); P = np.array([v.co[:] for v in o.data.vertices]); D = []
    for b in bones:
        i = R.names.index(b); a = np.array(joint(b)[:]); kids = [np.array(joint(R.names[q])[:]) for q, p in enumerate(R.par) if p == i]
        if not kids: kids = [a + (a - np.array(joint(R.names[R.par[i]])[:])) * .5] if R.par[i] >= 0 else [a]
        best = None
        for e in kids:
            ab = e - a; t = np.clip(((P - a) @ ab) / max(ab @ ab, 1e-9), 0, 1); d = np.linalg.norm(P - a - t[:, None] * ab, axis=1); best = d if best is None else np.minimum(best, d)
        D.append(best)
    W = 1 / (np.array(D) + 1e-3) ** soft; W /= W.sum(0); o.vertex_groups.clear()
    for b, w in zip(bones, W):
        g = o.vertex_groups.new(name=b)
        for i in np.nonzero(w > .02)[0]: g.add([int(i)], float(w[i]), 'REPLACE')
    return o
def _track(i, keys, T):
    R = RIG
    def ev(t):
        if t <= keys[0][0]: return V(keys[0][1])
        for (a, x), (b, y) in zip(keys, keys[1:]):
            if t <= b: q = (t - a) / max(b - a, 1e-6); q = q * q * (3 - 2 * q); return V(x).lerp(V(y), q)
        return V(keys[-1][1])
    if i is None: return [ev(t) for t in T]
    rest = R.loc[i].to_quaternion(); pg = R.G[R.par[i]].to_quaternion() if R.par[i] >= 0 else Quaternion(); q16 = []; prev = None
    for t in T:
        q = Euler([math.radians(a) for a in ev(t)]).to_quaternion(); q = Quaternion((q.w, q.x, q.z, -q.y))       # to three.js axes
        q = pg.inverted() @ q @ pg @ rest
        if prev and prev.dot(q) < 0: q.negate()
        prev = q.copy(); q16 += [max(-32767, min(32767, round(c * 32767))) for c in (q.x, q.y, q.z, q.w)]
    return [i, base64.b64encode(np.array(q16, np.int16).tobytes()).decode()]
def clip(name, length, turns, move=None):
    """A motion. turns={bone:[(time,(x,y,z) degrees), ...]} about the model's axes: +x nods down/forward (toward -Y), +y rolls, +z turns to its left;
    keys are eased. move=[(time,(x,y,z)), ...] shifts the Hips in Blender units. First and last key equal = a clean loop.
    Names the game plays: Walking Running Punch Hit; bosses need Walking Cast Kneel Slam Charge Roar (Kneel goes down and stays down)."""
    R = RIG; n = max(2, int(length * 15) + 1); T = [round(length * i / (n - 1), 4) for i in range(n)]
    tr = [_track(R.names.index(b), keys, T) for b, keys in turns.items()]
    if move:
        h = R.loc[0].translation; vv = []
        for v in _track(None, move, T): m = C3 @ v; vv += [round(h.x + m.x, 4), round(h.y + m.y, 4), round(h.z + m.z, 4)]
        tr.append([0, vv])
    CLIPS[name] = {'t': T, 'tr': tr}
def clip_add(name, turns):
    """tracks for extra bones (bone_add) inside a motion a human rig already has. Times run 0..1 of that motion's length"""
    T = RIG.src['clips'][name]['t']; L = T[-1]
    CLIPS.setdefault('+' + name, []).extend(_track(RIG.names.index(b), [(t * L, r) for t, r in k], T) for b, k in turns.items())


# ------------------------------------------------------------------ bake and pack
class _Lock:                                   # one bake or render at a time on the graphics card, across all the scripts running
    p = os.path.join(HERE, 'out', '.gpu')
    def __enter__(s):
        os.makedirs(os.path.dirname(s.p), exist_ok=True)
        while True:
            try: s.f = os.open(s.p, os.O_CREAT | os.O_EXCL); return
            except (FileExistsError, PermissionError):
                try:
                    if time.time() - os.path.getmtime(s.p) > 420: os.remove(s.p)
                except OSError: pass
                time.sleep(1.5)
    def __exit__(s, *a):
        os.close(s.f)
        try: os.remove(s.p)
        except OSError: pass
def _mats(o): return {s.material.name: s.material for s in o.material_slots if s.material}.values()
def _outn(nt): return next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
def _emit_mode(o, what):
    for m in _mats(o):
        nt = m.node_tree; e = nt.nodes.get('_E')
        if not e: e = nt.nodes.new('ShaderNodeEmission'); e.name = '_E'
        nt.links.new(e.outputs[0], _outn(nt).inputs[0])
        for l in list(e.inputs['Color'].links): nt.links.remove(l)
        if what == 'color': nd, sk = m['_c'].split('|'); nt.links.new(nt.nodes[nd].outputs[int(sk)], e.inputs['Color'])
        else: g = m.get('_g'); e.inputs['Color'].default_value = (*(list(g) if g else (0, 0, 0)), 1)
        e.inputs['Strength'].default_value = 1
def _surf_mode(o):
    for m in _mats(o):
        nt = m.node_tree; b = nt.nodes.get(m['_n']) if '_n' in m else nt.nodes.get('_B')
        if not b: b = nt.nodes.new('ShaderNodeBsdfDiffuse'); b.name = '_B'
        nt.links.new(b.outputs[0], _outn(nt).inputs[0])
def _srgb(a): a = np.clip(a, 0, 1); return np.where(a <= .0031308, a * 12.92, 1.055 * np.power(a, 1 / 2.4) - .055)
def _jpg(a, tag, q, size=None):
    n = a.shape[0]
    if size and size < n and n % size == 0: k = n // size; a = a.reshape(size, k, size, k, 3).mean((1, 3)); n = size
    im = bpy.data.images.new(tag, n, n); px = np.ones((n, n, 4), np.float32); px[..., :3] = a; im.pixels[:] = px.ravel()
    f = os.path.join(HERE, 'out', '%s_%s.jpg' % (NAME, tag)); im.filepath_raw = f; im.file_format = 'JPEG'; im.save(filepath=f, quality=q)
    return f, 'data:image/jpeg;base64,' + base64.b64encode(open(f, 'rb').read()).decode()


def finish(tris=6000, tex=1024, cage=.03, nmap=True, margin=8, preview=True):
    """Join the parts, make the light game mesh, bake color, dents and glow from the full sculpt onto it, and write 3d/models/z<zone>/<name>.js"""
    if DRAFT: tex = min(tex, 512)
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); parts = list(PARTS)
    for o in parts:
        bake_xf(o)
        if not o.data.materials: print('WARNING no material on', o.name)
    if RIG:
        for o in parts:
            if not o.vertex_groups: print('WARNING', o.name, 'is not bound; it will follow', RIG.names[0]); bind(o, RIG.names[0])
    hi = join(parts, 'high') if len(parts) > 1 else parts[0]; lo = hi.copy(); lo.data = hi.data.copy(); lo.name = 'low'; bpy.context.scene.collection.objects.link(lo)
    modify(lo, 'TRIANGULATE'); n0 = len(lo.data.polygons)
    if n0 > tris: modify(lo, 'DECIMATE', ratio=tris / n0, use_collapse_triangulate=True)
    bm = bmesh.new(); bm.from_mesh(lo.data); bmesh.ops.dissolve_degenerate(bm, dist=1e-5, edges=bm.edges); bmesh.ops.triangulate(bm, faces=bm.faces)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(lo.data); bm.free()
    for p in lo.data.polygons: p.use_smooth = True
    _only(lo); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=.003); bpy.ops.object.mode_set(mode='OBJECT')
    lo.data.materials.clear(); bmt, nt = _nt('bake'); o_ = nt.nodes.new('ShaderNodeOutputMaterial'); d = nt.nodes.new('ShaderNodeBsdfDiffuse'); nt.links.new(d.outputs[0], o_.inputs[0])
    ti = nt.nodes.new('ShaderNodeTexImage'); nt.nodes.active = ti; lo.data.materials.append(bmt)
    for p in lo.data.polygons: p.material_index = 0
    sc = bpy.context.scene; size = max(hi.dimensions); hasglow = any(m.get('_g') for m in _mats(hi))
    def bake(kind, samples):
        im = bpy.data.images.new(kind, tex, tex, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; ti.image = im; sc.cycles.samples = samples; sc.cycles.use_denoising = False
        bpy.ops.object.select_all(action='DESELECT'); hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active = lo
        bpy.ops.object.bake(type=kind, use_selected_to_active=True, cage_extrusion=cage * size / 2, max_ray_distance=cage * size, margin=margin)
        return np.array(im.pixels[:], np.float32).reshape(tex, tex, 4)[..., :3]
    with _Lock():
        _emit_mode(hi, 'color'); col = bake('EMIT', 8 if DRAFT else 24); glo = nm = None
        if hasglow: _emit_mode(hi, 'glow'); glo = bake('EMIT', 4)
        if nmap: _surf_mode(hi); nm = bake('NORMAL', 2 if DRAFT else 6)
    m = {}; _, m['map'] = _jpg(_srgb(col), 'map', 84)
    if nm is not None: _, m['nmap'] = _jpg(np.clip(nm, 0, 1), 'nmap', 82)
    if glo is not None: _, m['emap'] = _jpg(_srgb(np.clip(col, 0, 1) * .025 + glo), 'emap', 80, tex // 2)
    # points: one per (vertex, uv)
    me = lo.data; me.calc_loop_triangles(); uvl = me.uv_layers.active.data; key = {}; pos = []; nor = []; uv = []; ji = []; jw = []; idx = []; vg = [g.name for g in lo.vertex_groups]
    for t in me.loop_triangles:
        for li in t.loops:
            vi = me.loops[li].vertex_index; u, v = uvl[li].uv; k = (vi, round(u, 5), round(v, 5))
            if k not in key:
                key[k] = len(pos); vv = me.vertices[vi]; c, n = vv.co, vv.normal; pos.append((c.x, c.z, -c.y)); nor.append((n.x, n.z, -n.y)); uv.append((u, 1 - v))
                if RIG:
                    ws = sorted(((g.weight, RIG.names.index(vg[g.group])) for g in vv.groups if g.weight > .01), reverse=True)[:4] or [(1, 0)]
                    s = sum(w for w, _ in ws); q = [int(round(w / s * 255)) for w, _ in ws]; q[0] += 255 - sum(q); ii = [b for _, b in ws]
                    q += [0] * (4 - len(q)); ii += [0] * (4 - len(ii)); ji.append(ii); jw.append(q)
            idx.append(key[k])
    assert len(pos) < 65536, 'too many points'
    e = lambda a, t: base64.b64encode(np.array(a, t).tobytes()).decode()
    if RIG:
        R = RIG; m.update(pos=e(pos, np.float32), nor=e(np.clip(np.round(np.array(nor) * 32767), -32767, 32767), np.int16), uv=e(uv, np.float32), ji=e(ji, np.uint8), jw=e(jw, np.uint8), idx=e(idx, np.uint16)); bo = []
        for n, p, l in zip(R.names, R.par, R.loc): q = l.to_quaternion(); bo.append([n, p, [round(c, 5) for c in l.translation], [round(c, 6) for c in (q.x, q.y, q.z, q.w)]])
        m['bones'] = bo; m['inv'] = e([[g.inverted()[r][c] for c in range(4) for r in range(4)] for g in R.G], np.float32); cl = {}
        if R.src:
            for k, c in R.src['clips'].items(): cl[k] = {'t': c['t'], 'tr': [[b, [round(x * R.k, 4) for x in v]] if isinstance(v, list) else [b, v] for b, v in c['tr']] + CLIPS.get('+' + k, [])}
        cl.update({k: c for k, c in CLIPS.items() if not k.startswith('+')}); m['clips'] = cl
    else:
        P = np.array(pos); a, b = P.min(0), P.max(0); m['size'] = [round(float(x), 4) for x in b - a]; P = (P - (a + b) / 2) / (b - a).max()
        m.update(pos=e(P, np.float32), nor=e(nor, np.float32), uv=e(uv, np.float32), idx=e(idx, np.uint16))
    d = os.path.join(ROOT, '3d', 'models', 'z%d' % ZONE) if ZONE else os.path.join(HERE, 'out'); os.makedirs(d, exist_ok=True); f = os.path.join(d, NAME + '.js')
    open(f, 'w').write('(window.MODELS=window.MODELS||{}).%s=%s;' % (NAME, json.dumps(m, separators=(',', ':'))))
    print('PACKED', f, os.path.getsize(f) // 1024, 'KB,', len(idx) // 3, 'triangles,', len(pos), 'points, sculpt had', n0)
    if preview: _preview(hi, lo, nt, ti, nm is not None, glo is not None)


def _preview(hi, lo, nt, ti, hn, hg):
    """three views of the GAME mesh with its baked pictures, lit a bit like the game"""
    sc = bpy.context.scene; hi.hide_render = True; out = os.path.join(HERE, 'out'); pic = lambda t: bpy.data.images.load(os.path.join(out, NAME + '_' + t + '.jpg'))
    b = nt.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value = .8; ti.image = pic('map'); nt.links.new(ti.outputs[0], b.inputs['Base Color'])
    if hn:
        t2 = nt.nodes.new('ShaderNodeTexImage'); t2.image = pic('nmap'); t2.image.colorspace_settings.name = 'Non-Color'; nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t2.outputs[0], nm.inputs['Color']); nt.links.new(nm.outputs[0], b.inputs['Normal'])
    if hg: t3 = nt.nodes.new('ShaderNodeTexImage'); t3.image = pic('emap'); nt.links.new(t3.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.6
    nt.links.new(b.outputs[0], _outn(nt).inputs[0])
    w = bpy.data.worlds.new('w'); sc.world = w
    try: w.use_nodes = True
    except Exception: pass
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.16, .14, .22, 1); bg.inputs[1].default_value = 1.
    B = [lo.matrix_world @ V(c) for c in lo.bound_box]; mn = V([min(v[i] for v in B) for i in range(3)]); mx = V([max(v[i] for v in B) for i in range(3)]); c = (mn + mx) / 2; s = (mx - mn).length
    def light(loc, e, col, r):
        L = bpy.data.lights.new('l', 'AREA'); L.energy = e * s * s; L.color = col; L.size = r * s; o = bpy.data.objects.new('l', L); sc.collection.objects.link(o); o.location = c + V(loc) * s; o.rotation_euler = (c - o.location).to_track_quat('-Z', 'Y').to_euler()
    light((-.9, -1.3, 1.2), 70, (1, .82, .6), .5); light((1.3, .9, .9), 45, (.55, .65, 1), .6); light((1.2, -1.2, .1), 18, (1, .7, .5), 1)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = s * 1.02
    sc.render.resolution_x = sc.render.resolution_y = 560 if DRAFT else 760; sc.cycles.samples = 24 if DRAFT else 48; sc.cycles.use_denoising = True; sc.view_settings.view_transform = 'Standard'; ims = []
    with _Lock():
        for tag, dr in (('front', (-.35, -1, .3)), ('side', (1, -.25, .2)), ('back', (.45, 1, .35))):
            cam.location = c + V(dr).normalized() * s * 3; cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler(); f = os.path.join(out, '%s_%s.png' % (NAME, tag)); sc.render.filepath = f; bpy.ops.render.render(write_still=True); ims.append(f)
    A = []
    for f in ims: im = bpy.data.images.load(f); A.append(np.array(im.pixels[:], np.float32).reshape(im.size[1], im.size[0], 4)); os.remove(f)
    S = np.concatenate(A, 1); im = bpy.data.images.new('sheet', S.shape[1], S.shape[0]); im.pixels[:] = S.ravel(); im.filepath_raw = os.path.join(out, NAME + '_sheet.png'); im.file_format = 'PNG'; im.save(); print('SHEET', im.filepath_raw)
