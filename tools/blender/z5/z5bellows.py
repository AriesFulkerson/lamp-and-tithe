import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from z5common import *
# The Bellows: a giant whose ribs were taken out and a forge bellows put in. It breathes; the forge burns
start('z5bellows', 5, 9); R = rig_human('bellringer', stretch={'LeftUpLeg': 1.05, 'RightUpLeg': 1.05}); P = palette(); J = joint; SHARE[0] = .30
bone_add('Bag', 'Spine1', (0, -.02, 1.22))
sk = mat('sk', (.33, .23, .20), (.12, .065, .06), scale=3.5, bump=.5, edge=.35, dirt=.9, dirtcolor=(.06, .012, .01), low=(.05, .03, .03), lowto=(-.1, .7))
hide = mat('hide', (.52, .24, .10), (.27, .10, .04), scale=5, bump=.6, edge=.6, dirt=.95, dirtcolor=(.05, .012, .008))
wood = mat('wood', (.30, .17, .09), (.13, .07, .04), scale=4, bump=.7, edge=.7, dirt=.7, stretch=(1, 1, .15))
ob = [ball('t', (.33, .27, .2), (0, .05, .93), sk, 3), ball('t', (.30, .22, .34), (0, .19, 1.25), sk, 3), ball('t', (.50, .24, .20), (0, .12, 1.5), sk, 3), ball('t', (.2, .19, .17), (0, .02, 1.64), sk, 3)]
for s in ('Left', 'Right'): ob += arm(s, sk, (.21, .155, .15, .10)) + leg(s, sk, (.2, .15, .13, .085)) + hand(s, sk, 1.95, .7) + foot(s, sk, 1.8)
b = fuse(ob, .017, 'body', 5); sculpt(b, .035, 3.5); sculpt(b, .02, 5, 'ridged', 4, None, (1, 1, .5)); bind(b, BODY)
# the bag: deep pleats between two great boards
def pleat(r, z, a, s):
    k = abs(((s * 7) % 1) * 2 - 1); return (r * (.72 + .36 * k) if .12 < s < .88 else r * .95 + .004 * math.sin(a * 13), z)
bag = lathe('bag', [(-.37, .01), (-.36, .30), (-.18, .42), (0, .455), (.18, .42), (.34, .30), (.35, .01)], hide, 96, pleat); dense(bag, .012); sculpt(bag, .016, 7); paint(bag, P['hot'], lambda c, n: math.hypot(c.x, c.y) < .335 and abs(c.z) < .26 and mnoise.noise(c * 5) > .0); place(bag, (0, -.17, 1.2), (-6, 0, 0), (1.1, .86, 1)); stiff(bag, 'Bag', 0)
for z, w, r in ((.84, .45, .10), (1.56, .47, .09)):
    bd = ball('board', (w, .37, r), (0, -.13, z), wood, 4); shape(bd, lambda c: V((c.x, c.y, z + max(-r * .55, min(r * .55, c.z - z))))); sculpt(bd, .012, 6); stiff(bd, 'Hips' if z < 1 else 'Spine2', 0)
    for k in range(9): a = -1.9 + 3.8 * k / 8; stiff(ball('stud', .026, (math.sin(a) * w * .95, -.13 - math.cos(a) * .35, z), P['gold'], 1), 'Hips' if z < 1 else 'Spine2', 1)
