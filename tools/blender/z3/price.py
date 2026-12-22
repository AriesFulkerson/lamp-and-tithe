import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tallow import *
start('z3price', 3); m = stuffs(); rr = R_.Random(3)
rig_human('bellringer'); slim(); cx = -.015
fur = mat('fur', (.30, .20, .13), (.12, .07, .05), scale=9, bump=1., bumpscale=70, stretch=(1, 1, .4), edge=.8, dirt=.9)
gold = mat('gold', (.70, .37, .055), (.36, .15, .02), metal=True, bump=.3, edge=1.)
# an enormous merchant: a mountain of green robe, belly first
body = blob('body', [((cx, -.02, .80), (.44, .40, .30)), ((cx, -.14, .98), (.42, .36, .28)), ((cx, -.02, 1.22), (.40, .30, .25)), ((cx + .22, .04, 1.42), (.19, .18, .15)), ((cx - .22, .04, 1.42), (.19, .18, .15)), ((cx, -.02, 1.50), (.17, .17, .15))], m['green'], .024, 5)
def merch(r, z, a, s):
    w = math.sin(a * 11 + math.sin(a * 3) * 1.2) * .6 + math.sin(a * 6 + 1) * .4; f = max(0, 1 - (abs((a + pi) % TAU - pi)) / .9)
    return r * (1 + .05 * w * s * 1.6) + f * .16 * math.sin(pi * min(1, s * 1.15)), z + (.05 * abs(math.sin(a * 13)) if s > .97 else 0)
robe = lathe('robe', [(1.50, .16), (1.42, .36), (1.18, .43), (.90, .47), (.55, .54), (.22, .66), (.07, .72), (.04, .72)], m['green'], 110, merch, gap=.42, thick=.035); place(robe, (cx, .02, 0))
under = lathe('under', [(1.36, .24), (1.1, .40), (.8, .43), (.4, .46), (.08, .55), (.05, .55)], m['red'], 80, merch, thick=.02); place(under, (cx, .035, 0), scale=(1, .97, 1))
# gold edging down the open front
for s in (1, -1):
    tb = tube('trim', [(cx + s * x, y, z) for x, y, z in ((.10, -.27, 1.46), (.11, -.46, 1.2), (.12, -.585, .95), (.13, -.60, .6), (.15, -.65, .3), (.16, -.70, .06))], [.03, .036, .036, .036, .04, .044], gold, 9, 6, .6); bind(tb, ['Hips', 'Spine', 'Spine1', 'Spine2'])
col = blob('collar', [((cx + math.sin(a) * .30, .02 - math.cos(a) * .24, 1.47 - .03 * math.cos(a)), (.12, .11, .10)) for a in [TAU * k / 13 for k in range(13)]], fur, .022, 2); sculpt(col, .04, 11, 'ridged', 1)
# belt of purses, coins and other people's lanterns
belt = torus('belt', .46, .04, (cx, -.06, .86), m['leather'], (6, 0, 0), 48, 8); goods = []
for a, k in ((-1.2, 0), (-.75, 1), (-.35, 0), (.4, 2), (.85, 0), (1.3, 1), (1.9, 0), (-1.9, 2)):
    x, y = cx + math.sin(a) * .56, -.06 - math.cos(a) * .55
    if k == 0:
        b = blob('purse', [((x, y, .70), (.085, .08, .09)), ((x, y, .81), (.045, .045, .05)), ((x + .02, y, .66), (.09, .085, .06))], m['leather'], .014, 2); goods += [b, torus('t', .045, .012, (x, y, .80), gold, sides=14, tsides=6)]
    elif k == 1:
        goods += [cyl('ln', .05, .04, .13, (x, y, .68), m['fire'], sides=10), cyl('lc', .065, .02, .06, (x, y, .775), m['iron'], sides=10), cyl('lb', .06, .065, .03, (x, y, .605), m['iron'], sides=10)] + [tube('b', [(x + math.cos(q) * .055, y + math.sin(q) * .055, .61), (x + math.cos(q) * .055, y + math.sin(q) * .055, .75)], .008, m['iron'], 5, 2) for q in (0, 1.57, 3.14, 4.7)]
    else: goods += [cyl('co', .06, .06, .015, (x, y - .01, .70 - i * .045), gold, (80, 0, 10 * i), 16, .003) for i in range(3)]
