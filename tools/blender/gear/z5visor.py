"""Smith's Visor: a great brass mask with a slab of smoked glass that glows, a riveted brow, and a crooked chimney behind."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from z5gear_common import *
begin('z5visor', 4); P = pal(); cy = .03; H = 'Head'
pt = lambda a, r, z: V((math.sin(a) * r, cy - math.cos(a) * r, z))
GL = [glow('glass%d' % i, c, k, b) for i, (c, k, b) in enumerate((((1., .52, .10), .9, (1, .6, .18)), ((1., .24, .015), .75, (.7, .2, .025)), ((.8, .10, .005), .6, (.4, .07, .01)), ((.4, .035, .002), 1., (.13, .025, .008))))]
soot = mat('soot', (.075, .062, .06), (.032, .026, .028), scale=7, bump=.6, metal=True, edge=.5, dirt=.5, dirtcolor=(.10, .04, .015))
hide = mat('hide', (.34, .145, .06), (.17, .065, .03), scale=7, bump=.6, edge=.45, dirt=.7, dirtcolor=(.02, .01, .008))
# brow: a heavy band round the candle, and the wax boils over it
stiffb(hoop('brow', .268, 1.735, band(.085, .135, .35), P['brass'], 24, flat=True, cy=cy), H)
for k in range(14): stiffb(ball('rivet', .023, pt(TAU * (k + .5) / 14, .312, 1.735), soot, 1), H)
# the mask: leans out toward the chin, so the glass looks up at you
def mk(u, v, off=0.):
    a = u * 1.18; r = .30 + .125 * v ** .9 * math.cos(a * .62) + off; z = 1.70 - .335 * v - .045 * math.cos(a) * v * v
    q = pt(a, r, z); q.y -= .045 * math.cos(a) * v; return q
inw = lambda u, v: abs(u) < .60 - .10 * v and .20 < v < .76
m = sheet('mask', 36, 18, mk, P['brass']); outward(m, (0, cy, 0))
for f in m.data.polygons: pass
stiffb(m, H)
# glass, a slab standing a little proud inside a raised frame
def gl(u, v): return mk(u * (.60 - .10 * (.2 + .56 * v)), .2 + .56 * v, .022 + .02 * (1 - u * u) * math.sin(v * pi))
g = sheet('glass', 90, 44, gl, GL[2]); outward(g, (0, cy, 0))
def heat(c): return max(math.exp(-((c.x - e) / .062) ** 2 - ((c.z - 1.555) / .05) ** 2) for e in (-.10, .10)) * 1.15 + .42 * math.exp(-(c.x / .26) ** 2) + .20 * mnoise.noise(V((c.x * 7, c.z * 16, 3)))
paint(g, GL[0], lambda c, n: heat(c) > .92); paint(g, GL[1], lambda c, n: .48 < heat(c) <= .92); paint(g, GL[3], lambda c, n: heat(c) < .24); stiffb(g, H, 0)      # two eyes burn behind the smoke
fr2 = []
for (u0, v0), (u1, v1) in zip(((-1, .18), (1, .18), (1, .78), (-1, .78)), ((1, .18), (1, .78), (-1, .78), (-1, .18))):
    n = 6 if u0 != u1 else 2; fr2.append(tube('frame', [mk((u0 + (u1 - u0) * i / n) * (.62 - .10 * (v0 + (v1 - v0) * i / n)), v0 + (v1 - v0) * i / n, .022) for i in range(n + 1)], .024, soot, 5, 1))
stiffb(join(fr2, 'frame'), H)
for x in (-.31, 0, .31):                                                         # guard bars over the glass
    stiffb(tube('guard', [mk(x * (1 - .16 * v), v, .05) for v in (.17, .47, .79)], .0125, soot, 5, 2), H)
rim = [mk(-1, v, .004) for v in (.0, .5, 1)] + [mk(u, 1, .006) for u in (-.75, -.4, 0, .4, .75)] + [mk(1, v, .004) for v in (1, .5, .0)]
stiffb(tube('rim', rim, .022, P['brass'], 5, 2), H)
for u in (-.42, -.14, .14, .42): stiffb(ball('rivet', .018, mk(u, .895, .012), soot, 1), H)
# shade over the glass
sd = sheet('shade', 14, 2, lambda u, v: pt(u * .95, .31 + .125 * v * math.cos(u * 1.35) ** .7, 1.70 + .02 - .03 * v), P['brass']); modify(sd, 'SOLIDIFY', thickness=.02, offset=0); stiffb(sd, H)
# hinge wheels at the temples
for s in (-1, 1):
    M = frame((0, 0, 1), (s, 0, 0), pt(s * 1.36, .335, 1.665)); w = hoop('wheel', .06, 0, [(.035, -.02), (.035, .02), (.012, .035), (-.0595, .035), (-.0595, -.02)], P['brass'], 16, lambda a: (.012 * (1 if math.sin(a * 8 + .3) > 0 else -1), 0), flat=True)
    w.data.transform(Matrix.Rotation(pi / 2, 4, 'X')); stiffb(put(w, M), H); stiffb(ball('hub', .03, pt(s * 1.36, .378, 1.665), soot, 1), H)
# leather over the neck
nk = sheet('neck', 30, 8, lambda u, v: (lambda a: V((math.sin(a) * (.285 + .085 * v + .012 * math.sin(a * 13) * v), cy + math.cos(a) * (.285 + .085 * v + .012 * math.sin(a * 13) * v), 1.70 - .27 * v + .03 * abs(math.sin(a * 6.5)) * v)))(u * 2.05), hide); outward(nk); fit(nk, .015); stiffb(nk, H, 0)
# chimney
c = [V((.03, .27, 1.60)), V((.035, .345, 1.72)), V((.045, .36, 1.88)), V((.10, .37, 2.0)), V((.11, .375, 2.16))]
stiffb(tube('pipe', c, [.082, .082, .076, .074, .07], soot, 9, 2, cap=False), H)
def ring(p, d, R, w, h, m, n=12): return stiffb(put(hoop('ring', R, 0, band(w, h), m, n, flat=True), frame(d, (0, -1, 0), p)), H)
ring(V((.045, .36, 1.885)), (.25, .05, 1), .082, .03, .05, P['brass']); ring(V((.035, .345, 1.70)), (0, .2, 1), .09, .03, .05, P['brass'])
stiffb(put(hoop('cap', .085, 0, [(-.02, -.05), (.02, -.03), (.045, .03), (.03, .05), (-.012, .02)], P['brass'], 12, flat=True), Matrix.Translation((.112, .375, 2.18))), H)
stiffb(ball('coal', (.075, .075, .035), (.112, .375, 2.175), P['core'], 1), H)
# fire at the top of him, and wax over the brass
stiffb(flame((0, -.005, 1.80), .26, .075, P['fire'], .02, P['core']), H)
for a, l in ((.95, .10), (2.0, .14), (-.75, .07), (-1.75, .15), (-2.6, .10)):
    stiffb(tube('drip', [pt(a, .20, 1.79), pt(a, .27, 1.812), pt(a, .318, 1.79), pt(a, .327, 1.79 - l * .55), pt(a, .325, 1.79 - l)], [.03, .045, .034, .02, .025], P['wax'], 5, 2), H)
done(tris=3500, tex=512, cage=.02)
