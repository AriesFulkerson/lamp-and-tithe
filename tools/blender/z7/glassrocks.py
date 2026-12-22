import sys; sys.path.insert(0, r'tools/blender/z7')
from lib7 import *
# big solids of black glass: a fang, a frozen wave, a cluster
import os
which = [a for a in sys.argv if a.startswith('z7')]
which = which[0] if which else 'z7fang'
sd = {'z7fang': 1, 'z7wave': 2, 'z7clus': 3}[which]
start(which, 7, sd); gl = glass(c=(.10, .09, .16), c2=(.02, .018, .04), edge=1.3); G = [glow('fr', RED, 1.), glow('fb', BLU, .95), glow('fy', YEL, .95)]
if which == 'z7fang':                                             # leans toward +Y (away from the camera side) like a rib of the crater
    P = [(0, -.1, -.2), (.03, -.25, 1.0), (-.03, -.18, 2.1), (.05, .15, 3.1), (0, .75, 3.9), (0, 1.25, 4.25)]; o = tube('f', P, [.50, .66, .52, .36, .20, .01], gl, 6, 2, .5, True, 1.1)
    for p in o.data.polygons: p.use_smooth = False
    shape(o, lambda c: c + V((mnoise.noise(c * 1.1), mnoise.noise(c * 1.1 + V((5, 5, 5))), 0)) * .16); modify(o, 'SUBSURF', levels=4, render_levels=4, subdivision_type='SIMPLE'); cracks(o, G, .8, .022, 4, lambda c: min(2, int(max(0, c.z) / 1.35)))
    for i in range(5): a = i * 1.35 + .4; c, s = math.cos(a), math.sin(a); shard('s', (c * .3, s * .3, -.1), (c * .85, s * .8, .7 + .35 * (i % 3)), .24, gl, i)
if which == 'z7wave':
    vs = []; fs = []; n, m = 60, 40
    for side in (0, 1):
        for i in range(n):
            for j in range(m):
                u = i / (n - 1) - .5; t = j / (m - 1); H = 2.5 * (1 - 1.5 * u * u) * (1 + .13 * math.sin(u * 21) + .10 * math.sin(u * 47)); an = t * 2.35; y = -.62 + 1.15 * (1 - math.cos(an)) * .62; z = H * math.sin(min(an, 1.75) / 1.75 * pi / 2) - max(0, an - 1.75) * .75; th = (.34 * (1 - t) + .02) * (1 if side else 0)
                vs.append((u * 3.1 + .1 * math.sin(t * 6), y + 1.1 * u * u + th, z - .1))
        b = side * n * m
        for i in range(n - 1):
            for j in range(m - 1): q = (b + i * m + j, b + (i + 1) * m + j, b + (i + 1) * m + j + 1, b + i * m + j + 1); fs.append(q)
    b = n * m
    for i in range(n - 1): fs.append((i * m + m - 1, (i + 1) * m + m - 1, b + (i + 1) * m + m - 1, b + i * m + m - 1)); fs.append((i * m, (i + 1) * m, b + (i + 1) * m, b + i * m))
    for i in (0, n - 1):
        for j in range(m - 1): fs.append((i * m + j, i * m + j + 1, b + i * m + j + 1, b + i * m + j))
    o = from_data('w', vs, fs, gl); sculpt(o, .06, 1.6, 'ridged', 3, stretch=(1.6, .6, .5)); modify(o, 'SUBSURF', levels=1, render_levels=1); cracks(o, G, 1.0, .026, 2, lambda c: 0 if c.x < -.5 else 1 if c.x < .5 else 2)
    drips('dr', [(x, .62 + 1.1 * (x / 3.1) ** 2, 1.75 * (1 - 1.5 * (x / 3.1) ** 2)) for x in (-1.1, -.8, -.45, -.1, .2, .55, .9, 1.15)], gl, (.3, .7), .06, 4)
if which == 'z7clus':
    rr = random.Random(8); o = [shard('c', (0, 0, -.2), (.12, .1, 2.5), .55, gl, 1, 7, .8)] + [shard('c', (math.cos(a) * .3, math.sin(a) * .3, -.2), (math.cos(a) * L, math.sin(a) * L, h), .36, gl, i + 3, 6, .75) for i, (a, L, h) in enumerate(((.3, .9, 1.7), (1.4, .8, 1.2), (2.5, 1.0, 1.9), (3.6, .9, 1.0), (4.5, 1.0, 1.55), (5.5, .8, 1.2)))]
    o = join(o); modify(o, 'SUBSURF', levels=1, render_levels=1, subdivision_type='SIMPLE'); cracks(o, G, 1.0, .026, 6, lambda c: 0 if c.x > .35 else 1 if c.x < -.35 else 2, lambda c: mnoise.noise(c * 1.4) > -.12)
finish(tris=1500, tex=512)
