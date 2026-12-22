import sys; sys.path.insert(0, r'tools/blender/z6')
from common import *
start('z6general', zone=6); M = mats()
# Vael's Hound: the war's last general, on all fours. Human hands, a wolf's jaw, a broken iron sun for a mane, his medals still pinned on.
rig_custom([('Hips', None, (0, .85, 1.12)), ('Spine', 'Hips', (0, .4, 1.3)), ('Chest', 'Spine', (0, -.2, 1.42)), ('Neck', 'Chest', (0, -.62, 1.58)), ('Head', 'Neck', (0, -1.0, 1.72)), ('Jaw', 'Head', (0, -1.08, 1.6)),
  ('LFArm', 'Chest', (.36, -.42, 1.3)), ('LFLow', 'LFArm', (.47, -.28, .76)), ('LFHand', 'LFLow', (.46, -.5, .2)), ('RFArm', 'Chest', (-.36, -.42, 1.3)), ('RFLow', 'RFArm', (-.47, -.28, .76)), ('RFHand', 'RFLow', (-.46, -.5, .2)),
  ('LBLeg', 'Hips', (.24, .92, 1.08)), ('LBLow', 'LBLeg', (.32, .72, .66)), ('LBFoot', 'LBLow', (.32, 1.06, .32)), ('RBLeg', 'Hips', (-.24, .92, 1.08)), ('RBLow', 'RBLeg', (-.32, .72, .66)), ('RBFoot', 'RBLow', (-.32, 1.06, .32)),
  ('Tail', 'Hips', (0, 1.12, 1.2)), ('Tail2', 'Tail', (0, 1.55, .95)), ('Coat', 'Spine', (0, .5, 1.5)), ('CoatL', 'Coat', (.4, .6, 1.3)), ('CoatR', 'Coat', (-.4, .6, 1.3)), ('Medals', 'Chest', (0, -.62, 1.2))])
FUR = mat('fur', (.15, .11, .105), (.065, .045, .047), scale=5, bump=1., bumpscale=26, stretch=(1, .25, 1), edge=.5, dirt=.6, dirtcolor=(.05, .015, .01)); SK = mat('gen', (.42, .27, .21), (.24, .11, .09), scale=7, bump=.7, edge=.35, dirt=.85, dirtcolor=(.1, .015, .012))
GOLD = mat('gold', (.8, .5, .14), (.42, .22, .05), scale=6, bump=.3, metal=True, edge=.6, dirt=.8, dirtcolor=(.08, .03, .01)); COAT = mat('gcoat', (.4, .022, .024), (.13, .012, .018), scale=4, bump=.45, bumpscale=55, edge=.45, dirt=.65)
body = blob('body', [((0, .95, 1.1), (.27, .3, .28)), ((0, .62, 1.18), (.24, .3, .24)), ((0, .3, 1.24), (.28, .32, .28)), ((0, -.05, 1.28), (.38, .36, .38)), ((0, -.35, 1.3), (.42, .34, .42)), ((0, -.5, 1.42), (.34, .3, .34)), ((0, -.72, 1.54), (.25, .28, .26)), ((0, -.92, 1.66), (.19, .2, .2)),
   ((.3, -.36, 1.36), (.2, .24, .26)), ((-.3, -.36, 1.36), (.2, .24, .26)), ((.2, .92, 1.08), (.17, .24, .25)), ((-.2, .92, 1.08), (.17, .24, .25))], FUR, .03)
for k in range(6):                                              # ribs
    for s in (1, -1): y = .5 - k * .1; dent(body, (s * .3, y, 1.16), .1, .045)
