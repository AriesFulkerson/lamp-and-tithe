# The Lamplighter, modeled in Blender from a script.
# Run:  blender -b -P lamplighter.py -- <out_folder> [full|head|both] [samples]
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else os.path.dirname(os.path.abspath(__file__))
SHOTS = argv[1] if len(argv) > 1 else 'both'
SAMPLES = int(argv[2]) if len(argv) > 2 else 96
random.seed(7)
GAME = SHOTS == 'game'   # build the body on the game's skeleton (arms out in its rest pose), no staff/book/stage, then hero_game.py exports it
if GAME:
    import json
    RIG = json.load(open(argv[3] if len(argv) > 3 else os.path.join(OUT, 'rig_src.json')))
    KS = 1.262 / 1.35                       # the game skeleton's shoulders are lower than this sculpt's: everything is shrunk by KS at export
    def J(n): x, y, z = RIG['joints'][n]; return Vector((x, -z, y)) / KS

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
col = scene.collection
V = Vector

# ------------------------------------------------------------------ materials
def nodes_mat(name):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    return m, m.node_tree, m.node_tree.nodes['Principled BSDF']

def setin(b, key, val):
    if key in b.inputs: b.inputs[key].default_value = val

def bump(nt, b, scale=80, strength=.2, kind='noise', detail=8):
    if kind == 'noise':
        tx = nt.nodes.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value = scale; tx.inputs['Detail'].default_value = detail
        out = tx.outputs['Fac']
    elif kind == 'wave':
        tx = nt.nodes.new('ShaderNodeTexWave'); tx.inputs['Scale'].default_value = scale; tx.inputs['Distortion'].default_value = 6
        tx.wave_type = 'BANDS'; tx.bands_direction = 'Z'; out = tx.outputs['Fac']
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = strength
    nt.links.new(out, bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return tx

def P(name, color, rough=.5, metal=0., sheen=0., sss=0., bumpS=0., bumpScale=80, kind='noise'):
    m, nt, b = nodes_mat(name)
    setin(b, 'Base Color', (*color, 1)); setin(b, 'Roughness', rough); setin(b, 'Metallic', metal)
    if sheen: setin(b, 'Sheen Weight', sheen)
    if sss: setin(b, 'Subsurface Weight', sss)
    if bumpS: bump(nt, b, bumpScale, bumpS, kind)
    return m

def emit(name, color, strength, soft=False):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = (*color, 1); e.inputs['Strength'].default_value = strength
    if soft:   # flame: bright where it faces you, see-through at the edges
        tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader'); lw = nt.nodes.new('ShaderNodeLayerWeight')
        lw.inputs['Blend'].default_value = .45
        nt.links.new(lw.outputs['Facing'], mx.inputs['Fac']); nt.links.new(e.outputs[0], mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2])
        nt.links.new(mx.outputs[0], o.inputs['Surface'])
    else:
        nt.links.new(e.outputs[0], o.inputs['Surface'])
    return m

def coat_mat():
    """charcoal wool that darkens and browns toward the hem"""
    m, nt, b = nodes_mat('coat')
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .05; mr.inputs['From Max'].default_value = .9
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (.018, .013, .011, 1); ramp.color_ramp.elements[1].color = (.045, .043, .052, 1)
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 6
    mix = nt.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'MULTIPLY'; mix.inputs['Factor'].default_value = .35
    nt.links.new(tc.outputs['Object'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], ramp.inputs[0])
    nt.links.new(ramp.outputs[0], mix.inputs[6]); nt.links.new(nz.outputs['Color'], mix.inputs[7]); nt.links.new(mix.outputs[2], b.inputs['Base Color'])
    setin(b, 'Roughness', .9); setin(b, 'Sheen Weight', .5)
    bump(nt, b, 260, .25)
    return m

M = dict(
    coat=coat_mat(),
    lining=P('lining', (.16, .01, .015), .75, sheen=.4, bumpS=.15, bumpScale=200),
    red=P('red', (.30, .02, .025), .7, sheen=.5, bumpS=.2, bumpScale=220),
    redDark=P('redDark', (.12, .01, .012), .8, sheen=.4),
    gold=P('gold', (1., .68, .28), .28, 1.),
    brass=P('brass', (.62, .42, .18), .38, 1.),
    iron=P('iron', (.08, .075, .075), .5, 1.),
    leather=P('leather', (.06, .03, .016), .55, bumpS=.3, bumpScale=60),
    glove=P('glove', (.045, .025, .016), .5, bumpS=.25, bumpScale=90),
    wood=P('wood', (.09, .045, .022), .65, bumpS=.4, bumpScale=3, kind='wave'),
    wax=P('wax', (.8, .7, .54), .45, sss=.5, bumpS=.08, bumpScale=40),
    pages=P('pages', (.75, .66, .48), .9),
    book=P('book', (.14, .035, .02), .6, bumpS=.2, bumpScale=70),
    wick=P('wick', (.01, .008, .006), .9),
    glass=None,
)
setin(M['wax'].node_tree.nodes['Principled BSDF'], 'Subsurface Radius', (1., .45, .2))
setin(M['wax'].node_tree.nodes['Principled BSDF'], 'Subsurface Scale', .035)
g, gnt, gb = nodes_mat('glass'); setin(gb, 'Transmission Weight', 1.); setin(gb, 'Roughness', .05); setin(gb, 'Base Color', (1, .9, .75, 1)); M['glass'] = g
M['flame'] = emit('flame', (1., .45, .1), 30, soft=True)
M['core'] = emit('core', (1., .85, .55), 60, soft=True)
M['eye'] = emit('eye', (1., .42, .08), 9)
M['ember'] = emit('ember', (1., .25, .05), 20)
pool, pnt, pb = nodes_mat('pool'); setin(pb, 'Base Color', (1, .8, .5, 1)); setin(pb, 'Roughness', .05); setin(pb, 'Emission Color', (1, .5, .15, 1)); setin(pb, 'Emission Strength', 2.); M['pool'] = pool

