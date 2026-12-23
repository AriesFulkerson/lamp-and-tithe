import sys; sys.path[:0] = ['tools/blender', 'tools/blender/gear']
from _z4 import *
# THE ROOT-HEM CLOAK: moss cloth whose hem has gone to root. Big leaves and pale buds sprout on the shoulders, some roots end in a clean cut
begin('z4gcloak', 32)
moss = mat('moss', (.20,.36,.13), (.08,.19,.09), scale=6, bump=.8, bumpscale=48, edge=.7, dirt=.8, dirtcolor=(.015,.04,.04), low=(.30,.21,.12), lowto=(.12,.55))
leafm = mat('leaf', (.32,.52,.20), (.15,.32,.15), scale=9, bump=.35, edge=.8, dirt=.7, dirtcolor=(.02,.06,.04))
leaf2 = mat('leaf2', (.20,.42,.30), (.10,.25,.20), scale=9, bump=.35, edge=.8, dirt=.7, dirtcolor=(.02,.05,.05))
bark = mat('root', (.46,.30,.16), (.23,.14,.075), scale=9, bump=.9, bumpscale=42, edge=.9, dirt=.8, dirtcolor=(.05,.03,.02))
raw = mat('cutwood', (.95,.82,.58), (.80,.62,.38), scale=20, bump=.2, edge=.3, dirt=.2)
budm = mat('bud', (.82,.87,.98), (.55,.62,.85), scale=6, bump=.2, edge=.5); lite = glow('budlight', (.42,.78,1.), .9)
rr = random.Random(9)
# profile of the long part: z -> half width, back depth
Pz = [(1.46,.27,.29),(1.34,.40,.36),(1.18,.47,.385),(.95,.50,.40),(.65,.53,.42),(.35,.585,.47),(.10,.67,.55)]
def prof(z):
    for (z0,a0,b0),(z1,a1,b1) in zip(Pz, Pz[1:]):
        if z >= z1: q = max(0, min(1, (z0 - z) / (z0 - z1))); return a0 + (a1 - a0) * q, b0 + (b1 - b0) * q
    return Pz[-1][1:]
def cape(u, v, out=0.):
    z = 1.46 - 1.34 * u; a, b = prof(z); th = v * (1.72 - .20 * u)                                              # th 0 = straight back
    k = max(0, u - .22) / .78; w = math.sin(th * 7.5 + math.sin(th * 3) * .8) * .10 * k + math.sin(th * 13 + 1) * .025 * k
    r = 1 + w * 1.6; return V((math.sin(th) * (a * r + out), .01 + math.cos(th) * (b * r + out) * (1 if math.cos(th) > 0 else .72), z + .05 * k * math.sin(th * 9 + 2) * (u > .8)))
c = budget(sheet('cape', 80, 120, cape, moss), 620); facing(c, (0, 1, 0)); sculpt(c, .012, 9, 'ridged', 2); drape(c)
# the hem: roots start as veins in the cloth, thicken and curl away over the ground
ob = []; cuts = []
N = 13
for i in range(N):
    v = -1 + 2 * (i + .5) / N + rr.uniform(-.04, .04); u0 = rr.uniform(.36, .80); r = rr.choice((.032, .044, .060)) * rr.uniform(.9, 1.1); s = rr.choice((1, -1)); big = rr.uniform(.16, .36)
    p0 = cape(u0, v, -.005); p1 = cape((u0 + 1) / 2, v + s * .06, .012); p2 = cape(.95, v - s * .04, .02); d = V((p2.x, p2.y - .02, 0)).normalized(); t = V((-d.y, d.x, 0)) * s
    if i % 5 == 2:
        e = p2 + d * .075 + V((0, 0, -.03)); ob.append(tube('root', [p0, p1, p2, e], [r * .3, r * .8, r * 1.15, r * 1.1], bark, 9, 4, cap=False)); cuts.append(cyl('cut', r * 1.12, r * 1.05, .012, m=raw, sides=10, bevel=0)); on(cuts[-1], Matrix.Translation(e) @ (e - p2).to_track_quat('Z', 'Y').to_matrix().to_4x4())
    else:
        q = [p0, p1, p2, V((*(p2 + d * big * .45 + t * .02).xy, .060)), V((*(p2 + d * big * .85 + t * .09).xy, .075)), V((*(p2 + d * big * .75 + t * .20).xy, .15)), V((*(p2 + d * big * .45 + t * .17).xy, .19))]
        ob.append(tube('root', q, [r * .3, r * .85, r * 1.2, r * 1.15, r * .85, r * .55, r * .15], bark, 9, 4))
    if i % 2: h = cape(.80, v, .015); ob.append(tube('side', [p1, h + t * .05, h + t * .11 + V((0, 0, -.09)), h + t * .10 + d * .05 + V((0, 0, -.16))], [r * .6, r * .55, r * .4, r * .1], bark, 7, 3))
