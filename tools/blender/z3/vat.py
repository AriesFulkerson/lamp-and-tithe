import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tallow import *
start('z3vat', 3); m = stuffs()
# an iron cauldron of tallow on three clawed feet, boiling over
def dentpot(r, z, a, s): return r * (1 + .02 * math.sin(a * 5 + 1) + .012 * math.sin(a * 11)), z
pot = lathe('pot', [(.22, .06), (.24, .34), (.36, .56), (.62, .68), (.90, .66), (1.04, .60), (1.10, .64), (1.13, .70), (1.10, .72), (1.06, .66), (1.0, .58)], m['iron'], 72, dentpot)
for k in range(12):
    a = TAU * k / 12; ball('rivet', .032, (math.sin(a) * .675, -math.cos(a) * .675, .80), m['brass'], 2)
torus('band', .685, .03, (0, 0, .72), m['iron'], sides=48, tsides=8)
for k in range(3):
    a = TAU * k / 3 + .5; x, y = math.sin(a), -math.cos(a); tube('leg', [(x * .45, y * .45, .38), (x * .62, y * .62, .24), (x * .60, y * .60, .10), (x * .74, y * .74, .02)], [.10, .075, .05, .06], m['iron'], 10, 5)
rr = R_.Random(4)
# tallow: a bright greasy surface with bubbles and skins of wax pouring over the rim
top = [((0, 0, .98), (.60, .60, .09))] + [((rr.uniform(-.4, .4), rr.uniform(-.4, .4), 1.05), rr.uniform(.05, .13)) for _ in range(9)]
for a, L in ((.3, .75), (.75, .5), (1.9, .85), (2.5, .45), (3.9, .95), (4.3, .6), (5.4, .55)):
    x, y = math.sin(a), -math.cos(a); top += [((x * .60, y * .60, 1.07), .11), ((x * .70, y * .70, 1.09), .11)]
    tube('spill', [(x * .66, y * .66, 1.06), (x * .76, y * .76, 1.06), (x * .79, y * .79, 1.05 - L * .4), (x * .77, y * .77, 1.05 - L * .75), (x * .78, y * .78, 1.03 - L)], [.10, .10, .065, .055, .085], m['wax'], 10, 6)
T = blob('tallow', top, m['wax'], .022, 4); sculpt(T, .012, 6)
hot = join([ball('hot', (r, r, .02), (x, y, 1.07), m['fire'], 2) for x, y, r in ((.1, -.1, .10), (-.25, .12, .07), (.28, .2, .06), (-.08, .32, .05))], 'hot')
blob('pool', puddle('p', (0, 0), .74, m['wax'], 5, .05), m['wax'], .025, 3)
# coals under it
for k in range(9): a = k * .7; rock('coal', .08, (math.sin(a) * .28 * (k % 3 + .5) * .7, math.cos(a) * .28 * (k % 3 + .5) * .7, .07), m['ember'] if k % 2 else m['soot'], k)
# a hand reaches out of the tallow
hand = [tube('arm', [(-.30, -.2, .98), (-.36, -.27, 1.2), (-.33, -.33, 1.36)], [.07, .055, .05], m['pale'], 10, 5), ball('palm', (.065, .04, .075), (-.33, -.34, 1.42), m['pale'], 3)]
for i in range(4): hand.append(tube('f', [(-.375 + i * .03, -.34, 1.46), (-.40 + i * .045, -.37, 1.55), (-.385 + i * .042, -.42, 1.60 - i * .01)], [.02, .017, .012], m['pale'], 7, 3))
fuse(hand, .012, 'hand', 2)
# ladle hung over the lip
tube('ladle', [(.45, .30, 1.0), (.62, .45, 1.25), (.75, .60, 1.55)], [.025, .022, .03], m['wood'], 8, 5)
finish(tris=2600, tex=512)
