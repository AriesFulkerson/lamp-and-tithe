import sys; sys.path.insert(0, r'tools/blender/z7')
from lib7 import *
# The Tallyman's Ledger: a storm of paper with an open book for a face
start('z7ledger', 7)
rig_custom([('Hips', None, (0, 0, .5)), ('S0', 'Hips', (0, 0, .7)), ('S1', 'S0', (0, 0, 1.4)), ('S2', 'S1', (0, 0, 2.1)), ('Book', 'S2', (0, 0, 3.0)), ('CL', 'Book', (.06, .05, 3.6)), ('CR', 'Book', (-.06, .05, 3.6)),
  ('ArmL', 'S2', (.75, -.1, 2.95)), ('ForeL', 'ArmL', (1.45, -.25, 2.45)), ('ArmR', 'S2', (-.75, -.1, 2.95)), ('ForeR', 'ArmR', (-1.45, -.25, 2.45)), ('W0', 'S0', (0, 0, .7)), ('W1', 'S1', (0, 0, 1.4)), ('W2', 'S2', (0, 0, 2.1))])
paper = mat('paper', (.60, .47, .30), (.34, .23, .13), scale=6, bump=.15, edge=.3, dirt=.75, dirtcolor=(.12, .05, .04)); page2 = mat('page2', (.40, .30, .20), (.20, .13, .09), scale=6, bump=.15, edge=.3, dirt=.8, dirtcolor=(.08, .03, .03))
ink = mat('ink', (.09, .05, .10), (.03, .02, .04), scale=3, bump=.4, stretch=(1, 1, .3), edge=.7); inkw = mat('inkw', (.07, .03, .05), (.04, .02, .03), scale=12, bump=0); blood = mat('blood', (.34, .025, .035), (.16, .01, .02), scale=9, bump=0)
hide = mat('hide', (.13, .035, .045), (.045, .015, .025), scale=5, bump=.45, edge=.7); gold = mat('gold', (.55, .34, .11), (.22, .11, .04), scale=8, bump=.3, metal=True, edge=.8); iron = mat('iron', (.26, .24, .28), (.12, .10, .13), scale=8, bump=.4, metal=True)
ember = glow('em', (1, .42, .10), 1.5)
# the funnel: ink poured upward
f = lathe('funnel', [(3.05, .62), (2.6, .60), (2.0, .42), (1.4, .28), (.8, .20), (.35, .30), (.06, .62)], ink, 72, lambda r, z, a, s: (r * (1 + .20 * math.sin(a * 5 + z * 3.2) + .07 * math.sin(a * 13 - z * 5)), z + (.10 * abs(math.sin(a * 7)) if s > .95 else 0)), thick=.05); bind(f, ['Hips', 'S0', 'S1', 'S2'], 2)
paint(f, blood, lambda c, n: abs(math.sin(math.atan2(c.y, c.x) * 2.5 + c.z * 1.6 + .7)) < .05)
# three ribbons of pages climbing it
for lay, (z0, z1, b, m) in enumerate(((.25, 1.25, 'W0', page2), (1.05, 2.05, 'W1', paper), (1.85, 2.95, 'W2', paper))):
    sp = []
    for h in range(3):
        for i in range(9 + lay * 3):
            t = i / (8 + lay * 3); z = z0 + (z1 - z0) * t; R = .46 + (z / 3) ** 1.7 * 1.02; a = h * TAU / 3 + z * 2.5 + .25 * math.sin(i * 2.1); n = V((math.cos(a), math.sin(a), .35)); tg = V((-math.sin(a), math.cos(a), .55)); c = V((math.cos(a) * R, math.sin(a) * R, z)) - tg * .15
            sp.append((c, n, tg + n * .55))
    o = pages('ribbon', sp, m, (.34 + .07 * lay, .46 + .10 * lay), .62, lay + 2, .014, 16); bind(o, b)
