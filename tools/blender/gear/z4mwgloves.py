import sys; sys.path[:0] = ['tools/blender', 'tools/blender/gear']
from _z4 import *
# THE DUST-SILK GLOVES: pale silk bandages and fur cuffs, and a pale moth asleep on the back of each arm
begin('z4mwgloves', 36)
silk = mat('silk', (.60,.52,.74), (.36,.29,.54), scale=7, bump=.5, bumpscale=70, stretch=(1,1,.4), edge=.6, dirt=.8, dirtcolor=(.16,.11,.28)); wrap = mat('wrap', (.84,.78,.88), (.60,.52,.70), scale=8, bump=.4, bumpscale=60, edge=.5, dirt=.8, dirtcolor=(.20,.14,.32))
fur = mat('fur', (.80,.62,.44), (.48,.33,.30), scale=9, bump=1., bumpscale=55, edge=.5, dirt=.8, dirtcolor=(.20,.15,.20)); dark = mat('dark', (.15,.13,.38), (.08,.07,.22), scale=6, bump=.3, edge=.8); wm = mat('wing', (.66,.74,.98), (.42,.50,.82), scale=5, bump=.3, edge=.5, dirt=.5)
rose = mat('rose', (.86,.42,.36), (.62,.26,.30), scale=5, bump=.2); eye = glow('eye', (.50,.80,1.), .85); rr = random.Random(6)
g = budget(shell('glove', 'arms', .012, silk, 5), 900); wear(g); M, L = forearm()
core = lathe('core', [(L*1.05,.098),(L*.8,.130),(L*.45,.162),(L*.12,.178)], silk, 40, lambda r, z, a, s: (r * (1 + .02 * math.sin(a * 6 + z * 40)), z)); W = [core]
for i in range(6):                                                                # crossing bandages
    z = L * (.98 - .145 * i); r = float(np.interp(z, [0, L*.12, L*.45, L*.8, L*1.05], [.186,.180,.164,.132,.100])) + .006; t = .035 * (1 if i % 2 else -1)
    W.append(lathe('w', [(z+.027,r-.012),(z+.022,r+.008),(z-.018,r+.014),(z-.026,r)], wrap, 36, lambda R, zz, a, s, t=t: (R * (1 + .012 * math.sin(a * 3 + t * 90)), zz + t * math.cos(a + .6))))
def ruff(z, R, r, n, L_, seed):
    b = blob('ruff', [((math.sin(TAU*i/11)*R, -math.cos(TAU*i/11)*R, z), (r, r, r*.8)) for i in range(11)], fur, .013, 2); sculpt(b, .022, 15, 'ridged', seed); o = [b]
    for i in range(n): a = TAU*i/n + rr.uniform(-.1,.1); d = V((math.sin(a), -math.cos(a), rr.uniform(-.55,.25))); o.append(lock(V((math.sin(a)*R, -math.cos(a)*R, z)) + d * r * .4, d, r + L_, .064, fur, .1, i))
    return o
W += ruff(.0, .185, .056, 18, .045, 2)
# the moth: folded triangle wings, head toward the hand
z0 = L * .60; r0 = .185
def mw(l, w, sz, m, h, sw):
    def f(u, v): y = (v * .5 + .5); a = sz + sw * y; q = l * u * (1 - .12 * abs(math.sin(y * 9)) * (u > .93)); return V((r0 + h + .055 * math.sin(u * pi * .6) - .02 * u, math.sin(a) * q, z0 - math.cos(a) * q + .02))
    o = sheet('mw', 24, 24, f, m); c0 = f(.62, .1)
    for p in o.data.polygons: pass
    paint(o, dark, lambda c, n: math.hypot(c.y, c.z - z0 - .02) > l * .84 or (c - c0).length < l * .19); paint(o, eye, lambda c, n: (c - c0).length < l * .105); return o
for s in (1, -1):
    a = mw(.30, 0, .85, wm, .030, 1.0); b = mw(.21, 0, .12, rose, .012, .85)
    if s < 0:
        for o in (a, b): o.data.transform(Matrix.Scale(-1, 4, (0, 1, 0))); o.data.flip_normals()
    W += [a, b]; W.append(tube('an', [(r0+.04, s*.015, z0+.05), (r0+.07, s*.05, z0+.10), (r0+.06, s*.10, z0+.12)], [.008,.007,.003], fur, 5, 3))
W.append(blob('mb', [((r0+.03,0,z0+.045),.027),((r0+.036,0,z0+.005),(.030,.034,.036)),((r0+.028,0,z0-.05),(.022,.022,.045))], fur, .008, 2))
for o in W: on(o, M)
names = {}
for o in W: k = o.name.split('.')[0]; names.setdefault({'core': 'wraps', 'w': 'wraps', 'ruff': 'ruff', 'lock': 'locks', 'mw': 'mw'}.get(k, 'moth'), []).append(o)
for k, os_ in names.items(): twoside(budget(join(os_, k), {'wraps': 420, 'ruff': 170, 'locks': 9999, 'mw': 200, 'moth': 130}[k]), 'LeftForeArm')
pack(3500, 512, .010, emap=1)