R = budget(join(ob, 'roots'), 920); sculpt(R, .007, 17, 'ridged', 3); drape(R); K = budget(join(cuts, 'cuts'), 90); drape(K)
# the yoke: thick moss over the shoulders
y = shell('yoke', lambda co, w: sum(x for n, x in w.items() if 'Head' in n) < .3 and co.z > 1.13 and abs(co.x) < .44 and not any(q in n and x > .3 for n, x in w.items() for q in ('ForeArm', 'Hand')), .032, moss, 10, .014); sculpt(y, .022, 9, 'noise', 4); wear(y); budget(y, 400)
# leaves in three shingled rows over the shoulders, longest at the outside
def leaves(name, n, z, L, W, m, a0, a1, tilt, seed):
    q = random.Random(seed); out = []
    for i in range(n):
        a = a0 + (a1 - a0) * (i + .5) / n + q.uniform(-.05, .05); d = V((math.sin(a), -math.cos(a), 0)); c, nn = near(d * .45 + V((0, .03, z))); side = abs(math.sin(a)); l = L * (1 + .35 * side) * q.uniform(.88, 1.15)
        p = leaf(name, l, W * (1 + .2 * side), m, curl=.35, cup=-.35, n=4, k=2, seed=seed + i); place(p, (0, 0, 0), (tilt - 14 * side + q.uniform(-7, 7), q.uniform(-10, 10), 0)); place(p, c + d * .035 + V((0, 0, .03)), (0, 0, math.degrees(a))); out.append(p)
    o = budget(join(out, name), 9999); drape(o); return o
leaves('l0', 14, 1.17, .27, .10, leaf2, .75, TAU - .75, 58, 3)
leaves('l1', 13, 1.29, .26, .095, leafm, .55, TAU - .55, 44, 20)
leaves('l2', 10, 1.38, .19, .075, leaf2, .60, TAU - .60, 30, 40)
# ivy that has started down his back
q = []
for v0, v1, u1, sd in ((-.10,-.34,.60,1),(.16,.30,.70,2),(.02,.05,.48,3)):
    P = [cape(.12 + (u1 - .12) * t / 6, v0 + (v1 - v0) * t / 6 + .035 * math.sin(t * 1.9 + sd), .022) for t in range(7)]; q.append(tube('ivy', P, [.016,.016,.014,.013,.012,.010,.005], bark, 5, 2))
    for i in range(1, 7):
        for k in (1, -1):
            if (i + sd) % 3 == 0 and k > 0: continue
            p = leaf('iv', .125, .050, leafm if i % 2 else leaf2, cup=-.3, n=3, seed=i); d = V((k * .8, .12, -.65)).normalized(); on(p, Matrix.Translation(P[i] + V((0, .015, 0))) @ d.to_track_quat('-Y', 'Z').to_matrix().to_4x4()); q.append(p)
q = budget(join(q, 'ivy'), 480); drape(q)
# buds on short stems, standing up from the shoulders
for s in (1, -1):
    for x, yy, h, r in ((.27,.02,.13,.042),(.36,-.05,.09,.034),(.33,.12,.10,.036)):
        c, nn = near((s * x, yy, 1.45)); t = c + V((s * .05, 0, h)); g = tube('st', [c, c + V((s * .01, 0, h * .6)), t], [.014,.011,.012], leafm, 6, 3)
        b = lathe('bud', [(-.03,.006),(-.01,r*.8),(r*.9,r),(r*2.0,r*.55),(r*2.7,.004)], budm, 18, lambda R, z, a, q: (R * (1 + .10 * math.sin(a * 4 + z * 30)), z)); paint(b, lite, lambda co, n, r=r: co.z > r * 1.75); place(b, t, (0, s * 22, 0)); q = budget(join([g, b], 'budst'), 52); wear(q)
# clasp: a loop of root across the chest with one cut end
c1 = tube('clasp', [(-.24,-.16,1.33),(-.13,-.255,1.25),(0,-.30,1.215),(.13,-.255,1.25),(.24,-.16,1.33)], [.020,.026,.030,.026,.020], bark, 9, 6); fit(c1, .015); c2 = tube('knot', [(-.05,-.315,1.25),(.03,-.345,1.23),(.045,-.33,1.17),(-.03,-.33,1.165),(-.045,-.33,1.21),(.02,-.335,1.09)], [.016,.021,.020,.020,.019,.010], bark, 8, 5); q = join([c1, c2], 'clasp'); sculpt(q, .005, 18, 'ridged'); wear(q, ['Spine2', 'Spine1'])
pack(3500, 1024, .015, 256)