sculpt(body, .035, 5, 'ridged', stretch=(1, .5, 1)); bind(body, ['Hips', 'Spine', 'Chest', 'Neck'])
for n, s in (('L', 1), ('R', -1)):
    a, b, c = (joint(n + k) for k in ('FArm', 'FLow', 'FHand'))
    ar = fuse([tube('fa', [a + V((0, 0, .1)), a.lerp(b, .5) + V((s * .03, .03, 0)), b, b.lerp(c, .5), c + V((0, 0, .02))], [.2, .165, .12, .1, .075], FUR), ball('el', .12, b + V((0, .05, .02)), FUR, 3), ball('sh', (.2, .22, .22), a, FUR, 3)], .022); sculpt(ar, .025, 6, 'ridged', stretch=(1, 1, .4)); bind(ar, ['Chest', n + 'FArm', n + 'FLow'])
    sl = tube('sl', [a.lerp(b, .15), a.lerp(b, .6) + V((s * .03, .02, 0)), b, b.lerp(c, .3)], [.22, .19, .165, .16], COAT, 20, 5, cap=False); modify(sl, 'SOLIDIFY', thickness=.022, offset=0); sculpt(sl, .025, 5, 'ridged'); bind(sl, [n + 'FArm', n + 'FLow'])
    cf = torus('cf', .165, .03, b.lerp(c, .27), GOLD, (18, 0, 0), 26, 7); bind(cf, n + 'FLow')
    # a man's hands, too long
    pl = [ball('pa', (.105, .13, .06), c + V((0, -.08, -.1)), SK, 3), ball('wr', .078, c, SK, 3)]
    for k in range(4): x = (k - 1.5) * .06; pl.append(tube('fg', [c + V((x * .8, -.15, -.1)), c + V((x * 1.4, -.27, -.03)), c + V((x * 1.75, -.38, -.13)), c + V((x * 1.8, -.42, -.17))], [.036, .032, .026, .02], SK, 8, 4))
    pl.append(tube('th', [c + V((-s * .08, -.04, -.09)), c + V((-s * .16, -.12, -.09)), c + V((-s * .17, -.2, -.16))], [.036, .03, .02], SK, 8, 4)); hd = fuse(pl, .013, smooth=3); sculpt(hd, .008, 12, 'ridged'); bind(hd, n + 'FHand')
    for k in range(4): x = (k - 1.5) * .06; bind(tube('cl', [c + V((x * 1.8, -.4, -.15)), c + V((x * 1.85, -.47, -.16)), c + V((x * 1.85, -.51, -.2))], [.02, .015, .003], M.bone, 7, 3), n + 'FHand')
    h, kn, f = (joint(n + k) for k in ('BLeg', 'BLow', 'BFoot'))
    lg = fuse([tube('bl', [h + V((0, 0, .08)), h.lerp(kn, .5) + V((s * .02, -.04, 0)), kn, kn.lerp(f, .5), f, V((f.x, f.y - .06, .09)), V((f.x, f.y - .24, .06))], [.2, .19, .12, .08, .07, .065, .07], FUR), ball('pw', (.095, .14, .065), (f.x, f.y - .2, .065), FUR, 3)], .02); sculpt(lg, .022, 6, 'ridged', stretch=(1, 1, .4)); bind(lg, ['Hips', n + 'BLeg', n + 'BLow', n + 'BFoot'])
    for k in range(3): x = (k - 1) * .06; bind(tube('bc', [(f.x + x, f.y - .3, .06), (f.x + x * 1.2, f.y - .38, .06), (f.x + x * 1.25, f.y - .42, .01)], [.026, .018, .003], M.bone, 7, 3), n + 'BFoot')
    # epaulettes with gold fringe
    e = shell('ep', a + V((s * .06, .02, .22)), (.24, .27, .1), GOLD, .025, -.05, (0, s * 30, 0)); bind(e, n + 'FArm')
    for k in range(16): q = -1.4 + k * .19; p = a + V((s * (.06 + .235 * math.cos(q)), .02 + .27 * math.sin(q), .15 - .1 * max(0, math.cos(q)))); bind(tube('fr', [p, p + V((s * .02, 0, -.08)), p + V((s * .02, 0, -.15))], [.015, .018, .012], GOLD, 6, 2), n + 'FArm')
