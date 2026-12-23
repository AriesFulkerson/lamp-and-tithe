"""Ember Gloves: charred to the elbow, cracks still glowing, palms burnt right through; splinters of burnt cuff stand off the forearm."""
import sys; sys.path[:0] = ['tools/blender', 'tools/blender/gear']
from z7lib import *
begin('emberg'); r = random.Random(5)
char = mat('char', (.060, .042, .055), (.022, .016, .026), scale=7, bump=.4, bumpscale=22, fine=.22, edge=.9, dirt=.7, dirtcolor=(.01, .004, .006)); ashy = mat('ashy', (.16, .12, .13), (.05, .036, .05), scale=6, bump=.35, bumpscale=20, fine=.2, edge=.7, dirt=.7, dirtcolor=(.015, .005, .005))
hot = glow('hot', (1., .30, .035), 1.05); core = glow('core', (1., .55, .10), 1.15); low = glow('low', (.75, .10, .02), .6)
E, H = joint('LeftForeArm'), joint('LeftHand'); D = (H - E).normalized()
g = shell('glove', lambda co, w: co.x > 0 and sum(v for n, v in w.items() if 'ForeArm' in n or 'Hand' in n) > .5, .013, char, 4); modify(g, 'SUBSURF', levels=2, subdivision_type='SIMPLE')
def crack(c, s=12): d = mnoise.voronoi(c * s + V((mnoise.noise(c * 9), mnoise.noise(c * 9 + V((5, 5, 5))), 0)) * .6)[0]; return d[1] - d[0] + .10 * max(0, .5 + 1.6 * mnoise.noise(c * 7 + V((2, 7, 1))))
nn = [v.normal.copy() for v in g.data.vertices]
for v, n in zip(g.data.vertices, nn): v.co += n * (.010 * min(1, crack(v.co) * 3.5) - .006)
g.data.update(); paint(g, low, lambda c, n: crack(c) < .13); paint(g, hot, lambda c, n: crack(c) < .075)
PALM = H + V((.05, .0, -.09)); IN = V((-.8, .25, -.45)).normalized(); wd = lambda c: (c - PALM - IN * .02).length + .02 * mnoise.noise(c * 30)
paint(g, low, lambda c, n: n.dot(IN) > .1 and wd(c) < .088); paint(g, hot, lambda c, n: n.dot(IN) > .1 and wd(c) < .074); paint(g, core, lambda c, n: n.dot(IN) > .1 and wd(c) < .05)
wear(g); g2 = mirror(g); wear(g2)
# ---- a glowing ring of embers under the splinters
em = lathe('coal', [(.03, .10), (.06, .128), (.13, .126), (.20, .108), (.235, .092)], hot, 60, lambda r_, z, a, s: (r_ + .008 * mnoise.noise(V((math.cos(a) * 4, math.sin(a) * 4, z * 30))), z)); paint(em, low, lambda c, n: mnoise.noise(c * 24) > -.05); paint(em, char, lambda c, n: mnoise.noise(c * 17 + V((3, 3, 3))) > .12); aim(em, E, H); fit(em, .006, 1); both(em, 'LeftForeArm')
# ---- splinters: rooted at the wrist, pointing back past the elbow
S = []
for row, (n, z, L0, sp) in enumerate(((9, .235, .20, .050), (8, .15, .23, .085))):
    for k in range(n):
        a = TAU * (k + .5 * row) / n + r.uniform(-.12, .12); d = V((math.cos(a), math.sin(a), 0)); L = L0 * r.uniform(.75, 1.25); R = .104 + .026 * row; w = .042 * r.uniform(.8, 1.15); q = V((0, 0, 1))
        S.append(leaf('spl', [d * R + q * z, d * (R + .024) + q * (z - L * .35), d * (R + .03 + sp * .4) + q * (z - L * .7), d * (R + .035 + sp) + q * (z - L)], [w * .8, w, w * .72, .003], char if (k + row) % 3 else ashy, hot if row else low, up=d, camber=.35, ew=.10, thick=.016, nu=10, n=5, wob=.7, seed=k + 10 * row))
s = join(S, 'splinters'); aim(s, E, H); both(s, 'LeftForeArm')
# ---- two burnt knuckle plates
kp = shell('knuck', lambda co, w: co.x > 0 and sum(v for n, v in w.items() if 'Hand' in n) > .5 and (co - (H + V((.10, -.075, -.02)))).length < .062, .030, ashy, 2); modify(kp, 'SOLIDIFY', thickness=.012, offset=-1); wear(kp); k2 = mirror(kp); wear(k2)
finish_parts({'glove': 900, 'coal': 300, 'splinters': 1300, 'knuck': 160}, tex=512, q=62)
