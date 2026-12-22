import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from z5common import *
start('z5penitent', 5, 5); R = rig_human('kiln'); P = palette(); J = joint; SHARE[0] = .36
sk = mat('sk', (.58, .40, .33), (.30, .15, .13), scale=4, bump=.4, edge=.3, dirt=.8, dirtcolor=(.10, .02, .015))
sack = mat('sack', (.40, .25, .11), (.19, .10, .045), scale=5, bump=.7, bumpscale=80, edge=.35, dirt=.75, low=(.06, .025, .015), lowto=(0, .55), stretch=(1, 1, .5))
# a mountain of a back, bowed under what it carries
ob = [ball('b', (.36, .3, .42), (0, .1, 1.18), sack, 3), ball('b', (.44, .34, .3), (0, .2, 1.44), sack, 3), ball('b', (.32, .28, .3), (0, .08, .8), sack, 3), ball('b', (.2, .2, .18), (0, -.08, 1.48), sack, 3)]
for s in ('Left', 'Right'): ob += arm(s, sack, (.19, .16, .135, .085))
b = fuse(ob, .018, 'body', 6); sculpt(b, .035, 3.2); sculpt(b, .022, 4, 'ridged', 3, None, (1, 1, .35)); bind(b, BODY[:14])
robe = lathe('robe', [(.98, .3), (.75, .37), (.45, .42), (.18, .5), (.02, .56)], mat('robe', (.30, .13, .07), (.15, .055, .035), scale=5, bump=.7, bumpscale=80, edge=.4, dirt=.75, low=(.02, .012, .012), lowto=(0, .6), stretch=(1, 1, .5)), 110, folds(.055, 13, .1, 4, .1), thick=.02); shape(robe, lambda c: V((c.x, c.y * .92 + .09, c.z))); bind(robe, ['Hips', 'Spine', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'], 2.5)
apron = lathe('apron', [(1.0, .33), (.8, .4), (.5, .46), (.3, .5)], P['leather'], 60, folds(.03, 7, .12, 8, .2), gap=TAU * .66, thick=.022); shape(apron, lambda c: V((-c.x, -c.y * .92 + .07, c.z)) if False else V((c.x, c.y * .92 + .07, c.z)))
drop(apron)
paint(b, mat('burnt', (.07, .045, .04), (.03, .02, .02), scale=6, bump=.6, edge=.3), lambda c, n: (c - V((0, .3, 1.42))).length + .07 * mnoise.noise(c * 7) < .33 and c.y > .1)
# hands: big, bandaged, ready to fold
for s in ('Left', 'Right'):
    h = fuse(hand(s, sk, 1.9, .55), .012, 'hand', 3); bind(h, [s + 'Hand', s + 'ForeArm']); keep(h, 1)
    f, w = J(s + 'ForeArm'), J(s + 'Hand')
    for t in (.62, .78, .92): q = torus('wrap', .098, .03, (0, 0, 0), P['cloth'], sides=14, tsides=5); q.data.transform(Matrix.Translation(f.lerp(w, t)) @ (w - f).to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((1, 1, 1.5, 1))); stiff(q, s + 'ForeArm', 0)
# head: a hood, and a plate of iron nailed over the face, scratched with a count
hd = blob('hood', [((0, -.2, 1.62), (.17, .19, .2)), ((0, -.08, 1.6), (.2, .22, .2)), ((0, -.25, 1.5), (.13, .13, .12))], sack, .014); sculpt(hd, .016, 6); dent(hd, (0, -.42, 1.59), .17, .06); bind(hd, 'Head')
face = lathe('face', [(-.17, .1), (-.1, .175), (.05, .2), (.16, .165), (.19, .09)], P['iron'], 30, gap=TAU * .60, thick=.028); shape(face, lambda c: V((-c.x, -c.y, c.z)) + V((0, -.42 + .21, 1.59)))
if True:
    # lathe opens at the front: turn it so the plate itself is in front
    shape(face, lambda c: V((c.x, c.y, c.z)))
stiff(face, 'Head', .8)
fy = min(v.co.y for v in face.data.vertices)
for x in (-.062, .062): stiff(ball('eye', (.03, .02, .012), (x, fy + .018, 1.625), P['eye'], 2), 'Head')
for k in range(5):
    x = -.07 + k * .03 + (.02 if k == 4 else 0); stiff(tube('tally', [(x, fy + .012 + abs(x) * .16, 1.555), (x + .004, fy + .012 + abs(x) * .16, 1.49)], .0075, P['hot'], 5, 2), 'Head')
for x, z in ((-.13, 1.7), (.13, 1.7), (-.1, 1.47), (.1, 1.47)): stiff(ball('stud', .024, (x, fy + .045, z), P['rust'], 1), 'Head')
# the nails: a great burr of them, hot at the points. This is what hurts you
rr = random.Random(4); c0 = V((0, .06, 1.22)); n = 0
for ring, (el, m_, off) in enumerate(((78, 3, .3), (50, 7, 0), (24, 8, .4), (0, 7, 0))):
    for k in range(m_):
        sp = 1.12 if ring > 1 else 1.4; a = (k + off - (m_ - 1) / 2) / m_ * pi * sp + rr.uniform(-.09, .09); e = math.radians(el + rr.uniform(-6, 6)); d = V((math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e)))
        rad = .30 if ring < 3 else .27; a0 = V((0, .16, 1.36)) + V((d.x * .42, d.y * .32, d.z * .27)); L = rr.uniform(.36, .62) * (1.15 if ring in (1, 2) else .9)
        stiff(nail('nail', a0 - d * .05, d, L, .042, P['chain'], 0, P['molten']), 'Spine2', 1); n += 1
        stiff(cyl('hole', .075, .05, .05, a0 + d * .015, P['rust'], sides=7, bevel=0) if False else ball('hole', (.066, .066, .045), a0 + d * .0, P['dark'], 1), 'Spine2', 0)
# the beads it counts on
for i in range(17):
    a = (i / 16 - .5) * 2; x = math.sin(a * 1.5) * .27; z = 1.42 - .36 * math.cos(a * pi / 2) ** .8
    p = surf(b, (x, -1.2, z), (0, 1, 0), .035); g_ = i % 5 == 3 or i == 8; stiff(ball('bead', .058 if g_ else .043, p, P['gold'] if g_ else P['iron'], 2), 'Spine2', 1)
mantle = lathe('mantle', [(1.60, .20), (1.56, .33), (1.44, .47), (1.26, .56)], P['leather'], 90, folds(.03, 8, .2, 6, .3), gap=1.5, thick=.024); shape(mantle, lambda c: V((c.x * 1.06, c.y * .82 + .13, c.z + max(0, c.y) * .18))); bind(mantle, ['Spine2', 'LeftArm', 'RightArm'], 3); keep(mantle, 0)
lchain('sash', [(-.33, -.12, .98), (0, -.33, .9), (.33, -.12, .98), (.36, .2, 1.0), (0, .42, .98), (-.36, .2, 1.0), (-.33, -.12, .98)], P['chain'], .13, .033, 'Hips')
finish(tris=9500, tex=1024)
