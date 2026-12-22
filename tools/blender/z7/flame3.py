import sys; sys.path.insert(0, r'tools/blender/z7')
from lib7 import *
# The Three-Faced Flame: one body braided from three fires, a ring of three faces and three pairs of arms that turns to show who is judging you
start('z7flame', 7)
rig_custom([('Hips', None, (0, 0, .9)), ('Spine', 'Hips', (0, 0, 1.9)), ('Crown', 'Spine', (0, 0, 3.05)),
  ('A0', 'Crown', (.42, -.34, 2.95)), ('B0', 'A0', (.95, -.62, 2.5)), ('A1', 'Crown', (-.42, -.34, 2.95)), ('B1', 'A1', (-.95, -.62, 2.5)),
  ('Top', 'Crown', (0, 0, 4.2)), ('S0', 'Hips', (.5, -.4, .5)), ('S1', 'Hips', (-.5, -.4, .5)), ('S2', 'Hips', (0, .6, .5))])
coal = mat('coal', (.10, .06, .07), (.03, .02, .03), scale=4, bump=.6, bumpscale=12, stretch=(1, 1, .4), edge=.6)
red = mat('red', (.60, .09, .04), (.09, .025, .035), scale=4, bump=.3, stretch=(1, 1, .3), edge=.9, dirt=.8)
blu = mat('blu', (.26, .46, .68), (.035, .06, .13), scale=4, bump=.3, stretch=(1, 1, .3), edge=.6, dirt=.8)
yel = mat('yel', (.66, .43, .08), (.11, .06, .03), scale=4, bump=.3, stretch=(1, 1, .3), edge=.7, dirt=.8)
bone_ = mat('bone', (.88, .80, .68), (.62, .5, .4), scale=4, bump=.15, edge=.3, dirt=.9, dirtcolor=(.16, .05, .05))
moon = mat('moon', (.72, .84, .95), (.45, .6, .8), scale=4, bump=.1, edge=.3, dirt=.8, dirtcolor=(.06, .1, .2))
iron = mat('iron', (.70, .50, .16), (.35, .2, .06), scale=8, bump=.5, metal=True, edge=.8)
G = [glow('fr', RED, 1.5), glow('fb', BLU, 1.35), glow('fy', YEL, 1.45)]; D = [red, blu, yel]; F = [bone_, moon, iron]
ang = lambda k: -pi / 2 + k * TAU / 3                             # face 0 looks at -Y
def helix(k, z0, z1, r0, r1, turns, n=12, ph=0):
    out = []
    for i in range(n): t = i / (n - 1); a = ang(k) + ph + turns * TAU * t; r = r0 + (r1 - r0) * t ** .7; out.append(V((math.cos(a) * r, math.sin(a) * r, z0 + (z1 - z0) * t)))
    return out
# braided body
for k in range(3):
    p = helix(k, .55, 3.0, .46, .20, .62, 12); s = tube('braid', p, [.34, .33, .30, .27, .24, .22, .20, .20, .21, .22, .22, .2], D[k], 18, 5, .85); sculpt(s, .05, 3, 'ridged', k, stretch=(1, 1, .35)); bind(s, ['Hips', 'Spine', 'Crown'], 2.5)
    q = helix(k, .5, 3.05, .56, .26, .62, 12, 1.02); g = tube('seam', q, [.05, .07, .075, .07, .07, .06, .055, .05, .05, .05, .05, .04], G[k], 8, 5); bind(g, ['Hips', 'Spine', 'Crown'], 2.5)
core = tube('core', [(0, 0, .3), (0, 0, 1.2), (0, 0, 2.2), (0, 0, 3.1)], [.42, .36, .26, .24], coal, 16); bind(core, ['Hips', 'Spine', 'Crown'], 2.5)
# skirt: three spreading tails of fire that lick outward along the floor
for k in range(3):
    for j in range(5):
        a = ang(k) + (j - 2) * .40; c, s = math.cos(a), math.sin(a); L = (1.25, 1.5, 1.75, 1.5, 1.25)[j] * random.uniform(.92, 1.08); b = a + .5
        t = tube('tail', [(c * .28, s * .28, 1.25), (c * .55, s * .55, .72), (c * .88, s * .88, .28), (math.cos(b - .15) * L * .85, math.sin(b - .15) * L * .85, .12), (math.cos(b) * L, math.sin(b) * L, .34)], [.17, .21, .19, .11, .008], D[k], 14, 7, .75); sculpt(t, .03, 4, 'ridged', j)
        e = tube('edge', [(c * .60, s * .60, .82), (c * .93, s * .93, .38), (math.cos(b - .15) * L * .86, math.sin(b - .15) * L * .86, .22), (math.cos(b) * L * 1.03, math.sin(b) * L * 1.03, .46)], [.02, .055, .05, .005], G[k], 8, 6)
        bn = {0: 'S1', 1: 'S0', 2: 'S2'}[k] if False else ('S0' if c > .3 and s < .5 else 'S1' if c < -.3 and s < .5 else 'S2'); bind(t, ['Hips', bn], 2); bind(e, ['Hips', bn], 2)
