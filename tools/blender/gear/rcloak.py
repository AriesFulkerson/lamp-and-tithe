"""Bell-Rope Cloak: coil on coil of thick bell rope over the shoulders, and the loose ends hang to the ground with red and cream wool grips. Two of them are still being pulled upward."""
import sys; sys.path.insert(0, 'tools/blender')
import gear
from gear import *
begin('rcloak')
hemp = mat('hemp', (.42,.28,.13), (.24,.14,.055), scale=6, bump=.15, bumpscale=50, fine=.12, edge=.8, dirt=1., dirtcolor=(.035,.018,.008))
dark = mat('dark', (.22,.13,.065), (.12,.065,.03), scale=6, bump=.15, bumpscale=50, fine=.12, edge=.8, dirt=1., dirtcolor=(.02,.01,.006))
sack = mat('sack', (.19,.1,.055), (.1,.05,.03), scale=5, bump=.4, edge=.6, dirt=.8)
red  = mat('red', (.5,.055,.035), (.28,.025,.02), scale=8, bump=.3, bumpscale=60, edge=.4, dirt=.7, stretch=(1,1,.3))
cream= mat('cream', (.6,.5,.34), (.42,.32,.2), scale=8, bump=.3, bumpscale=60, edge=.3, dirt=.7, stretch=(1,1,.3))
brz  = mat('brz', (.45,.25,.075), (.22,.11,.035), scale=5, bump=.25, metal=True, edge=.8, dirt=.8)
SHO = CLOAK + ['LeftArm','RightArm']
R_ = random.Random(3); LEG = ['Hips','Spine','Spine1','Spine2','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg']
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
def oval(z): t = max(0, min(1, (1.3 - z) / 1.25)); return .4 + .17 * t ** 1.3, .32 + .17 * t ** 1.3
b = lathe('lining', [(1.4,.92),(1.3,1),(1.0,1),(.6,1),(.3,1),(.16,1)], sack, 90, folds(.03, 12, .1, 3, .15), gap=2.9, thick=.016)
shape(b, lambda p: (p.x * oval(p.z)[0] * .93, p.y * oval(p.z)[1] * .93, p.z)); fit(b, .016); wear(b, LEG)
# hanging ropes with the ringer's wool grips (sallies) at different heights
def sally(P, L, r):
    """fat striped wool grip along the last part of a rope"""
    n = 3
    for k in range(n):
        a, c = P(k / n), P((k + 1) / n); o = tube('sally', [a, a.lerp(c, .5), c], [r * (.8 if k == 0 else 1.02), r * 1.12, r * (.75 if k == n - 1 else 1.02)], (red, cream)[k % 2], 14, 5, cap=True); sculpt(o, .006, 30, seed=k); wear(o, LEG)
N = 11
for i in range(N):
    a = math.radians(98 + (360 - 196) * i / (N - 1)); z1 = (.12, .3, .16, .4, .1)[i % 5] + .03 * R_.random(); r = .046 if i % 2 else .04; out = .045 + .02 * (i % 2)
    def at(z, a=a, i=i, out=out): X, Y = oval(z); q = a + .05 * math.sin(z * 6 + i); return V((math.sin(q) * (X + out), -math.cos(q) * (Y + out), z))
    zs = 1.24 + .15 * min(1, 2 * (1 - abs(i - 5) / 5)); ze = z1 + (.3 if i % 2 == 0 else .1); pts = [at(zs + (ze - zs) * k / 6) for k in range(7)]; o = rope('hang', pts, r, hemp if i % 2 else dark, 15, n=16); fit(o, .012); wear(o, LEG)
    if i % 2 == 0: sally(lambda t, at=at, ze=ze, z1=z1: at(ze + .02 + (z1 - ze) * t), 0, .062)
    else:                                                    # a knot and a frayed end
        kn = torus('knot', .036, .028, at(ze + .02), hemp, (12,0,0), 16, 8); wear(kn, LEG)
        t = lathe('fray', [(0,.03),(-.05,.045),(-.12,.06)], hemp, 20, lambda rr,z,q,s: (rr*(1+.2*s*math.sin(q*7)), z+.03*s*math.sin(q*5))); place(t, at(ze)); wear(t, LEG)
# the coils: four thick turns, each lower and wider, sagging a little and never quite level
rows = [(1.47,.3,.055),(1.415,.41,.062),(1.32,.505,.066),(1.2,.565,.068)]
under = lathe('under', [(1.46,.27),(1.42,.38),(1.33,.47),(1.2,.54),(1.13,.55)], sack, 90, gap=.75, thick=.016); shape(under, lambda p: (p.x, p.y * .74 + .035, p.z)); fit(under, .02); wear(under, SHO)
for k, (z, R, r) in enumerate(rows):
    g = (.62,.4,.34,.42)[k]; P = []
    for i in range(33):
        a = g + (TAU - 2 * g) * i / 32; P.append(V((math.sin(a) * R, -math.cos(a) * R * .74 + .035, z + .014 * math.sin(a * 3 + k * 2) - (.03 * max(0, math.cos(a)) if k else 0))))
    o = rope('coil', P, r, hemp if k % 2 == 0 else dark, 18, n=8); fit(o, .02, 1); wear(o, SHO)
    for e, q in ((0, P[0]), (1, P[-1])):                     # bronze ferrules close the ends beside the chest
        f = lathe('ferrule', [(-.045,.01),(-.04,r*1.02),(0,r*1.12),(.035,r*1.05),(.045,r*.9)], brz, 18); t = (P[1] - P[0]) if e == 0 else (P[-2] - P[-1]); f.data.transform(Matrix.Translation(q) @ t.normalized().to_track_quat('Z','Y').to_matrix().to_4x4()); wear(f, SHO)
# lashings that hold the coils together
for a in (1.15, 2.25, TAU - 2.25, TAU - 1.15, pi):
    P = [V((math.sin(a) * (R + r * .55), -math.cos(a) * (R + r * .55) * .74 + .035, z + r * 1.0)) for z, R, r in rows]; z, R, r = rows[-1]; P.append(V((math.sin(a) * (R + r), -math.cos(a) * (R + r) * .74 + .035, z - r * .7)))
    o = tube('lash', P, .024, red, 8, 5, flat=.55); fit(o, .03, 1); wear(o, SHO)
# two ends that are pulled upward by nothing
for sx in (1, -1):
    P = [(sx*.2,.36,1.36),(sx*.26,.47,1.42),(sx*.29,.5,1.58),(sx*.27,.48,1.74),(sx*.31,.5,1.9)] if sx > 0 else [(sx*.2,.36,1.36),(sx*.28,.46,1.4),(sx*.33,.47,1.52),(sx*.32,.47,1.66)]
    o = rope('rise', P, .036, hemp, 15, n=14); bind(o, 'Spine2')
    e, q = V(P[-1]), V(P[-2]); d = (e - q).normalized()
    for k in range(2): s = tube('sally', [e - d*(.13-.09*k), e - d*(.085-.09*k), e - d*(.04-.09*k)], [.045,.058,.045], (cream, red)[k], 12, 4); bind(s, 'Spine2')
sys.path.insert(0, 'tools/blender/gear'); from _z4 import pack      # keeps a fair share of triangles for small parts
pack(3400, 512, .03)
