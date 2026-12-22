import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from z5common import *
# The Chain-Warden: a jailer whose head has become the lock. Nobody has the key, not even him
start('z5warden', 5, 21); R = rig_human('organist'); P = palette(); J = joint; SHARE[0] = .40
coat = mat('coat', (.105, .20, .20), (.045, .095, .105), scale=5, bump=.6, bumpscale=70, edge=.6, dirt=.8, low=(.035, .02, .015), lowto=(0, .7), stretch=(1, 1, .4))
lin = mat('lin', (.42, .13, .06), (.20, .05, .03), scale=6, bump=.5, edge=.4, dirt=.8)
sk = mat('sk', (.50, .40, .36), (.25, .17, .16), scale=4, bump=.5, edge=.35, dirt=.85, dirtcolor=(.06, .02, .02))
ob = [ball('t', (.23, .17, .26), (0, .05, 1.42), coat, 3), ball('t', (.33, .17, .12), (0, .07, 1.57), coat, 3), ball('t', (.17, .14, .2), (0, .04, 1.12), coat, 3), tube('t', [(0, .06, 1.55), (0, .03, 1.7), (0, 0, 1.8)], [.12, .09, .08], coat, 12, 4)]
for s in ('Left', 'Right'): ob += arm(s, coat, (.125, .105, .10, .075))
b = fuse(ob, .014, 'body', 5); sculpt(b, .018, 5); sculpt(b, .014, 6, 'ridged', 3, None, (1, 1, .4)); bind(b, BODY[:14])
# the coat: tall, split at the front, red inside
c1 = lathe('coat1', [(1.18, .19), (.95, .24), (.6, .33), (.25, .43), (.05, .50)], coat, 110, folds(.05, 11, .07, 6, .1), gap=.75, thick=.022); shape(c1, lambda c: V((c.x, c.y * .86 + .05, c.z))); LB = ['Hips', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg']; bind(c1, LB, 2.5)
c2 = lathe('coat2', [(1.17, .175), (.95, .22), (.6, .30), (.25, .39), (.1, .44)], lin, 90, folds(.05, 11, .05, 6, .1), gap=.65, thick=.012); shape(c2, lambda c: V((c.x, c.y * .86 + .05, c.z))); bind(c2, LB, 2.5)
for s in ('Left', 'Right'):
    q = fuse(leg(s, P['leather'], (.12, .095, .08, .07)) + foot(s, P['leather'], 1.5), .016, 'boot', 3); bind(q, [s + 'UpLeg', s + 'Leg', s + 'Foot'])
    k, a = J(s + 'Leg'), J(s + 'Foot'); stiff(tube('greave', [k + V((0, -.05, .04)), k.lerp(a, .5) + V((0, -.05, 0)), a + V((0, -.03, .05))], [.07, .085, .06], P['iron'], 10, 4), s + 'Leg', 0)
    h = fuse(hand(s, sk, 1.55, 1.05), .010, 'hand', 2); bind(h, [s + 'Hand', s + 'ForeArm']); keep(h, 1)
    f, w = J(s + 'ForeArm'), J(s + 'Hand'); q = lathe('cuff', [(-.12, .115), (-.08, .105), (.03, .088), (.07, .10)], P['iron'], 18, thick=.026); q.data.transform(Matrix.Translation(f.lerp(w, .68)) @ (f - w).to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation(pi, 4, 'X')); stiff(q, s + 'ForeArm', .4)
    # shoulder plates like stacked cage hoops
    a_ = J(s + 'Arm'); sg = 1 if s == 'Left' else -1
    for i, (r, z) in enumerate(((.17, .06), (.155, -.03), (.135, -.11))): p = blob('pl', [((sg * .02 * i, 0, 0), (r, r * .95, .075))], P['iron'], .014, 3); place(p, a_ + V((sg * (.03 + .035 * i), 0, z)), (0, sg * 24, 0)); stiff(p, s + 'Arm', 0); t = torus('rim', r * .97, .014, (0, 0, 0), P['gold'], sides=18, tsides=5); place(t, a_ + V((sg * (.04 + .035 * i), 0, z - .025)), (0, sg * 24, 0)); stiff(t, s + 'Arm', .5)
# the lock
hz = 1.86; F_ = -.02
def lockshape(c):
    x, y, z = c; k = 1 + .16 * max(0, z); r = (abs(x) ** 3.2 + abs(z) ** 3.2) ** (1 / 3.2) + 1e-6; q = math.hypot(x, z) / r; return V((x * q * .225 * k, y * .13, z * q * .215))
lk = ball('lock', 1, (0, 0, 0), P['gold'], 5); shape(lk, lockshape); shape(lk, lambda c: V((c.x, max(-.105, min(.105, c.y * 1.25)), c.z))); dense(lk, .010); modify(lk, 'SMOOTH', factor=.5, iterations=3); sculpt(lk, .008, 9); place(lk, (0, F_, hz), (6, 0, 0)); stiff(lk, 'Head', 0)
for dy in (-1, 1):
    rim = tube('rim', [V((.205 * math.copysign(abs(math.sin(a)) ** .6, math.sin(a)) * (1 + .08 * math.cos(a)), dy * .105, .195 * math.copysign(abs(math.cos(a)) ** .6, math.cos(a)))) for a in [TAU * i / 24 for i in range(25)]], .021, P['iron'], 7, 2, cap=False); place(rim, (0, F_, hz), (6, 0, 0)); stiff(rim, 'Head', .7)
for x, z in ((-.155, .14), (.155, .14), (-.14, -.14), (.14, -.14)): stiff(ball('rv', .026, V((x, F_ - .118, hz + z)), P['iron'], 1), 'Head', .6)
hole = [ball('kh', (.056, .02, .056), (0, F_ - .118, hz + .035), P['eye'], 3), from_data('kw', [(-.026, F_ - .13, hz + .02), (.026, F_ - .13, hz + .02), (.058, F_ - .125, hz - .125), (-.058, F_ - .125, hz - .125), (-.026, F_ - .10, hz + .02), (.026, F_ - .10, hz + .02), (.058, F_ - .09, hz - .125), (-.058, F_ - .09, hz - .125)], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], P['eye'], False)]
for q in hole: stiff(q, 'Head', 1)
esc = torus('esc', .083, .014, (0, F_ - .115, hz + .035), P['iron'], (90, 0, 0), 20, 5); stiff(esc, 'Head', .7)
sh = tube('shackle', [(-.125, F_ + .01, hz + .12), (-.13, F_ + .015, hz + .33), (-.09, F_ + .02, hz + .44), (0, F_ + .02, hz + .48), (.09, F_ + .02, hz + .44), (.13, F_ + .015, hz + .33), (.125, F_ + .01, hz + .12)], .036, P['iron'], 10, 6); stiff(sh, 'Head', .7)
lchain('neck', [(-.15, -.08, 1.63), (0, -.2, 1.57), (.15, -.08, 1.63), (.12, .16, 1.68), (-.12, .16, 1.68), (-.15, -.08, 1.63)], P['chain'], .1, .026, 'Spine2')
# the great key he swings
h, f = J('RightHand'), J('RightForeArm'); g = h + (h - f).normalized() * .13 + V((.02, -.02, 0)); up = V((-.12, -.30, 1)).normalized(); K = P['gold']; ir = P['iron']
def on(t, s=0, d=0): sx = V((1, 0, .12)).normalized(); return g + up * t + sx * s + V((0, 1, 0)) * d
stiff(tube('shaft', [on(-.52), on(0), on(.6), on(.98)], [.045, .05, .048, .055], ir, 9, 5), 'RightHand', .6)
for t in (.12, .5, .62, .95): q = torus('kn', .047, .02, (0, 0, 0), K, sides=12, tsides=5); q.data.transform(Matrix.Translation(on(t)) @ up.to_track_quat('Z', 'Y').to_matrix().to_4x4()); stiff(q, 'RightHand', .5)
for t, L, w in ((.66, .32, .085), (.80, .20, .065), (.93, .36, .085)):
    q = tube('tooth', [on(t, .0), on(t, -L * .6), on(t, -L)], [w, w * 1.05, w * .95], ir, 7, 2, flat=.6); stiff(q, 'RightHand', .6)