# the ring of faces
def mask(k):
    m = F[k]; o = ball('face', (.40, .30, .52), (0, -.36, 3.42), m, 5)
    o2 = [ball('face', (.17, .12, .13), (0, -.55, 3.08), m, 3), tube('face', [(0, -.60, 3.60), (0, -.72, 3.42), (0, -.74, 3.34), (0, -.62, 3.30)], [.05, .06, .07, .04], m, 10, 5)]
    if k == 0: o2 += [tube('face', [(s * .05, -.62, 3.56), (s * .2, -.62, 3.66), (s * .36, -.46, 3.80)], [.06, .075, .03], m, 10, 5) for s in (1, -1)]        # snarling brow
    if k == 1: o2 += [tube('face', [(s * .06, -.64, 3.66), (s * .19, -.62, 3.72), (s * .33, -.50, 3.62)], [.035, .04, .025], m, 10, 5) for s in (1, -1)]
    if k == 2: o2 += [box('face', (.74, .16, .13), (0, -.56, 3.66), m, .04)]
    f = fuse([o] + o2, .016, smooth=3); ex = []
    if k == 0:
        for s in (1, -1): dent(f, (s * .165, -.60, 3.49), .13, .13); ex.append(place(ball('e', (.10, .035, .035), (0, 0, 0), G[0], 3), (s * .165, -.545, 3.50), (0, -28 * s, 0)))
        dent(f, (0, -.62, 3.13), .19, .16)
        ex.append(ball('mth', (.12, .05, .075), (0, -.53, 3.13), G[0], 3))
        for i in range(6): x = (i - 2.5) * .045; ex.append(tube('th', [(x, -.61, 3.20), (x, -.62, 3.12)], [.018, .004], m, 6, 3)); ex.append(tube('th', [(x, -.60, 3.06), (x, -.615, 3.13)], [.018, .004], m, 6, 3))
        for s in (1, -1): ex.append(tube('horn', [(s * .28, -.38, 3.78), (s * .48, -.42, 4.02), (s * .50, -.50, 4.32), (s * .36, -.52, 4.55)], [.10, .085, .055, .008], coal, 12, 7)); 
    if k == 1:
        for s in (1, -1):
            dent(f, (s * .165, -.60, 3.47), .12, .06); ex.append(tube('lid', [(s * .07, -.60, 3.46), (s * .165, -.63, 3.425), (s * .26, -.56, 3.46)], .018, G[1], 8, 5))
            ex.append(tube('tear', [(s * .165, -.635, 3.42), (s * .175, -.62, 3.24), (s * .16, -.56, 3.06)], [.012, .02, .012], G[1], 8, 5))
        ex.append(tube('lip', [(-.09, -.625, 3.15), (0, -.655, 3.14), (.09, -.625, 3.15)], [.012, .022, .012], blu, 8, 5))
        v = lathe('veil', [(4.02, .06), (3.98, .28), (3.75, .46), (3.4, .52), (3.0, .60)], blu, 48, folds(.05, 9, .10, 5), gap=2.1, thick=.03); v.data.transform(Matrix.Translation((0, -.22, 0))); ex.append(v)
    if k == 2:
        for s in (1, -1): ex.append(box('slot', (.20, .05, .042), (s * .17, -.655, 3.50), G[2], .008))
        for i in range(5): x = (i - 2) * .085; ex.append(box('grille', (.034, .06, .17), (x, -.63 + abs(x) * .25, 3.15), G[2], .006))
        ex += [ball('riv', .028, (s * .33, -.50, z), m, 2) for s in (1, -1) for z in (3.68, 3.35, 3.1)]
        for i in range(5): x = (i - 2) * .17; ex.append(tube('spk', [(x, -.42 + abs(x) * .3, 3.80), (x * 1.18, -.42 + abs(x) * .3, 4.18 - abs(x) * .5)], [.075, .006], iron, 8, 4, .6))
    o = join([f] + ex); o.data.transform(Matrix.Rotation(k * TAU / 3, 4, 'Z')); return o
