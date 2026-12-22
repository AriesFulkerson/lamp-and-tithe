import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tallow import *
start('z3mass', 3); m = stuffs(); rr = R_.Random(21)
# a pillar grown out of a century of candles burned one on top of another
b = [ball('b', r, c, m['wax'], 3) for c, r in [((0, 0, .2), (.62, .6, .3)), ((0, 0, .7), (.46, .44, .5)), ((.03, 0, 1.3), (.38, .36, .5)), ((-.02, .02, 1.85), (.30, .30, .45))]]
S = [(0, 0, 2.0, .20, .95), (.27, -.10, 1.35, .15, .85), (-.28, -.05, 1.45, .14, .6), (.05, .28, 1.5, .15, .75), (.42, .18, .75, .13, .75), (-.44, .16, .7, .14, .6), (-.20, -.36, .72, .14, .7), (.26, -.42, .45, .12, .55), (-.55, -.30, .15, .13, .5), (.58, -.22, .12, .12, .45), (.1, .55, .3, .13, .6)]
tops = []
for x, y, z, r, h in S:
    lx, ly = rr.uniform(-.05, .05), rr.uniform(-.05, .05); t = (x + lx, y + ly, z + h); tops.append((t, r)); b.append(tube('c', [(x * .8, y * .8, z - .3), (x, y, z), t], [r * 1.4, r * 1.1, r], m['wax'], 14, 5))
    b.append(torus('rim', r * .82, r * .25, t, m['wax'], sides=20, tsides=8))
    for k in range(5): a = rr.random() * TAU; L = h * rr.uniform(.6, 1.3); dx, dy = math.cos(a) * r, math.sin(a) * r; b.append(tube('run', [(t[0] + dx * .8, t[1] + dy * .8, t[2]), (t[0] + dx * 1.1, t[1] + dy * 1.1, t[2] - L * .4), (x + dx * 1.25, y + dy * 1.25, t[2] - L)], [r * .25, r * .22, r * .36], m['wax'], 8, 4))
for i in range(13): a = i * 2.4; q = .55 + .13 * (i % 3); b.append(ball('ft', (.24 + .05 * (i % 2), .24, .07), (math.cos(a) * q, math.sin(a) * q, .05), m['wax'], 3))
B = fuse(b, .028, 'mass', 2); sculpt(B, .035, 3, 'ridged', 2, None, (1.6, 1.6, .4)); sculpt(B, .015, 9)
paint(B, m['pale'], lambda c, n: mnoise.noise(c * 1.7 + V((3, 1, 0))) > .12); paint(B, m['red'], lambda c, n: mnoise.noise(c * 1.5 + V((9, 4, 2))) > .33)
# faces caught in it
for x, y, z, s in ((.08, -.45, 1.05, 1.55), (-.36, -.34, 1.35, 1.2), (.42, .05, 1.45, 1.1)):
    f = blob('f', [((0, 0, 0), (.13, .10, .17)), ((0, -.04, -.10), (.09, .08, .09)), ((0, -.10, -.01), (.025, .03, .05))], m['pale'], .012, 3)
    for q in (1, -1): dent(f, (.05 * q, -.09, .03), .042, .05)
    dent(f, (0, -.11, -.10), .035, .05); place(f, (x, y, z), (0, 0, {.08: 8, -.36: -45, .42: 80}[x]), s)
for (t, r) in tops: tube('wick', [t, (t[0], t[1], t[2] + r * .7)], .014, m['soot'], 6, 2); flame((t[0], t[1], t[2] + r * .5), r * .5, m['fire']); ball('melt', (r * .65, r * .65, .02), (t[0], t[1], t[2] + .01), m['fire'], 2)
finish(tris=2600, tex=512)