# ------------------------------------------------------------------ helpers
def link(o):
    col.objects.link(o); return o

def mesh_obj(name, bm, mats):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me))
    for m in mats: me.materials.append(m)
    try: me.shade_smooth()
    except Exception:
        for p in me.polygons: p.use_smooth = True
    return o

def mod(o, kind, **kw):
    m = o.modifiers.new(kind.lower(), kind)
    for k, v in kw.items(): setattr(m, k, v)
    return m

def subsurf(o, lv=2): mod(o, 'SUBSURF', levels=lv, render_levels=lv)

def clouds(scale):
    t = bpy.data.textures.new('clouds%.3f' % scale, 'CLOUDS'); t.noise_scale = scale; return t

def align(a, b):
    d = (b - a); return d.length, V((0, 0, 1)).rotation_difference(d.normalized()).to_matrix().to_4x4()

def tube(bm, a, b, r1, r2, seg=24, caps=False):
    L, R = align(a, b); mat = Matrix.Translation((a + b) / 2) @ R
    bmesh.ops.create_cone(bm, cap_ends=caps, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=L, matrix=mat)

def sphere(bm, p, r, s=(1, 1, 1), seg=16):
    mat = Matrix.Translation(p) @ Matrix.Diagonal((*s, 1))
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(6, seg // 2), radius=r, matrix=mat)

def torus(bm, p, R, r, rot=Matrix(), seg=32, tseg=10, scale=(1, 1, 1)):
    vs = []
    for i in range(seg):
        a = i / seg * math.tau
        ring = []
        for j in range(tseg):
            b = j / tseg * math.tau
            v = V(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b)))
            v = V((v.x * scale[0], v.y * scale[1], v.z * scale[2]))
            ring.append(bm.verts.new(p + rot.to_3x3() @ v))
        vs.append(ring)
    for i in range(seg):
        for j in range(tseg):
            a, b2 = vs[i], vs[(i + 1) % seg]
            bm.faces.new((a[j], b2[j], b2[(j + 1) % tseg], a[(j + 1) % tseg]))

def interp(prof, z):
    for (z0, r0), (z1, r1) in zip(prof, prof[1:]):
        if z0 <= z <= z1: return r0 + (r1 - r0) * (z - z0) / (z1 - z0)
    return prof[0][1] if z < prof[0][0] else prof[-1][1]

def lathe(prof, N=96, rows=40, gap=0., gapZ=9., fn=None, yscale=None):
    """spin a (z, r) outline round the body; the front (-Y) can be left open by `gap` radians below gapZ"""
    bm = bmesh.new(); z0, z1 = prof[0][0], prof[-1][0]; grid = []
    for j in range(rows + 1):
        s = j / rows; row = []
        for i in range(N + 1):
            th = -math.pi + math.tau * i / N
            z = z0 + s * (z1 - z0); r = interp(prof, z)
            if fn: r, z = fn(r, z, th, s)
            ys = yscale(z) if yscale else 1.
            row.append(bm.verts.new((r * math.sin(th), -r * math.cos(th) * ys, z)))
        grid.append(row)
    for j in range(rows):
        for i in range(N):
            th = -math.pi + math.tau * (i + .5) / N
            if gap and abs(th) < gap and grid[j][i].co.z < gapZ: continue
            bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
    return bm

def skin(name, verts, edges, radii, mat, lv=2):
    me = bpy.data.meshes.new(name); me.from_pydata([V(v) for v in verts], edges, [])
    o = link(bpy.data.objects.new(name, me)); me.materials.append(mat)
    sk = mod(o, 'SKIN', use_smooth_shade=True)
    if not me.skin_vertices: me.skin_vertices.new()
    for i, r in enumerate(radii):
        me.skin_vertices[0].data[i].radius = r if isinstance(r, tuple) else (r, r)
    me.skin_vertices[0].data[0].use_root = True
    subsurf(o, lv)
    return o

def surface(o, origin, direction):
    """first hit on an object's final (modified) surface"""
    dg = bpy.context.evaluated_depsgraph_get(); oe = o.evaluated_get(dg)
    ok, loc, nor, _ = oe.ray_cast(origin, direction)
    return (loc, nor) if ok else (None, None)

