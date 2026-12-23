# Wren's Hood: a big soft pointed wool hood, mended with candle wick, two wren feathers, a long scarf; the flame burns just under its lip
import sys; sys.path.insert(0, 'tools/blender/gear')
from v6lib import *
begin('v6hood')
WOOL = mat('wool', (.42, .235, .115), (.24, .125, .06), scale=6, bump=.4, bumpscale=60, edge=.35, dirt=.6, fine=.3)
DARK = mat('dark', (.23, .13, .075), (.13, .07, .04), scale=6, bump=.8, bumpscale=70, edge=.4, dirt=.6)
PATCH = mat('patch', (.20, .33, .37), (.11, .19, .22), scale=8, bump=.8, bumpscale=80, edge=.4, dirt=.5)
OCH = mat('ochre', (.62, .37, .11), (.40, .21, .06), scale=8, bump=.8, bumpscale=80, edge=.4, dirt=.5)
WICK = mat('wick', (.80, .68, .46), (.60, .46, .28), scale=9, bump=.4, bumpscale=50, edge=.2, dirt=.45, dirtcolor=(.3, .17, .08))
SCARF = mat('scarf', (.50, .27, .055), (.30, .145, .03), scale=7, bump=.4, bumpscale=50, edge=.3, dirt=.7, dirtcolor=(.16, .09, .045))
WARM = glow('warm', (1., .42, .1), .07, (.62, .3, .1))
F1 = mat('f1', (.62, .40, .20), (.40, .23, .10), scale=9, bump=.3, edge=.3, dirt=.3); F2 = mat('f2', (.13, .07, .04), (.09, .05, .03), scale=9, bump=.3, dirt=.3)

# rings along a bent spine: (centre y, z, x), radius across, radius deep, half opening at the front
K = [((0, .055, 1.40), .315, .285, .95), ((0, .055, 1.50), .30, .275, .92), ((0, .06, 1.62), .272, .262, .90), ((0, .075, 1.74), .262, .25, .86), ((0, .115, 1.86), .235, .215, .80), ((.004, .175, 1.955), .185, .165, .55), ((.012, .25, 2.02), .135, .13, 0), ((.03, .35, 2.045), .095, .095, 0), ((.055, .455, 2.01), .065, .066, 0), ((.085, .53, 1.925), .046, .046, 0), ((.10, .555, 1.83), .03, .03, 0), ((.10, .55, 1.77), .006, .006, 0)]
Cn = catmull([k[0] for k in K], 7); Rd = catmull([k[1:] for k in K], 7); M = len(Cn) - 1
def pt(v, a, out=0):
    f = min(M - 1e-6, max(0, v * M)); i = int(f); k = f - i; c = Cn[i].lerp(Cn[i + 1], k); r = Rd[i].lerp(Rd[i + 1], k); t = (Cn[min(M, i + 2)] - Cn[max(0, i - 1)]).normalized(); t = (t + V((0, 0, .9 * max(0, 1 - f / (M * .4))))).normalized()
    s = V((1, 0, 0)); b = t.cross(s).normalized(); s = b.cross(t); sag = 1 + .035 * math.sin(a * 3 + v * 9) * (1 - v)          # b points back when t points up
    b = b if b.dot(V((0, 1, -.3))) > 0 else -b; return c + s * math.sin(a) * (r.x + out) * sag - b * math.cos(a) * (r.y + out) * sag
def op(v):
    f = min(M - 1e-6, max(0, v * M)); i = int(f); return max(0, Rd[i].lerp(Rd[i + 1], f - i).z)