# head: long wolf's skull under an officer's iron half-mask
hc = joint('Head'); H = lambda x, y, z: V((x, hc.y + y, hc.z + z))
hd = blob('head', [(H(0, .02, .02), (.19, .2, .18)), (H(0, -.16, .0), (.155, .18, .14)), (H(0, -.36, -.04), (.1, .2, .09)), (H(0, -.54, -.06), (.075, .1, .065)), (H(.12, .04, -.07), .1), (H(-.12, .04, -.07), .1)], FUR, .014)
for s in (1, -1): dent(hd, H(s * .1, -.22, .06), .075, .055); dent(hd, H(s * .1, -.17, .13), .07, -.03)
sculpt(hd, .014, 8, 'ridged', stretch=(1, .5, 1)); bind(hd, 'Head')
for s in (1, -1):
    bind(blob('eye', [(H(s * .115, -.235, .07), (.05, .045, .038))], M.eye, .008, 2), 'Head')
    er = tube('ear', [H(s * .13, .08, .13), H(s * .23, .16, .27), H(s * .31, .28, .33)], [.075, .055, .01], FUR, 10, 4, flat=.45); bind(er, 'Head')
    bind(ball('no', (.02, .018, .014), H(s * .03, -.635, -.045), M.hot, 2), 'Head')
    for k in range(5): y = -.26 - k * .075; bind(tube('t', [H(s * (.09 - k * .009), y, -.09), H(s * (.093 - k * .009), y - .015, -.13 - (.06 if k == 3 else .015))], [.02, .003], M.bone, 7, 2), 'Head')
mk = shell('mask', H(0, -.1, .045), (.2, .4, .16), GOLD, .02, keep=lambda c: c.z > .35 and c.y < .35 and not (abs(abs(c.x) - .58) < .22 and abs(c.y + .33) < .16), dents=.012, seed=3); paint(mk, M.rust, lambda c, n: mnoise.noise(c * 6) > .2); bind(mk, 'Head')
jw = blob('jaw', [(H(0, -.05, -.15), (.13, .12, .07)), (H(0, -.22, -.2), (.095, .16, .05)), (H(0, -.42, -.23), (.06, .1, .038))], FUR, .014); sculpt(jw, .01, 9, 'ridged'); bind(jw, 'Jaw'); bind(tube('tong', [H(0, -.08, -.12), H(0, -.26, -.155), H(.02, -.46, -.19)], [.05, .045, .02], M.hot, 10, 4, flat=.4), 'Jaw')
for s in (1, -1):
    for k in range(4): y = -.22 - k * .07; bind(tube('t', [H(s * (.078 - k * .01), y, -.18), H(s * (.078 - k * .01), y - .01, -.12 + k * .003 + (.05 if k == 3 else 0))], [.018, .003], M.bone, 7, 2), 'Jaw')
# the mane: a broken iron sun bolted round his neck
nk = V((0, -.66, 1.6)); ax = V((0, -.86, .42)).normalized(); u = V((1, 0, 0)); w_ = ax.cross(u).normalized()
if w_.z < 0: w_ = -w_
for r, t, mt in ((.31, .055, M.iron), (.37, .03, GOLD)): q = torus('ring', r, t, (0, 0, 0), mt, sides=44, tsides=9); q.data.transform(Matrix.Translation(nk) @ V((0, 0, 1)).rotation_difference(ax).to_matrix().to_4x4()); bind(q, 'Neck')
for k in range(15):
    t = TAU * k / 15 + .1; d = u * math.sin(t) + w_ * math.cos(t); up = .5 + .5 * math.cos(t); bind(ray('mane', nk, d, (0, .75, .1), .32, (.62 if k % 2 == 0 else .42) * (.55 + .5 * up), .062, M.brass, M.hot, .09, snap=k in (3, 11)), 'Neck')
# greatcoat over the back, torn into tails
def coat(u_, v):
    if v > rag(u_, v, 6, .42): return None
    a = (u_ - .5) * 3.3; y = -.42 + v * 1.75; r = .46 - .1 * min(1, v * 1.2) + .05 * math.sin(a * 4 + v * 3) * v; z0 = 1.26 + .06 * math.sin(v * 3)
    return V((math.sin(a) * r * (1 + .25 * v), y, z0 + math.cos(a) * (r * .72) - .22 * max(0, v - .55) ** 1.3))
