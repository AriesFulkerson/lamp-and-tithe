import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tallow import *
start('z3hawker', 3); m = stuffs()
rig_human('husk')
skin = mat('skin', (.62, .44, .26), (.36, .18, .09), scale=6, bump=.4, dirt=.9, edge=.6)
# a bent pedlar under a towering pack of candles, pot in one hand, ladle in the other
body = blob('body', [((0, .0, .72), (.27, .22, .22)), ((0, .02, .98), (.29, .25, .25)), ((0, .05, 1.22), (.33, .25, .22)), ((.24, .04, 1.30), .15), ((-.24, .04, 1.30), .15), ((0, -.05, 1.44), (.15, .15, .14))], m['cloth'], .02, 5)
robe = lathe('robe', [(1.42, .13), (1.36, .30), (1.10, .36), (.80, .36), (.45, .43), (.14, .52), (.10, .52)], m['cloth'], 80, folds(.07, 13, .12, 2, .2), thick=.03); place(robe, (0, .01, 0), scale=(1, .84, 1))
arms = {}
for s, n in ((1, 'Left'), (-1, 'Right')):
    a, b, c = joint(n + 'Arm'), joint(n + 'ForeArm'), joint(n + 'Hand')
    sl = tube('sleeve', [V((.28 * s, .04, 1.33)), a, a.lerp(b, .6), b, b.lerp(c, .55)], [.13, .13, .125, .13, .15], m['cloth'], 16, 6); sculpt(sl, .03, 7, 'ridged', 1, None, (1, 1, .6))
    h = fuse([tube('fa', [b, b.lerp(c, .6), c], [.075, .06, .055], skin, 10, 5), ball('p', (.07, .055, .085), c + V((0, -.01, -.06)), skin, 3)] + [tube('f', [c + V(((i - 1.5) * .035, -.03, -.10)), c + V(((i - 1.5) * .042, -.075, -.16)), c + V(((i - 1.5) * .03, -.045, -.21))], [.022, .02, .014], skin, 8, 3) for i in range(4)], .014, 'hand', 2)
    bind(sl, ['Spine2', n + 'Arm', n + 'ForeArm']); bind(h, [n + 'ForeArm', n + 'Hand'])
# hood with a long drooping point, a mask of set wax inside
hood = blob('hood', [((0, .04, 1.62), (.235, .25, .24)), ((0, .0, 1.46), (.24, .22, .14)), ((0, .20, 1.72), (.16, .16, .14)), ((0, .36, 1.72), (.10, .13, .09)), ((.02, .50, 1.64), (.065, .10, .07)), ((.04, .58, 1.54), (.045, .05, .08))], m['red'], .018, 4)
dent(hood, (0, -.22, 1.60), .22, .20, 4); sculpt(hood, .022, 6, 'ridged', 5, None, (1, .5, 1)); 
mask = blob('mask', [((0, -.08, 1.60), (.15, .12, .185)), ((0, -.14, 1.50), (.10, .10, .11)), ((0, -.20, 1.585), (.04, .075, .05)), ((0, -.27, 1.55), (.032, .05, .035)), ((0, -.32, 1.50), (.024, .03, .04))], m['pale'], .013, 3)
for s in (1, -1): dent(mask, (.065 * s, -.19, 1.645), .055, .06); dent(mask, (.07 * s, -.18, 1.70), .05, -.02)
md = drips('md', [(.09, -.15, 1.52), (-.08, -.16, 1.50), (.02, -.17, 1.44), (-.03, -.16, 1.45), (.13, -.08, 1.55)], m['pale'], (.10, .24), .022, 3)
ey = join([ball('eye', .027, (.062 * s, -.165, 1.643), m['ember'], 2) for s in (1, -1)], 'eyes')
# pack: ladder frame, shelves, hanging tapers, a roof of tattered cloth and one great candle on top
P = []; rr = R_.Random(6)
for x in (-.42, .42): P.append(tube('rail', [(x * .8, .34, .62), (x, .40, 1.3), (x * 1.05, .36, 2.18)], [.035, .032, .03], m['wood'], 8, 5))
for z, w in ((.72, .74), (1.12, .86), (1.55, .94), (2.0, .98)): P.append(box('rung', (w, .34, .045), (0, .48, z), m['wood'], .01, (0, rr.uniform(-3, 3), 0)))
P.append(box('beam', (1.30, .05, .05), (0, .30, 2.12), m['wood'], .012, (0, 3, 0))); P.append(box('beam', (1.24, .05, .05), (0, .62, 2.10), m['wood'], .012, (0, -2, 0)))
W_ = []; F_ = []
for z in (.74, 1.14, 1.57):
    for i in range(5): a, b = candle((-.32 + i * .16 + rr.uniform(-.02, .02), .5 + rr.uniform(-.06, .06), z), rr.uniform(.035, .06), rr.uniform(.16, .30), m['wax'] if i % 2 else m['pale'], m['fire'], (0, 0), i, False, 8); W_ += a; drop(b[0])