def hood(u, v): g = op(v); return pt(v, g + (TAU - 2 * g) * u)
h = sheet('hood', hood, 84, 84, WOOL, 0); bm = bmesh.new(); bm.from_mesh(h.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0008); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(h.data); bm.free()
sculpt(h, .017, 5, seed=2); sculpt(h, .010, 9, 'ridged', 4, stretch=(1, 1, 1.6)); fit(h, .022); modify(h, 'SMOOTH', factor=.5, iterations=2); o0 = V((0, .06, 1.62))
modify(h, 'SOLIDIFY', thickness=.026, offset=0); paint(h, WARM, lambda c, n: c.z > 1.5 and c.y < .24 and n.dot(V((c.x, c.y - .06, max(0, c.z - 1.75)))) < -.03)
P = [h]; S = Proj(h)
top = next(k / 200 for k in range(200) if op(k / 200) <= .02 and k > 60)
ed = [pt(top * k / 16, op(top * k / 16)) for k in range(17)] + [pt(top * k / 16, -op(top * k / 16)) for k in range(15, -1, -1)]
br = tube('brim', ed, [.036 + .004 * math.sin(k * 2.1) for k in range(len(ed))], WOOL, 12, 5); fit(br, .012); sculpt(br, .008, 14); P.append(br)
# wick stitches round the lip
for k in range(2, len(ed) - 3):
    for j in (0,):
        a, b = ed[k], ed[min(k + 1, len(ed) - 1)]; t = (b - a).normalized(); o = (a - V((0, .10, 1.62))); o = (o - t * o.dot(t)).normalized(); fr = V((0, -1, .25)); fr = (fr - t * fr.dot(t)).normalized()
        P.append(baked(tube('st', [a + fr * .034 - o * .012, a + (fr + o).normalized() * .043 + t * .012, a + o * .042 + t * .024, a + (o - fr * .7).normalized() * .038 + t * .03], .0125, WICK, 6, 3)))
# the long mend from the lip to the tip: big crossed stitches, meant to be seen from above
def spine(f, w): q = pt(f, pi + w); return q
def onto(p, c, out=.0):
    h_ = S.hit(p + (p - c).normalized() * .15, c - p, .4); return (h_[0] + h_[1] * out, h_[1]) if h_ else (p, (p - c).normalized())
def ctr(f): i = min(M, int(f * M)); return Cn[i]
seam = []
for k in range(11):
    f = .30 + .50 * k / 10; c = ctr(f); a, n = onto(pt(f, pi), c, .004); seam.append(a); w = .20 + .25 * f
    p1, _ = onto(pt(f - .012, pi - w), c, .006); p2, _ = onto(pt(f + .016, pi + w), c, .006); p3, _ = onto(pt(f - .012, pi + w), c, .006); p4, _ = onto(pt(f + .016, pi - w), c, .006)
    P.append(baked(stitch('x', p1, p2, n, WICK, .0135, .008)))
    if k % 2 == 0: P.append(baked(stitch('x', p3, p4, n, WICK, .0135, .014)))
P.append(baked(tube('seam', seam, .012, DARK, 7, 3)))
# patches with wick all round
def patch(f0, a0, hf, ha, m, tw=.0):
    q = lambda u, v, o: onto(pt(f0 + (v - .5) * 2 * hf + tw * (u - .5), a0 + (u - .5) * 2 * ha * (1 + .12 * math.sin(v * 5))), ctr(f0), o)
    P.append(baked(sculpt(sheet('patch', lambda u, v: q(u, v, .010)[0], 14, 14, m, .012), .003, 20)))
    for k in range(3):
        e = (k + .5) / 3
        for (u, v), (x, y) in (((e, .13), (e, -.13)), ((e, .87), (e, 1.13)), ((.13, e), (-.13, e)), ((.87, e), (1.13, e))): p1, n = q(u, v, .018); p2, _ = q(x, y, .008); P.append(baked(stitch('ps', p1, p2, n, WICK, .011, .006)))
patch(.30, 1.95, .045, .33, PATCH, .02); patch(.20, -2.25, .05, .30, OCH, -.02); patch(.385, -1.75, .032, .28, DARK, .01)
# feathers in a loop of wick on his left side
def feather(at, d, side, L, w, seed):
    d = V(d).normalized(); side = V(side); side = (side - d * side.dot(d)).normalized(); up = d.cross(side); at = V(at)
    q = lambda u, v: at + d * L * v + side * (u - .5) * 2 * w * math.sin(min(1, .06 + v * 1.0) ** .75 * pi * .97) ** .7 * (1 + .1 * math.sin(v * 40 + seed)) + up * (.10 * v * v * L * 2 - .10 * w * abs(u - .5) * 2) + side * .1 * L * v * v
    o = sheet('fea', q, 10, 46, F1, .007); paint(o, F2, lambda c, n: math.sin((c - at).dot(d) / L * 34 + abs((c - at).dot(side)) * 22) > .25); P.append(o); P.append(tube('quill', [q(.5, k / 5) + up * .003 for k in range(6)], [.008, .007, .006, .005, .004, .002], WICK, 6, 3))