ct = sheet('coat', coat, 56, 72, COAT, .026); paint(ct, GOLD, lambda c, n: abs(abs(c.x) - .1) < .018 and c.z > 1.4); bind(ct, ['Chest', 'Spine', 'Coat', 'CoatL', 'CoatR', 'Hips'], 3)
for k in range(9): y = 1.0 - k * .15; bind(blob('vert', [((0, y, 1.56 + .04 * math.sin(k)), (.045, .055, .07)), ((0, y + .03, 1.63 + .04 * math.sin(k)), (.028, .033, .05))], M.bone, .014, 3), 'Hips' if y > .7 else 'Spine' if y > .1 else 'Chest')
# swords nobody ever pulled out
for k, (x, y, rx, ry, L) in enumerate(((.12, .1, 200, 14, 1.2), (-.16, .38, 212, -20, 1.05), (.05, .7, 222, 10, .95), (-.06, -.08, 188, -9, 1.3))):
    s = sword('sw', L, M, .05, k, rusty=k % 2 == 0); place(s, (0, 0, -L * .72)); place(s, (0, 0, 0), (rx, ry, k * 25)); place(s, (x, y, 1.6)); bind(s, 'Chest' if y < .2 else 'Spine')
tl = tube('tail', [(0, 1.1, 1.2), (0, 1.4, 1.08), (0, 1.7, .84), (0, 1.95, .8)], [.09, .075, .06, .015], FUR, 10, 6); sculpt(tl, .025, 6, 'ridged'); bind(tl, ['Hips', 'Tail', 'Tail2'])
# sash and medals
bind(tube('sash', [(.34, -.5, 1.68), (.22, -.82, 1.36), (-.08, -.82, 1.05), (-.36, -.42, .98), (-.4, 0, 1.1)], [.06, .07, .075, .07, .05], M.bone, 10, 8, flat=.3), 'Chest')
for r in range(3):
    for k in range(5 - r):
        x = (k - (4 - r) / 2) * .115; p = V((x, -.79 - .05 * (1 - abs(x) * 3) + r * .06, 1.3 - r * .15)); bind(box('rb', (.055, .02, .08), p, (M.redhi, M.bone, M.cloth)[(k + r) % 3], .006), 'Medals')
        md = shell('md', p + V((0, -.02, -.08)), (.045, .02, .045), GOLD, .012, keep=lambda c: c.y < .3); bind(md, 'Medals')
        if (k + r) % 2: [bind(ray('ms', p + V((0, -.02, -.08)), (math.sin(q * TAU / 6), 0, math.cos(q * TAU / 6)), (0, .1, 0), .03, .045, .014, GOLD), 'Medals') for q in range(6)]
# the game turns 'Spine' a little on every hit and trusts each motion to put it back, so every motion must hold a Spine track
_clip = clip
def clip(name, T, tr, mv=None): _clip(name, T, {'Spine': [(0, (0, 0, 0)), (T, (0, 0, 0))], **tr}, mv)
# ---- motions (four legs). front leg swing: -x is forward
def leg(T, off, fwd, back, lift, n=8):
    U = []; Lw = []
    for i in range(n + 1):
        q = (i / n + off) % 1; t = T * i / n
        if q < .6: s = q / .6; U.append((t, (fwd + (back - fwd) * s, 0, 0))); Lw.append((t, (0, 0, 0)))
        else: s = (q - .6) / .4; U.append((t, (back + (fwd - back) * s, 0, 0))); Lw.append((t, (lift * math.sin(s * pi), 0, 0)))
    return U, Lw
def cyc(T, offs, f, b, lift, extra, mv, name):
    tr = dict(extra)
    for (n, off, back) in (('LF', offs[0], 0), ('RF', offs[1], 0), ('LB', offs[2], 1), ('RB', offs[3], 1)):
        U, Lw = leg(T, off, f, b, lift)
        if back: tr[n + 'Leg'] = U; tr[n + 'Low'] = [(t, (v[0] * .8, 0, 0)) for t, v in Lw]; tr[n + 'Foot'] = [(t, (-v[0] * .5, 0, 0)) for t, v in Lw]
        else: tr[n + 'Arm'] = U; tr[n + 'Low'] = [(t, (v[0], 0, 0)) for t, v in Lw]; tr[n + 'Hand'] = [(t, (v[0] * .6, 0, 0)) for t, v in Lw]
    clip(name, T, tr, mv)