# ------------------------------------------------------------------ body under the coat (shoulders, arms)
shR, elR, wrR = V((.2, 0, 1.35)), V((.35, -.03, 1.13)), V((.335, -.17, 1.0))
shL, elL, wrL = V((-.2, 0, 1.35)), V((-.35, 0, 1.12)), V((-.335, -.06, .955))
if GAME:
    shR, elR, wrR = J('LeftArm'), J('LeftForeArm'), J('LeftHand')
    shL, elL, wrL = J('RightArm'), J('RightForeArm'), J('RightHand')
torso = skin('torso', [(0, 0, .9), (0, 0, 1.0), (0, 0, 1.24), (0, 0, 1.36), (0, 0, 1.47), shR, elR, wrR, shL, elL, wrL],
             [(0, 1), (1, 2), (2, 3), (3, 4), (3, 5), (5, 6), (6, 7), (3, 8), (8, 9), (9, 10)],
             [(.19, .15), (.165, .13), (.205, .145), (.185, .135), (.09, .09), .08, .072, .064, .08, .072, .064], M['coat'])
mod(torso, 'DISPLACE', texture=clouds(.06), strength=.012)

# legs and boots, mostly hidden under the coat
for s in (() if GAME else (-1, 1)):
    skin('leg%d' % s, [(s * .1, 0, .9), (s * .105, -.01, .5), (s * .11, 0, .1), (s * .11, -.13, .05)], [(0, 1), (1, 2), (2, 3)],
         [.08, .07, (.065, .075), (.055, .04)], M['leather'])

# ------------------------------------------------------------------ the long coat
skirtP = [(.1, .47), (.22, .43), (.42, .36), (.65, .29), (.82, .24), (.93, .2), (.99, .198)]
def skirt_fn(r, z, th, s):
    hem = .1 + .03 * math.cos(th) - .02 + .025 * math.sin(7 * th) + .012 * math.sin(17 * th) + .035 * math.exp(-(th / .16) ** 2)
    z = hem + s * (.99 - hem); r = interp(skirtP, z)
    t = min(1, max(0, (.96 - z) / .84))
    r *= 1 + t * t * .08 * (1 - math.cos(th)) / 2 + t * (.085 * math.sin(11 * th + 1.4 * math.sin(3 * th)) + .03 * math.sin(23 * th + .7) + .01 * math.sin(41 * th))
    return r, z
stretch = link(bpy.data.objects.new('fold_stretch', None)); stretch.scale = (1, 1, 7)
coat = mesh_obj('coat', lathe(skirtP, 128, 60, gap=.085, gapZ=.93, fn=skirt_fn, yscale=lambda z: 1 - .2 * max(0, (z - .6) / .39) ** 2), [M['coat'], M['lining'], M['red']])
mod(coat, 'DISPLACE', texture=clouds(.06), strength=.035, texture_coords='OBJECT', texture_coords_object=stretch)
mod(coat, 'SOLIDIFY', thickness=.012, offset=-1, material_offset=1, material_offset_rim=2, use_rim=True)
subsurf(coat)

robe = mesh_obj('robe', lathe([(.06, .41), (.3, .35), (.62, .26), (.95, .19)], 96, 30,
                              fn=lambda r, z, th, s: (r * (1 + .03 * math.sin(9 * th) * (1 - z)), z + (.01 * math.sin(13 * th) if s < .05 else 0)),
                              yscale=lambda z: 1 - .2 * max(0, (z - .6) / .35) ** 2), [M['redDark']])
subsurf(robe)

# ------------------------------------------------------------------ shoulder capes and cowl
mantP = [(1.12, .3), (1.2, .3), (1.28, .285), (1.35, .255), (1.41, .21), (1.46, .155), (1.495, .11)]
def scallop(r, z, th, s):
    t = max(0, (1.3 - z) / .18)
    lift = .09 * (1 + math.cos(th)) / 2 - .05 * (1 - math.cos(th)) / 2   # front rides up, back hangs down
    return r * (1 + .03 * t * math.sin(7 * th)), z + t * (lift + .03 * (math.cos(7 * th) * .8 + .2 * math.cos(14 * th)))
mantle = mesh_obj('mantle', lathe(mantP, 128, 30, fn=scallop, yscale=lambda z: .88), [M['red'], M['lining'], M['gold']])
mod(mantle, 'DISPLACE', texture=clouds(.05), strength=.008)
mod(mantle, 'SOLIDIFY', thickness=.01, offset=-1, material_offset=1, material_offset_rim=2, use_rim=True)
subsurf(mantle)
capP = [(1.33, .29), (1.38, .27), (1.43, .225), (1.47, .17), (1.505, .118)]
def cap_fn(r, z, th, s):
    t = max(0, (1.4 - z) / .07)
    return r * (1 + .03 * t * math.sin(6 * th)), z + .028 * t * math.cos(6 * th)