# sleeves like bells, thick ringed fingers
for s, n in ((1, 'Left'), (-1, 'Right')):
    a, b, c = joint(n + 'Arm'), joint(n + 'ForeArm'), joint(n + 'Hand'); d = (c - b).normalized()
    sl = fuse([tube('sl', [V((cx + .22 * s, .04, 1.42)), a, a.lerp(b, .5), b, b.lerp(c, .55)], [.17, .165, .15, .165, .20], m['green'], 18, 6)], .02, 'sleeve', 2); sculpt(sl, .035, 6, 'ridged', 4, None, (1, 1, .6))
    cf = torus('cf', .195, .035, m=gold, sides=26, tsides=8); cf.data.transform(Matrix.Translation(b.lerp(c, .58)) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4())
    wr = tube('wrist', [b.lerp(c, .3), c], [.075, .06], fur, 10, 4)
    h = fuse([ball('p', (.075, .06, .085), c + d * .05, m['wax'], 3), tube('w', [b.lerp(c, .8), c + d * .03], [.055, .06], m['wax'], 9, 3)]
        + [tube('f', [c + d * .10 + V(((i - 1.5) * .038, 0, 0)), c + d * .19 + V(((i - 1.5) * .05, -.025, 0)), c + d * .27 + V(((i - 1.5) * .045, -.07, 0))], [.028, .026, .016], m['wax'], 8, 3) for i in range(4)]
        + [tube('th', [c + d * .03, c + d * .09 + V((-.08 * s, -.04, 0)), c + d * .16 + V((-.09 * s, -.07, 0))], [.03, .026, .016], m['wax'], 8, 3)], .014, 'hand', 2)
    rg = join([torus('rg', .034, .012, c + d * .15 + V(((i - 1.5) * .045, -.012, 0)), gold, (15, 0, 0), 14, 6) for i in range(4)], 'rings')
    bind(sl, ['Spine2', n + 'Arm', n + 'ForeArm']); bind(cf, n + 'ForeArm'); bind(wr, n + 'ForeArm'); bind(h, [n + 'ForeArm', n + 'Hand']); bind(rg, n + 'Hand')
# the face is a brass till: two lit eyes and a slot that takes coins
mk = blob('mask', [((cx, -.09, 1.68), (.155, .14, .19)), ((cx, -.14, 1.60), (.13, .11, .10)), ((cx, -.225, 1.665), (.03, .045, .06)), ((cx, -.02, 1.62), (.15, .14, .16))], gold, .012, 3)
for s in (1, -1): dent(mk, (cx + .065 * s, -.215, 1.735), .055, .055); dent(mk, (cx + .07 * s, -.20, 1.79), .055, -.025); dent(mk, (cx + .10 * s, -.18, 1.62), .06, -.022)
hp = [ball('rv', .013, (cx + math.sin(a) * .15, -.09 - math.cos(a) * .15, 1.845), m['iron'], 2) for a in [1.1 * (i - 2.5) / 2.5 for i in range(6)]]
hp.append(join([ball('eye', (.03, .025, .022), (cx + .064 * s, -.20, 1.735), m['ember'], 2) for s in (1, -1)], 'eyes'))
hp.append(box('slot', (.15, .05, .032), (cx, -.238, 1.575), m['fire'], .006)); hp += [box('lip', (.19, .05, .022), (cx, -.235, z), m['iron'], .006) for z in (1.548, 1.602)]
hp.append(drips('beard', [(cx + x, -.20 + abs(x) * .5, 1.54) for x in (-.10, -.06, -.02, .03, .07, .11)], m['wax'], (.14, .34), .03, 2))
for o in [mk] + hp: place(o, (0, 0, 0)); o.data.transform(Matrix.Translation(V((cx, -.09, 1.86))) @ Matrix.Scale(1.28, 4) @ Matrix.Translation(V((-cx, .09, -1.86)))); o.data.update()
# hat: a flat fur brim and a leaning tower of giant coins, candle stub on top
br = blob('brim', [((cx + math.sin(a) * .20, -.05 - math.cos(a) * .19, 1.87), (.09, .09, .05)) for a in [TAU * k / 12 for k in range(12)]] + [((cx, -.05, 1.87), (.19, .18, .05))], fur, .018, 2); sculpt(br, .03, 12, 'ridged', 2)
hx = cx; hy = -.05
for i in range(11):
    hx += rr.uniform(-.022, .03); hy += rr.uniform(-.015, .025); r = .165 - i * .004 + rr.uniform(-.012, .012)
    hp.append(cyl('coin', r, r, .046, (hx, hy, 1.935 + i * .05), gold if i % 3 else m['brass'], (rr.uniform(-5, 5), rr.uniform(-5, 5), 0), 28, .009))
