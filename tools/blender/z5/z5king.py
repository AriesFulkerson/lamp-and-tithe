import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from z5common import *
# The Penitent King: bound by his own order to the wheel he was broken on, his chest open like a furnace door
start('z5king', 5, 33); R = rig_human('cantor'); P = palette(); J = joint; SHARE[0] = .40
sk = mat('sk', (.40, .30, .27), (.17, .10, .095), scale=4, bump=.6, edge=.5, dirt=.95, dirtcolor=(.09, .018, .008))
robe = mat('robe', (.46, .065, .035), (.20, .022, .02), scale=5, bump=.6, bumpscale=70, edge=.55, dirt=.85, low=(.02, .008, .01), lowto=(0, .55), stretch=(1, 1, .4))
ir, go, mo = P['iron'], P['gold'], P['molten']
ob = [ball('t', (.25, .18, .24), (0, .03, .98), sk, 3), ball('t', (.35, .17, .13), (0, .05, 1.14), sk, 3), ball('t', (.19, .15, .18), (0, .0, .76), sk, 3), tube('t', [(0, .05, 1.12), (0, -.0, 1.27), (0, -.07, 1.37)], [.12, .09, .085], sk, 12, 4)]
for s in ('Left', 'Right'): ob += arm(s, sk, (.14, .125, .115, .075))
b = fuse(ob, .012, 'body', 4); sculpt(b, .018, 6)
# the open chest
dent(b, (0, -.165, 1.0), .17, .12, 3); sculpt(b, .02, 6, 'ridged', 5, lambda c: 1. if c.z < 1.1 and abs(c.x) < .24 else .3, (.4, .4, 3)); bind(b, BODY[:14])
heart = ball('heart', (.115, .09, .13), (0, -.05, 1.0), mo, 4); sculpt(heart, .03, 9); stiff(heart, 'Spine2', 0)
for k in range(4):
    z = 1.12 - k * .075
    for s in (1, -1): stiff(tube('rib', [(s * .23, -.03, z + .035), (s * .20, -.17, z + .02), (s * .10, -.235, z - .01), (s * .035, -.235, z - .03)], [.028, .027, .022, .010], ir, 7, 5), 'Spine2', .7)
# face: gaunt, bronze, weeping metal; the crown is driven in
hd = blob('head', [((0, -.07, 1.47), (.105, .12, .13)), ((0, -.12, 1.38), (.068, .08, .08)), ((0, -.03, 1.49), (.115, .115, .115))], sk, .009)
for x in (-.045, .045): dent(hd, (x, -.175, 1.475), .046, .04); dent(hd, (x * 1.3, -.15, 1.405), .045, .022)
dent(hd, (0, -.195, 1.44), .035, -.022); dent(hd, (0, -.2, 1.372), .04, .025); dent(hd, (0, -.175, 1.515), .08, -.018); sculpt(hd, .006, 14); bind(hd, 'Head')
for x in (-.043, .043):
    stiff(ball('eye', (.024, .016, .016), (x, -.168, 1.472), P['eye'], 2), 'Head'); stiff(tube('tear', [(x, -.178, 1.462), (x * 1.12, -.188, 1.42), (x * 1.1, -.172, 1.35)], [.008, .009, .012], mo, 6, 4), 'Head')
beard = [tube('bd', [(x, -.15, 1.345), (x * 1.3, -.2, 1.27), (x * 1.1, -.21, 1.27 - L)], [.028, .024, .006], ir, 7, 4) for x, L in ((-.05, .10), (-.018, .19), (.018, .16), (.05, .11))]
for q in beard: stiff(q, 'Head', .5)
stiff(place(torus('band', .118, .022, (0, 0, 0), go, sides=22, tsides=6), (0, -.045, 1.55), (8, 0, 0), (1, 1.06, 1.3)), 'Head', .8)
for k in range(9):
    a = TAU * k / 9; d = V((math.sin(a) * .42, -math.cos(a) * .42 + .06, 1)); L = (.27 if k % 2 == 0 else .19) + (.07 if k == 0 else 0); stiff(nail('cr', V((math.sin(a) * .115, -.045 - math.cos(a) * .122, 1.545)), d, L, .025, go, 0, mo), 'Head', 1)
# the wheel
WC = V((0, .30, 1.22)); WR = .66; tl = (-10, 0, 0); W = []
rim = torus('rim', WR, .05, (0, 0, 0), P['rust'], (90, 0, 0), 48, 8); shape(rim, lambda c: V((c.x, c.y * 1.25, c.z))); sculpt(rim, .012, 8); W.append((rim, .9)); W.append((torus('rim2', WR - .055, .016, (0, -.03, 0), mo, (90, 0, 0), 40, 5), .5)); W.append((torus('hub', .14, .045, (0, 0, 0), ir, (90, 0, 0), 18, 7), .3))
for k in range(8):
    a = TAU * k / 8 + pi / 8; d = V((math.sin(a), 0, math.cos(a))); W.append((tube('sp', [d * .1, d * .4, d * (WR - .02)], [.036, .028, .036], P['rust'], 7, 3), .7)); W.append((nail('wn', d * (WR + .02), d, .21 if k % 2 else .28, .034, ir, 0, mo), 1)); W.append((ball('bs', .062, d * WR, go, 1), .6))
