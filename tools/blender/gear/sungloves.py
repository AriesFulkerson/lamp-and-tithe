"""Sun-Woven Gloves: each forearm is a golden winding spool, wound with the three threads; a small sun sits on the back of each hand."""
import sys; sys.path[:0] = ['tools/blender', 'tools/blender/gear']
from z7lib import *
begin('sungloves'); M = sunmats()
g = shell('glove', lambda co, w: co.x > 0 and sum(v for n, v in w.items() if 'ForeArm' in n or 'Hand' in n) > .5, .010, M['gold'], 5); wear(g); g2 = mirror(g); wear(g2)
E, H = joint('LeftForeArm'), joint('LeftHand'); D = (H - E).normalized(); a0 = E - D * .01; L = (H - E).length
# ---- the wound thread between the wheels: +Z runs from the elbow to the wrist
B0, B1 = .055, .225; n = 9
def rf(r, z, a, s): return r + .0085 * abs(math.sin((z - B0) / (B1 - B0) * n * pi + a * .5)), z
sp = lathe('spool', [(B0, .118)] + [(B0 + (B1 - B0) * k / 10, .128 - .010 * k / 10 + .012 * math.sin(pi * k / 10)) for k in range(1, 10)] + [(B1, .108)], M['red'], 56, rf)
band = lambda c: int(max(0, min(.999, (c.z - B0) / (B1 - B0))) * 3)
paint(sp, M['pale'], lambda c, n_: band(c) == 1); paint(sp, M['blue'], lambda c, n_: band(c) == 2)
# ---- wheels with sun teeth
def wheel(z, R, r, teeth, tl):
    P = [lathe('wh', [(z - .013, r), (z - .016, (r + R) / 2), (z - .011, R), (z + .011, R), (z + .016, (r + R) / 2), (z + .013, r)], M['metal'], 40)]
    for k in range(teeth):
        d = V((math.sin(TAU * k / teeth), math.cos(TAU * k / teeth), 0)); P.append(leaf('wt', [d * (R - .008) + V((0, 0, z)), d * (R + tl * .5) + V((0, 0, z - .004)), d * (R + tl) + V((0, 0, z - .014))], [.024, .016, .001], M['metal'], camber=.55, thick=.018, nu=4, n=3))
    return P
W = wheel(.03, .165, .10, 12, .05) + wheel(.24, .136, .085, 10, .03); w = join(W, 'wheels')
for o in (sp, w): aim(o, a0, H); fit(o, .008, 1); both(o, 'LeftForeArm')
# ---- the sun on the back of the hand
p, nn = spot(H + V((.16, -.10, -.03))); nn = V((.75, -.35, .45)).normalized(); P = [ball('hb', (.026, .026, .016), (0, 0, .012), M['shine'], 3), torus('hr', .034, .010, (0, 0, .006), M['metal'], (0, 0, 0), 20, 7)]
for k in range(10): d = V((math.cos(TAU * k / 10), math.sin(TAU * k / 10), 0)); P.append(leaf('hl', [d * .036, d * .055, d * (.085 if k % 2 == 0 else .066) - V((0, 0, .012))], [.014, .012, .001], M['metal'], camber=.6, thick=.012, nu=4, n=3))
h = join(P, 'handsun'); q = min(gear.BODY.data.vertices, key=lambda v: (v.co - (joint('LeftHand') + V((.045, -.03, -.03)) + nn * .10)).length_squared).co.copy(); print('hand spot', q, H)
aim(h, q + nn * .008, q + nn); both(h, 'LeftHand')
finish_parts({'glove': 700, 'spool': 560, 'wheels': 1200, 'handsun': 400}, tex=512, q=68)
