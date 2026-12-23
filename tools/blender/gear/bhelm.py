"""Bellwright's Helm: his whole head sits under a great cracked bronze bell. A wooden headstock with iron straps and a coil of rope crosses the top; the candle burns through the crack and wax runs out under the rim."""
import sys; sys.path.insert(0, 'tools/blender')
import gear
from gear import *
begin('bhelm')
bronze = mat('bronze', (.3,.145,.035), (.12,.058,.02), scale=5, bump=.2, fine=.2, metal=True, edge=.8, dirt=.8, dirtcolor=(.03,.05,.035))
green  = mat('green', (.1,.34,.25), (.14,.12,.05), scale=6, bump=.25, edge=.6, dirt=.8)
wood   = mat('wood', (.2,.11,.055), (.08,.045,.025), scale=4, bump=.6, bumpscale=22, stretch=(.6,5,5), edge=.8, dirt=.7)
iron   = mat('iron', (.12,.11,.11), (.055,.05,.05), scale=8, bump=.25, metal=True, edge=.6, dirt=.7)
wax    = mat('wax', (.62,.5,.3), (.4,.25,.11), scale=5, bump=.15, edge=.3, dirt=.7)
rope_m = mat('rope', (.4,.27,.13), (.2,.12,.05), scale=9, bump=.5, bumpscale=50, edge=.6, dirt=.95)
fire   = glow('fire', (1.,.34,.05), .75)
groove = mat('groove', (.09,.05,.022), (.05,.028,.012), bump=0, edge=0, dirt=.4)
def rope(name, pts, r, m, sides=18, pitch=4.2, n=10):
    """a real three-strand twisted rope: the grooves are modelled and painted dark"""
    o = tube(name, pts, 1, m, sides, n, cap=False); C = catmull(pts, n); d = 0; g = []
    for i, c in enumerate(C):
        if i: d += (c - C[i-1]).length
        for j in range(sides):
            q = abs(math.sin(1.5 * TAU * j / sides + d / r / pitch * pi)); g.append(q); v = o.data.vertices[i * sides + j]; e = min(1, (i + .3) * .9, (len(C) - 1 - i + .3) * .9); v.co = c + (v.co - c).normalized() * r * e * (.7 + .4 * q ** .6)
    o.data.materials.append(groove)
    for p in o.data.polygons: p.material_index = int(sum(g[v] for v in p.vertices) / len(p.vertices) < .36)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.holes_fill(bm, edges=bm.edges, sides=0); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
Z = V((0,.01,0))
prof = [(1.955,.02),(1.95,.1),(1.915,.17),(1.84,.215),(1.72,.24),(1.6,.27),(1.5,.325),(1.43,.4),(1.405,.415)]
def crackx(z):
    """the crack wanders as it climbs"""
    return .03 * math.sin(z * 31) + .022 * math.sin(z * 67 + 1)
def crackw(z): return max(0, .105 * ((1.86 - z) / .46) ** .8 + .012 * math.sin(z * 90)) if z < 1.86 else 0
def outer(r, z, a, s):
    d = (a + pi) % TAU - pi; x = math.sin(d) * r - crackx(z); w = crackw(z) + .03 * max(0, 1 - abs(z - 1.6) / .07)     # wider at his eyes
    dent_ = .012 * math.sin(a * 3 + z * 9); return r + dent_, z + .012 * math.sin(a * 5 + 1) * max(0, s - .8) * 3
bell = lathe('bell', prof, bronze, 240, outer); 
def gone(c): return c.y < 0 and c.z < 1.86 and abs(c.x - crackx(c.z)) < crackw(c.z) + .03 * max(0, 1 - abs(c.z - 1.6) / .07)
bm = bmesh.new(); bm.from_mesh(bell.data); bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.verts[0].co.y < -.1 and abs(e.verts[0].co.x) < .2 and e.calc_length() > .012], cuts=1, use_grid_fill=True)
bmesh.ops.delete(bm, geom=[f for f in bm.faces if gone(f.calc_center_median())], context='FACES'); bm.to_mesh(bell.data); bm.free()
place(bell, Z); modify(bell, 'SOLIDIFY', thickness=.03, offset=0); inside = lambda c, n: V((c.x, c.y - .01, 0)).dot(n) < -.02 and abs(n.z) < .95
paint(bell, green, lambda c, n: not inside(c, n) and (c.z > 1.87 or 1.43 < c.z < 1.525) ); paint(bell, fire, lambda c, n: c.y < 0 and c.z > 1.44 and c.z < 1.88 and gone(V((c.x - .022, c.y, c.z))) + gone(V((c.x + .022, c.y, c.z))) > 0 and (n.y > -.55))
bind(bell, 'Head')
for z, r, t in ((1.9,.19,.013),(1.76,.236,.013),(1.735,.24,.008),(1.545,.3,.014),(1.42,.415,.026)):      # raised bands; open where the crack runs
    P = []
    for i in range(61):
        a = TAU * i / 60; P.append(V((math.sin(a) * r, -math.cos(a) * r + .01, z)))
    keep = [p for p in P if not gone(p)]; i0 = next((i for i, p in enumerate(P) if not gone(p)), 0); keep = P[i0:] if i0 == 0 else [p for p in P[i0:] if not gone(p)]
    b = tube('band', keep, t, bronze, 8, 1); bind(b, 'Head')