# loose sheets flung wide at the top and at the feet
sp = [((math.cos(a) * r, math.sin(a) * r, z), (math.cos(a + 1), math.sin(a + 1), .7), (-math.sin(a), math.cos(a), .2)) for a, r, z in ((.4, 1.75, 2.5), (.9, 1.55, 3.3), (1.5, 1.85, 2.9), (2.1, 1.6, 2.0), (2.5, 1.8, 3.4), (3.1, 1.65, 2.5), (3.6, 1.9, 2.95), (4.0, 1.6, 2.0), (4.6, 1.75, 3.35), (5.4, 1.85, 2.75), (5.9, 1.6, 2.15))]
o = pages('loose', sp, paper, (.40, .56), .8, 9, .014, 30); bind(o, 'W2')
sp = [((math.cos(a) * r, math.sin(a) * r, z), (math.cos(a), math.sin(a), 1.2), (-math.sin(a), math.cos(a), .1)) for a, r, z in ((.2, .95, .3), (1.1, 1.1, .2), (2.3, .95, .34), (3.3, 1.12, .2), (4.3, .98, .3), (5.2, 1.1, .24))]
o = pages('feet', sp, page2, (.34, .46), .4, 11, .014, 20); bind(o, 'W0')
# coins caught in the wind
co = []
for i in range(16): a = i * 2.4; z = .4 + i * .165; R = .62 + (z / 3) ** 1.5 * .75; co.append(cyl('coin', .075, .075, .02, (math.cos(a) * R, math.sin(a) * R, z), gold, (random.uniform(0, 180), random.uniform(0, 180), 0), 12, .004)); bind(co[-1], 'W0' if z < 1.2 else 'W1' if z < 2 else 'W2')
# the ledger itself: a huge book, open, with two holes burnt through it for eyes
def half(s):
    W, Hh, zc = .98, 1.42, 3.72; vs = []; fs = []; nx, nz = 26, 32
    for j in range(nz + 1):
        for i in range(nx + 1):
            u = i / nx; v = j / nz - .5; bulge = .20 * math.sin(min(1, u * 1.35) * pi) ** .8 * (1 - .35 * u) + .05 * u; x = u * W; y = -bulge - .16 * u - .03 * math.sin(v * 7 + u * 4) * u
            vs.append((s * (.02 + x), y - .10, zc + v * Hh + .06 * math.sin(u * 5 + s) * u + (.10 * mnoise.noise(V((u * 9, s * 3, v))) - .13 * max(0, mnoise.noise(V((u * 5, s * 7, 2))))) * (2 * abs(v)) ** 6)); q_ = vs[-1]; vs[-1] = (q_[0] - s * (.05 + .20 * max(0, mnoise.noise(V((v * 7, s * 4, 1)))) + .07 * mnoise.noise(V((v * 23, s, 0)))) * max(0, u - .8) * 5, q_[1] - .30 * max(0, u - .72) * (1 + math.sin(v * 5 + s)), q_[2])
    for j in range(nz):
        for i in range(nx): a = j * (nx + 1) + i; fs.append((a, a + 1, a + nx + 2, a + nx + 1))
    pg = from_data('leaf', vs, fs, paper); modify(pg, 'SOLIDIFY', thickness=.17, offset=-1 if s > 0 else 1); modify(pg, 'SUBSURF', levels=2, render_levels=2)
    ec = V((s * .46, -.30, zc + .17))
    d2 = lambda c: ((c.x - ec.x) / 1.15) ** 2 + ((c.z - ec.z) / .85) ** 2
    slant = lambda c: (c.z - ec.z) - s * (c.x - ec.x) * .5
    eyef = lambda c: math.sqrt(d2(c)) + .035 * mnoise.noise(c * 9) + max(0, slant(c) - .02) * .9
    front = lambda n: n.y < -.05
    L = lambda c: (c.z - zc) * 11.5
    paint(pg, inkw, lambda c, n: front(n) and .12 < abs(c.x) < .86 and abs(c.z - zc) < .58 and (L(c) % 1) < .30 and mnoise.noise(V((c.x * 11, 1.7 * s, math.floor(L(c)) * 2.3))) > -.18 and eyef(c) > .30)
    paint(pg, blood, lambda c, n: front(n) and (abs(abs(c.x) - .70) < .009 or abs(c.z - zc - .60) < .010) and eyef(c) > .30)
    paint(pg, inkw, lambda c, n: front(n) and eyef(c) < .29); paint(pg, ember, lambda c, n: front(n) and .205 < eyef(c) < .235); paint(pg, ember, lambda c, n: front(n) and eyef(c) < .13)
    for q in range(3): 
        x0 = ec.x + (q - 1) * .09; ln = (.42, .62, .34)[q]; paint(pg, inkw, lambda c, n: front(n) and abs(c.x - x0 - .012 * math.sin(c.z * 20)) < .020 and ec.z - .15 - ln < c.z < ec.z - .05 and eyef(c) > .15)
    # a torn mouth of pages low in the gutter
    paint(pg, inkw, lambda c, n: front(n) and ((c.x / .62) ** 2 + ((c.z - zc + .42 - .10 * math.sin(abs(c.x) * 22)) / .15) ** 2) < 1); paint(pg, ember, lambda c, n: front(n) and ((c.x / .54) ** 2 + ((c.z - zc + .42 - .10 * math.sin(abs(c.x) * 22)) / .07) ** 2) < 1)
    cv = box('cover', (W + .14, .07, Hh + .20), (s * (W / 2 + .07), .10, zc), hide, .03); shape(cv, lambda c: V((c.x, c.y - .12 * abs(c.x) + .06, c.z))); sculpt(cv, .01, 9)
    ex = [cv]
    for z in (zc + Hh / 2 + .03, zc - Hh / 2 - .03): ex.append(shape(rock('corner', (.17, .10, .15), (s * (W + .03), .0, z), gold, 3, .15), lambda c: c))
    ex.append(place(lathe('boss', [(.0, .2), (.05, .17), (.07, .09), (.12, .05), (.13, .01)], gold, 24), (s * .55, .10, zc), (-90, 0, 0)))
    # burnt sockets with embers in them, and a mouth torn along a line of figures
    so = ball('socket', (.23, .17, .27), (0, 0, 0), inkw, 4); shape(so, lambda c: V((c.x, c.y, c.z - s * c.x * .55 - (.10 if c.z > .12 else 0)))); so.data.transform(Matrix.Translation((s * .46, -.42, zc + .16))); ex.append(so)
    ex.append(ball('pupil', (.095, .07, .10), (s * .45, -.57, zc + .10), ember, 3))
    for q in range(3): ex.append(tube('run', [(s * .46 + (q - 1) * .11, -.55, zc), (s * .46 + (q - 1) * .12, -.54, zc - .22), (s * .46 + (q - 1) * .13, -.48, zc - (.42, .60, .34)[q])], [.035, .025, .006], inkw, 8, 4))
    mz = [(s * (.04 + .11 * i), -.30 - .23 * math.sin(min(1, (.04 + .11 * i) * 1.6) * pi / 2), zc - .47 + (.075 if i % 2 else -.045) + .02 * i) for i in range(7)]
    ex.append(tube('mouth', mz, [.09, .11, .11, .10, .09, .07, .01], inkw, 10, 4)); ex.append(tube('mglow', [(x, y - .075, z) for x, y, z in mz[:6]], [.035, .045, .045, .04, .03, .005], ember, 8, 4))
    o = join([pg] + ex); bind(o, 'CL' if s > 0 else 'CR'); return o
