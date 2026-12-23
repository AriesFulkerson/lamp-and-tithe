"""Warden's Fists: huge verdigris iron gauntlets with a bell cuff, a snapped shackle, and a key that never leaves."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from z5gear_common import *
begin('z5fists', 5); P = pal(); M = forearm(); I = M.inverted(); T = tree([begin.weld])[0]; O = -V(M.col[1][:3]); X = V(M.col[0][:3]); D = V(M.col[2][:3]); A = V(M.translation)
both(shell('hand', lambda c, w: sum(v for n, v in w.items() if 'Hand' in n) > .35 and c.x > 0, .026, P['verd'], 5), None, 0)
# bell cuff: narrow at the wrist, wide at the elbow
cu = lathe('cuff', [(.315, .128), (.27, .132), (.18, .163), (.09, .192), (.035, .212)], P['verd'], 26, lambda r, z, a, s: (r * (1 + .035 * math.cos(a * 6) * (.3 + s)), z)); place(cu, (-.008, .0, 0)); put(cu, M); fit(cu, .012); outward(cu, (0, 0, 0)); both(cu, 'ForeArm', 0)
for t, r, w, h, m in ((.03, .215, .04, .05, 'iron'), (.17, .172, .026, .03, 'iron')): both(put(place(hoop('rim', r, t, band(w, h), P[m], 20, flat=True), (-.008, 0, 0)), M), 'ForeArm')
for k in range(9):
    a = TAU * k / 9; both(put(ball('bolt', .017, (math.sin(a) * .238 - .008, -math.cos(a) * .238, .03), P['iron'], 0), M), 'ForeArm')
# ribs down the back of the cuff
for a in (-.62, 0, .62):
    q = [V((math.sin(a) * r - .008, -math.cos(a) * r, z)) for z, r in ((.05, .215), (.12, .196), (.2, .172), (.3, .14))]; both(put(tube('rib', q, [.02, .024, .02, .008], P['iron'], 5, 1), M), 'ForeArm')
# the snapped shackle at the wrist, with two links left
sk = tube('shackle', [(math.sin(a) * .158 - .005, -math.cos(a) * .158, .295) for a in [pi + .45 + k * (TAU - .9) / 9 for k in range(10)]], [.03] * 10, P['iron'], 5, 1); both(put(sk, M), 'ForeArm')
p = M @ V((.16, .02, .295)); q0 = A + D * .28 - O * .0
for sgn in (1,):
    s = M @ V((-.17, .03, .295)); both(lchain('links', [s, s + V((.02, -.02, -.09)), s + V((.03, -.03, -.24))], P['chain'], .09, .021), 'ForeArm')
# fist plate over the back of the hand, with four knuckles
def back(u, v, off):
    b = A + D * (.315 + .115 * v) + X * (u * (.078 - .012 * v)); h = T.ray_cast(b + O * .4, -O); q = h[0] if h[0] else b + O * .04
    return q, off
def pl(u, v): q, _ = back(u * .9, v, 0); return q + O * (.05 + .014 * (1 - u * u))
b = sheet('plate', 6, 4, pl, P['verd']); modify(b, 'SMOOTH', factor=.5, iterations=2); modify(b, 'SOLIDIFY', thickness=.03, offset=1); outward(b, tuple(A)); both(b, 'Hand')
for k in range(4):
    u = -.72 + k * .48; q, _ = back(u, .92, 0); both(tube('knuckle', [q + O * .045, q + O * .085 + D * .012, q + O * .135 + D * .03], [.03, .027, .004], P['iron'], 6, 1, cap=False), 'Hand')
# the key: hung across the left cuff on a ring
ring = put(torus('ring', .055, .011, (0, -.232, .10), P['brass'], (90, 0, 0), 12, 5), M)
def key():
    ob = [torus('k', .042, .013, (0, 0, .0), P['brass'], (90, 0, 0), 10, 5), tube('k', [(0, 0, -.04), (0, 0, -.27)], .014, P['brass'], 6, 1), box('k', (.075, .018, .026), (.038, 0, -.25), P['brass'], 0), box('k', (.055, .018, .024), (.03, 0, -.205), P['brass'], 0)]; return join(ob, 'key')
kk = key(); put(kk, Matrix.Translation(M @ V((0, -.262, .06))) @ frame(-D, O, (0, 0, 0)).to_3x3().to_4x4()); stiffb(ring, 'LeftForeArm'); stiffb(kk, 'LeftForeArm')
done(tris=3500, tex=512, cage=.016)