for k in range(3): bind(mask(k), 'Crown')
col = lathe('neck', [(2.92, .24), (3.02, .42), (3.12, .40), (3.1, .2)], coal, 40, lambda r, z, a, s: (r * (1 + .1 * math.sin(a * 9)), z), thick=.03); bind(col, 'Crown')
# arms: Vael's claws reach at the front; the two others hold their own gifts, so every side of the ring has a silhouette
def arm(k, s, bones):
    R = Matrix.Rotation(k * TAU / 3, 4, 'Z'); m = D[k]; P = [(.30 * s, -.20, 2.98), (.62 * s, -.42, 2.86), (.95 * s, -.62, 2.5), (1.12 * s, -1.0, 2.62)]
    if k == 1: P = [(.30 * s, -.20, 2.98), (.62 * s, -.40, 2.72), (.72 * s, -.62, 2.36), (.40 * s, -.98, 2.44)]
    if k == 2: P = [(.30 * s, -.20, 2.98), (.68 * s, -.36, 2.96), (.98 * s, -.50, 2.66), (.92 * s, -.66, 2.14)]
    o = [tube('arm', P, [.18, .15, .15, .09], m, 14, 7), ball('arm', .19, P[0], m, 3), ball('arm', .13, P[2], m, 3)]; h = V(P[-1]); d = (h - V(P[-2])).normalized(); up = V((0, 0, 1)); sd = d.cross(up).normalized()
    o.append(ball('palm', (.13, .13, .09), h, m, 3))
    for i in range(4): f = (i - 1.5); q = h + sd * f * .075; o.append(tube('fin', [q, q + d * .2 + sd * f * .05 + up * .07, q + d * .42 + sd * f * .06 + up * (.0 if k else -.10)], [.05, .042, .005 if k == 0 else .02], m, 8, 4))
    a = fuse(o, .02, smooth=3); sculpt(a, .018, 6, 'ridged', k); g = tube('vein', [V(p) + V((0, -.03, .10 - i * .012)) for i, p in enumerate(P)], [.035, .045, .035, .015], G[k], 8, 6); a = join([a, g]); a.data.transform(R); bind(a, bones)
arm(0, 1, ['Crown', 'A0', 'B0']); arm(0, -1, ['Crown', 'A1', 'B1'])
for k in (1, 2):
    for s in (1, -1): arm(k, s, ['Crown'])
# one fire above them all, of three colors that do not mix
for k in range(3):
    a = ang(k) + pi / 3
    f = flame('top', (math.cos(a) * .14, math.sin(a) * .14, 3.75), 1.35, .20, G[k], (-math.cos(a) * .1, -math.sin(a) * .1), k + 1, 2, 12); bind(f, ['Crown', 'Top'], 3)
    f = flame('top2', (math.cos(a + .9) * .24, math.sin(a + .9) * .24, 3.75), .75, .12, G[k], (math.cos(a) * .22, math.sin(a) * .22), k + 7, 2, 10); bind(f, ['Crown', 'Top'], 3)
    f = flame('top3', (math.cos(a) * .10, math.sin(a) * .10, 3.6), 1.0, .24, D[k], (math.cos(a) * .12, math.sin(a) * .12), k + 9, 2, 12); bind(f, ['Crown', 'Top'], 3)