for y in (.30, .62):
    for i in range(9):
        x = -.60 + i * .15; L = rr.uniform(.35, .62) * (1.35 if abs(x) > .5 else .8); W_.append(tube('tap', [(x, y, 2.10), (x + rr.uniform(-.02, .02), y - .01, 1.98), (x + rr.uniform(-.02, .02), y - .01, 1.98 - L)], [.008, .022, .04], m[['wax', 'pale', 'red'][i % 3]], 8, 3))
for x, r, h in ((0, .11, .34), (.22, .07, .2), (-.20, .08, .25), (-.38, .05, .14), (.38, .055, .16)): a, b = candle((x, .47, 2.02), r, h, m['wax'], m['fire'], (0, 0), int(x * 50) + 60, True, 12); W_ += a; F_ += b
W_.append(blob('spill', [((x, .47 + y, 2.04), (.10, .09, .035)) for x, y in ((0, -.1), (.2, 0), (-.2, .05), (.35, -.1), (-.35, -.08), (.1, .12))], m['wax'], .02, 2)); W_.append(drips('pd', [(-.4 + i * .1, .30, 2.02) for i in range(9)], m['wax'], (.08, .25), .025, 8))
st = tube('strap', [(-.2, .36, 1.35), (-.22, .1, 1.45), (-.2, -.2, 1.22), (-.22, -.12, .95), (-.24, .25, .8)], .035, m['leather'], 8, 6, .5); st2 = mirror(st)
# ladle and pot
c = joint('RightHand'); G_ = V((c.x, c.y - .06, c.z - .12)); lad = tube('lad', [G_ + V((0, .32, .25)), G_, G_ + V((0, -.42, -.16)), G_ + V((0, -.56, -.13))], [.022, .024, .02, .018], m['wood'], 8, 6); cup = lathe('cup', [(-.10, .02), (-.09, .08), (0, .11), (.03, .115), (.02, .095)], m['iron'], 24); place(cup, G_ + V((0, -.63, -.12))); hot = ball('hot', (.095, .095, .025), G_ + V((0, -.63, -.11)), m['fire'], 2)
c = joint('LeftHand'); g = V((c.x + .02, c.y - .06, c.z - .36)); pot = lathe('pot', [(-.13, .03), (-.12, .13), (0, .175), (.08, .15), (.11, .17), (.10, .135)], m['iron'], 28); place(pot, g); goo = ball('goo', (.14, .14, .04), g + V((0, 0, .09)), m['fire'], 2); bail = tube('bail', [g + V((.16, 0, .08)), g + V((.10, 0, .22)), g + V((0, 0, .27)), g + V((-.10, 0, .22)), g + V((-.16, 0, .08))], .012, m['iron'], 6, 4)
pd = drips('pdr', [g + V((math.sin(a) * .165, math.cos(a) * .165, .10)) for a in (0, 1.2, 2.6, 3.4, 5)], m['wax'], (.08, .2), .025, 4)
feet = [fuse([tube('ft', [joint(n + 'Leg'), joint(n + 'Foot'), joint(n + 'ToeBase') + V((0, -.02, .03))], [.08, .07, .055], m['leather'], 10, 5)], .018, 'foot', 2) for n in ('Left', 'Right')]
for f, n in zip(feet, ('Left', 'Right')): bind(f, [n + 'Leg', n + 'Foot'])
bind(body, ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck']); bind(robe, ['Hips', 'Spine', 'Spine1', 'Spine2', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'], 3)
for o in (hood, mask, md, ey): bind(o, 'Head')
for o in P + W_ + F_: bind(o, 'Spine2')
for o in (st, st2): bind(o, ['Spine', 'Spine1', 'Spine2'])
for o in (lad, cup, hot): bind(o, 'RightHand')
for o in (pot, goo, bail, pd): bind(o, 'LeftHand')
finish(tris=7000, tex=1024)
