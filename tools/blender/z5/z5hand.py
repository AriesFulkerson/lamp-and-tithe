import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from z5common import *
# a casting that should have been thrown away: a great iron hand, still hot inside, running on its fingers
start('z5hand', 5, 3); P = palette(); SHARE[0] = .1
cast = mat('cast', (.27, .235, .25), (.12, .10, .115), scale=5, bump=.7, edge=.8, dirt=.8, dirtcolor=(.35, .07, .01))
T_ = {'Pinky': (-.30, -.08), 'Ring': (-.15, -.20), 'Middle': (.02, -.235), 'Index': (.18, -.19)}; bones = [('Hips', None, (0, .05, .42)), ('Wrist', 'Hips', (0, .3, .46))]; F = {}
for n, (x, y) in T_.items():
    L = {'Pinky': .78, 'Ring': .95, 'Middle': 1.02, 'Index': .95}[n]; ax = x * 1.9; a = V((x, y, .44)); b_ = V((ax * .82, y - .25 * L, .60)); c = V((ax * 1.08, y - .50 * L, .36)); d = V((ax * 1.15, y - .56 * L, .03)); F[n] = (a, b_, c, d); bones += [(n + '1', 'Hips', a), (n + '2', n + '1', b_), (n + '3', n + '2', c)]
a, b_, c, d = V((.26, .1, .38)), V((.50, -.06, .50)), V((.66, -.20, .30)), V((.70, -.25, .03)); F['Thumb'] = (a, b_, c, d); bones += [('Thumb1', 'Hips', a), ('Thumb2', 'Thumb1', b_), ('Thumb3', 'Thumb2', c)]
rig_custom(bones)
ob = [ball('p', (.33, .30, .15), (0, .02, .46), cast, 3), ball('p', (.26, .2, .15), (0, .22, .46), cast, 3), ball('p', (.17, .2, .13), (.2, .04, .40), cast, 3), tube('w', [(0, .2, .47), (0, .42, .50), (.02, .60, .56)], [.2, .165, .19], cast, 16, 6)]
for n, (a, b_, c, d) in F.items(): r = .1 if n != 'Pinky' else .08; ob += [tube('f', [a.lerp(V((0, .05, .44)), .3), a, a.lerp(b_, .6), b_, b_.lerp(c, .5), c, d], [r * 1.05, r * 1.05, r * .9, r * 1.12, r * .82, r * .95, r * .5], cast, 12, 5)]
b = fuse(ob, .014, 'body', 4); sculpt(b, .03, 4); sculpt(b, .022, 6, 'cells', 2); dent(b, (0, -.02, .63), .22, .035)
crack = P['molten']
def isc(c, n):
    p = c * 4.6 + V((3, 1, 2)); q = mnoise.voronoi(p)[0]; return (q[1] - q[0]) < .045 and c.z > .1
for v in b.data.vertices:
    p = v.co * 4.6 + V((3, 1, 2)); q = mnoise.voronoi(p)[0]; k = max(0, 1 - (q[1] - q[0]) / .15)
    if v.co.z > .1: v.co -= v.normal * .024 * k
b.data.update(); paint(b, crack, isc); paint(b, crack, lambda c, n: c.y > .585 and n.y > .45)
bind(b, [x[0] for x in bones], 5)
stiff(torus('rim', .175, .035, (.02, .6, .56), P['rust'], (80, 0, 0), 20, 7), 'Wrist', .2)
for n in F: c, d = F[n][2], F[n][3]; q = ball('nl', (.045, .03, .07), c.lerp(d, .72) + V((0, -.055, .02)), P['rust'], 2); stiff(q, n + '3', .2)
tr = {'Hips': [(0, (3, 4, 0)), (.25, (-3, 0, 3)), (.5, (3, -4, 0)), (.75, (-3, 0, -3)), (1, (3, 4, 0))], 'Wrist': [(0, (-8, 0, 6)), (.5, (4, 0, -6)), (1, (-8, 0, 6))]}
order = ['Thumb', 'Middle', 'Pinky', 'Index', 'Ring']
def scuttle(L, k):
    t = {}
    for i, n in enumerate(order):
        o = i / 5; P1 = []; P2 = []; P3 = []
        for s in range(9):
            u = s / 8; w = (u + o) % 1; sw = math.sin(w * TAU); up = max(0, math.cos(w * TAU))
            P1.append((u * L, (-22 * up * k, 0, 16 * sw * k * (1 if n != 'Thumb' else .7)))); P2.append((u * L, (-14 * up * k + 13 * sw * k, 0, 0))); P3.append((u * L, (22 * up * k, 0, 0)))
        t[n + '1'] = P1; t[n + '2'] = P2; t[n + '3'] = P3
    for bn, ks in tr.items(): t[bn] = [(q * L, r) for q, r in ks]
    return t
clip('Walking', .7, scuttle(.7, 1), [(0, (0, 0, 0)), (.17, (0, 0, .03)), (.35, (0, 0, 0)), (.52, (0, 0, .03)), (.7, (0, 0, 0))])
clip('Running', .5, scuttle(.5, 1.25), [(0, (0, 0, 0)), (.12, (0, 0, .05)), (.25, (0, 0, 0)), (.37, (0, 0, .05)), (.5, (0, 0, 0))])
pu = {'Hips': [(0, (0, 0, 0)), (.2, (-32, 0, 0)), (.38, (14, 0, 0)), (.7, (0, 0, 0))]}
for n in ('Pinky', 'Ring', 'Middle', 'Index'): pu[n + '1'] = [(0, (0, 0, 0)), (.2, (-40, 0, 0)), (.38, (12, 0, 0)), (.7, (0, 0, 0))]; pu[n + '2'] = [(0, (0, 0, 0)), (.2, (-25, 0, 0)), (.38, (22, 0, 0)), (.7, (0, 0, 0))]
clip('Punch', .7, pu, [(0, (0, 0, 0)), (.2, (0, 0, .1)), (.38, (0, -.06, -.02)), (.7, (0, 0, 0))])
finish(tris=5200, tex=512)