z3 = (0, 0, 0)
sw = {b: [(0, (6 * q, 0, 0)), (.7, (0, 8 * q, 5 * q)), (1.4, (-6 * q, 0, 0)), (2.1, (0, -8 * q, -5 * q)), (2.8, (6 * q, 0, 0))] for b, q in (('S0', 1), ('S1', -1), ('S2', 1.2))}
clip('Walking', 2.8, {**sw, 'Spine': [(0, (5, 0, 3)), (1.4, (7, 0, -3)), (2.8, (5, 0, 3))], 'Top': [(0, (0, 8, 0)), (.7, (-8, 0, 20)), (1.4, (0, -8, 0)), (2.1, (8, 0, -20)), (2.8, (0, 8, 0))],
  'A0': [(0, (0, 0, 0)), (1.4, (12, 0, 8)), (2.8, (0, 0, 0))], 'A1': [(0, (10, 0, -8)), (1.4, (0, 0, 0)), (2.8, (10, 0, -8))]}, [(0, (0, 0, .05)), (.7, (0, 0, .12)), (1.4, (0, 0, .05)), (2.1, (0, 0, .12)), (2.8, (0, 0, .05))])
clip('Cast', 1.6, {**{b: [(0, z3), (.5, (-20, 0, 0)), (1.6, z3)] for b in ('S0', 'S1', 'S2')}, 'Spine': [(0, z3), (.6, (-16, 0, 0)), (.95, (18, 0, 0)), (1.6, z3)], 'Top': [(0, z3), (.6, (18, 0, 40)), (.95, (-20, 0, 0)), (1.6, z3)],
  'A0': [(0, z3), (.6, (-70, -20, 0)), (.95, (30, 0, 0)), (1.6, z3)], 'A1': [(0, z3), (.6, (-70, 20, 0)), (.95, (30, 0, 0)), (1.6, z3)]})
clip('Slam', 2.6, {'Spine': [(0, z3), (1.1, (-22, 0, 0)), (1.8, (48, 0, 0)), (2.3, (40, 0, 0)), (2.6, z3)], 'A0': [(0, z3), (1.1, (-110, -20, 0)), (1.8, (40, 0, 0)), (2.6, z3)], 'A1': [(0, z3), (1.1, (-110, 20, 0)), (1.8, (40, 0, 0)), (2.6, z3)], 'Top': [(0, z3), (1.1, (25, 0, 0)), (1.8, (-35, 0, 0)), (2.6, z3)]}, [(0, z3), (1.1, (0, .1, .25)), (1.8, (0, -.15, -.15)), (2.6, z3)])
clip('Charge', .8, {**sw, 'Spine': [(0, (32, 0, 4)), (.4, (36, 0, -4)), (.8, (32, 0, 4))], 'Top': [(0, (-40, 0, 0)), (.4, (-48, 10, 0)), (.8, (-40, 0, 0))], 'A0': [(0, (30, 0, 25)), (.8, (30, 0, 25))], 'A1': [(0, (30, 0, -25)), (.8, (30, 0, -25))]} if False else
  {'Spine': [(0, (32, 0, 4)), (.4, (36, 0, -4)), (.8, (32, 0, 4))], 'Top': [(0, (-40, 0, 0)), (.4, (-48, 10, 0)), (.8, (-40, 0, 0))], 'A0': [(0, (30, 0, 25)), (.8, (30, 0, 25))], 'A1': [(0, (30, 0, -25)), (.8, (30, 0, -25))]})
clip('Roar', 2.4, {'Spine': [(0, z3), (.5, (-20, 0, 0)), (1.8, (-24, 0, 0)), (2.4, z3)], 'Top': [(0, z3), (.5, (0, 10, 60)), (1.1, (0, -10, 160)), (1.8, (0, 10, 60)), (2.4, z3)], 'A0': [(0, z3), (.5, (-60, -50, 0)), (1.8, (-66, -56, 0)), (2.4, z3)], 'A1': [(0, z3), (.5, (-60, 50, 0)), (1.8, (-66, 56, 0)), (2.4, z3)]}, [(0, z3), (.5, (0, 0, .3)), (1.8, (0, 0, .3)), (2.4, z3)])
clip('Kneel', 1.6, {'Spine': [(0, z3), (.9, (44, 0, 0)), (1.6, (38, 0, 0))], 'Crown': [(0, z3), (.9, (14, 0, 0)), (1.6, (12, 0, 0))], 'Top': [(0, z3), (.9, (30, 0, 0)), (1.6, (24, 0, 0))], 'A0': [(0, z3), (.9, (22, 0, 0)), (1.6, (22, 0, 0))], 'A1': [(0, z3), (.9, (22, 0, 0)), (1.6, (22, 0, 0))]}, [(0, z3), (.9, (0, 0, -.42)), (1.6, (0, 0, -.38))])
finish(tris=14000, tex=1024)
