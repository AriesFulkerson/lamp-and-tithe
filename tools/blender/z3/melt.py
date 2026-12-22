import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tallow import *
start('z3melt', 3); m = stuffs()
# a piece of the Bride: half a face and a black hand dragging itself over the stones
iv = mat('iv', (.88, .80, .70), (.62, .42, .38), scale=4, bump=.15, fine=.1, dirt=.9, dirtcolor=(.25, .05, .05), edge=.5)
b = blob('b', puddle('p', (0, .1), .42, iv, 4, .07) + [((0, .12, .12), (.30, .28, .14)), ((0, .08, .28), (.18, .17, .16)), ((0, .02, .44), (.135, .14, .16)), ((0, -.05, .38), (.09, .09, .10)), ((0, -.115, .43), (.02, .03, .045)), ((-.22, .2, .16), (.12, .12, .12))], iv, .014, 4)
for s in (1, -1): dent(b, (.05 * s, -.10, .475), .045, .05)
dent(b, (0, -.13, .335), .04, .05); sculpt(b, .02, 5, 'ridged', 3, lambda c: 1 if c.z < .3 else .2, (1.5, 1.5, .4))
join([ball('e', .022, (.05 * s, -.072, .475), m['ember'], 2) for s in (1, -1)], 'eyes'); drips('t', [(.05, -.11, .46), (-.05, -.11, .46)], m['red'], (.12, .2), .012)
burnt = mat('burnt', (.12, .06, .05), (.03, .018, .02), bump=.6, edge=1.)
c = V((.10, -.52, .10)); fuse([tube('a', [(.16, .02, .16), (.24, -.18, .26), (.14, -.42, .14), c], [.065, .05, .04, .045], burnt, 11, 5)] + [tube('f', [c, c + V(((i - 1.5) * .05, -.09, .04)), c + V(((i - 1.5) * .06, -.17, -.05))], [.024, .02, .008], burnt, 7, 4) for i in range(4)], .012, 'arm', 2)
candle((-.10, .16, .38), .04, .22, m['pale'], m['fire'], (-.04, .03), 2); candle((.06, .20, .34), .032, .15, m['pale'], m['fire'], (.03, .03), 3)
finish(tris=2600, tex=512)