cape2 = mesh_obj('capelet', lathe(capP, 128, 20, gap=.5, fn=cap_fn, yscale=lambda z: .9), [M['coat'], M['lining'], M['brass']])
mod(cape2, 'SOLIDIFY', thickness=.01, offset=-1, material_offset=1, material_offset_rim=2, use_rim=True)
subsurf(cape2)
# a clean, stiff high collar instead of a hood: tall at the back, cut low in front, flaring at the top
collarP = [(1.44, .155), (1.48, .158), (1.53, .168), (1.58, .186), (1.62, .21)]
def collar_fn(r, z, th, s):
    front = (1 + math.cos(th)) / 2                     # 1 at the front, 0 at the back
    z = 1.44 + (z - 1.44) * (1 - .62 * front)          # front edge sits much lower than the back
    return r * (1 + .06 * s * s), z
cowl = mesh_obj('cowl', lathe(collarP, 128, 24, gap=.55, fn=collar_fn), [M['coat'], M['red'], M['gold']])
mod(cowl, 'SOLIDIFY', thickness=.012, offset=-1, material_offset=1, material_offset_rim=2, use_rim=True)
subsurf(cowl)

# ------------------------------------------------------------------ belt, coins, bandolier, keys, snuffer
bm = bmesh.new()
for z in (.95,):
    xr = surface(torso, V((1, 0, z)), V((-1, 0, 0)))[0].x + .012
    yr = -surface(torso, V((0, -1, z)), V((0, 1, 0)))[0].y + .014
    torus(bm, V((0, 0, z)), 1, .028, seg=96, tseg=10, scale=(xr, yr, 1))
belt = mesh_obj('belt', bm, [M['leather']]); subsurf(belt, 1)
bm = bmesh.new(); yb = -surface(torso, V((0, -1, .95)), V((0, 1, 0)))[0].y + .04
torus(bm, V((0, -yb, .95)), .038, .008, rot=Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Rotation(math.pi / 4, 4, 'Z'), seg=4, tseg=8, scale=(1.2, 1, 1))
tube(bm, V((0, -yb - .004, .92)), V((0, -yb - .004, .98)), .004, .004, 8, True)
mesh_obj('buckle', bm, [M['gold']])

bm = bmesh.new()
for z, n in ((1.03, 4), (1.09, 5), (1.15, 4)):
    for sd in (-1, 1):
        for i in range(n):
            a = sd * (.32 + i * .17); d = V((math.sin(a), -math.cos(a), 0))
            loc, nor = surface(torso, V((0, 0, z)) + d * .6, -d)
            if loc is None: continue
            c = loc + nor * .006
            L, R = align(c, c + nor)
            bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=.017, radius2=.017, depth=.004, matrix=Matrix.Translation(c) @ R @ Matrix.Rotation(random.random() * 3, 4, 'Z'))
coins = mesh_obj('coins', bm, [M['gold']])
mod(coins, 'BEVEL', width=.0012, segments=2)

# bandolier of spare candles from under the cape to the right hip
pts = []
for i in range(14):
    t = i / 13; z = 1.18 - t * .21; a = -.75 + t * 1.85; d = V((math.sin(a), -math.cos(a), 0))
    loc, nor = surface(torso, V((0, 0, z)) + d * .6, -d)
    pts.append(loc + nor * .014)