p, q = candle((hx, hy, 2.47), .055, .13, m['wax'], m['fire'], (0, 0), 2); hp += p + q
hp.append(drips('hd', [(hx + math.cos(k) * .13, hy + math.sin(k) * .13, 2.47) for k in (0, 1.1, 2.4, 3.3, 4.6, 5.5)], m['wax'], (.10, .30), .026, 3))
# the bold idea: he IS the scale. A beam across his shoulders, a pan of stolen light on one side, a pan of coins on the other
beam = [tube('beam', [(cx - 1.12, .16, 1.60), (cx - .55, .18, 1.70), (cx, .16, 1.62), (cx + .55, .18, 1.70), (cx + 1.12, .16, 1.60)], [.035, .055, .075, .055, .035], gold, 12, 8)]
for s in (1, -1): beam += [torus('hk', .055, .018, (cx + 1.12 * s, .16, 1.56), m['iron'], (90, 0, 0), 16, 7), ball('fin', .06, (cx + 1.16 * s, .16, 1.61), gold, 3)]
for s, n in ((1, 'PanL'), (-1, 'PanR')):
    top = V((cx + 1.12 * s, .16, 1.52)); bone_add(n, 'Spine2', top); pc = V((top.x, top.y, .74 if s > 0 else .90)); o = []
    pn = lathe('pan', [(-.05, .02), (-.045, .16), (0, .27), (.05, .31), (.05, .285), (.015, .24)], gold, 40); place(pn, pc); o.append(pn)
    for k in range(3):
        e = pc + V((math.cos(TAU * k / 3 + .4) * .3, math.sin(TAU * k / 3 + .4) * .3, .05)); o.append(chain('ch', [top, top.lerp(e, .5), e], m['iron'], .06, .011))
    if s > 0:
        o.append(ball('heap', (.24, .24, .06), pc + V((0, 0, .04)), gold, 3))
        for k in range(16): a = k * 2.4; r = .055 * math.sqrt(k); o.append(cyl('c', .06, .06, .016, pc + V((math.cos(a) * r, math.sin(a) * r, .10 - r * .15)), gold if k % 4 else m['brass'], (rr.uniform(-30, 30), rr.uniform(-30, 30), 0), 14, .003))
    else:
        for x, y, r, h in ((0, 0, .06, .24), (.13, .05, .05, .17), (-.12, .06, .05, .19), (.03, -.13, .05, .15), (-.06, -.10, .035, .12)): p, q = candle(pc + V((x, y, 0)), r, h, m['pale'], m['fire'], (0, 0), int(x * 99) + 40, True, 9); o += p + q
        o.append(ball('melt', (.22, .22, .03), pc + V((0, 0, .02)), m['wax'], 3))
    for q in o: bind(q, n)
for n in ('Left', 'Right'):
    f = fuse([tube('ft', [joint(n + 'Leg'), joint(n + 'Foot'), joint(n + 'ToeBase') + V((0, -.08, .04))], [.11, .10, .075], m['leather'], 10, 5)], .02, 'boot', 2); bind(f, [n + 'Leg', n + 'Foot'])
bind(body, ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck'])
for o in (robe, under): bind(o, ['Hips', 'Spine', 'Spine1', 'Spine2', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'], 2)
bind(col, ['Spine2']); bind(belt, 'Hips')
for o in goods: bind(o, 'Hips')
for o in [mk, br] + hp: bind(o, 'Head')
for o in beam: bind(o, 'Spine2')
finish(tris=13800, tex=1024, cage=.02)
