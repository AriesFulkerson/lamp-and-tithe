import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tallow import *
start('z3bride', 3); m = stuffs()
rig_human('organist'); slim()
ivory = mat('ivory', (.88, .82, .74), (.58, .44, .42), scale=3.5, bump=.15, fine=.1, dirt=.85, dirtcolor=(.22, .05, .06), edge=.45, stretch=(1, 1, .25), low=(.62, .20, .14), lowto=(.0, .75))
veilm = mat('veil', (.80, .74, .78), (.46, .34, .42), scale=4, bump=.2, fine=.12, dirt=.5, dirtcolor=(.2, .06, .1), edge=.6, stretch=(1.4, 1.4, .15), low=(.55, .22, .18), lowto=(0, .8))
burnt = mat('burnt', (.10, .05, .045), (.03, .018, .02), scale=8, bump=.6, edge=1., dirt=.5)
rr = R_.Random(4)
# corseted body, narrow as a taper
body = blob('body', [((0, .05, 1.03), (.15, .12, .14)), ((0, .045, 1.17), (.105, .09, .13)), ((0, .04, 1.32), (.135, .105, .13)), ((0, .04, 1.46), (.165, .11, .11)), ((.10, .05, 1.54), (.10, .075, .06)), ((-.10, .05, 1.54), (.10, .075, .06)),
    ((.06, -.05, 1.43), .06), ((-.06, -.05, 1.43), .06), ((0, .045, 1.62), (.052, .052, .12))], ivory, .013, 5)
sculpt(body, .012, 9, 'ridged', 2, lambda c: 1 if c.z < 1.5 else 0, (2.5, 2.5, .2))
# a bell skirt of poured wax in three falls, each with a melted hem; the last one runs out over the ground
def melt(seed, amp, n, d=.06):
    r_ = R_.Random(seed); ph = [r_.random() * TAU for _ in range(4)]
    def f(r, z, a, s):
        w = math.sin(a * n + ph[0] + math.sin(a * 2 + ph[1])) * .6 + math.sin(a * (2 * n + 1) + ph[2]) * .4; q = max(0, (s - .5) / .5) ** 1.4
        back = 1 + .32 * max(0, -math.cos(a)) ** 2 * s * s
        return r * (1 + d * w * s * 2) * back, z - q * amp * max(-.25, w)
    return f
sk = [lathe('sk%d' % i, p, mt, 96, melt(i + 5, am, n), thick=.03) for i, (p, mt, am, n) in enumerate([
    ([(1.12, .115), (1.04, .20), (.85, .37), (.62, .47), (.44, .53), (.40, .53)], ivory, .16, 8), ([(.72, .40), (.55, .52), (.32, .62), (.20, .66), (.17, .66)], ivory, .13, 10), ([(.45, .50), (.28, .64), (.12, .76), (.05, .84), (.025, .88)], ivory, .0, 11)])]
for o in sk: place(o, (0, .05, 0))
hem = blob('hem', [((math.sin(a) * r, .05 - math.cos(a) * r * (1.25 if math.cos(a) < 0 else 1), .02), (s, s, .04)) for a, r, s in [(TAU * k / 15, rr.uniform(.80, .98), rr.uniform(.09, .2)) for k in range(15)]], ivory, .025, 3)
runs = drips('runs', [(math.sin(a) * r, .05 - math.cos(a) * r, z) for a, r, z in [(rr.random() * TAU, .40, .80) for _ in range(7)] + [(rr.random() * TAU, .56, .50) for _ in range(9)]], ivory, (.12, .3), .024)
# red cord wound round the waist, ends hanging, a broken seal over the heart
sash = [torus('s', .125 + k * .006, .016, (0, .045, 1.13 + k * .028), m['red'], (rr.uniform(-6, 6), rr.uniform(-6, 6), 0), 30, 8) for k in range(3)] + [tube('e', [(.05, -.08, 1.14), (.10 + q, -.22, .95), (.13 + q, -.40, .72), (.11 + q * 2, -.52, .46)], [.018, .022, .02, .026], m['red'], 8, 6, .5) for q in (0, .09)]
seal = blob('seal', puddle('p', (0, 0), .042, m['red'], 3, .016), m['red'], .007, 2); place(seal, (.055, -.108, 1.44), (90, 0, 0))
# long gloves of burnt wick-black, thin fingers
for s, n in ((1, 'Left'), (-1, 'Right')):
    a, b, c = joint(n + 'Arm'), joint(n + 'ForeArm'), joint(n + 'Hand'); d = (c - b).normalized()
    up = fuse([tube('ua', [V((.10 * s, .05, 1.53)), a, a.lerp(b, .5), b], [.062, .058, .042, .036], ivory, 12, 6)], .012, 'upper', 2)
    fa = fuse([tube('fa', [a.lerp(b, .55), b, b.lerp(c, .5), c], [.050, .043, .036, .026], burnt, 12, 6), ball('p', (.038, .03, .05), c + d * .05, burnt, 3)]
        + [tube('f', [c + d * .08 + V(((i - 1.5) * .02, 0, 0)), c + d * .15 + V(((i - 1.5) * .032, -.02, 0)), c + d * .23 + V(((i - 1.5) * .034, -.045, .02))], [.013, .012, .005], burnt, 7, 3) for i in range(4)]
        + [tube('th', [c + d * .03, c + d * .07 + V((-.04 * s, -.03, 0)), c + d * .12 + V((-.05 * s, -.05, 0))], [.014, .012, .006], burnt, 7, 3)], .009, 'glove', 1)
    cuff = drips('cuff', [a.lerp(b, .6) + V((math.cos(k) * .045, math.sin(k) * .045, 0)) for k in (0, 1.5, 3, 4.4)], ivory, (.08, .2), .017, 6 + s)
    bind(up, ['Spine2', n + 'Arm']); bind(fa, [n + 'Arm', n + 'ForeArm', n + 'Hand']); bind(cuff, [n + 'Arm', n + 'ForeArm'])
    pf = lathe('puff', [(.02, .06), (.03, .12), (-.06, .15), (-.16, .13), (-.22, .15), (-.24, .14)], ivory, 40, melt(9, .06, 6), thick=.015); place(pf, a + V((0, 0, .03)), (0, 28 * s, 0)); bind(pf, ['Spine2', n + 'Arm'])
