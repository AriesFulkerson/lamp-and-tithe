"""Forgehand Mitts: fat charred leather mitts, still burning where the holes are, with a deep split cuff and a brass strap."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from z5gear_common import *
begin('z5mitts', 8); P = pal(); M = forearm(); O = -V(M.col[1][:3]); X = V(M.col[0][:3]); D = V(M.col[2][:3]); A = V(M.translation); I = M.inverted(); N = lambda p, k, s=0: mnoise.noise(V(p) * k + V((s, s * 2, 0)))
char = mat('char', (.07, .046, .038), (.028, .019, .018), scale=9, bump=.6, bumpscale=45, edge=.22, dirt=.6, dirtcolor=(.012, .008, .008))
hide = mat('hide', (.36, .16, .075), (.18, .075, .035), scale=7, bump=.6, edge=.5, dirt=.75, dirtcolor=(.02, .01, .008))
# the mitt: swollen leather, burned through on palm and knuckles
h = shell('mitt', lambda c, w: sum(v for n, v in w.items() if 'Hand' in n) > .3 and c.x > 0, .036, char, 6); sculpt(h, .006, 14)
def burn(c, n):
    q = I @ c; back = -q.y; x = (V((q.x, 0, q.z)) - V((0, 0, .385))).length; r = x + .05 * N(c, 16)
    return r < (.05 if n.dot(-O) > .2 else .034 if n.dot(O) > .2 else 0)
def crack(c, n): return abs(N(c, 11, 3)) < .035 and N(c, 5, 7) > -.05
paint(h, P['hot'], lambda c, n: burn(c, n) or crack(c, n)); both(h, None, 0)
# cuff: deep, flared, its edge burned into teeth
def tooth(a): return .06 * abs(math.sin(a * 3.5 + .6)) ** 1.5 + .03 * N((math.sin(a) * 2, math.cos(a) * 2, 0), 1.7)
def cu(u, v):
    a = u * pi; r = .137 + .10 * v ** 1.25; z = .325 - v * (.30 - tooth(a)); r *= 1 + .03 * math.sin(a * 5) * v; return V((math.sin(a) * r - .008, -math.cos(a) * r, z))
c = sheet('cuff', 72, 20, cu, hide, True); put(c, M)
if sum((p.center - (A + D * (p.center - A).dot(D))).dot(p.normal) for p in c.data.polygons) < 0: c.data.flip_normals()
fit(c, .012)
def edge(k0, k1):
    def f(co, n):
        q = I @ co; a = math.atan2(q.x + .008, -q.y); z1 = .325 - (.30 - tooth(a)); d = q.z - z1 + .012 * N(co, 22); return k0 <= d < k1
    return f
paint(c, char, edge(-1, .085)); paint(c, P['hot'], edge(-1, .024)); both(c, 'ForeArm', 0)
# rolled wrist and strap with a buckle
both(put(place(hoop('roll', .152, .30, [(-.02, -.032), (.012, -.026), (.026, 0), (.012, .026), (-.02, .032)], char, 18), (-.008, 0, 0)), M), 'ForeArm')
both(put(place(hoop('strap', .186, .18, band(.022, .05), char, 20, flat=True), (-.008, 0, 0)), M), 'ForeArm')
bk = join([tube('b', [(-.04, 0, -.035), (.04, 0, -.035)], .011, P['brass'], 5, 1), tube('b', [(-.04, 0, .035), (.04, 0, .035)], .011, P['brass'], 5, 1), tube('b', [(-.04, 0, -.035), (-.04, 0, .035)], .011, P['brass'], 5, 1), tube('b', [(.04, 0, -.035), (.04, 0, .035)], .011, P['brass'], 5, 1), tube('b', [(-.04, -.008, 0), (.04, -.008, 0)], .008, P['brass'], 4, 1)], 'buckle'); both(put(place(bk, (-.008, -.212, .18), (0, 0, 0), 1.25), M), 'ForeArm')
# a brass heat plate on the back of the hand, three slots glowing
T = tree([begin.weld])[0]
def pl(u, v):
    b = A + D * (.325 + .095 * v) + X * (u * (.062 - .01 * v)); q = T.ray_cast(b + O * .4, -O); return (q[0] if q[0] else b + O * .04) + O * (.058 + .012 * (1 - u * u))
b = sheet('plate', 6, 4, pl, P['brass']); modify(b, 'SMOOTH', factor=.5, iterations=3); modify(b, 'SOLIDIFY', thickness=.022, offset=1)
if sum((p.center - sum((v.co for v in b.data.vertices), V()) / len(b.data.vertices)).dot(p.normal) for p in b.data.polygons) < 0: b.data.flip_normals()
both(b, 'Hand')
for k in (-1, 0, 1): both(tube('slot', [pl(k * .5, v) + O * .012 for v in (.2, .5, .8)], .0095, P['fire'], 5, 1), 'Hand')
for u, v in ((-.85, .08), (.85, .08), (-.85, .92), (.85, .92)): both(ball('rivet', .013, pl(u, v) + O * .012, char, 1), 'Hand')
# stitches on the cuff
for k in range(9):
    a = TAU * k / 9 + .2; q = [M @ V((math.sin(a + d) * r - .008, -math.cos(a + d) * r, z)) for d, r, z in ((-.06, .172, .245), (0, .178, .24), (.06, .172, .235))]; both(tube('st', q, .009, P['paper'], 4, 1, cap=False), 'ForeArm')
done(tris=3400, tex=512, cage=.03)