b0, bn = onto(pt(.27, 1.45), ctr(.27), .012)
feather(b0 - V((0, 0, .05)), (.42, .22, 1), (.8, .6, 0), .40, .044, 1); feather(b0 + V((0, .03, -.05)), (.62, .5, .85), (.6, .7, -.6), .33, .040, 2)
P.append(tube('hold', [onto(pt(.245 + .02 * math.cos(k * .8), 1.25 + .4 * k / 6), ctr(.26), .012)[0] for k in range(7)], .013, WICK, 8, 3))
for o in P: bind(o, 'Head')
wear(h, ['Head', 'Neck'])
for v in h.data.vertices:                                                          # soft only at the bottom, stiff from the ears up
    k = min(1, max(0, (v.co.z - 1.42) / .12))
    for g in v.groups: g.weight *= 1 - k
    (h.vertex_groups.get('Head') or h.vertex_groups.new(name='Head')).add([v.index], max(k, .001), 'ADD')
# the scarf: two fat turns and a tail down the front, one down the back
def turn(R0, R1, z, r, ph, tilt):
    o = tube('scarf', [V((math.sin(TAU * k / 20) * R0, .045 - math.cos(TAU * k / 20) * R1, z + tilt * math.cos(TAU * k / 20 + ph) + .012 * math.sin(k * 2.2))) for k in range(21)], r, SCARF, 16, 6); nn = [v.normal.copy() for v in o.data.vertices]
    for v, n in zip(o.data.vertices, nn): a = math.atan2(v.co.x, .045 - v.co.y); v.co += n * (.006 * math.sin(a * 22 + v.co.z * 40) + .006 * math.sin(a * 5))
    fit(o, .012); return o
B = [turn(.315, .285, 1.365, .062, .4, -.018), turn(.30, .275, 1.425, .052, 2.2, .014)]
BD = Proj(body())
def tail(x0, x1, z0, z1, y, w, back=False):
    sg = 1 if back else -1
    def q(u, v):
        z = z0 + (z1 - z0) * v; x = x0 + (x1 - x0) * v + (u - .5) * w * (1 + .25 * v) + .012 * math.sin(v * 7); h_ = BD.hit((x, sg * 1.2, z), (0, -sg, 0)); yy = h_[0].y if h_ else y
        return V((x, (max(yy, y + .09 * v) if back else min(yy, y)) + sg * (.03 + .008 * math.sin(u * 9 + v * 4)), z - .015 * abs(math.sin(u * 14)) * (v > .97)))
    o = sheet('tail', q, 16, 50, SCARF, .02); modify(o, 'SMOOTH', factor=.5, iterations=6); fit(o, .012); paint(o, WICK, lambda c, n: any(abs((c.z - z1) - e) < .014 for e in (.05, .10))); paint(o, PATCH, lambda c, n: abs((c.z - z1) - .075) < .011); B.append(o)
    for k in range(6): p = q((k + .5) / 6, 1); B.append(tube('fr', [p + V((0, 0, .008)), p - V((0, 0, .035)), p - V((.004 * math.sin(k * 3), 0, .075))], [.011, .010, .014], SCARF, 6, 2))
tail(.13, .16, 1.37, .98, -.20, .13)
B.append(sculpt(blob('knot', [((.13, -.262, 1.375), (.07, .05, .06)), ((.10, -.255, 1.345), .045)], SCARF, .01, 3), .008, 16))
for o in B: wear(o, ['Neck', 'Spine2', 'Spine1', 'Spine', 'LeftShoulder', 'RightShoulder', 'Head', 'Hips'])
pack(tris=3000, tex=512, cage=.032)