stiff(tube('tooth', [on(.70, -.27), on(.80, -.27)], [.07, .07], ir, 6, 2, flat=.6), 'RightHand', .5)
for k in range(3):
    a = TAU * k / 3 + pi; q = torus('bow', .085, .027, (0, 0, 0), K, (90, 0, 0), 16, 6); shape(q, lambda c: c); q.data.transform(Matrix.Translation(on(-.62 - .07 * math.cos(a), .11 * math.sin(a)))); stiff(q, 'RightHand', .7)
# the ring of keys in the other hand, and locks across the chest
h, f = J('LeftHand'), J('LeftForeArm'); g2 = h + (h - f).normalized() * .15; stiff(torus('ring', .17, .02, g2 + V((0, 0, -.15)), ir, (90, 0, 70), 22, 6), 'LeftHand', .7)
for k in range(6):
    a = -1.1 + 2.2 * k / 5; o = g2 + V((math.cos(1.2) * math.sin(a) * .17, math.sin(1.2) * math.sin(a) * .17, -.15 - math.cos(a) * .17)); L = (.26, .34, .3, .38, .28, .33)[k]; e = o + V((math.sin(a) * .07, math.sin(a) * .09, -L)); m = (K, ir)[k % 2]
    stiff(tube('key', [o, e], .017, m, 6, 2), 'LeftHand', .6); dx = V((.075, .03, 0)); stiff(tube('kt', [e + V((0, 0, .03)), e + V((0, 0, .03)) + dx], .02, m, 5, 2), 'LeftHand', .6); stiff(tube('kt', [e + V((0, 0, .09)), e + V((0, 0, .09)) + dx * .7], .018, m, 5, 2), 'LeftHand', .6)
q = strap('band', b, [(.5, .1, 1.72), (.32, -.7, 1.55), (0, -.9, 1.36), (-.3, -.7, 1.18), (-.6, .1, 1.12)], P['leather'], .045)
for x, z in ((.17, 1.47), (.02, 1.36), (-.11, 1.25)):
    p = surf(b, (x, -1, z), (0, 1, 0), .045); lb = blob('lb', [(p, (.052, .032, .05))], K, .010, 1); stiff(lb, 'Spine2', .5); stiff(torus('ls', .032, .011, p + V((0, 0, .058)), ir, (90, 0, 0), 10, 5), 'Spine2', .5)
stiff(place(torus('belt', .205, .04, (0, 0, 0), P['leather'], sides=26, tsides=7), (0, .045, 1.17), (0, 0, 0), (1, .86, 1.3)), 'Hips', 0)
for s in (1, -1): lchain('hang', [(s * .15, -.12, 1.15), (s * .22, -.17, .98), (s * .25, -.08, .8), (s * .27, -.05, .62)], P['chain'], .12, .03, ['Hips', ('Left' if s > 0 else 'Right') + 'UpLeg'])
finish(tris=13000, tex=1024)