for o, w in W: place(o, WC, tl); stiff(o, 'Spine2', w)
for s in (1, -1):
    d = V((s * .92, 0, .39)); p = WC + d * WR; lchain('bind', [J('LeftForeArm' if s > 0 else 'RightForeArm') + V((s * .05, .06, .02)), p * .5 + J('LeftForeArm' if s > 0 else 'RightForeArm') * .5 + V((s * .06, .05, -.12)), p], P['chain'], .11, .028, 'Spine2')
# robe, open mantle of chain, belt
r1 = lathe('robe', [(.86, .20), (.68, .27), (.42, .35), (.16, .45), (.01, .54)], robe, 130, folds(.05, 13, .06, 8, .1), thick=.02); shape(r1, lambda c: V((c.x, c.y * .92, c.z))); LB = ['Hips', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg']; bind(r1, LB, 2.2)
paint(r1, go, lambda c, n: .045 < c.z < .085)
cp = lathe('cape', [(1.24, .16), (1.17, .33), (.9, .40), (.5, .47), (.2, .56), (.02, .66)], mat('cape', (.10, .085, .10), (.045, .04, .05), scale=6, bump=.6, bumpscale=70, edge=.6, dirt=.7, stretch=(1, 1, .4)), 110, folds(.05, 9, .1, 9, .2), gap=TAU * .42, thick=.022); shape(cp, lambda c: V((c.x, c.y * .9 + .07, c.z))); bind(cp, ['Spine2', 'Hips', 'LeftUpLeg', 'RightUpLeg'], 2)
for s in ('Left', 'Right'):
    a_ = J(s + 'Arm'); sg = 1 if s == 'Left' else -1; q = blob('pau', [((0, 0, 0), (.15, .15, .09)), ((sg * .05, 0, -.05), (.125, .135, .08))], ir, .012, 3); sculpt(q, .012, 7); place(q, a_ + V((sg * .0, .0, .06)), (0, sg * 22, 0)); stiff(q, s + 'Arm', 0)
    for k in range(3): stiff(nail('pn', a_ + V((sg * (.02 + .05 * k), -.05 + .05 * (k % 2) * 2, .13 - .02 * k)), (sg * (.25 + .4 * k), -.15 + .3 * (k % 2), 1), .20 - .03 * k, .026, ir, 0, mo), s + 'Arm', 1)
    h = fuse(hand(s, sk, 1.55, 1.0), .010, 'hand', 2); bind(h, [s + 'Hand', s + 'ForeArm']); keep(h, 1)
    f, w = J(s + 'ForeArm'), J(s + 'Hand'); q = lathe('cuff', [(-.075, .115), (0, .095), (.06, .112)], go, 18, thick=.028); q.data.transform(Matrix.Translation(f.lerp(w, .62)) @ (w - f).to_track_quat('Z', 'Y').to_matrix().to_4x4()); stiff(q, s + 'ForeArm', .5)
lchain('belt', [(-.21, -.06, .84), (0, -.21, .79), (.21, -.06, .84), (.18, .16, .85), (-.18, .16, .85), (-.21, -.06, .84)], P['chain'], .12, .031, 'Hips')
for x, L in ((-.09, .42), (.02, .52), (.12, .38)): lchain('fall', [(x, -.215, .77), (x * 1.3, -.30, .77 - L * .5), (x * 1.5, -.38, .77 - L)], P['chain'], .11, .028, 'Hips')
# the hammer that is his gift
h, f = J('RightHand'), J('RightForeArm'); g = h + (h - f).normalized() * .12; up = V((-.10, -.42, 1)).normalized(); sx = up.cross(V((1, 0, 0))).normalized()
stiff(tube('haft', [g - up * .34, g, g + up * .5], [.03, .034, .036], P['leather'], 9, 4), 'RightHand', .6)
hc = g + up * .56; hm = box('ham', (.20, .42, .20), (0, 0, 0), ir, .045, segs=3); dense(hm, .012); shape(hm, lambda c: V((c.x * (1 + .9 * abs(c.y)), c.y, c.z * (1 + .9 * abs(c.y))))); sculpt(hm, .016, 7); hm.data.transform(Matrix.Translation(hc) @ up.to_track_quat('Z', 'Y').to_matrix().to_4x4()); fw = (up.to_track_quat('Z', 'Y').to_matrix() @ V((0, 1, 0))); paint(hm, mo, lambda c, n: abs((c - hc).dot(fw)) > .195); stiff(hm, 'RightHand', .4)
for k in (-.1, .1): q = torus('hb', .135, .02, (0, 0, 0), go, (90, 45, 0), 16, 5); q.data.transform(Matrix.Translation(hc + fw * k) @ up.to_track_quat('Z', 'Y').to_matrix().to_4x4()); stiff(q, 'RightHand', .4)
finish(tris=13800, tex=1024)
