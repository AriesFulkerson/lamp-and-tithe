"""Counting Cage: an iron birdcage around the candle, a crown of spikes on top, tally plates hung all round. The candle burns inside."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from z5gear_common import *
begin('z5cagehood'); P = pal(); cy = .03; H = 'Head'; rr = random.Random(5)
pt = lambda a, r, z: V((math.sin(a) * r, cy - math.cos(a) * r, z))           # a = 0 is his front
# collar, middle ring and crown ring
stiffb(hoop('base', .325, 1.475, band(.05, .075), P['iron'], 24, flat=True, cy=cy), H)
stiffb(hoop('mid', .345, 1.70, band(.035, .04), P['iron'], 24, flat=True, cy=cy), H)
stiffb(hoop('crown', .20, 1.985, band(.055, .06), P['iron'], 20, flat=True, cy=cy), H)
for k in range(8):
    a = TAU * (k + .5) / 8
    stiffb(tube('bar', [pt(a, .325, 1.47), pt(a, .358, 1.60), pt(a, .335, 1.78), pt(a, .265, 1.92), pt(a, .19, 1.99)], .021, P['iron'], 6, 2, cap=False), H)
    L = 1. if k % 2 else .72                                                    # the crown: long and short thorns, leaning out
    stiffb(tube('spike', [pt(a, .19, 1.97), pt(a, .245, 2.0 + .07 * L), pt(a, .26 + .13 * L, 2.0 + .30 * L)], [.034, .027, .002], P['iron'], 5, 2, cap=False), H)
    stiffb(ball('stud', .027, pt(a, .352, 1.475), P['iron'], 1), H)
# the count, cut into the collar under his eyes
sh = sheet('plate', 12, 2, lambda u, v: pt(u * .95, .366, 1.395 + .125 * v + .02 * abs(u) * (1 - v)), P['iron']); modify(sh, 'SOLIDIFY', thickness=.02, offset=0); outward(sh, (0, cy, 0)); stiffb(sh, H)
for i, n in enumerate((5, 5, 5, 3)):
    s = strokes('tally', n, .125, .085, P['score'], .008); put(s, frame((0, 0, 1), pt((i - 1.5) * .42, 1, 0) - V((0, cy, 0)), pt((i - 1.5) * .42, .379, 1.462))); stiffb(s, H)
# tags hung from the middle ring
for i, a in enumerate((.98, 1.62, 2.3, 3.02, 3.75, 4.55, 5.28)):
    h = rr.uniform(.13, .19); w = rr.uniform(.085, .11); top = pt(a, .385, 1.675); q = [plate('tag', w, h, .012, P['paper'] if i % 3 != 1 else P['verd'])]
    q.append(put(strokes('t', (3, 5, 2, 4, 5, 3, 5)[i], w * .9, h * .42, P['ink'], .005), Matrix.Translation((.004, -.009, -h * .6)))); q = join(q, 'tag')
    put(q, frame((rr.uniform(-.12, .12), 0, 1), pt(a, 1, 0) - V((0, cy, 0)), top)); shape(q, lambda c: c + V((0, 0, 0))); stiffb(q, H)
    stiffb(put(torus('loop', .03, .009, (0, 0, 0), P['chain'], (90, 0, 0), 7, 4), frame((0, 0, 1), pt(a + pi / 2, 1, 0) - V((0, cy, 0)), pt(a, .375, 1.69))), H)
# he still burns, and the wax has run over the crown
stiffb(flame((0, -.005, 1.80), .40, .085, P['fire'], .02, P['core']), H)
for a, l in ((.5, .16), (1.9, .10), (2.75, .2), (4.1, .13), (5.4, .09)):
    stiffb(tube('drip', [pt(a - .16, .20, 2.018), pt(a, .222, 2.022), pt(a, .238, 1.985), pt(a, .262, 1.985 - l * .55), pt(a, .285, 1.985 - l)], [.022, .034, .028, .017, .021], P['wax'], 5, 2), H)
done(tris=3400, tex=512, cage=.02)
