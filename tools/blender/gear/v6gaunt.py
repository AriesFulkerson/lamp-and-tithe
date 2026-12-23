# Pikeman's Gauntlets: long plates, a cuff of hammered sun points, fingers that have forgotten how to open
import sys; sys.path.insert(0, 'tools/blender/gear')
from v6lib import *
begin('v6gaunt')
IRON = mat('iron', (.40, .35, .35), (.19, .13, .12), scale=6, bump=.35, bumpscale=24, metal=True, edge=.7, dirt=.45, dirtcolor=(.07, .03, .02))
SUN = mat('sun', (.46, .125, .022), (.20, .045, .016), scale=7, bump=.35, bumpscale=20, metal=True, edge=.4, dirt=.65, dirtcolor=(.06, .018, .01))
LEA = mat('lea', (.17, .085, .06), (.08, .04, .03), scale=7, bump=.5, bumpscale=40, edge=.5)
RED = mat('red', (.42, .03, .025), (.16, .014, .014), scale=6, bump=.5, bumpscale=60, edge=.4)
WOOD = mat('wood', (.36, .22, .12), (.18, .1, .05), scale=6, bump=.7, bumpscale=20, edge=.5)
g = shell('glove', lambda co, w: co.x > 0 and sum(v for n, v in w.items() if 'ForeArm' in n or 'Hand' in n) > .5, .009, LEA, 4); G = [g]
A = Arm('Left'); S = Proj(g); RM = ring(A, S); W = []; H = []; sk = lambda t, a, o=0: A.skin(S, t, a, o)
k1 = (joint('LeftHandMiddle1') - A.a).dot(A.d); print('KNUCKLE t', k1)
# the bell cuff: hammered, wider toward the elbow, long on the outside and short where it would touch his ribs
def cuff(u, v):
    a = TAU * u; o = .5 + .5 * math.cos(a - .35); t = .235 - (.19 + .075 * o) * v; return A.at(t, a, max(.122 + .062 * v ** .8 + .03 * v ** 5, RM(t) + .02) + (.004 * math.cos(a * 6)) * v)
c = sculpt(sheet('cuff', cuff, 60, 20, IRON, .014), .004, 16, 'cells', 3);  W.append(c)
W.append(tube('rim', [cuff(k / 30, 1) for k in range(31)], .013, SUN, 8, 2)); W.append(tube('rim', [cuff(k / 30, .5) + A.dir(TAU * k / 30) * .006 for k in range(31)], .008, SUN, 7, 2)); W.append(tube('rim', [cuff(k / 30, .02) for k in range(31)], .011, SUN, 7, 2))
for a, L in ((-1.35, .11), (-.8, .15), (-.2, .21), (.4, .23), (1.0, .17), (1.55, .12)):
    p = cuff(a / TAU % 1, .8) + A.dir(a) * .012; W.append(ray('pt', p, -A.d + A.dir(a) * .42, A.dir(a + pi / 2), L, .044, SUN, .013, tip=1.1))
    W.append(baked(ball('riv', .012, cuff(a / TAU % 1, .74) + A.dir(a) * .014, IRON, 2)))
# a rag of the banner knotted round the wrist, then sliding plates down to the knuckles
W.append(sculpt(tube('rag', [sk(.262 + .008 * math.sin(k * 2), TAU * k / 14, .016) for k in range(15)], .02, RED, 9, 3), .008, 16))
for q, a in ((.13, .5), (.1, .15)): W.append(tube('ragend', [sk(.262, 1.2, .02), sk(.23, 1.2 + a, .055), sk(.262, 1.2 + a, .055) + V((0, -.02, -q))], [.018, .024, .01], RED, 8, 4, flat=.35))
for i, (t0, t1, w, out) in enumerate(((.285, .335, 1.35, .024), (.32, .372, 1.25, .019), (.357, .405, 1.15, .015))):
    o = sheet('lame', lambda u, v: sk(t0 + (t1 - t0) * v + .012 * math.cos((u - .5) * pi) * v, (u - .5) * 2 * w, out + .007 * v), 22, 5, IRON, .01); modify(o, 'SMOOTH', factor=.5, iterations=4); fit(o, .014); H.append(o)
    H.append(tube('le', [o_ for o_ in (sk(t1 + .012 * math.cos((u / 12 - .5) * pi), (u / 12 - .5) * 2 * w, out + .01) for u in range(13))], .006, SUN, 6, 2))
for a in (-.62, -.2, .22, .62):                                                      # knuckle studs
    p = sk(k1 - .008, a, .012); H.append(ray('kn', p, A.dir(a) + A.d * .35, A.d, .055, .024, SUN, .02, tip=1.3))
for o in W: bind(o, 'LeftForeArm')
for o in H: bind(o, 'LeftHand')
wear(g)
def side(o, a, b):
    q = mirror(o)
    for v in q.vertex_groups: v.name = v.name.replace(a, b) if a in v.name else v.name
    return q
for o in G + W + H: side(o, 'Left', 'Right')
pack(tris=3000, tex=512, cage=.034)
