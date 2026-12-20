# Game export for the Blender Lamplighter. Run through lamplighter.py:
#   blender -b -P lamplighter.py -- <out_folder> game <unused> <rig_src.json>
# It adds open hands on the skeleton's finger bones, merges the body into one mesh, shrinks it to the
# skeleton's size, lowers the polygon count, bakes the colors into one picture, copies the bone weights
# from the old game body (same skeleton, same rest pose) and writes hero_body.json for make_hero_js.js.
import bpy, bmesh, math, json, os, base64, struct
import numpy as np
from mathutils import Vector

TRIS = 34000
TEX = 2048

# ---- open hands along the finger bones (the game curls them round the staff and the book)
for sd in ('Left', 'Right'):
    hv = [J(sd + 'Hand')]; he = []; hr = [.042]
    for f in ('Index', 'Middle', 'Ring', 'Pinky', 'Thumb'):
        pts = [J(sd + 'Hand' + f + str(k)) for k in (1, 2, 3)]
        pts.append(pts[2] + (pts[2] - pts[1]) * .9)
        prev = 0
        for j, q in enumerate(pts):
            hv.append(q); he.append((prev, len(hv) - 1)); prev = len(hv) - 1
            hr.append((.016 if f == 'Thumb' else .0145) - j * .0012 if j else (.022 if f == 'Thumb' else .019))
    skin('hand_' + sd, hv, he, hr, M['glove'])

# ---- one mesh: every visible part with its modifiers applied
bpy.ops.object.select_all(action='DESELECT')
keep = []
for o in bpy.data.objects:
    if o.type in ('MESH', 'CURVE') and not o.hide_render:
        mats = [s.material.name for s in o.material_slots if s.material]
        if any(n.startswith(('flame', 'core')) for n in mats):   # see-through flame shells stay out; the game draws its own flame
            continue
        keep.append(o)
for o in keep:
    o.hide_set(False); o.select_set(True)
bpy.context.view_layer.objects.active = keep[0]
bpy.ops.object.convert(target='MESH')
bpy.ops.object.join()
body = bpy.context.active_object; body.name = 'hero_body'
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in list(bpy.data.objects):
    if o != body: bpy.data.objects.remove(o, do_unlink=True)
me = body.data
me.transform(__import__('mathutils').Matrix.Scale(KS, 4))
print('merged faces', len(me.polygons))

# ---- fewer polygons
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
ratio = min(1., TRIS / max(1, len(me.polygons)))
dm = body.modifiers.new('dec', 'DECIMATE'); dm.ratio = ratio; dm.use_collapse_triangulate = True
bpy.ops.object.modifier_apply(modifier='dec')
bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
for p in me.polygons: p.use_smooth = True
for i, slot in enumerate(body.material_slots):
    if not slot.material:
        m = bpy.data.materials.new('plain%d' % i); m.use_nodes = True; slot.material = m
print('tris', len(me.polygons))

# ---- unwrap and bake the colors
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.004)
bpy.ops.object.mode_set(mode='OBJECT')
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
try:
    pr = bpy.context.preferences.addons['cycles'].preferences
    for t in ('OPTIX', 'CUDA'):
        try:
            pr.compute_device_type = t; pr.get_devices(); [setattr(d, 'use', True) for d in pr.devices]; scene.cycles.device = 'GPU'; break
        except Exception: pass
except Exception: pass
scene.cycles.samples = 4
# the game makes only bright, pale colors glow, so the eyes are baked a pale gold instead of deep orange
for mt in bpy.data.materials:
    if mt.name.startswith(('eye', 'ember')) and mt.use_nodes:
        for n in mt.node_tree.nodes:
            if n.type == 'EMISSION': n.inputs['Color'].default_value = (1, .86, .58, 1)
def bake(kind, **kw):
    img = bpy.data.images.new(kind, TEX, TEX, float_buffer=True)
    for slot in body.material_slots:
        if not slot.material or not slot.material.use_nodes: continue
        nt = slot.material.node_tree
        n = nt.nodes.get('BAKE') or nt.nodes.new('ShaderNodeTexImage'); n.name = 'BAKE'; n.image = img
        nt.nodes.active = n
    bpy.ops.object.bake(type=kind, margin=6, **kw)
    a = np.array(img.pixels[:], dtype=np.float32).reshape(TEX, TEX, 4)
    return a[..., :3]
