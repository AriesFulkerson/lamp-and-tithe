import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from z3_common import *
# Coin-Cutter's Hood: a tall green peak bent back like a money bag's neck, clipped coins sewn down its spine like scales and jingling over his brow
begin('z3chood', 8); rr = random.Random(8)
green = mat('green', (.05, .135, .095), (.024, .065, .05), scale=6, bump=.55, bumpscale=70, edge=.55, dirt=.85, dirtcolor=(.01, .03, .025))
inner = mat('inner', (.20, .13, .05), (.10, .06, .03), scale=7, bump=.4, dirt=.8)
gold = mat('gold', (.70, .46, .13), (.40, .23, .06), scale=9, bump=.12, metal=True, edge=.12, dirt=.4, dirtcolor=(.14, .06, .01))
trimm = mat('trim', (.62, .38, .10), (.36, .19, .05), scale=14, bump=.6, bumpscale=50, dirt=.7)
# rings up the hood: height, how far back, radius, lean, half opening at the front
R = [(1.17, .02, .455, 0, .42), (1.27, .02, .415, 0, .30), (1.36, .02, .345, 0, .20), (1.43, .02, .285, 0, .52), (1.52, .015, .278, 0, .80), (1.62, .01, .277, 0, .84), (1.72, .01, .268, 0, .72), (1.81, .01, .245, 4, .40), (1.88, .025, .212, 10, .02), (1.98, .055, .165, 18, 0), (2.09, .10, .125, 30, 0),
    (2.19, .175, .092, 50, 0), (2.25, .275, .066, 75, 0), (2.245, .38, .046, 105, 0), (2.19, .455, .026, 130, 0)]
K = [catmull([(r[0], r[1], r[2]) for r in R], 5), catmull([(r[3], r[4], 0) for r in R], 5)]; N = len(K[0]); S = 56
def pt(i, u):
    i = min(N - 1, max(0, i)); j = min(int(i), N - 2); f = i - j; a_, b_ = K[0][j].lerp(K[0][j + 1], f), K[1][j].lerp(K[1][j + 1], f); z, y, r = a_; t, op = math.radians(b_.x), max(0, b_.y)
    a = pi + u * (pi - op); x, q = math.sin(a) * r, -math.cos(a) * r; s = i / (N - 1); fw = max(0, math.cos(a)); jut = fw ** 3 * .05 * max(0, 1 - abs(z - 1.80) / .14)
    w = 1 + (.035 * math.sin(a * 7 + z * 9) + .02 * math.sin(a * 12 + 1)) * (1 if s < .2 or s > .6 else .35)
    sq = 1.10 if z < 1.42 else 1.; x *= w * sq; q *= w
    return V((x, y + q * math.cos(t) - jut, z - q * math.sin(t) * 1.0))
vs = [pt(i, k / S * 2 - 1) for i in range(N) for k in range(S + 1)]; W = S + 1
hood = from_data('hood', vs, [(i * W + k, i * W + k + 1, (i + 1) * W + k + 1, (i + 1) * W + k) for i in range(N - 1) for k in range(S)], green)
bm = bmesh.new(); bm.from_mesh(hood.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.002); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(hood.data); bm.free()
if sum(p.normal.dot(p.center - V((0, .02, p.center.z))) for p in hood.data.polygons) < 0: hood.data.flip_normals()
fit(hood, .02); lo(hood, 840)
def nrm(i, u): e = .02; n = (pt(i, u + e) - pt(i, u - e)).cross(pt(i + .4, u) - pt(i - .4, u)).normalized(); c = pt(i, 0).lerp(pt(i, .999), .5); return n if n.dot(pt(i, u) - c) > 0 else -n
P = [hood]
# rolled gold-stitched edge round the face, and along the hem
i0, i1 = 14, 39
edge = [pt(i, -1) for i in range(i0, i1, 2)] + [pt(i1, 0.999)] + [pt(i, 1) for i in range(i1 - 1, i0 - 1, -2)]
P.append(lo(tube('edge', edge, .017, trimm, 8, 3), 230))
P.append(lo(tube('hem', [pt(0, u) for u in [k / 24 * 2 - 1 for k in range(25)]], .016, trimm, 7, 2), 200))
# the fringe over his brow: small clipped coins on threads
sd = 0
for i, s in [(28, -1), (31, -1), (34, -1), (37, -1), (39.5, 1), (37, 1), (34, 1), (31, 1), (28, 1)]:
    p = pt(i, .97 * s if i < 39 else 1.) + V((0, -.018, -.012)); r = rr.uniform(.030, .037); L = rr.uniform(.004, .018); sd += 1
    n = V((p.x * 1.0, -.25, 0)); c = coin(r, gold, sd); stick(c, p - V((0, 0, L + r)), n, roll=rr.uniform(-20, 20)); P += [lo(c, 44)]
# coins like scales down the spine, largest at the nape
for k in range(13):
    i = N - 4 - k * 4.55; r = .026 + .036 * min(1, k / 7); p, n = pt(i, 0), nrm(i, 0); up = (pt(i + 1, 0) - pt(i - 1, 0)).normalized()
    c = coin(r, gold, 40 + k); stick(c, p + n * .014 + up * .0, n + up * .35, up, rr.uniform(-25, 25)); P.append(lo(c, 44))
# hanging from the shoulder hem
for k in range(15):
    u = -1 + 2 * (k + .5) / 15; p, n = pt(0, u), nrm(0, u); r = rr.uniform(.034, .044); c = coin(r, gold, 70 + k); stick(c, p + n * .008 - V((0, 0, r * .95 + .008)), V((n.x, n.y, 0)), roll=rr.uniform(-15, 15)); P.append(lo(c, 40))
# one great uncut coin swings from the tip
tip = pt(N - 1, 0); c = coin(.074, gold, 3, .13, 14); stick(c, tip - V((0, -.005, .125)), (.35, 1, .1)); P += [lo(c, 60), lo(tube('cord', [tip + V((0, -.01, .02)), tip - V((0, -.008, .06))], [.022, .011], trimm, 7, 3), 40)]
P.append(lo(torus('tie', .064, .014, pt(N - 14, 0).lerp(pt(N - 14, .999), .5), trimm, (-62, 0, 0), 18, 7), 90))
for o in P:
    c = sum((v.co for v in o.data.vertices), V()) / len(o.data.vertices)
    if o is hood or o.name == 'hem': continue
    bind(o, 'Head')
def hw(o):                                              # stiff on the head above the neck, soft on the shoulders below
    wear(o, CLOAK); even(o); h = o.vertex_groups.get('Head') or o.vertex_groups.new(name='Head')
    for v in o.data.vertices:
        t = min(1, max(0, (v.co.z - 1.30) / .16)); t = t * t * (3 - 2 * t)
        for g in list(v.groups): o.vertex_groups[g.group].add([v.index], g.weight * (1 - t), 'REPLACE')
        if t > 0: h.add([v.index], t, 'ADD')
hw(hood); hw(P[2])
for o in P:
    if o.name.startswith('coin') and max(v.co.z for v in o.data.vertices) < 1.40: follow(o, hood)
ship()
