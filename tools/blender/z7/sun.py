import sys; sys.path.insert(0, r'tools/blender/z7')
from lib7 import *
# The Hearth: the sun, cold, half sunk in the glass it melted. Three great faults split it into the three gods.
start('z7sun', 7)
crust = mat('crust', (.105, .082, .092), (.028, .02, .032), scale=1.1, bump=.6, bumpscale=6, edge=.9, dirt=.9, fine=.5); G = [glow('fr', RED, 1.0), glow('fb', BLU, .95), glow('fy', YEL, .95)]
gold = mat('old', (.62, .40, .18), (.25, .13, .07), scale=2, bump=.4, metal=True, edge=.9)
o = ball('sun', 1, (0, 0, 0), crust, 7); off = V((3, 1, 7))
def sh(c):
    n = c.normalized(); a = math.atan2(n.y, n.x); q = 1 + .10 * mnoise.noise(n * 1.6 + off) + .05 * mnoise.noise(n * 4 + off)
    d, p = mnoise.voronoi(n * 2.6 + off); q += .07 * min(1, (d[1] - d[0]) * 4) - .05                        # plates
    f = min(abs(((a + .35 * math.sin(n.z * 4) - k * TAU / 3 - .5 + pi) % TAU) - pi) for k in range(3)); q -= .22 * max(0, 1 - f / (.13 + .05 * n.z)) ** 1.5 * (1 if n.z < .93 else .5)
    c = n * q; return V((c.x * 5.2, c.y * 5.2, c.z * 3.5))
shape(o, sh); shape(o, lambda c: V((c.x, c.y, max(c.z, -.25))))
def sector(c): return int(((math.atan2(c.y, c.x) + .35 * math.sin(c.z / 3.5 * 4) - .5) % TAU) / (TAU / 3)) % 3
idx = []
for m in G: o.data.materials.append(m)
for p in o.data.polygons:
    c = V((p.center.x / 5.2, p.center.y / 5.2, p.center.z / 3.5)); n = c.normalized(); a = math.atan2(n.y, n.x); f = min(abs(((a + .35 * math.sin(n.z * 4) - k * TAU / 3 - .5 + pi) % TAU) - pi) for k in range(3)); d, _ = mnoise.voronoi(n * 2.6 + off)
    if p.center.z < .02: continue
    if f < .05 + .012 * mnoise.noise(n * 9): p.material_index = 1 + sector(p.center)
    elif d[1] - d[0] < .05 + .035 * mnoise.noise(n * 5) and mnoise.noise(n * 2.1 + V((4, 4, 4))) > -.05: p.material_index = 1 + sector(p.center)
# a collar of glass thrown up when it landed, frozen as it fell back
gl = glass(edge=1.2); rr = random.Random(3)
for i in range(26):
    a = TAU * i / 26 + rr.uniform(-.07, .07); c, s = math.cos(a), math.sin(a); L = rr.uniform(.5, 1.7); shard('sp', (c * 5.0, s * 5.0, -.3), (c * (5.7 + L * .35), s * (5.7 + L * .35), L), rr.uniform(.4, .7), gl, i, 6, .5)
# the hanging chain-ring it was lit from, broken over the top
for k in range(3):
    a0 = k * TAU / 3 + .75; ts = [a0 + i * .26 for i in range(6)]; tube('ring', [(math.cos(a) * 3.05, math.sin(a) * 3.05, 3.1 + .1 * math.sin(a * 3)) for a in ts], [.10, .17, .18, .18, .17, .08], gold, 12, 6)
    for i in (1, 3): a = ts[i]; tube('claw', [(math.cos(a) * 3.05, math.sin(a) * 3.05, 3.1), (math.cos(a) * 3.8, math.sin(a) * 3.8, 2.75), (math.cos(a) * 4.45, math.sin(a) * 4.45, 1.9)], [.15, .12, .03], gold, 10, 5)
finish(tris=5200, tex=1024, cage=.05)
