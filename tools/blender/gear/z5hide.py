"""Bellows Hide: a cloak that is a blacksmith's bellows. Leather pleats swell down his back, fire shows in the folds, two brass horns breathe out behind."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from z5gear_common import *
begin('z5hide', 9); P = pal(); cy = .03; N = lambda x, y=0., z=0.: mnoise.noise(V((x, y, z)))
hide = mat('hide', (.50, .19, .065), (.27, .09, .035), scale=6, bump=.55, edge=.6, dirt=.85, dirtcolor=(.03, .012, .008))
dark = mat('dark', (.20, .10, .06), (.09, .045, .03), scale=7, bump=.6, edge=.45, dirt=.7, dirtcolor=(.015, .008, .006), low=(.03, .02, .02), lowto=(.05, .4))
soot = mat('soot', (.10, .08, .08), (.045, .035, .038), scale=7, bump=.5, metal=True, edge=.5, dirt=.5, dirtcolor=(.10, .04, .015))
G = [(0., .75), (.5, .92), (.95, 1.02), (1.2, .92), (1.45, .55)]
NP = 5; Z0, Z1 = 1.30, .50
def env(v): return .43 + .13 * math.sin(v * pi * .62), .35 + .20 * math.sin(v * pi * .66)
def bel(u, v):
    p = v * NP; f = p - math.floor(p); r = (1 - abs(2 * f - 1) ** 1.25) if 0 < v < 1 else 0            # round ridges, sharp valleys
    rx, ry = env(v); z = Z0 + (Z1 - Z0) * v; a = u * (pi - lerpk(G, z)[0]); k = (r - .62) * .125 * (1 - .5 * abs(u) ** 6); pin = 1 - .012 * abs(math.sin(a * 6)) * r
    return V((math.sin(a) * (rx + k) * pin, cy + math.cos(a) * (ry + k) * pin, z - .012 * r + .015 * math.cos(a * 2)))
b = sheet('bellows', 140, NP * 12, bel, hide); outward(b); fitb(b, .02)
def seam(wide):
    def f(c, n):
        v = (Z0 - c.z) / (Z0 - Z1) * NP; f = v - round(v); a = math.atan2(c.x, c.y - cy); return abs(f) < wide * min(1, max(0, .8 + 1.7 * N(a * 2.3, round(v) * 3.1))) * min(1, max(0, 2.2 - abs(a)) * 2) and .5 < v < NP - .5
    return f
paint(b, P['hot'], seam(.22)); paint(b, P['ember'], seam(.085)); hbind(b); T = tree([b])
# skirt of cut leather tongues under it, scorched at the ends
K = soft([(0, .56, .47, .43), (.5, .32, .53, .49), (1, .07, .60, .56)])
def sk(u, v):
    z, rx, ry = lerpk([k[:4] for k in K], v); a = u * (pi - .8); w = a * 5.5; c = abs(math.sin(w)); q = 1 + .035 * c * v
    return V((math.sin(a) * rx * q, cy + math.cos(a) * ry * q, z + max(0, v - .45) * (.38 * (1 - c) ** 1.6 + .05 * N(a * 7))))
s = sheet('skirt', 132, 18, sk, dark); outward(s); fitb(s, .02); hbind(s)
# yoke over the shoulders with a brass edge
Y = soft([(0, 1.44, .275, .30), (.4, 1.405, .385, .345), (1, 1.255, .50, .415)])
def yk(u, v): z, rx, ry = lerpk([k[:4] for k in Y], v); a = u * (pi - .62 - .12 * v); return V((math.sin(a) * rx, cy + math.cos(a) * ry, z - .02 * abs(math.sin(a * 4)) * v))
y = sheet('yoke', 60, 10, yk, dark); outward(y); fitb(y, .02); hbind(y)
def line(fn, r, m, n, sides=5, k=1.): o = tube('trim', [fn(-1 + 2 * i / n) for i in range(n + 1)], r, m, sides, 1); return hbind(o, k)
line(lambda u: yk(u, 1), .021, P['brass'], 20, 4); line(lambda u: bel(u, 1) + V((0, 0, -.005)), .03, P['brass'], 20, 4)
for i in range(11): u = -.92 + 1.84 * i / 10; p = yk(u, .8); d = V((p.x, p.y - cy, .1)).normalized(); hbind(ball('rivet', .02, p + d * .008, P['brass'], 1), 1)
# collar
col = sheet('collar', 34, 4, lambda u, v: (lambda a: V((math.sin(a) * (.285 + .05 * v), cy + math.cos(a) * (.305 + .06 * v), 1.41 + .085 * v)))(u * 2.3), hide); outward(col); fit(col, .012); hbind(col)
line(lambda u: V((math.sin(u * 2.3) * .335, cy + math.cos(u * 2.3) * .365, 1.495)), .015, dark, 18, 4)
# closing battens down the front edges, laced to the pleats
for sg in (-1, 1): hbind(tube('batten', [bel(sg * .985, v) for v in (0, .25, .5, .75, 1)], .026, soot, 5, 2), 1)
# the two horns that let the breath out
def horn(at, d, d2, k, bone):
    a = V(at); d = V(d).normalized(); d2 = V(d2).normalized(); e = a + d * .20 * k; f = e + d2 * .22 * k
    o = [tube('horn', [a - d * .05, a + d * .10 * k, e, f], [.115 * k, .088 * k, .068 * k, .082 * k], P['brass'], 10, 2, cap=False)]
    M = frame(d2, (0, 0, 1) if abs(d2.z) < .9 else (0, 1, 0), f); o.append(put(place(hoop('mouth', .097, .0, [(-.028, -.035), (.0, -.02), (.035, .035), (.018, .05), (-.022, .0)], P['brass'], 12, flat=True), scale=k), M)); o.append(put(ball('coal', (.088 * k, .088 * k, .03), (0, 0, .004), P['core'], 1), M))
    M2 = frame(d, (0, 0, 1), a + d * .05); o.append(put(place(hoop('flange', .125, 0, band(.05, .035), soot, 12, flat=True), scale=k), M2)); return stiffb(join(o, 'horn'), bone)
horn((-.21, .37, 1.10), (-.55, .75, .7), (-.42, .45, 1.1), 1.2, 'Spine2')            # the big one, over his right shoulder
horn((.17, .50, .80), (.45, .9, .15), (.75, .75, -.12), .8, 'Hips')                  # a small one low on the left, breathing out behind him
# one big smith's shoulder, his left, in three lames
def lame(k):
    c = V((.30 + .035 * k, .02, 1.235 - .075 * k)); R = .205 + .018 * k
    def f(u, v):
        th = u * 1.55; ph = (.18 if k == 0 else .62) + (1.34 - (.18 if k == 0 else .62)) * v; q = V((math.sin(ph) * math.cos(th) * 1.0, math.sin(ph) * math.sin(th) * 1.08, math.cos(ph))) * R
        return c + V((q.x * .9 + q.z * .22, q.y, q.z * .95 - q.x * .20))
    o = sheet('lame', 18, 5, f, hide if k != 1 else dark); 
    if sum((p.center - c).dot(p.normal) for p in o.data.polygons) < 0: o.data.flip_normals()
    fit(o, .02); t = tube('edge', [f(-1 + 2 * i / 12, 1) for i in range(13)], .017, P['brass'], 5, 1); r = [ball('rivet', .018, f(u, .72) + (f(u, .72) - c).normalized() * .006, P['brass'], 1) for u in (-.7, 0, .7)]
    for x in [o, t] + r: bind(x, ['Spine2', 'LeftShoulder']); keep(x, 0 if x is o else 1)
for k in (2, 1, 0): lame(k)
done(tris=3500, tex=512, cage=.04)
