# Wren's Scratched Gloves: soft leather, cut off at the fingers, bound with lamp cord; the right palm is worn through, her chisel still tucked in the left
import sys; sys.path.insert(0, 'tools/blender/gear')
from v6lib import *
begin('v6wraps')
LEA = mat('lea', (.34, .185, .09), (.17, .085, .042), scale=7, bump=.35, bumpscale=36, edge=.55, dirt=.6)
BASE = mat('base', (.12, .07, .035), (.07, .04, .02), scale=8, bump=.3)
CORD = mat('cord', (.60, .45, .26), (.40, .27, .14), scale=9, bump=.35, bumpscale=40, edge=.3, dirt=.7, dirtcolor=(.2, .11, .05))
WOOL = mat('wool', (.17, .27, .31), (.09, .15, .18), scale=8, bump=.4, bumpscale=70, edge=.45, dirt=.6)
WAX = mat('wax', (.70, .57, .37), (.52, .37, .21), scale=5, bump=.2, edge=.2, dirt=.6, dirtcolor=(.3, .14, .05))
STONE = mat('stone', (.52, .53, .56), (.33, .33, .37), scale=9, bump=.5, edge=.6, dirt=.6)
CHALK = mat('chalk', (.85, .85, .84), (.7, .7, .7), bump=.1, dirt=.1)
STEEL = mat('steel', (.42, .42, .46), (.22, .2, .21), scale=7, bump=.4, metal=True, edge=.8)
WOOD = mat('wood', (.42, .25, .12), (.22, .12, .055), scale=7, bump=.6, stretch=(1, 1, .3), edge=.5)
for side, x in (('Left', 1), ('Right', -1)):
    g = shell('glove', lambda co, w: co.x * x > 0 and sum(v for n, v in w.items() if 'ForeArm' in n or 'Hand' in n) > .5, .010, LEA, 5); A = Arm(side); S = Proj(g); RM = ring(A, S); sk = lambda t, a, o=0: A.skin(S, t, a * x, o); kn = (joint(side + 'HandMiddle1') - A.a).dot(A.d)
    wear(g); hv = joint(side + 'Hand'); tip = joint(side + 'HandMiddle2')
    fingers = {v.index for v in g.data.vertices if sum(e.weight for e in v.groups if any(q in g.vertex_groups[e.group].name for q in ('2', '3'))) > .55}
    WI = [x_.name for x_ in g.data.materials]; g.data.materials.append(WAX)
    palm = A.at(kn - .055, 0) - A.n * .05
    for p in g.data.polygons:
        if all(i in fingers for i in p.vertices): p.material_index = 1
        if x < 0 and p.normal.dot(A.n) < -.2 and (p.center - palm).length < .062 + .012 * math.sin(p.center.y * 160): p.material_index = 1
    F = []; H = []
    # a fat knitted cuff rolled at the elbow end
    for t, r, m in ((.06, .034, WOOL), (.105, .030, WOOL)):
        o = tube('roll', [A.at(t, TAU * k / 20, RM(t) + .014) for k in range(21)], r, m, 14, 5); shape(o, lambda c: c); q0 = [v.normal.copy() for v in o.data.vertices]
        for v, n in zip(o.data.vertices, q0): e = v.co - A.a; an = math.atan2(e.dot(A.f), e.dot(A.n)); v.co += n * .006 * math.sin(an * 26)
        F.append(o)
    wr = lambda t: RM(t) + .004 + .016 * math.sin(max(.03, min(.97, (t - .135) / .13)) * pi) ** .5; F.append(sheet('wrap', lambda u, v: A.at(.135 + .13 * v, TAU * u, wr(.135 + .13 * v)), 40, 16, BASE, .008))
    # cord, wound and wound again, never the same way twice
    rr = random.Random(4 + x)
    for t0, t1, turns, r in ((.148, .256, 5, .0125), (.245, .155, 1.5, .012)):
        n = int(turns * 14); F.append(baked(tube('cord', [(lambda t: A.at(t, TAU * turns * k / n, wr(t) + (.012 if t1 < t0 else .005)))(t0 + (t1 - t0) * k / n + .003 * math.sin(k * .9)) for k in range(n + 1)], r, CORD, 7, 2)))
    H.append(baked(tube('cross', [sk(.27, -1.2, .006), sk(.33, -.5, .005), sk(kn - .02, .3, .005), sk(kn - .015, 1.0, .005)], .012, CORD, 7, 4))); H.append(baked(tube('cross', [sk(.27, 1.2, .006), sk(.33, .5, .008), sk(kn - .02, -.3, .008), sk(kn - .015, -1.0, .005)], .012, CORD, 7, 6)))
    H.append(baked(tube('band', [sk(kn - .012, TAU * k / 16, .005) for k in range(17)], .0115, CORD, 7, 3)))
    # loose ends
    e = sk(.19, .9, .02); F.append(tube('end', [e, e + A.dir(.9 * x) * .03 + V((0, 0, -.03)), e + A.dir(.9 * x) * .035 + V((0, 0, -.10))], [.012, .011, .014], CORD, 7, 4))
    # tally scratches on the back of the hand cuff
    if x > 0:                                                                 # the chisel, pushed under the cord on the outside of the arm
        a0 = -.35; c0, c1 = sk(.27, a0, .045), sk(.13, a0, .080); d = (c1 - c0).normalized(); F.append(tube('steel', [c0 + d * -.05, c0, c1], [.018, .016, .018], STEEL, 8, 3)); F.append(ray('blade', c0 - d * .02, -d, A.f, .10, .034, STEEL, .011, tip=4))
        F.append(sculpt(tube('handle', [c1 - d * .005, c1 + d * .05, c1 + d * .11, c1 + d * .165], [.022, .031, .027, .037], WOOD, 12, 5), .003, 12)); F.append(tube('ring', [c1 + d * .0, c1 + d * .016], .025, STEEL, 10, 2))
    else:                                                                     # two flat stones that swing from the cord
        for k, (a, l, r) in enumerate(((.5, .085, .048), (-.45, .13, .043))):
            p = sk(.215, a, .03); q = p + A.dir(a * x) * .028 + V((0, 0, -l)); F.append(tube('str', [p, p + A.dir(a * x) * .02, q], .006, CORD, 6, 3)); b = ball('st', (r, .016, r * 1.15), (0, 0, 0), STONE, 4); sculpt(b, .004, 20, seed=k)
            paint(b, CHALK, lambda c, n: abs(c.z) < r * .5 and min(abs(c.x - h * r) for h in (-.4, -.1, .2)) < .0035 or abs(c.x * .9 + c.z * .5) < .0035 and abs(c.x) < r * .6); b.data.transform(Matrix.Rotation(math.radians(70 + 25 * k), 4, 'Z')); F.append(place(b, q + V((0, 0, -r * .8))))
    for o in F: bind(o, side + 'ForeArm')
    for o in H: bind(o, side + 'Hand')
pack(tris=3000, tex=512, cage=.03)