w = lambda T, a, b: [(0, a), (T / 2, b), (T, a)]; w2 = lambda T, a, b: [(0, a), (T / 4, b), (T / 2, a), (T * .75, b), (T, a)]
T = 1.2; cyc(T, (0, .5, .72, .22), -26, 22, 46, {'Hips': w(T, (0, 4, 4), (0, -4, -4)), 'Chest': w(T, (0, -5, -5), (0, 5, 5)), 'Neck': w2(T, (4, 0, 0), (-4, 0, 0)), 'Head': w2(T, (10, 0, 0), (16, 0, 0)), 'Jaw': w2(T, (6, 0, 0), (12, 0, 0)), 'Tail': w(T, (0, 0, 16), (0, 0, -16)), 'Tail2': w(T, (0, 0, -10), (0, 0, 14)), 'Coat': w2(T, (0, 0, 0), (-4, 0, 0)), 'CoatL': w(T, (0, 6, 0), (0, -6, 0)), 'CoatR': w(T, (0, 6, 0), (0, -6, 0)), 'Medals': w2(T, (-6, 0, 3), (8, 0, -3))}, w2(T, (0, 0, -.03), (0, 0, .02)), 'Walking')
T = .56; cyc(T, (0, .12, .5, .62), -48, 44, 70, {'Hips': [(0, (12, 0, 0)), (T / 2, (-14, 0, 0)), (T, (12, 0, 0))], 'Spine': [(0, (-10, 0, 0)), (T / 2, (14, 0, 0)), (T, (-10, 0, 0))], 'Neck': w(T, (10, 0, 0), (20, 0, 0)), 'Head': w(T, (-8, 0, 0), (-16, 0, 0)), 'Jaw': w(T, (26, 0, 0), (34, 0, 0)), 'Tail': w(T, (24, 0, 0), (40, 0, 0)), 'Coat': w(T, (-10, 0, 0), (-22, 0, 0)), 'Medals': w(T, (-30, 0, 0), (20, 0, 0))}, w(T, (0, 0, -.08), (0, 0, .14)), 'Charge')
# pounce: sinks back on its haunches, then slams both hands down at 1.8
two = lambda a, b: {'L' + a: b, 'R' + a: b}
clip('Slam', 2.6, {'Hips': [(0, (0, 0, 0)), (1.5, (-26, 0, 0)), (1.8, (14, 0, 0)), (2.6, (0, 0, 0))], 'Chest': [(0, (0, 0, 0)), (1.5, (-16, 0, 0)), (1.8, (14, 0, 0)), (2.6, (0, 0, 0))], 'Neck': [(0, (0, 0, 0)), (1.5, (24, 0, 0)), (1.8, (18, 0, 0)), (2.6, (0, 0, 0))], 'Jaw': [(0, (4, 0, 0)), (1.4, (34, 0, 0)), (1.8, (0, 0, 0)), (2.6, (4, 0, 0))],
  **two('FArm', [(0, (0, 0, 0)), (1.5, (-66, 0, 0)), (1.8, (-14, 0, 0)), (2.6, (0, 0, 0))]), **two('FLow', [(0, (0, 0, 0)), (1.5, (58, 0, 0)), (1.8, (0, 0, 0)), (2.6, (0, 0, 0))]), **two('BLeg', [(0, (0, 0, 0)), (1.5, (10, 0, 0)), (1.8, (-10, 0, 0)), (2.6, (0, 0, 0))]), 'Coat': [(0, (0, 0, 0)), (1.5, (8, 0, 0)), (1.8, (-30, 0, 0)), (2.6, (0, 0, 0))], 'Tail': [(0, (0, 0, 0)), (1.5, (30, 0, 0)), (2.6, (0, 0, 0))], 'Medals': [(0, (0, 0, 0)), (1.5, (-36, 0, 0)), (1.8, (24, 0, 0)), (2.6, (0, 0, 0))]},
  [(0, (0, 0, 0)), (1.5, (0, .22, -.12)), (1.8, (0, -.2, -.1)), (2.6, (0, 0, 0))])