half(1); half(-1)
# leaves tearing loose from the open book
for s, n in ((1, 'CL'), (-1, 'CR')):
    o = pages('torn', [((s * (.62 + .13 * i), -.30 - .05 * i, 4.15 - .30 * i), (s * .5, -1, .2), (s * .9, -.35, .25 - .3 * i)) for i in range(5)], paper, (.30, .46), .9, 31 + s, .014, 16); bind(o, n)
sp_ = tube('spine', [(0, .10, 2.94), (0, .15, 3.4), (0, .15, 4.0), (0, .10, 4.50)], [.13, .14, .14, .13], hide, 16); bn = [torus('band', .145, .03, (0, .14, z), gold, (0, 0, 0), 20, 8) for z in (3.1, 3.5, 3.95, 4.35)]; o = join([sp_] + bn); bind(o, 'Book')
top = pages('hair', [((x, .02, 4.40), (x * .4, .3 if i % 2 else -.4, 1), (x * .9, .2 - .5 * (i % 2), 1)) for i, x in enumerate((-.8, -.6, -.42, -.2, .02, .2, .4, .62, .82))], paper, (.24, .40), .3, 21, .014, 14); bind(top, 'Book')
rib = tube('ribbon', [(.05, -.12, 3.05), (.08, -.35, 2.7), (.0, -.50, 2.3), (.10, -.55, 1.9)], [.05, .07, .07, .03], blood, 10, 8, .22); bind(rib, ['Book', 'S2'], 2)
# arms of chain that end in hands of quills
for s, n in ((1, 'L'), (-1, 'R')):
    P = [V((.62 * s, .0, 3.0)), V((.98 * s, -.1, 2.95)), V((1.45 * s, -.25, 2.45)), V((1.52 * s, -.72, 2.18))]; c = chain('arm', P, iron, .17, .034); bind(c, ['S2', 'Arm' + n, 'Fore' + n], 5)
    w = blob('wrist', [(P[3], .13), (P[3] + V((0, -.10, .0)), .11)], ink, .02, 4); ob = [w]
    for i in range(4):
        q = (i - 1.5); a = P[3] + V((q * .06, -.10, 0)); d = V((q * .30 - s * .10, -1, -.28 - .10 * abs(q))).normalized(); b = a + d * .62; ob.append(tube('quill', [a, a + d * .3 + V((0, 0, .05)), b], [.03, .024, .004], paper, 8, 5))
        vs = []; fs = []; up = V((0, 0, 1)); m_ = 9
        for sd_ in (-1, 1):
            for j in range(m_): t = j / (m_ - 1); cc = a - d * (.05 + .62 * t) + up * (.16 * t); wd = .085 * math.sin(pi * min(1, t * .9 + .12)) + (.02 if j % 2 else 0); vs += [cc + up * .012 * sd_, cc + d.cross(up).normalized() * wd + up * .012 * sd_, cc - d.cross(up).normalized() * wd + up * .012 * sd_]
        for sd_ in (0, 1):
            bb = sd_ * m_ * 3
            for j in range(m_ - 1): fs += [(bb + j * 3, bb + j * 3 + 1, bb + j * 3 + 4, bb + j * 3 + 3), (bb + j * 3, bb + j * 3 + 3, bb + j * 3 + 5, bb + j * 3 + 2)]
        bb = m_ * 3
        for j in range(m_ - 1): fs += [(j * 3 + 1, bb + j * 3 + 1, bb + j * 3 + 4, j * 3 + 4), (j * 3 + 2, j * 3 + 5, bb + j * 3 + 5, bb + j * 3 + 2)]
        ob.append(from_data('vane', vs, fs, ink if i % 2 else blood, False))
    o = join(ob); bind(o, 'Fore' + n)
