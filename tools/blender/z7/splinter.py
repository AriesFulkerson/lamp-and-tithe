import sys; sys.path.insert(0, r'tools/blender/z7')
from lib7 import *
# Splinter: a chip of the sun's black crust that got up and walked, with a little of a god still burning in it
start('z7splinter', 7, 5)
legs = [(math.cos(a), math.sin(a)) for a in (-.35, -1.15 + 0, -1.99, -2.79, 1.05, 2.09)]
rig_custom([('Hips', None, (0, 0, .55))] + [('L%d' % i, 'Hips', (c * .2, s * .2, .55)) for i, (c, s) in enumerate(legs)] + [('K%d' % i, 'L%d' % i, (c * .56, s * .56, .82)) for i, (c, s) in enumerate(legs)] + [('Lid', 'Hips', (0, .12, .72))])
gl = glass(c=(.105, .09, .16), c2=(.022, .02, .045), edge=.8); hot = glow('hot', (1, .86, .62), 1.5); seam = glow('seam', (1, .55, .22), 1.2)
core = ball('core', (.17, .17, .19), (0, -.03, .62), hot, 4); sculpt(core, .02, 6); bind(core, 'Hips')
rr = random.Random(4); ob = []
for i in range(9):                                                # petals of crust, open at the front so the light shows
    a = pi / 2 + (i - 4) * .56; c, s = math.cos(a), math.sin(a); ob.append(shard('sh', (c * .14, s * .14, .42), (c * (.40 + .1 * (i % 2)), s * (.42 + .1 * (i % 2)), .95 + .22 * (i % 2) + rr.uniform(-.05, .1)), .135, gl, i, 6, .5))
o = join(ob); cracks(o, [seam], 4, .045, 3, None, lambda c: c.z > .5); bind(o, ['Hips', 'Lid'], 3)
b = [shard('b', (0, .10, .60), (0, .34, 1.42), .15, gl, 20), shard('b', (.05, .14, .6), (.24, .36, 1.18), .11, gl, 21), shard('b', (-.05, .14, .6), (-.22, .38, 1.24), .11, gl, 22)]; b = join(b); cracks(b, [seam], 4, .045, 5); bind(b, 'Lid')
un = [shard('u', (0, -.02, .52), (.0, -.20, .25), .16, gl, 30), shard('u', (.08, 0, .5), (.18, -.2, .32), .1, gl, 31), shard('u', (-.08, 0, .5), (-.18, -.2, .32), .1, gl, 32)]; bind(join(un), 'Hips')
for i, (c, s) in enumerate(legs):
    a = shard('leg', (c * .14, s * .14, .56), (c * .62, s * .62, .90), .075, gl, 40 + i, 5, .7); bind(a, 'L%d' % i); g = ball('kn', .038, (c * .56, s * .56, .83), seam, 2); bind(g, 'K%d' % i)
    q = shard('shin', (c * .53, s * .53, .88), (c * .86, s * .86, .0), .07, gl, 50 + i, 5, .7); bind(q, 'K%d' % i)
z = (0, 0, 0); T_ = {}
for i, (c, s) in enumerate(legs):
    ph = (i % 2) * .5; ax = lambda up, sw, c=c, s=s: (s * up * -1, c * up, sw)                       # lift about the axis across the leg, swing about z
    k = []; k2 = []
    for q in range(5): t = q / 4; w = (t + ph) % 1; swing = 16 * math.cos(w * TAU); lift = 22 * max(0, math.sin(w * TAU)); k.append((t * .5, ax(-lift, swing * (1 if c > 0 else -1)))); k2.append((t * .5, ax(lift * .6, 0)))
    T_['L%d' % i] = k; T_['K%d' % i] = k2
clip('Walking', .5, {**T_, 'Lid': [(0, z), (.25, (-7, 0, 0)), (.5, z)]}, [(0, z), (.125, (0, 0, .03)), (.25, z), (.375, (0, 0, .03)), (.5, z)])
clip('Punch', .6, {'Hips': [(0, z), (.25, (-24, 0, 0)), (.4, (30, 0, 0)), (.6, z)], 'L1': [(0, z), (.25, (-60, 0, 0)), (.4, (10, 0, 0)), (.6, z)], 'L2': [(0, z), (.25, (-60, 0, 0)), (.4, (10, 0, 0)), (.6, z)]}, [(0, z), (.25, (0, .05, .1)), (.4, (0, -.18, 0)), (.6, z)])
finish(tris=2600, tex=512)