for k in range(3): a = (-1, 0, 1)[k] * .9; stiff(tube('stay', [(math.sin(a) * .45, -.13 - math.cos(a) * .37, .86), (math.sin(a) * .56, -.13 - math.cos(a) * .48, 1.2), (math.sin(a) * .46, -.13 - math.cos(a) * .37, 1.55)], .022, P['iron'], 6, 5), 'Bag', .6)
# head: small, bowed; the jaw is an iron nozzle
hd = blob('head', [((0, -.15, 1.90), (.165, .17, .17)), ((0, -.21, 1.78), (.12, .12, .12)), ((0, -.04, 1.76), (.17, .16, .19))], sk, .013); sculpt(hd, .016, 8)
for x in (-.065, .065): dent(hd, (x, -.31, 1.92), .065, .045)
dent(hd, (0, -.31, 1.985), .11, -.035); bind(hd, 'Head')
for x in (-.062, .062): stiff(ball('eye', (.04, .025, .028), (x, -.295, 1.915), P['eye'], 2), 'Head')
nz = lathe('nozzle', [(0, .135), (.05, .15), (.09, .105), (.24, .075), (.36, .10), (.44, .15)], P['iron'], 26, thick=.028); place(nz, (0, -.23, 1.765), (104, 0, 0)); stiff(nz, 'Head', .8)
fire = ball('fire', (.09, .09, .02), (0, 0, .33), P['molten'], 2); place(fire, (0, -.23, 1.765), (104, 0, 0)); stiff(fire, 'Head')
for z in (.02, .1): t = torus('ring', .15 if z < .05 else .108, .02, (0, 0, z), P['gold'], sides=20, tsides=6); place(t, (0, -.23, 1.765), (104, 0, 0)); stiff(t, 'Head', .6)
for s in (1, -1): stiff(tube('strap', [(s * .13, -.24, 1.78), (s * .19, -.1, 1.84), (s * .13, .08, 1.9), (0, .12, 1.9)], .024, P['leather'], 7, 5, flat=.5), 'Head', .3)
# three soot pipes out of its back
for x, h, y in ((-.24, .62, .32), (0, .86, .38), (.24, .55, .32)):
    pts = [(x * .8, .2, 1.36), (x, y + .02, 1.55), (x * 1.25, y + .06, 1.62 + h * .5), (x * 1.35, y + .02, 1.6 + h)]; stiff(tube('pipe', pts, [.09, .10, .085, .11], P['iron'], 12, 6, cap=False), 'Spine2', .7)
    for t in (1, 2): stiff(torus('pb', .108 if t == 1 else .1, .024, V(pts[t]), P['rust'], (-14 if t == 1 else 0, 0, 0), 14, 5), 'Spine2', .5)
    e = V(pts[-1]); stiff(torus('lip', .098, .03, e, P['iron'], sides=16, tsides=6), 'Spine2', .6); stiff(ball('ember', (.082, .082, .03), e - V((0, 0, .03)), P['hot'], 2), 'Spine2')
# loin plates, collar, shackles with torn chain
rag = lathe('rag', [(.92, .33), (.8, .37), (.6, .40), (.42, .44)], P['leather'], 80, folds(.06, 8, .22, 3, .1), thick=.024); shape(rag, lambda c: V((c.x, c.y * .86 + .03, c.z))); bind(rag, ['Hips', 'LeftUpLeg', 'RightUpLeg'], 3)
stiff(place(torus('collar', .235, .05, (0, 0, 0), P['iron'], sides=24, tsides=8), (0, 0, 1.68), (-14, 0, 0)), 'Spine2', .4)
for s in ('Left', 'Right'):
    f, h = J(s + 'ForeArm'), J(s + 'Hand'); sg = 1 if s == 'Left' else -1; q = lathe('cuff', [(-.1, .135), (-.06, .155), (.06, .155), (.1, .135)], P['iron'], 22, thick=.035); q.data.transform(Matrix.Translation(f.lerp(h, .66)) @ (h - f).to_track_quat('Z', 'Y').to_matrix().to_4x4()); stiff(q, s + 'ForeArm', .5)
    p = f.lerp(h, .66) + V((sg * .14, .03, 0)); lchain('ch', [p, p + V((sg * .06, .06, -.22)), p + V((sg * .02, .12, -.48)), p + V((sg * .1, .2, -.66))], P['chain'], .16, .04, s + 'ForeArm')
    k, a = J(s + 'Leg'), J(s + 'Foot'); q = lathe('ank', [(-.05, .115), (.05, .115)], P['rust'], 18, thick=.04); q.data.transform(Matrix.Translation(k.lerp(a, .72) + V((0, .015, 0)))); stiff(q, s + 'Leg', .4)
q = [strap('band', b, [(s * .5, -.35, 1.75), (s * .55, .5, 1.62), (s * .3, 1, 1.35), (s * .1, 1, 1.05)], P['leather'], .045, 'Spine2') for s in (1, -1)]
breath = {'Walking': [(0, (0, 0, 0)), (1, (0, 0, 0))]}
finish(tris=13000, tex=1024)