z = (0, 0, 0)
clip('Walking', 2.4, {'Book': [(0, (4, -4, 4)), (1.2, (6, 4, -4)), (2.4, (4, -4, 4))], 'CL': [(0, z), (.6, (0, 0, 9)), (1.2, z), (1.8, (0, 0, 6)), (2.4, z)], 'CR': [(0, z), (.6, (0, 0, -9)), (1.2, z), (1.8, (0, 0, -6)), (2.4, z)], 'S1': [(0, (4, 3, 0)), (1.2, (4, -3, 0)), (2.4, (4, 3, 0))],
  'ArmL': [(0, (0, 0, 0)), (1.2, (14, 6, 8)), (2.4, z)], 'ArmR': [(0, (14, -6, -8)), (1.2, z), (2.4, (14, -6, -8))], 'ForeL': [(0, z), (1.2, (-12, 0, 0)), (2.4, z)], 'ForeR': [(0, (-12, 0, 0)), (1.2, z), (2.4, (-12, 0, 0))]}, [(0, z), (.6, (0, 0, .08)), (1.2, z), (1.8, (0, 0, .08)), (2.4, z)])
clip('Cast', 1.6, {'Book': [(0, z), (.6, (-26, 0, 0)), (.95, (26, 0, 0)), (1.6, z)], 'CL': [(0, z), (.6, (0, 0, -42)), (.95, (0, 0, 14)), (1.6, z)], 'CR': [(0, z), (.6, (0, 0, 42)), (.95, (0, 0, -14)), (1.6, z)], 'ArmL': [(0, z), (.6, (-40, -20, 0)), (.95, (20, 0, 0)), (1.6, z)], 'ArmR': [(0, z), (.6, (-40, 20, 0)), (.95, (20, 0, 0)), (1.6, z)]})
clip('Slam', 2.6, {'S1': [(0, z), (1.1, (-14, 0, 0)), (1.8, (30, 0, 0)), (2.6, z)], 'Book': [(0, z), (1.1, (-26, 0, 0)), (1.8, (40, 0, 0)), (2.6, z)], 'ArmL': [(0, z), (1.1, (-100, -10, 0)), (1.8, (36, 0, 0)), (2.6, z)], 'ArmR': [(0, z), (1.1, (-100, 10, 0)), (1.8, (36, 0, 0)), (2.6, z)], 'CL': [(0, z), (1.1, (0, 0, -50)), (1.8, z), (2.6, z)], 'CR': [(0, z), (1.1, (0, 0, 50)), (1.8, z), (2.6, z)]})
clip('Charge', .8, {'S1': [(0, (24, 0, 0)), (.4, (26, 0, 0)), (.8, (24, 0, 0))], 'Book': [(0, (10, 8, 0)), (.4, (10, -8, 0)), (.8, (10, 8, 0))], 'CL': [(0, (0, 0, -20)), (.4, (0, 0, 10)), (.8, (0, 0, -20))], 'CR': [(0, (0, 0, 20)), (.4, (0, 0, -10)), (.8, (0, 0, 20))], 'ArmL': [(0, (30, 0, 40)), (.8, (30, 0, 40))], 'ArmR': [(0, (30, 0, -40)), (.8, (30, 0, -40))]})
clip('Roar', 2.4, {'Book': [(0, z), (.5, (-22, 0, 0)), (.9, (-18, 6, 0)), (1.3, (-18, -6, 0)), (1.8, (-22, 0, 0)), (2.4, z)], 'CL': [(0, z), (.5, (0, 0, 24)), (1.8, (0, 0, 24)), (2.4, z)], 'CR': [(0, z), (.5, (0, 0, -24)), (1.8, (0, 0, -24)), (2.4, z)], 'ArmL': [(0, z), (.5, (-50, -50, 0)), (1.8, (-56, -56, 0)), (2.4, z)], 'ArmR': [(0, z), (.5, (-50, 50, 0)), (1.8, (-56, 56, 0)), (2.4, z)]})
clip('Kneel', 1.6, {'S1': [(0, z), (.9, (26, 0, 0)), (1.6, (22, 0, 0))], 'Book': [(0, z), (.9, (34, 8, 0)), (1.6, (28, 8, 0))], 'CL': [(0, z), (.9, (0, 0, -36)), (1.6, (0, 0, -30))], 'CR': [(0, z), (.9, (0, 0, 36)), (1.6, (0, 0, 30))], 'ArmL': [(0, z), (.9, (34, 20, 0)), (1.6, (34, 20, 0))], 'ArmR': [(0, z), (.9, (34, -20, 0)), (1.6, (34, -20, 0))]}, [(0, z), (.9, (0, 0, -.5)), (1.6, (0, 0, -.45))])
finish(tris=14000, tex=1024)
