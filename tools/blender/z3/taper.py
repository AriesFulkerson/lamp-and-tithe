import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tallow import *
start('z3taper', 3); m = stuffs()
skin = mat('skin', (.90, .74, .48), (.72, .46, .22), scale=5, bump=.15, fine=.1, dirt=.95, dirtcolor=(.16, .04, .015), edge=.5)
# a person dipped again and again until only the face still shows; it leans, hugging itself, head bowed under its own flame
def ring_drip(seed, amp, n):
    r_ = R_.Random(seed); ph = [r_.random() * TAU for _ in range(3)]
    def f(r, z, a, s):
        w = math.sin(a * n + ph[0]) * .5 + math.sin(a * (n * 2 - 1) + ph[1]) * .35 + math.sin(a * 3 + ph[2]) * .4; q = max(0, (s - .5) / .5) ** 1.5
        return r * (1 + .07 * w * s), z - q * amp * max(-.2, w)
    return f
body = blob('body', [((0, .04, .30), (.27, .25, .3)), ((0, .05, .62), (.21, .19, .3)), ((0, .03, .92), (.20, .17, .24)), ((.0, .0, 1.12), (.25, .16, .13)), ((0, -.07, 1.24), (.10, .10, .12)),
    ((.23, -.04, 1.02), (.085, .09, .17)), ((-.23, -.05, 1.0), (.085, .09, .17)), ((.17, -.18, .88), (.10, .075, .065)), ((-.16, -.20, .84), (.10, .075, .065)), ((.05, -.24, .87), (.10, .055, .06)), ((-.05, -.25, .83), (.10, .055, .06))], skin, .016, 4)
for i in range(4): body2 = tube('fing', [(-.05 + i * .035, -.29, .90 - i * .012), (.03 + i * .03, -.305, .885 - i * .016), (.07 + i * .02, -.29, .86 - i * .02)], [.018, .018, .012], skin, 7, 3)
head = blob('head', [((0, -.12, 1.50), (.165, .18, .20)), ((0, -.18, 1.40), (.115, .12, .13)), ((0, -.10, 1.60), (.15, .16, .12)), ((0, -.10, 1.30), (.09, .09, .12))], skin, .014, 4)
for s in (1, -1): dent(head, (.068 * s, -.29, 1.51), .062, .085); dent(head, (.065 * s, -.27, 1.585), .055, -.025); dent(head, (.10 * s, -.24, 1.41), .06, -.02)
dent(head, (0, -.31, 1.36), .055, .09); dent(head, (0, -.30, 1.46), .04, -.05); sculpt(head, .012, 7, seed=2)
layers = [lathe('sk%d' % i, [(z0, r0 * .86), (z0 - .04, r0), ((z0 + z1) / 2, (r0 + r1) / 2 * 1.03), (z1 + .03, r1), (z1, r1 * .985)], m[c], 72, ring_drip(i + 3, .15, 6 + i), thick=.04) for i, (z0, z1, r0, r1, c) in enumerate([(.78, .50, .235, .30, 'wax'), (.60, .28, .27, .36, 'red'), (.40, .06, .30, .45, 'wax')])]
for o in layers: place(o, (0, .03, 0))
sh = lathe('cape', [(1.24, .11), (1.20, .22), (1.10, .30), (1.02, .315), (.99, .31)], m['wax'], 72, ring_drip(8, .16, 7), thick=.035); place(sh, (0, .01, 0), scale=(1, .8, 1))
blob('pool', puddle('p', (0, .03), .42, m['wax'], 3, .045), m['wax'], .018, 3)
# the top of the skull has become the candle: a rim, a well of melt, runs down over brow and cheek
rim = [((math.sin(a) * .115, -.10 - math.cos(a) * .115, 1.70 + .02 * math.sin(a * 3)), .048) for a in [TAU * k / 12 for k in range(12)]] + [((0, -.10, 1.66), (.13, .13, .07))]
R1 = fuse([ball('r', r, c, m['wax'], 3) for c, r in rim] + [tube('run', [(x, y, 1.70), (x * 1.22, -.10 + (y + .10) * 1.32, 1.62), (x * 1.32, -.10 + (y + .10) * 1.45, 1.62 - L * .5), (x * 1.18, -.10 + (y + .10) * 1.4, 1.62 - L)], [.035, .032, .024, .034], m['wax'], 9, 5)
    for x, y, L in ((.0, -.215, .16), (.09, -.19, .34), (-.10, -.17, .26), (.125, -.06, .22), (-.12, -.04, .36), (.05, .02, .3), (-.06, .02, .2), (-.045, -.215, .09))], .014, 'melt', 2)
tube('wick', [(0, -.10, 1.66), (.01, -.10, 1.78), (.035, -.11, 1.87)], [.024, .02, .016], m['soot'], 8, 4)
flame((.03, -.11, 1.80), .12, m['fire'])
join([ball('eye', .028, (.064 * s, -.262, 1.508), m['ember'], 2) for s in (1, -1)], 'eyes'); ball('mouth', (.026, .025, .04), (0, -.255, 1.355), m['ember'], 2)
# the cord it was dipped by, and its price
tube('cord', [(.02, -.02, 1.27), (.15, -.13, 1.19), (.13, -.27, 1.06), (.09, -.33, .99)], .014, m['soot'], 7, 5)
tag = box('tag', (.15, .02, .20), (.08, -.345, .89), m['pale'], .008, (-8, 10, 0)); box('mark', (.09, .012, .02), (.075, -.362, .92), m['red'], 0, (-8, 40, 0)); box('mark2', (.09, .012, .02), (.075, -.362, .90), m['red'], 0, (-8, -40, 0))
finish(tris=5200, tex=1024)