cu = bpy.data.curves.new('strap', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .013; cu.bevel_resolution = 2
sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
for p, q in zip(sp.points, pts): p.co = (*q, 1)
so = link(bpy.data.objects.new('strap', cu)); cu.materials.append(M['leather']); so.scale = (1, 1, 1)
bm = bmesh.new(); bw = bmesh.new()
for i in range(5):
    q = pts[4 + i * 2]; out = V((q.x, q.y, 0)).normalized()
    c = q + out * .014; h = .07 + (i % 2) * .02
    tube(bm, c + V((0, 0, -h * .3)), c + V((0, 0, h * .7)), .011, .0115, 16, True)
    tube(bw, c + V((0, 0, h * .7)), c + V((0, 0, h * .7 + .012)), .002, .0018, 6, True)
    torus(bw, c, .015, .005, seg=16, tseg=6)
mesh_obj('spare_candles', bm, [M['wax']]); mesh_obj('loops', bw, [M['leather']])

bm = bmesh.new()
a = 1.1; d = V((math.sin(a), -math.cos(a), 0)); loc, nor = surface(torso, V((0, 0, .93)) + d * .6, -d); kr = loc + nor * .035
torus(bm, kr, .03, .005, rot=Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Rotation(a, 4, 'Y'), seg=24, tseg=6)
for k in range(3):
    rot = Matrix.Rotation((k - 1) * .35, 4, d.cross(V((0, 0, 1))).normalized())
    top = kr + V((0, 0, -.03)); bow = top + rot.to_3x3() @ V((0, 0, -.015)); end = top + rot.to_3x3() @ V((0, 0, -.1))
    torus(bm, bow, .012, .004, rot=Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Rotation(a, 4, 'Y'), seg=16, tseg=6)
    tube(bm, bow + rot.to_3x3() @ V((0, 0, -.012)), end, .0035, .0035, 8, True)
    for tt in range(2):
        tube(bm, end + rot.to_3x3() @ V((0, 0, .012 + tt * .012)), end + rot.to_3x3() @ V((0, 0, .012 + tt * .012)) + d * .014, .003, .003, 6, True)
mesh_obj('keys', bm, [M['brass']])
a = -1.05; d = V((math.sin(a), -math.cos(a), 0)); loc, nor = surface(torso, V((0, 0, .93)) + d * .6, -d); hp = loc + nor * .03
cu = bpy.data.curves.new('snuffer', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .006
sp = cu.splines.new('BEZIER'); hk = [hp + V((0, 0, .04)), hp + d * .03 + V((0, 0, .06)), hp + d * .05 + V((0, 0, .02)), hp + d * .045 + V((0, 0, -.25)), hp + d * .04 + V((0, -.02, -.42))]
sp.bezier_points.add(len(hk) - 1)
for bp, q in zip(sp.bezier_points, hk): bp.co = q; bp.handle_left_type = bp.handle_right_type = 'AUTO'
link(bpy.data.objects.new('snuffer', cu)); cu.materials.append(M['iron'])
bm = bmesh.new(); tube(bm, hk[-1] + V((0, 0, -.005)), hk[-1] + V((0, 0, -.055)), .008, .032, 24, False); mesh_obj('bell', bm, [M['brass']])

if GAME:
    for sd in ('Left', 'Right'):
        skin('leg' + sd, [J(sd + 'UpLeg'), J(sd + 'Leg'), J(sd + 'Foot'), J(sd + 'ToeBase')], [(0, 1), (1, 2), (2, 3)],
             [.08, .07, (.065, .075), (.055, .04)], M['leather'])
# ------------------------------------------------------------------ cuffs
bm = bmesh.new()
for el, wr in ((elR, wrR), (elL, wrL)):
    d = (wr - el).normalized()
    tube(bm, wr - d * .075, wr + d * .006, .072, .095, 40)
cuffs = mesh_obj('cuffs', bm, [M['red'], M['lining'], M['gold']])
mod(cuffs, 'SOLIDIFY', thickness=.008, offset=-1, material_offset=1, material_offset_rim=2, use_rim=True); subsurf(cuffs, 1)

# ------------------------------------------------------------------ the candle head: one piece of wax, fused by remeshing
bm = bmesh.new()
prof = [(0, 1.44), (.125, 1.44), (.133, 1.465), (.124, 1.51), (.106, 1.585), (.095, 1.65), (.086, 1.705), (.08, 1.738), (.07, 1.757), (.045, 1.765), (0, 1.765)]
dense = []
for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
    n = max(2, int(math.hypot(r1 - r0, z1 - z0) / .005))
    for k in range(n): t = k / n; dense.append((r0 + (r1 - r0) * t, z0 + (z1 - z0) * t))
dense.append(prof[-1])
N = 96; grid = []
for (r, z) in dense:
    row = []
    for i in range(N):
        th = i / N * math.tau; u = max(0, (z - 1.44) / .33)
        rr = r * (1 + .05 * math.sin(th + .5) * u + .02 * math.sin(3 * th + 1) * u)
        zz = z - (.03 * (1 + math.sin(th - .6)) / 2 * max(0, (z - 1.69) / .08))   # one side of the top has sagged
        row.append(bm.verts.new((rr * math.sin(th), -rr * math.cos(th), zz)))
    grid.append(row)
for j in range(len(grid) - 1):
    for i in range(N):
        a, b2 = grid[j], grid[j + 1]
        try: bm.faces.new((a[i], a[(i + 1) % N], b2[(i + 1) % N], b2[i]))
        except ValueError: pass
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
# wax lip round the melted rim
for i in range(22):
    a = random.random() * math.tau; sphere(bm, V((math.sin(a) * .086, -math.cos(a) * .086, 1.752 - .025 * (1 + math.sin(a - .6)) / 2)), .012 + random.random() * .008, (1.3, 1.3, .8), 10)
# drips: a chain of shrinking beads that swells into a drop at the end
for i in range(18):
    a = random.random() * math.tau
    if abs(math.atan2(math.sin(a), -math.cos(a) * -1)) < 0 and i > 1: pass
    front = abs(math.atan2(math.sin(a), math.cos(a)))   # 0 = straight at the back
    if front > math.pi - .75 and i > 1: a += math.pi * .7
    if i == 0: a = math.pi - .68
    if i == 1: a = -(math.pi - .76)
    L = .06 + random.random() * .24 * (.45 if i < 2 else 1); r0 = .006 + random.random() * .005
    n = int(L / .003)
    for k in range(n + 1):
        t = k / n; r = r0 * (.85 + .15 * t) ; z = 1.75 - t * L
        rr = .093 + (1.75 - z) * .07 + r * .2; sphere(bm, V((math.sin(a) * rr, -math.cos(a) * rr * -1 if False else math.cos(a) * rr, z)), r, (1, 1, 1.4), 8)
    rr = .1 + r0 * .4; sphere(bm, V((math.sin(a) * rr, math.cos(a) * rr, 1.77 - L)), r0 * 1.5, (1, 1, 1.25), 10)
# brows over the eyes
for s in (-1, 1):
    a = s * .42; sphere(bm, V((math.sin(a) * .098, -math.cos(a) * .098, 1.665)), .028, (1, .5, .35), 12)
head = mesh_obj('candle', bm, [M['wax']])
mod(head, 'REMESH', mode='VOXEL', voxel_size=.0022, use_smooth_shade=True)
# carve: eye hollows, mouth groove, melted crater
cutters = bpy.data.collections.new('cutters'); scene.collection.children.link(cutters)
def cutter(name, p, r, s=(1, 1, 1), rot=None):
    bm = bmesh.new(); sphere(bm, V((0, 0, 0)), r, s, 24)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); cutters.objects.link(o)
    o.location = p
    if rot: o.rotation_euler = rot
    o.hide_render = True; o.display_type = 'WIRE'; return o
for s in (-1, 1):
    a = s * .42; cutter('eye%d' % s, V((math.sin(a) * .112, -math.cos(a) * .112, 1.64)), .027, (1, .8, .72), (0, -s * .25, a))
for k in range(41):
    u = (k / 40 - .5) * 2; a = u * .2; z = 1.572 - .008 * u * u
    cutter('mouth%d' % k, V((math.sin(a) * .113, -math.cos(a) * .113, z)), .0065, (1, 1, .7))
cutter('crater', V((0, 0, 1.782)), .083, (1, 1, .3))
mod(head, 'BOOLEAN', operation='DIFFERENCE', operand_type='COLLECTION', collection=cutters, solver='EXACT')
mod(head, 'SMOOTH', factor=.6, iterations=3)
mod(head, 'DISPLACE', texture=clouds(.02), strength=.004)

# glowing embers deep in the eye hollows, the molten pool, wick and flame
bm = bmesh.new()
for s in (-1, 1):
    a = s * .42; sphere(bm, V((math.sin(a) * .09, -math.cos(a) * .09, 1.64)), .012, (1, .75, .8), 16)
mesh_obj('eye_glow', bm, [M['eye']])
bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=48, radius=.08, matrix=Matrix.Translation((0, 0, 1.759))); mesh_obj('pool', bm, [M['pool']])
cu = bpy.data.curves.new('wick', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .0032
sp = cu.splines.new('BEZIER'); wk = [V((0, 0, 1.755)), V((.002, 0, 1.775)), V((.009, .002, 1.79)), V((.016, .004, 1.794))]
sp.bezier_points.add(3)
for bp, q in zip(sp.bezier_points, wk): bp.co = q; bp.handle_left_type = bp.handle_right_type = 'AUTO'
link(bpy.data.objects.new('wick', cu)); cu.materials.append(M['wick'])
bm = bmesh.new(); sphere(bm, V((.017, .004, 1.794)), .0045, seg=10); mesh_obj('ember', bm, [M['ember']])

def flame(name, base, size):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=24, radius=1)
    for v in bm.verts:
        z = v.co.z; h = (z + 1) / 2
        k = (1 - h ** 1.6) * (1.0 + .4 * math.sin(h * 3))
        v.co = V((v.co.x * .42 * k + .08 * h * h, v.co.y * .42 * k, -1 + h * 3.1))
    o = mesh_obj(name, bm, [M['flame']]); o.location = base + V((0, 0, size)); o.scale = (size, size, size)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=14, radius=1)
    for v in bm.verts:
        h = (v.co.z + 1) / 2; v.co = V((v.co.x * .2 * (1 - h ** 2), v.co.y * .2 * (1 - h ** 2), -1 + h * 1.8))
    c = mesh_obj(name + '_core', bm, [M['core']]); c.location = o.location; c.scale = o.scale
    L = bpy.data.lights.new(name, 'POINT'); L.energy = 18 * size / .02; L.color = (1, .55, .22); L.shadow_soft_size = size * .6
    lo = link(bpy.data.objects.new(name + '_light', L)); lo.location = base + V((0, 0, size * 2.2))
    return o