# head: a still face with the eyes run shut, burning again behind the wax
face = blob('head', [((0, .02, 1.80), (.098, .115, .13)), ((0, -.03, 1.74), (.075, .085, .09)), ((0, -.055, 1.69), (.04, .045, .04)), ((0, .05, 1.70), (.06, .06, .09)), ((0, -.112, 1.76), (.014, .022, .035))], ivory, .009, 4)
for s in (1, -1): dent(face, (.038 * s, -.088, 1.795), .034, .034); dent(face, (.04 * s, -.08, 1.83), .03, -.01)
lips = fuse([ball('l', (.022, .012, .008), (0, -.108, 1.715), m['red'], 3), ball('l', (.017, .012, .008), (0, -.106, 1.704), m['red'], 3)], .005, 'lips', 1)
eye = join([ball('eye', (.019, .016, .016), (.038 * s, -.083, 1.795), m['ember'], 2) for s in (1, -1)], 'eyes')
tear = join([tube('tear', [(.038 * s, -.10, 1.785), (.042 * s, -.107, 1.74), (.046 * s, -.092, 1.68), (.045 * s, -.075, 1.62)], [.008, .007, .008, .012], m['red'], 7, 5) for s in (1, -1)], 'tears')
# crown of candles, and the veil falls from it to the floor behind her
cw, fl = [], []
for k in range(9):
    a = -1.9 + 3.8 * k / 8; h = .13 + .13 * math.cos(a) ** 2 + .02 * (k % 2)
    p, q = candle((math.sin(a) * .105, .02 - math.cos(a) * .11, 1.87), .027, h * 1.15, m['pale'], m['fire'], (math.sin(a) * .05, -math.cos(a) * .035), k, True, 8); cw += p; fl += q
cw.append(blob('band', [((math.sin(TAU * k / 14) * .108, .02 - math.cos(TAU * k / 14) * .112, 1.875), .026) for k in range(14)], m['pale'], .009, 2))
N, K = 46, 30; vs = []; fs = []
for i in range(N + 1):
    for k in range(K + 1):
        u = i / N * 2 - 1; v = k / K; a = u * (2.0 - .35 * v); w = .125 + .10 * v ** .5 + .52 * v ** 2.2; z = 1.92 - 1.86 * v ** .92; y0 = .03 + .05 * v + .30 * v ** 3
        fo = 1 + (.10 * math.sin(u * 17) + .06 * math.sin(u * 31 + 2)) * min(1, v * 2.2)
        if k == K: z += .05 * abs(math.sin(u * 23))
        vs.append((math.sin(a) * w * fo, y0 + math.cos(a) * w * fo, max(.03, z)))
for i in range(N):
    for k in range(K): q = i * (K + 1) + k; fs.append((q, q + 1, q + K + 2, q + K + 1))
veil = from_data('veil', vs, fs, veilm); sculpt(veil, .02, 5, seed=3, stretch=(1, 1, .3)); modify(veil, 'SOLIDIFY', thickness=.014, offset=0)
vd = drips('vd', [(math.sin(a) * w, y0 + math.cos(a) * w, z) for a, w, y0, z in [(rr.uniform(-1.5, 1.5), .29, .10, .95) for _ in range(6)] + [(rr.uniform(-1.4, 1.4), .42, .16, .60) for _ in range(6)]], ivory, (.12, .3), .02, 7)
# a bouquet of unlit tapers tied with the same red cord
c = joint('LeftHand'); g = c + V((-.02, -.05, -.10)); bq = []
for k in range(11):
    a = k * 2.4; r = .035 * math.sqrt(k)
    bq.append(tube('t', [g + V((math.cos(a) * r * .3, math.sin(a) * r * .3 + .06, -.18)), g + V((math.cos(a) * r * .4, math.sin(a) * r * .4, 0)), g + V((math.cos(a) * r * 1.6, math.sin(a) * r * 1.6 - .10, .24 + .03 * (k % 3)))], [.012, .013, .016], m[['pale', 'wax', 'red'][k % 3]], 7, 3))
bq.append(torus('tie', .05, .014, g, m['red'], (20, 0, 0), 18, 7))
for o in bq: bind(o, 'LeftHand')
bind(body, ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck'])
for o in sk + [runs]: bind(o, ['Hips', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'], 1.6)
bind(hem, ['Hips', 'LeftUpLeg', 'RightUpLeg'], .8)
for o in sash: bind(o, ['Spine', 'Hips'])
bind(seal, 'Spine2')
for o in [face, lips, eye, tear] + cw + fl: bind(o, 'Head')
bind(veil, ['Head', 'Spine2', 'Spine', 'Hips'], 2.2); bind(vd, ['Spine2', 'Spine', 'Hips'], 2.2)
finish(tris=13500, tex=1024, cage=.02)
