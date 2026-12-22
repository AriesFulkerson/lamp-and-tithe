import sys; sys.path.insert(0, r'tools/blender/z6')
from common import *
start('z6wren', zone=6); M = mats()
RG = rig_human('organist', 1.7); J = {n: joint(n) for n in RG.names}
WAX = mat('wax', (.8, .7, .52), (.6, .47, .31), scale=5, bump=.25, bumpscale=20, edge=.2, dirt=.75, dirtcolor=(.22, .11, .05))
COAT = mat('coat', (.085, .13, .15), (.045, .062, .078), scale=5, bump=.5, bumpscale=60, edge=.5, dirt=.6, low=(.13, .085, .06), lowto=(.02, .6))
LIN = mat('lin', (.4, .05, .04), (.2, .025, .025), scale=5, bump=.4, bumpscale=60, edge=.3, dirt=.6)
HOOD = mat('hood', (.34, .2, .1), (.17, .09, .05), scale=6, bump=.6, bumpscale=70, edge=.45, dirt=.65); SLATE = mat('slate', (.36, .36, .4), (.2, .2, .23), scale=7, bump=.5, edge=.6)
GOLD = mat('gold', (.75, .47, .15), (.4, .22, .07), scale=6, bump=.3, metal=True, edge=.5, dirt=.8, dirtcolor=(.08, .04, .015)); EYE = glow('weye', (1., .62, .28), 1.1)
bone_add('Skirt', 'Hips', (0, .06, .75))
# boots under the hem
for n, s in (('Left', 1), ('Right', -1)):
    a, b, c, t = J[n + 'UpLeg'], J[n + 'Leg'], J[n + 'Foot'], J[n + 'ToeBase']
    lg = tube('leg', [a, b, c], [.105, .075, .06], M.cloth); bind(lg, [n + 'UpLeg', n + 'Leg'])
    bt = blob('boot', [(c + V((0, .01, .1)), (.075, .08, .13)), (c + V((0, 0, -.02)), .078), (t + V((0, .02, .03)), (.07, .1, .055)), (t + V((0, -.06, .02)), (.06, .07, .045))], M.leather, .014); bind(bt, [n + 'Leg', n + 'Foot', n + 'ToeBase'])