if not GAME: flame('head_flame', V((.016, .004, 1.796)), .02)
# light shining through the wax from inside
L = bpy.data.lights.new('inner', 'POINT'); L.energy = .3; L.color = (1, .5, .2); L.shadow_soft_size = .02
link(bpy.data.objects.new('inner', L)).location = (0, 0, 1.66)
pivot = link(bpy.data.objects.new('head_pivot', None)); pivot.location = (0, 0, 1.45)
bpy.context.view_layer.update()
for o in list(bpy.data.objects):
    if o.name.startswith(('candle', 'eye', 'mouth', 'crater', 'pool', 'wick', 'ember', 'head_flame', 'inner')):
        o.parent = pivot; o.matrix_parent_inverse = pivot.matrix_world.inverted()
pivot.rotation_euler = (.13, .09, .06)

if GAME:
    import runpy; runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hero_game.py'), init_globals=dict(globals())); sys.exit(0)
# ------------------------------------------------------------------ staff, lantern, gripping hand
SC = V((.33, -.25, 0))
cu = bpy.data.curves.new('staff', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .021; cu.bevel_resolution = 4
sp = cu.splines.new('BEZIER'); stp = [SC + V((math.sin(i * 1.7) * .006, math.cos(i * 2.3) * .006, .01 + i * .148)) for i in range(13)]
sp.bezier_points.add(len(stp) - 1)
for bp, q in zip(sp.bezier_points, stp): bp.co = q; bp.handle_left_type = bp.handle_right_type = 'AUTO'
link(bpy.data.objects.new('staff', cu)); cu.materials.append(M['wood'])
bm = bmesh.new()
for z in (1.52, 1.66, 1.75): torus(bm, SC + V((0, 0, z)), .024, .006, seg=32, tseg=8)
mesh_obj('staff_bands', bm, [M['brass']])
bm = bmesh.new(); tube(bm, SC + V((0, 0, 0)), SC + V((0, 0, .07)), .016, .024, 24, True); mesh_obj('ferrule', bm, [M['iron']])
LT = SC + V((0, 0, 1.78))
bm = bmesh.new()
tube(bm, LT, LT + V((0, 0, .025)), .046, .062, 32, True)
tube(bm, LT + V((0, 0, .175)), LT + V((0, 0, .235)), .074, .01, 32, True)
for i in range(6):
    a = i / 6 * math.tau; tube(bm, LT + V((math.sin(a) * .057, math.cos(a) * .057, .02)), LT + V((math.sin(a) * .057, math.cos(a) * .057, .18)), .005, .005, 8, True)
torus(bm, LT + V((0, 0, .255)), .018, .005, rot=Matrix.Rotation(math.pi / 2, 4, 'X'), seg=20, tseg=6)
lan = mesh_obj('lantern', bm, [M['brass']]); mod(lan, 'BEVEL', width=.002, segments=2)
bm = bmesh.new(); tube(bm, LT + V((0, 0, .025)), LT + V((0, 0, .175)), .051, .051, 40, False); mesh_obj('lantern_glass', bm, [M['glass']])
bm = bmesh.new(); tube(bm, LT + V((0, 0, .025)), LT + V((0, 0, .07)), .017, .019, 16, True); mesh_obj('lantern_candle', bm, [M['wax']])
flame('lantern_flame', LT + V((0, 0, .072)), .016)

def P2(phi, z, r=.036): return V((SC.x + math.cos(phi) * r, SC.y + math.sin(phi) * r, z))
fy = .955
hv = [wrR, P2(.5, fy + .005, .055)]; he = [(0, 1)]; hr = [.05, (.035, .028)]
for k in range(4):
    z = fy + .036 - k * .024; ln = .82 if k == 3 else 1
    chain = [P2(-.1, z + .004, .048)] + [P2(-.1 - a * ln, z - j * .002, .036 + .005) for j, a in enumerate((.75, 1.5, 2.2))]
    prev = 1
    for j, p in enumerate(chain):
        hv.append(p); he.append((prev, len(hv) - 1)); hr.append(.0125 - j * .0009); prev = len(hv) - 1
thumb = [P2(1.0, fy + .045, .05), P2(1.7, fy + .055, .042), P2(2.3, fy + .058, .04)]
prev = 1
for j, p in enumerate(thumb):
    hv.append(p); he.append((prev, len(hv) - 1)); hr.append(.014 - j * .0012); prev = len(hv) - 1
hand = skin('hand_R', hv, he, hr, M['glove'])

# ------------------------------------------------------------------ left fist, chain and book
fist = V((-.34, -.085, .9))
lv = [wrL, fist + V((0, .01, .015))]; le = [(0, 1)]; lr = [.05, (.036, .03)]
for k in range(4):
    x = fist.x + (k - 1.5) * .02
    ch = [V((x, fist.y - .01, fist.z + .0)), V((x, fist.y - .035, fist.z - .012)), V((x, fist.y - .03, fist.z - .04)), V((x, fist.y - .008, fist.z - .045))]
    prev = 1
    for j, q in enumerate(ch):
        lv.append(q); le.append((prev, len(lv) - 1)); lr.append(.0125 - j * .0008); prev = len(lv) - 1
for j, q in enumerate([fist + V((.03, -.02, .005)), fist + V((.022, -.045, -.015)), fist + V((.005, -.05, -.025))]):
    lv.append(q); le.append((1 if j == 0 else len(lv) - 2, len(lv) - 1)); lr.append(.014 - j * .001)
skin('hand_L', lv, le, lr, M['glove'])
bm = bmesh.new(); p = fist + V((0, -.02, -.055))
for k in range(7):
    rot = Matrix.Rotation(math.pi / 2 * (k % 2), 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    torus(bm, p, .011, .0028, rot=rot, seg=16, tseg=6, scale=(1, 1.5, 1)); p = p + V((0, 0, -.028))
mesh_obj('chain', bm, [M['iron']])
bc = p + V((0, -.01, -.11))
bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(bc) @ Matrix.Rotation(.5, 4, 'Z') @ Matrix.Diagonal((.17, .055, .22, 1)))
book = mesh_obj('book', bm, [M['book']]); mod(book, 'BEVEL', width=.008, segments=3)
bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(bc + V((.004, 0, 0))) @ Matrix.Rotation(.5, 4, 'Z') @ Matrix.Diagonal((.165, .045, .205, 1)))
mesh_obj('pages', bm, [M['pages']])
bm = bmesh.new()
R5 = Matrix.Rotation(.5, 4, 'Z')
for a in (-1, 1):
    for b in (-1, 1):
        c = bc + R5.to_3x3() @ V((a * .075, 0, b * .1)); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(c) @ R5 @ Matrix.Diagonal((.03, .062, .03, 1)))
