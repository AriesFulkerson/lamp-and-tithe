import sys; sys.path[:0] = ['tools/blender', 'tools/blender/gear']
from _z4 import *
# THE PRUNER'S GLOVES: long flared leather gauntlets, a living thorn vine wound around each one
begin('z4pgloves', 33)
lea = mat('leather', (.36,.19,.085), (.19,.095,.045), scale=7, bump=.6, bumpscale=40, edge=.9, dirt=.8, dirtcolor=(.04,.025,.015))
suede = mat('suede', (.58,.42,.22), (.38,.26,.14), scale=8, bump=.4, edge=.7, dirt=.8)
vine = mat('vine', (.24,.44,.16), (.11,.25,.10), scale=9, bump=.6, bumpscale=40, edge=.8); thornm = mat('thorn', (.92,.80,.58), (.62,.36,.24), scale=9, bump=.1, edge=.4)
leafm = mat('leaf', (.36,.60,.24), (.17,.36,.16), scale=9, bump=.3, edge=.8); budm = mat('bud', (.84,.88,1.), (.55,.62,.88), scale=6, bump=.2, edge=.5); thread = mat('thread', (.85,.76,.52), (.6,.5,.3), bump=.2)
g = budget(shell('glove', 'arms', .012, lea, 4), 1000); wear(g)
M, L = forearm(); rr = random.Random(4)
def flare(r, z, a, s): return r * (1 + .10 * s ** 2 * math.cos(a) + .035 * math.sin(a * 5 + 1) * s), z - .05 * s * (.5 + .5 * math.cos(a)) + .012 * s ** 3 * math.sin(a * 9)
cuff = lathe('cuff', [(L*1.02,.108),(L*.8,.140),(L*.45,.172),(L*.15,.190),(-.05,.225)], lea, 48, flare, thick=.020); sculpt(cuff, .008, 12, 'noise', 2)
band = [lathe('b', [(z+.026,r-.004),(z+.018,r+.013),(z-.018,r+.016),(z-.026,r)], suede, 40, thick=0.) for z, r in ((L*.96,.122),(L*.22,.192))]
stitch = []
for k in range(18):
    a = TAU * k / 18; r, z = flare(.222, -.03, a, .93); stitch.append(tube('s', [(math.sin(a-.05)*r,-math.cos(a-.05)*r,z),(math.sin(a)*(r+.014),-math.cos(a)*(r+.014),z+.012),(math.sin(a+.05)*r,-math.cos(a+.05)*r,z+.02)], .0075, thread, 3, 1, cap=False))
P = []; n = 30
for i in range(n + 1): u = i / n; a = -1.2 + u * TAU * 2.1; z = L * 1.12 - u * (L * 1.12 + .02); r = np.interp(z, [-.05, L*.15, L*.45, L*.8, L*1.15], [.243,.212,.195,.165,.125]) + .006 * math.sin(i * 1.7); P.append(V((math.cos(a) * r, math.sin(a) * r, z)))
v = tube('vine', P, [.021 + .010 * math.sin(pi * i / n) for i in range(n + 1)], vine, 7, 2); th = []
for i in range(1, n, 1):
    p = P[i]; d = V((p.x, p.y, 0)).normalized(); t = (P[i+1] - P[i-1]).normalized(); d = (d + t.cross(d) * rr.uniform(-.7, .7) + V((0, 0, .35))).normalized(); th.append(tube('t', [p, p + d * .038, p + d * .075 + V((0, 0, .012))], [.017, .010, .001], thornm, 4, 1, cap=False))
for i, l in ((5,.13),(11,.15),(16,.14),(21,.17),(27,.15)):
    p = P[i]; q = leaf('lf', l, l * .34, leafm, curl=.5, cup=.4, seed=i); d = V((p.x, p.y, 0)).normalized(); on(q, Matrix.Translation(p + d * .006) @ (d * .75 + V((0, 0, -.65))).normalized().to_track_quat('-Y', 'Z').to_matrix().to_4x4()); th.append(q)
p = P[14]; b = lathe('bud', [(-.01,.006),(.01,.030),(.045,.034),(.08,.018),(.105,.003)], budm, 16, lambda R, z, a, s: (R * (1 + .1 * math.sin(a * 4 + z * 30)), z)); on(b, Matrix.Translation(p) @ V((p.x, p.y, -.05)).to_track_quat('Z', 'Y').to_matrix().to_4x4()); th.append(b)
for o in [cuff, *band, *stitch, v, *th]: on(o, M)
for nm_, ps, n in (('cuff', [cuff], 260), ('band', band, 110), ('st', stitch, 110), ('vine', [v], 260), ('thorn', th, 420)): twoside(budget(join(ps, nm_), n), 'LeftForeArm')
# a scarred leather plate over the back of the hand
H = joint('LeftHand'); K = joint('LeftHandMiddle1') if 'LeftHandMiddle1' in kit.RIG.names else H + (H - joint('LeftForeArm')).normalized() * .12
hp = shell('plate', lambda co, w: sum(x for n, x in w.items() if n == 'LeftHand') > .6 and co.z > H.lerp(K, max(0, min(1, (co.x - H.x) / max(K.x - H.x, .01)))).z, .030, suede, 6)
if len(hp.data.polygons) > 8: modify(hp, 'SOLIDIFY', thickness=.014, offset=0); twoside(hp, 'LeftHand')
else: drop(hp)
pack(3500, 512, .015)
