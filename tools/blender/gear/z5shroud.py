"""Penitent's Shroud: rust-red sackcloth in rags, wax poured over the shoulders, heavy chains crossed on the back under one great seal."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from z5gear_common import *
begin('z5shroud', 11); P = pal(); cy = .03; rr = random.Random(3); N = lambda x, y=0., z=0.: mnoise.noise(V((x, y, z)))
sack = mat('sack', (.60, .155, .06), (.34, .07, .03), scale=5, bump=.4, bumpscale=55, fine=.2, edge=.4, dirt=.8, dirtcolor=(.05, .012, .01), low=(.10, .03, .02), lowto=(.05, .55), stretch=(1, 1, .45))
sack2 = mat('sack2', (.44, .10, .045), (.22, .04, .022), scale=5, bump=.4, bumpscale=55, fine=.2, edge=.45, dirt=.8, dirtcolor=(.04, .01, .008), stretch=(1, 1, .45))
def cape(name, K, m, nu, nv, fold, rag, seed, nf):
    K = soft(K)
    def f(u, v):
        z, rx, ry = lerpk([k[:4] for k in K], v); g = lerpk(G, z)[0]; a = u * (pi - g); s = v
        w = math.sin(a * nf + 2 * N(a * .9, seed)) * .65 + math.sin(a * (nf * .53) + seed) * .35; q = 1 + w * fold * max(0, s - .12) * 1.25
        tr = (max(0, N(a * 3.1, seed + 3.3) + .15) * 1.1 + abs(N(a * 8, seed)) * .8) * rag * max(0, (s - .72) / .28) ** 1.5
        return V((math.sin(a) * rx * q, cy + math.cos(a) * ry * q, z + tr))
    return outward(sheet(name, nu, nv, f, m))
G = [(0., .62), (.5, .80), (.95, .98), (1.2, .85), (1.45, .55)]                # how far each side of the front stays open, by height
long = cape('long', [(0, 1.40, .27, .29), (.12, 1.34, .39, .33), (.27, 1.18, .455, .36), (.5, .86, .48, .385), (.75, .48, .54, .44), (1, .07, .64, .55)], sack2, 130, 50, .11, .30, 2.2, 9)
top = cape('top', [(0, 1.445, .275, .30), (.2, 1.40, .40, .355), (.42, 1.27, .50, .405), (.7, 1.06, .545, .44), (1, .74, .60, .49)], sack, 130, 34, .085, .36, 7.7, 7)
for o in (long, top): fitb(o, .02); sculpt(o, .012, 7)
cloth(long); cloth(top); T = tree([long, top])
# old wax, poured on and left: a cream yoke with long runs
def run(a): return max(0, math.sin(a * 5 + 1.2) * .5 + math.sin(a * 11.3 + .4) * .6) ** 1.6
def wx(u, v):
    a = u * 2.45; z = 1.455 - v * (.085 + .30 * run(a) + .03 * N(a * 4)); z0 = min(z, 1.40); e = math.sin(v * pi) ** .5 * .016
    if v < .3: q = on(T, a, 1.40); return V((0, cy, 0)).lerp(V((q.x, q.y, 0)), .86 + v * .5) + V((0, 0, 1.455 - v * .06)) + V((0, 0, .008))
    return on(T, a, z0, .012 + e)
w = outward(sheet('wax', 110, 16, wx, P['wax'])); modify(w, 'SMOOTH', factor=.5, iterations=3); cloth(w)
T2 = tree([long, top, w])
# chains
for sg in (1, -1):
    pts = [on(T2, sg * a, z, .036) for a, z in ((2.02, .98), (2.0, 1.16), (1.8, 1.31), (1.35, 1.36), (.85, 1.29), (.42, 1.13), (0, .96), (-.45, .80), (-.9, .71), (-1.3, .68))]
    if sg < 0: pts = [p + V((0, .03 * math.exp(-(p.x / .15) ** 2), 0)) for p in pts]
    rigid(cloth(lchain('chain', pts, P['chain'], .145, .031), 1), 21)
    e = pts[-1]; rigid(cloth(lchain('tail', [e, e + V((sg * -.02, .01, -.12)), e + V((sg * -.03, .02, -.3))], P['chain'], .125, .027), 1), 21)
def seal(p, d, r, strips=2):
    M = frame((0, 0, 1), d, p); q = hoop('seal', r * .5, 0, [(r * .5, 0), (r * .42, .5 * r * .5), (r * .1, r * .3), (-r * .02, r * .40), (-r * .499, r * .40), (-r * .499, 0)], P['seal'], 16, lambda a: (r * .05 * math.sin(a * 3 + r * 90) + r * .06 * math.sin(a * 5), 0)); q.data.transform(Matrix.Rotation(pi / 2, 4, 'X')); put(q, M); cloth(q, 1); g = strokes('mark', 4, r * 1.1, r * .8, P['wax'], r * .075); put(g, M @ Matrix.Translation((r * .27, -r * .43, 0))); cloth(g, 1)
    for k in range(strips):
        x = (k - (strips - 1) / 2) * r * .95; L = r * (2.6 + .7 * (k % 2)); s = plate('strip', r * .62, L, .01, P['paper']); t = [s] + [tube('l', [(-r * .2, -.009, -L * j), (r * (.2 if j < .8 else .05), -.009, -L * j)], .006, P['ink'], 4, 1, cap=False) for j in (.5, .62, .74, .86)]
        t = join(t, 'strip'); place(t, (0, 0, 0), (0, (k - (strips - 1) / 2) * -16, 0)); put(t, frame((0, 0, 1) if k is None else V((0, 0, 1)) + V(d) * -.12, d, p + V((x * .7, 0, -r * .35)) + V(d) * .004)); cloth(t, 1)
seal(on(T2, 0, .96, .085), V((0, 1, .25)), .115, 3)
for a in (1.95, -1.95): seal(on(T2, a, 1.27, .055), V((math.sin(a), math.cos(a), .4)), .066, 1)
seal(on(T2, .85, .52, .02), V((math.sin(.85), math.cos(.85), .1)), .062, 1); seal(on(T2, -1.5, .40, .02), V((math.sin(-1.5), math.cos(-1.5), .1)), .055, 1)
done(tris=3500, tex=512, cage=.045)