torus(bm, bc + R5.to_3x3() @ V((0, -.03, .01)), .028, .004, rot=R5 @ Matrix.Rotation(math.pi / 2, 4, 'X'), seg=24, tseg=6)
gc = mesh_obj('book_gold', bm, [M['gold']]); mod(gc, 'BEVEL', width=.003, segments=2)

# ------------------------------------------------------------------ stage
bpy.ops.mesh.primitive_plane_add(size=8); floor = bpy.context.active_object
fm, fnt, fb = nodes_mat('floor')
br = fnt.nodes.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 3.2
br.inputs['Color1'].default_value = (.035, .028, .032, 1); br.inputs['Color2'].default_value = (.05, .04, .042, 1); br.inputs['Mortar'].default_value = (.01, .008, .009, 1)
br.inputs['Mortar Size'].default_value = .012
fnt.links.new(br.outputs['Color'], fb.inputs['Base Color']); setin(fb, 'Roughness', .85)
bp = fnt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; fnt.links.new(br.outputs['Fac'], bp.inputs['Height']); fnt.links.new(bp.outputs['Normal'], fb.inputs['Normal'])
floor.data.materials.append(fm)
for (x, y, h) in ((-.75, .35, .12), (-.62, -.45, .07), (.8, .3, .16), (.75, -.55, .06), (-.4, .7, .1)):
    bm = bmesh.new(); tube(bm, V((x, y, 0)), V((x, y, h)), .042, .039, 32, True)
    for i in range(5): sphere(bm, V((x + random.uniform(-.05, .05), y + random.uniform(-.05, .05), 0)), .016, (1.6, 1.6, .4), 10)
    sphere(bm, V((x, y, h)), .03, (1.4, 1.4, .3), 12)
    st = mesh_obj('stub', bm, [M['wax']]); mod(st, 'REMESH', mode='VOXEL', voxel_size=.003, use_smooth_shade=True)
    flame('stub_flame', V((x, y, h + .006)), .011)

