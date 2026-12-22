import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tallow import *
start('z3wall', 3); m = stuffs(); rr = R_.Random(8)
# a shut shopfront: crooked boards, a lit window with things in it, a ledge of candles, a roof edge crusted with wax
x = -1.5
while x < 1.45: w = rr.uniform(.17, .27); box('bd', (w - .015, .10, 2.0 + rr.uniform(-.08, .1)), (x + w / 2, .0, 1.0), m['wood'], .012, (0, rr.uniform(-.8, .8), 0)); x += w
for q in (-1.48, -.35, 1.46): tube('post', [(q, -.10, 0), (q + .02, -.11, 1.1), (q, -.10, 2.25)], [.09, .075, .085], m['wood'], 9, 4)
box('rail', (3.0, .10, .13), (0, -.09, .38), m['wood'], .015); box('rail', (3.0, .11, .13), (0, -.09, 1.88), m['wood'], .015)
box('win', (1.0, .03, .80), (.55, -.06, 1.18), glow('pane', (1, .50, .13), .75), 0)
for q in (.05, .38, .72, 1.05): box('mul', (.045, .05, .84), (q, -.085, 1.18), m['wood'], .008)
for q in (.77, 1.18, 1.59): box('mul', (1.08, .05, .05), (.55, -.085, q), m['wood'], .008)
blob('sil', [((.30, -.078, 1.0), (.10, .008, .16)), ((.30, -.078, 1.22), (.065, .008, .08))], m['soot'], .012, 0); blob('sil', [((.88, -.078, .95), (.12, .008, .12)), ((.88, -.078, 1.13), (.06, .008, .075))], m['soot'], .012, 0)
box('door', (.72, .08, 1.55), (-.92, -.08, .78), m['green'], .02); 
for q in (.35, 1.2): box('hinge', (.42, .03, .06), (-1.04, -.13, q), m['iron'], .01)
ball('knob', .04, (-.64, -.15, .8), m['brass'], 2); box('sealed', (.62, .03, .10), (-.92, -.14, .95), m['red'], .01, (0, 24, 0)); box('sealed', (.62, .03, .10), (-.92, -.145, .95), m['red'], .01, (0, -24, 0))
box('ledge', (1.25, .26, .05), (.55, -.20, .70), m['wood'], .012)
for i in range(8): a, b = candle((.02 + i * .15, -.22, .72), rr.uniform(.03, .055), rr.uniform(.08, .26), m[['wax', 'pale', 'red'][i % 3]], m['fire'], (0, 0), i, True, 8); (drop(b[0]) if i % 2 else 0)
for r in range(2): 
    for i in range(12): box('sh', (.27, .40, .035), (-1.42 + i * .258 + .1 * r, -.22 + .26 * r, 2.12 + .14 * r + rr.uniform(-.015, .015)), m['cloth'] if (i * 7 + r) % 5 else m['leather'], .008, (28, rr.uniform(-3, 3), rr.uniform(-3, 3)))
blob('cap', [((rr.uniform(-1.4, 1.4), -.28 + rr.uniform(-.06, .12), 2.10), (rr.uniform(.08, .2), .10, .05)) for i in range(16)], m['wax'], .028, 2); drips('cd', [(-1.45 + i * .16, -.40, 2.05) for i in range(19)], m['wax'], (.08, .34), .028, 5)
finish(tris=2200, tex=512, cage=.02)