body.select_set(True); bpy.context.view_layer.objects.active = body
col = bake('DIFFUSE', pass_filter={'COLOR'})
emi = bake('EMIT')
rgb = np.clip(col + np.clip(emi, 0, 1) * .9, 0, 1)
rgb = np.where(rgb <= .0031308, rgb * 12.92, 1.055 * np.power(rgb, 1 / 2.4) - .055)   # linear -> sRGB for the game
out = bpy.data.images.new('hero_map', TEX, TEX)
px = np.ones((TEX, TEX, 4), np.float32); px[..., :3] = rgb
out.pixels[:] = px.ravel()
out.filepath_raw = os.path.join(OUT, 'hero_map.jpg'); out.file_format = 'JPEG'
scene.render.image_settings.quality = 82
out.save_render(out.filepath_raw, scene=scene)

# ---- bone weights copied from the old game body (same skeleton, same rest pose)
src_me = bpy.data.meshes.new('src')
P = RIG['pos']; I = RIG['idx']
src_me.from_pydata([(P[i], -P[i + 2], P[i + 1]) for i in range(0, len(P), 3)], [], [tuple(I[i:i + 3]) for i in range(0, len(I), 3)])
src = bpy.data.objects.new('src', src_me); bpy.context.scene.collection.objects.link(src)
groups = [src.vertex_groups.new(name=n) for n in RIG['bones']]
for v in range(len(P) // 3):
    for k in range(4):
        w = RIG['jw'][v * 4 + k] / 255.
        if w > 0: groups[RIG['ji'][v * 4 + k]].add([v], w, 'ADD')
for n in RIG['bones']: body.vertex_groups.new(name=n)
dt = body.modifiers.new('dt', 'DATA_TRANSFER'); dt.object = src
dt.use_vert_data = True; dt.data_types_verts = {'VGROUP_WEIGHTS'}; dt.vert_mapping = 'POLYINTERP_NEAREST'
dt.layers_vgroup_select_src = 'ALL'; dt.layers_vgroup_select_dst = 'NAME'
bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); bpy.context.view_layer.objects.active = body
bpy.ops.object.modifier_apply(modifier='dt')

# ---- export: one game vertex per (vertex, uv) pair; three.js space is (x, z, -y)
me = body.data
me.calc_loop_triangles() if hasattr(me, 'calc_loop_triangles') else None
uvl = me.uv_layers.active.data
gi = {g.index: RIG['bones'].index(g.name) for g in body.vertex_groups}
key = {}; pos = []; nor = []; uv = []; ji = []; jw = []; idx = []
for tri in me.loop_triangles:
    for li in tri.loops:
        vi = me.loops[li].vertex_index; u, v = uvl[li].uv
        k = (vi, round(u, 5), round(v, 5))
        if k not in key:
            key[k] = len(pos)
            vv = me.vertices[vi]; c = vv.co; n = vv.normal
            pos.append((c.x, c.z, -c.y)); nor.append((n.x, n.z, -n.y)); uv.append((u, 1 - v))
            ws = sorted(((g.weight, gi[g.group]) for g in vv.groups if g.weight > 0), reverse=True)[:4]
            tot = sum(w for w, _ in ws) or 1
            q = [int(round(w / tot * 255)) for w, _ in ws]
            if q: q[0] += 255 - sum(q)
            ii = [b for _, b in ws]
            while len(q) < 4: q.append(0); ii.append(0)
            ji.append(ii); jw.append(q)
        idx.append(key[k])
print('game verts', len(pos), 'tris', len(idx) // 3)
assert len(pos) < 65536
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
data = dict(pos=b64(np.array(pos, np.float32)), nor=b64((np.array(nor, np.float32) * 32767).round().astype(np.int16)),
            uv=b64(np.array(uv, np.float32)), ji=b64(np.array(ji, np.uint8)), jw=b64(np.array(jw, np.uint8)),
            idx=b64(np.array(idx, np.uint16)),
            map='data:image/jpeg;base64,' + base64.b64encode(open(out.filepath_raw, 'rb').read()).decode())
json.dump(data, open(os.path.join(OUT, 'hero_body.json'), 'w'))
print('wrote hero_body.json')