# the same coat you wear: high collar, split front, gold hem, years older
coat = lathe('coat', [(1.6, .1), (1.52, .2), (1.36, .195), (1.12, .15), (1.0, .17), (.75, .28), (.45, .37), (.16, .46)], COAT, 100, folds(.06, 9, .16, 9, .34), gap=.42, thick=.024); shape(coat, lambda c: V((c.x, c.y * .82 + .045, c.z))); bind(coat, ['Spine2', 'Spine', 'Hips', 'Skirt', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'], 2.6)
inn = lathe('inner', [(1.1, .13), (.8, .22), (.45, .31), (.22, .36)], LIN, 70, folds(.05, 8, .12, 2, .3), thick=.02); shape(inn, lambda c: V((c.x, c.y * .8 + .045, c.z))); bind(inn, ['Hips', 'Skirt', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'], 2.6)
body = blob('body', [((0, .045, 1.08), (.14, .11, .13)), ((0, .045, 1.28), (.165, .125, .16)), ((0, .05, 1.45), (.19, .125, .12)), ((0, .05, 1.56), .09)], COAT); bind(body, ['Hips', 'Spine1', 'Spine2'])
bl = torus('belt', .165, .028, (0, .045, 1.08), M.leather, (3, 4, 0), 36, 8); shape(bl, lambda c: V((c.x, (c.y - .045) * .84 + .045, c.z))); bind(bl, 'Hips'); bind(ball('bk', (.045, .025, .045), (0, -.1, 1.075), GOLD, 3), 'Hips')
for r in range(3):
    for s in (1, -1): bind(ball('btn', .017, (s * .05, -.105 + r * .004, 1.2 + r * .085), GOLD, 2), 'Spine1')
# shoulder cape in the old red
FC = folds(.05, 7, .1, 4, .3)
def cape(r, z, a, s): r2, z2 = FC(r, z, a, s); return r2, z2 - .07 * max(0, -math.cos(a)) * s
cp = lathe('cape', [(1.62, .1), (1.57, .22), (1.46, .29), (1.3, .325)], LIN, 84, cape, gap=.3, thick=.024); shape(cp, lambda c: V((c.x, c.y * .85 + .05, c.z))); bind(cp, ['Spine2', 'LeftArm', 'RightArm'], 5)
hem = lathe('hem', [(1.325, .328), (1.3, .334)], GOLD, 84, lambda r, z, a, s: cape(r, z, a, 1), gap=.3, thick=.022); shape(hem, lambda c: V((c.x, c.y * .85 + .05, c.z))); bind(hem, ['Spine2', 'LeftArm', 'RightArm'], 5)
col = lathe('collar', [(1.53, .13), (1.6, .16), (1.68, .215)], COAT, 60, lambda r, z, a, s: (r, z + .06 * s * max(0, -math.cos(a))), gap=.9, thick=.022); shape(col, lambda c: V((c.x, c.y * .9 + .045, c.z))); paint(col, LIN, lambda c, n: n.x * c.x + n.y * (c.y - .045) < 0); bind(col, 'Spine2')
# her head: a candle burned most of the way down, run over one shoulder, wick cold
N = V((0, .03, 1.56))
hd = [tube('c', [N + V((0, 0, -.06)), N + V((0, -.005, .12)), N + V((.006, -.01, .27)), N + V((.02, -.012, .385))], [.105, .118, .112, .116], WAX, 26, 6)]
hd += [tube('r', [N + V((math.sin(a) * .1, -math.cos(a) * .1 - .01, z)), N + V((math.sin(a) * .128, -math.cos(a) * .128 - .005, z - L * .5)), N + V((math.sin(a) * .13, -math.cos(a) * .13, z - L))], [.03, .026, .03], WAX, 9, 4) for a, z, L in ((1.25, .36, .26), (1.9, .35, .3), (2.7, .36, .2), (3.6, .36, .24), (4.5, .36, .16))]
hd += [tube('sp', [N + V((.08, -.03, .3)), N + V((.125, -.03, .1)), N + V((.19, -.02, -.02)), N + V((.25, -.06, -.12)), N + V((.265, -.1, -.24)), N + V((.25, -.13, -.33))], [.06, .06, .065, .055, .038, .02], WAX, 12, 6), tube('sp2', [N + V((.14, -.06, .02)), N + V((.15, -.15, -.12)), N + V((.13, -.18, -.27))], [.04, .034, .018], WAX, 10, 5)]
head = fuse(hd, .0095, 'head', 3); sculpt(head, .008, 9)
for s, r in ((-1, .036), (1, .03)): dent(head, N + V((s * .046, -.128, .2)), .045, .036)
dent(head, N + V((0, -.13, .155)), .03, -.012); dent(head, N + V((0, -.13, .1)), .026, .012); dent(head, N + V((-.046, -.125, .245)), .03, -.012); dent(head, N + V((.046, -.125, .235)), .03, -.014); dent(head, N + V((.018, -.01, .4)), .1, .05)
bind(head, ['Spine2', 'Neck', 'Head'], 5)
SOCK = mat('socket', (.1, .055, .03), (.05, .025, .02), bump=.2)
for s, h in ((-1, .036), (1, .026)): bind(ball('sock', (.044, .03, h), N + V((s * .046, -.094, .212)), SOCK, 3), 'Head')
# one eye is open and warm; wax has half sealed the other
bind(blob('eyeR', [(N + V((-.046, -.116, .212)), (.027, .02, .025))], EYE, .006, 2), 'Head'); bind(blob('eyeL', [(N + V((.046, -.114, .206)), (.024, .018, .012))], EYE, .005, 2), 'Head')
bind(tube('tear', [N + V((-.047, -.128, .178)), N + V((-.05, -.136, .13)), N + V((-.049, -.134, .085))], [.008, .011, .013], WAX, 8, 4), 'Head')
bind(tube('wick', [N + V((.02, -.01, .36)), N + V((.022, -.012, .42)), N + V((.036, -.014, .455))], .011, M.mud, 8, 4), 'Head')
# small brown hood, pushed back off the wax
hf = lathe('hood', [(1.98, .09), (1.95, .16), (1.84, .19), (1.7, .185), (1.6, .2)], HOOD, 54, lambda r, z, a, s: (r * (1 + .03 * math.sin(a * 8)), z), gap=2.5, thick=.03); shape(hf, lambda c: V((c.x, c.y + .075, c.z - .02 + .03 * math.sin(c.x * 20)))); sculpt(hf, .015, 7); bind(hf, ['Head', 'Neck'], 3)
peak = tube('peak', [(0, .2, 1.94), (.01, .33, 1.9), (.03, .4, 1.76), (.04, .38, 1.64)], [.12, .09, .055, .02], HOOD, 14, 5); sculpt(peak, .012, 7); bind(peak, ['Head'])
# arms
for n, s in (('Left', 1), ('Right', -1)):
    a, b, c = J[n + 'Arm'], J[n + 'ForeArm'], J[n + 'Hand']; d = (c - b).normalized()
    ar = tube('arm', [a + V((-s * .04, 0, .02)), a.lerp(b, .5), b, c], [.1, .08, .072, .075], COAT); sculpt(ar, .012, 7, 'ridged'); bind(ar, ['Spine2', n + 'Arm', n + 'ForeArm'])
    cu = tube('cuff', [b.lerp(c, .72), b.lerp(c, .88), c + d * .03], [.075, .092, .108], LIN, 18, 3, cap=False); modify(cu, 'SOLIDIFY', thickness=.02, offset=0); bind(cu, n + 'ForeArm'); q = torus('cg', .108, .012, (0, 0, 0), GOLD, sides=22, tsides=6); q.data.transform(Matrix.Translation(c + d * .03) @ V((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4()); bind(q, n + 'ForeArm')
    h = [ball('p', (.05, .045, .055), c + d * .07, HOOD, 3)] + [tube('f', [c + d * .1 + V((s * (.024 - i * .016), -.02, 0)), c + d * .15 + V((s * (.024 - i * .016), -.045, 0)), c + d * .145 + V((s * (.014 - i * .012), -.078, 0))], [.017, .015, .012], HOOD, 7, 3) for i in range(4)]
    bind(fuse(h, .009, smooth=2), n + 'Hand')
# the staff, and her lantern: dark, with a small wooden wren on top
p = J['RightHand'] + V((-.01, -.075, -.06)); st = tube('staff', [p + V((0, .02, -.98)), p, p + V((-.01, -.015, .52)), p + V((.0, -.02, .92))], [.024, .026, .026, .022], M.wood, 10, 6); sculpt(st, .006, 14); bind(st, 'RightHand'); L = p + V((0, -.02, .92))
for z in (-.06, -.3, -.42): bind(torus('rg', .03, .009, L + V((0, 0, z)), GOLD, (0, 0, 0), 16, 6), 'RightHand')
bind(cyl('lb', .075, .095, .06, L + V((0, 0, .03)), GOLD, sides=8), 'RightHand'); bind(cyl('lr', .1, .1, .025, L + V((0, 0, .3)), GOLD, sides=8), 'RightHand'); bind(cyl('lt', .115, .015, .12, L + V((0, 0, .37)), M.iron, sides=8), 'RightHand')
for k in range(8): a = TAU * k / 8; bind(tube('lp', [L + V((math.cos(a) * .082, math.sin(a) * .082, .05)), L + V((math.cos(a) * .092, math.sin(a) * .092, .3))], .008, GOLD, 6, 2), 'RightHand')
bind(tube('stub', [L + V((0, 0, .05)), L + V((0, 0, .14))], [.045, .04], WAX, 12, 3), 'RightHand'); bind(ball('gem', (.03, .03, .04), L + V((0, 0, .17)), M.hot, 2), 'RightHand')
w = L + V((0, -.01, .47)); wr = blob('wren', [(w, (.045, .062, .045)), (w + V((0, -.052, .036)), .032), (w + V((0, .05, .01)), (.025, .04, .024))], HOOD, .007, 3); bind(wr, 'RightHand'); bind(tube('beak', [w + V((0, -.08, .04)), w + V((0, -.115, .038))], [.01, .002], GOLD, 6, 2), 'RightHand'); bind(tube('tail', [w + V((0, .06, .02)), w + V((0, .11, .075))], [.018, .012], HOOD, 7, 2, flat=.4), 'RightHand')
# the notes: slates on a cord at her hip, and the book on its chain
for k, (x, z, a) in enumerate(((.1, .93, 8), (.17, .9, -9), (.215, .94, 16))): bind(box('slate', (.085, .022, .12), (x, -.1 + k * .035, z), SLATE, .008, (0, a, 24 + k * 22)), ['Hips']); bind(tube('cord', [(x, -.1 + k * .035, z + .06), (x * .95, -.09 + k * .035, 1.06)], .006, M.leather, 5, 2), 'Hips')
c = J['LeftHand'] + V((0, -.03, -.09)); bind(chain('bc', [c, c + V((.01, 0, -.17))], M.iron, .035, .007), 'LeftHand'); bk = c + V((.01, 0, -.3)); bind(box('book', (.16, .055, .21), bk, M.leather, .012), 'LeftHand'); bind(box('pg', (.165, .038, .195), bk + V((.006, 0, 0)), M.bone, .004), 'LeftHand')
for x in (-1, 1):
    for z in (-1, 1): bind(box('cn', (.035, .064, .035), bk + V((x * .07, 0, z * .092)), GOLD, .006), 'LeftHand')
sw = lambda a, b: [(0, a), (.5, b), (1, a)]
for n in ('Walking', 'Charge', 'Cast', 'Slam', 'Roar'): clip_add(n, {'Skirt': sw((3, 0, 3), (9, 0, -3))})
finish(tris=14000, tex=768)