# ------------------------------------------------------------------ light, world, render
w = bpy.data.worlds.new('world'); scene.world = w
try: w.use_nodes = True
except Exception: pass
w.node_tree.nodes['Background'].inputs['Color'].default_value = (.006, .004, .008, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 1
def area(name, loc, energy, color, size, target=V((0, 0, 1.1))):
    L = bpy.data.lights.new(name, 'AREA'); L.energy = energy; L.color = color; L.size = size
    o = link(bpy.data.objects.new(name, L)); o.location = loc
    o.rotation_euler = (target - V(loc)).to_track_quat('-Z', 'Y').to_euler()
area('rim', (-2.2, 2.6, 2.8), 260, (.6, .68, 1.), 1.5)
area('rim2', (2.4, 2.2, 1.6), 140, (1., .55, .35), 1.2)
area('fill', (2.5, -3.0, 1.6), 40, (1., .82, .65), 2.5)

scene.render.engine = 'CYCLES'
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for t in ('OPTIX', 'CUDA', 'HIP', 'ONEAPI'):
        try:
            prefs.compute_device_type = t; prefs.get_devices()
            if any(d.type == t for d in prefs.devices):
                for d in prefs.devices: d.use = d.type == t
                scene.cycles.device = 'GPU'; print('GPU', t); break
        except Exception: pass
except Exception as e: print('cpu', e)
scene.cycles.samples = SAMPLES; scene.cycles.use_denoising = True
scene.view_settings.view_transform = 'AgX'
try: scene.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
scene.view_settings.exposure = -.2
scene.render.film_transparent = False

cam_d = bpy.data.cameras.new('cam'); cam = link(bpy.data.objects.new('cam', cam_d)); scene.camera = cam
def shoot(name, loc, target, lens, res):
    cam.location = loc; cam.rotation_euler = (V(target) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); cam_d.lens = lens
    scene.render.resolution_x, scene.render.resolution_y = res
    scene.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True); print('wrote', scene.render.filepath)

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'lamplighter.blend'))
if SHOTS in ('full', 'both'): shoot('render_full', (1.75, -3.7, 1.45), (0, 0, 1.0), 62, (900, 1200))
if SHOTS in ('head', 'both'): shoot('render_head', (.42, -.95, 1.72), (0, 0, 1.63), 70, (900, 900))
if SHOTS == 'hand': shoot('render_hand', (.75, -.75, 1.05), (.33, -.25, .97), 70, (800, 800))