for k in range(12):                                          # raised marks round the waist, like old letters
    a = TAU * k / 12 + .26
    if min(a, TAU - a) < .5: continue
    o = lathe('mark', [(-.045,.004),(-.03,.02),(.015,.028),(.045,.004)], bronze, 8); place(o, (0,0,0), (0,0,0), (1,.6,1)); o.data.transform(Matrix.Translation(V((math.sin(a)*.262,-math.cos(a)*.262+.01,1.645))) @ Matrix.Rotation(a, 4, 'Z')); bind(o, 'Head')
inner = lathe('inner', [(1.71,.196),(1.8,.194),(1.885,.18)], fire, 20, gap=TAU-1.1); shape(inner, lambda p: (-p.x, -p.y + .01, p.z)); bind(inner, 'Head')     # the flame's light behind the top of the crack
# side cracks that glow
for a0, z0, z1 in ((2.2,1.42,1.66),(4.35,1.42,1.58)):
    P = [];
    for i in range(7):
        t = i / 6; z = z0 + (z1 - z0) * t; r = np.interp(z, [1.405,1.43,1.5,1.6,1.72], [.415,.4,.325,.27,.24]) + .012; a = a0 + .09 * math.sin(i * 2.4); P.append((math.sin(a) * r, -math.cos(a) * r + .01, z))
    o = tube('seam', P, [.014]*3+[.011]*2+[.007,.003], fire, 6, 2); bind(o, 'Head')
# the headstock: a worn oak beam with turned-up ends, iron straps, gudgeon pins
beam = box('beam', (.7,.13,.105), (0,0,0), wood, .022, segs=3); dense(beam, .012); shape(beam, lambda p: (p.x, p.y * (1 - .25 * (abs(p.x) / .35) ** 3), p.z + .3 * p.x * p.x)); sculpt(beam, .008, 5, stretch=(.3,2,2)); place(beam, (0,.01,2.015)); bind(beam, 'Head')
for x in (-.2, .2):
    s = box('strap', (.05,.155,.135), (x,.01,2.03), iron, .012); bind(s, 'Head')
    q = tube('stay', [(x,-.07,2.03),(x*.95,-.115,1.96),(x*.8,-.17,1.88)], .017, iron, 8, 4); bind(q, 'Head'); q = tube('stay', [(x,.09,2.03),(x*.95,.135,1.96),(x*.8,.19,1.88)], .017, iron, 8, 4); bind(q, 'Head')
    for y in (-.075,.095): b = ball('rivet', .016, (x,y,2.03), iron, 2); bind(b, 'Head')
for sx in (1,-1): g = cyl('pin', .028, .022, .1, (sx*.385,.01,2.05), iron, (0,sx*90,0), 14); bind(g, 'Head')
C = []                                                       # a rope wound round the middle, one end hanging
for i in range(37):
    t = i / 12 * TAU; C.append((-.075 + .15 * i / 36, .01 + math.cos(t) * .1, 2.02 + math.sin(t) * .088))
o = rope('wind', C, .03, rope_m, 12, n=5); bind(o, 'Head')
o = rope('tail', [C[-1],(.09,.16,2.0),(.1,.24,1.88),(.12,.285,1.76),(.13,.325,1.66)], .028, rope_m, 12, n=14); bind(o, 'Head')
t = lathe('tassel', [(.05,.012),(.03,.04),(0,.045),(-.06,.05),(-.13,.062)], mat('sally', (.45,.05,.04), (.22,.02,.02), scale=6, bump=.5, stretch=(1,1,.2), edge=.5), 24, lambda r,z,a,s: (r*(1+.1*math.sin(a*9)*s), z+.02*math.sin(a*7)*s)); place(t, (.132,.335,1.6)); bind(t, 'Head')
# wax that ran out under the rim
W = []
for a in (-.75,-.45,.42,.62,1.5,2.6,3.7,4.8): W.append((math.sin(a)*.4, -math.cos(a)*.4+.01, 1.425))
d = drips('drips', W, wax, (.09,.22), .026, 4); bind(d, 'Head')
sys.path.insert(0, 'tools/blender/gear'); from _z4 import pack      # keeps a fair share of triangles for small parts
pack(3200, 512, .03)
