import sys; sys.path[:0] = ['tools/blender', 'tools/blender/gear']
from _z4 import *
# THE GARDENER'S HAT: a huge pale blossom worn upside down. Its stem and green sepals point at the sky, its petals droop past his shoulders, its stamens hang glowing in front of his face
begin('z4ghat', 31)
pet = mat('petal', (.66,.73,.92), (.36,.45,.76), scale=5, bump=.2, bumpscale=36, edge=.5, dirt=.8, dirtcolor=(.07,.10,.28))
under = mat('petal2', (.27,.34,.70), (.14,.19,.46), scale=6, bump=.2, edge=.6, dirt=.7, dirtcolor=(.03,.05,.16))
rim = mat('rim', (.30,.40,.78), (.20,.27,.58), scale=6, bump=.2, edge=.5, dirt=.6)
green = mat('sepal', (.20,.34,.16), (.08,.17,.09), scale=9, bump=.4, edge=.8, dirt=.7)
stemm = mat('stem', (.30,.42,.20), (.16,.24,.12), scale=9, bump=.6, bumpscale=40, stretch=(1,1,.3), edge=.8)
sap = glow('sap', (.42,.80,1.), 1.05); warm = glow('vein', (.45,.62,.95), .55)
rr = random.Random(5)
def bloom(name, n, L, W, m, z0, drop, phase, lift, seed, thick=.012, vein=None):
    r = random.Random(seed); ob = []
    for i in range(n):
        a0 = TAU * i / n + phase + r.uniform(-.07, .07); l = L * r.uniform(.90, 1.1) * (1 - .24 * max(0, math.cos(a0)) ** 2); w0 = W * r.uniform(.92, 1.08); dz = drop * r.uniform(.85, 1.15) * (1 - .62 * max(0, math.cos(a0)) ** 1.5); ph = r.random() * 9; tw = r.uniform(-.06, .06)
        def f(u, v):
            R = .03 + l * (u ** .92); w = .035 + w0 * max(0, math.sin(pi * min(1, u ** 1.25 * .97 + .03))) ** .75; z = z0 - .02 * u - dz * u ** 2.1 + lift * max(0, u - .72) ** 1.4 * 3
            z -= .30 * w * v * v * (1 - .5 * u); z += .016 * math.exp(-(v * 7) ** 2) * (1 - u) + .010 * math.sin(v * 8 + u * 5 + ph) * u + .02 * math.sin(u * 7 + ph) * abs(v) ** 2 * u
            s = v * w + tw * u; return V((math.sin(a0) * R + math.cos(a0) * s, -math.cos(a0) * R + math.sin(a0) * s, z))
        o = facing(sheet(name, 26, 20, f, m), (0, 0, 1))
        for x in (rim, *([vein] if vein else [])): o.data.materials.append(x)
        for q, p in enumerate(o.data.polygons):
            u, v = (q // 20 + .5) / 26, abs((q % 20 + .5) / 10 - 1)
            if v > .88 or u > .95: p.material_index = 1
            elif vein and v < .06 and .24 < u < .78 - rr.random() * .05: p.material_index = 2
        ob.append(o)
    return join(ob, name)
C = V((0, .02, 0))
A = bloom('top', 6, .60, .235, pet, 1.875, .36, .52, .10, 2, vein=warm)
B = bloom('low', 6, .70, .20, under, 1.835, .44, 0., .12, 4)
# a lit throat under the petals
th = lathe('throat', [(1.80,.03),(1.79,.20),(1.75,.30),(1.70,.36)], sap, 30); fit(th, .01); place(th, C); budget(th, 160); bind(th, 'Head')
for o in (A, B): place(o, C); fit(o, .012); bind(o, 'Head')
# sepals: a green star on top, curling
S = []
for i in range(6):
    a = TAU * i / 6 + .1; L = .27 * rr.uniform(.85, 1.2)
    def f(u, v, a=a, L=L):
        R = .02 + L * u; w = .062 * math.sin(pi * min(1, u * .82 + .18)) ** .8; z = 1.925 - .10 * u ** 1.5 + .13 * max(0, u - .65) * 1.5 - .25 * w * v * v
        return V((math.sin(a) * R + math.cos(a) * v * w, -math.cos(a) * R + math.sin(a) * v * w, z))
    S.append(sheet('sep', 9, 4, f, green, .014))
S.append(blob('calyx', [((0,0,1.93),(.075,.075,.05)),((0,.005,1.97),(.05,.05,.05))], green, .012, 3))
S = join(S, 'sepals'); place(S, C); bind(S, 'Head')
st = tube('stem', [(0,.02,1.95),(.012,.045,2.06),(-.005,.10,2.17),(.02,.20,2.24),(.05,.30,2.20),(.045,.33,2.11),(.02,.28,2.08),(.02,.25,2.12)], [.042,.032,.028,.026,.024,.021,.017,.010], stemm, 9, 6); sculpt(st, .006, 18, 'ridged'); bind(st, 'Head')
for at, rz, L in (((-.005,.09,2.15), 70, .17), ((.03,.23,2.235), -80, .14)):
    q = petal('leaf', L, .045, green, curl=-.5, cup=.35, n=8, k=4, thick=.012, seed=int(L * 100)); place(q, at, (20, 0, rz)); bind(q, 'Head')
# stamens: silver threads with glowing seeds, all around under the petals, parted in front of his eyes
T = []
for i in range(13):
    a = TAU * (i + .5) / 13; R = .30 + rr.uniform(-.03, .05); x, y = math.sin(a) * R, -math.cos(a) * R + .02; z = 1.70; L = rr.uniform(.20, .34)
    T.append(tube('thread', [(x*.9,y*.9,z),(x,y,z-L*.5),(x*1.05,y*1.05,z-L)], [.009,.008,.007], sap, 4, 1)); T.append(place(ball('seed', (.030,.030,.044), (0,0,0), sap, 1), (x*1.05,y*1.05,z-L-.02)))
T = budget(join(T, 'stamens'), 1200); bind(T, 'Head')
pack(3400, 512, .015, emap=1)