# howl: rears up, throat to the sky, medals ringing
clip('Roar', 3.4, {'Hips': [(0, (0, 0, 0)), (.8, (-20, 0, 0)), (2.8, (-20, 0, 0)), (3.4, (0, 0, 0))], 'Chest': [(0, (0, 0, 0)), (.8, (-12, 0, 0)), (2.8, (-12, 0, 0)), (3.4, (0, 0, 0))], 'Neck': [(0, (0, 0, 0)), (.4, (24, 0, 0)), (.9, (-34, 0, 0)), (2.8, (-34, 0, 0)), (3.4, (0, 0, 0))], 'Head': [(0, (0, 0, 0)), (.9, (-24, 0, 0)), (1.5, (-24, 0, 10)), (2.1, (-24, 0, -10)), (2.8, (-24, 0, 0)), (3.4, (0, 0, 0))], 'Jaw': [(0, (4, 0, 0)), (.9, (38, 0, 0)), (2.8, (34, 0, 0)), (3.4, (4, 0, 0))],
  **two('FArm', [(0, (0, 0, 0)), (.8, (26, 0, 0)), (2.8, (26, 0, 0)), (3.4, (0, 0, 0))]), 'Medals': [(i * .17, ((26, 0, 8) if i % 2 else (-20, 0, -8))) for i in range(21)], 'Tail': [(0, (0, 0, 0)), (.9, (34, 0, 0)), (3.4, (0, 0, 0))]}, [(0, (0, 0, 0)), (.8, (0, .1, -.04)), (2.8, (0, .1, -.04)), (3.4, (0, 0, 0))])
clip('Cast', 2.2, {'Chest': [(0, (0, 0, 0)), (.5, (0, 14, 0)), (.8, (0, -14, 0)), (1.1, (0, 14, 0)), (1.4, (0, -14, 0)), (1.7, (0, 10, 0)), (2.2, (0, 0, 0))], 'Neck': [(0, (0, 0, 0)), (.5, (16, 0, 22)), (.8, (16, 0, -22)), (1.1, (16, 0, 22)), (1.4, (16, 0, -22)), (2.2, (0, 0, 0))], 'Jaw': [(0, (4, 0, 0)), (.6, (28, 0, 0)), (1.5, (28, 0, 0)), (2.2, (4, 0, 0))], 'Medals': [(i * .137, ((30, 0, 14) if i % 2 else (-24, 0, -14))) for i in range(17)], 'Coat': [(0, (0, 0, 0)), (.6, (-8, 8, 0)), (1.1, (-8, -8, 0)), (2.2, (0, 0, 0))]})
# goes down on its elbows and lays its head on its hands
z0 = (0, 0, 0)
clip('Kneel', 1.6, {'Hips': [(0, z0), (1.2, (17, 0, 0)), (1.6, (17, 0, 0))], 'Neck': [(0, z0), (1.2, (20, 0, 0)), (1.6, (24, 0, 0))], 'Head': [(0, z0), (1.2, (8, 0, 10)), (1.6, (10, 0, 14))], 'Jaw': [(0, (4, 0, 0)), (1.6, (3, 0, 0))],
  **two('FArm', [(0, z0), (1.2, (-18, 0, 0)), (1.6, (-18, 0, 0))]), **two('FLow', [(0, z0), (1.2, (-62, 0, 0)), (1.6, (-62, 0, 0))]), **two('FHand', [(0, z0), (1.2, (62, 0, 0)), (1.6, (62, 0, 0))]), **two('BLeg', [(0, z0), (1.6, (-28, 0, 0))]), **two('BLow', [(0, z0), (1.6, (22, 0, 0))]), 'Tail': [(0, z0), (1.6, (-22, 0, 0))]}, [(0, z0), (1.2, (0, 0, -.42)), (1.6, (0, 0, -.44))])
finish(tris=14500, tex=768)
