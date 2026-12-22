import sys; sys.path.insert(0, r'tools/blender/z6')
from common import *
start('z6bearer', zone=6); M = mats()
RG = rig_human('bellringer', 1.95); J = {n: joint(n) for n in RG.names}
BK = mat('black', (.15, .14, .165), (.055, .048, .055), scale=4, bump=.6, bumpscale=22, metal=True, edge=.75, dirt=.8, dirtcolor=(.06, .02, .012))
ASH = mat('ash', (.5, .45, .38), (.2, .17, .15), scale=4, bump=.45, bumpscale=60, edge=.35, dirt=.7); OCH = mat('ochre', (.42, .24, .05), (.14, .08, .03), scale=4, bump=.45, bumpscale=60, edge=.35, dirt=.7)
bone_add('Fan', 'Spine2', (0, .3, 1.35)); bone_add('FlagL', 'Fan', (.55, .4, 2.5)); bone_add('FlagR', 'Fan', (-.55, .4, 2.5)); bone_add('FlagC', 'Fan', (0, .42, 2.75))
# legs like pillars
for n, s in (('Left', 1), ('Right', -1)):
    a, b, c, t = J[n + 'UpLeg'], J[n + 'Leg'], J[n + 'Foot'], J[n + 'ToeBase']
    leg = fuse([tube('leg', [a + V((0, 0, .06)), b, c + V((0, 0, -.02))], [.24, .175, .14], M.cloth), ball('k', .185, b, M.cloth)], .03); sculpt(leg, .03, 4, 'ridged', stretch=(1, 1, 2)); bind(leg, [n + 'UpLeg', n + 'Leg'])
    for k in range(3): bind(shell('gr', b.lerp(c, .12 + k * .3) + V((0, -.045, 0)), (.2 - k * .012, .19, .15), BK, .025, -.55, (-4, 0, 0), seed=k), n + 'Leg')
    kn = shell('kn', b + V((0, -.1, .03)), (.18, .13, .19), M.rust, .025, keep=lambda c: c.y < .3); bind(kn, n + 'Leg'); bind(ray('kr', b + V((0, -.2, .03)), (s * .1, -.5, 1), (0, .2, 0), .02, .24, .05, BK), n + 'Leg')
    ft = blob('ft', [((c.x, c.y, .1), (.17, .19, .14)), (((c.x + t.x) / 2, (c.y + t.y) / 2 - .02, .08), (.16, .2, .1)), ((t.x, t.y - .08, .06), (.15, .16, .075))], BK, .025); sculpt(ft, .018, 7, 'cells'); bind(ft, [n + 'Foot', n + 'ToeBase'])
# furnace belly
core = blob('core', [((0, .02, .98), (.38, .32, .24)), ((0, -.02, 1.2), (.46, .4, .28)), ((0, .04, 1.45), (.5, .36, .25)), ((0, .08, 1.62), (.36, .26, .16))], M.cloth, .035); bind(core, ['Hips', 'Spine', 'Spine2'])
pl = shell('chest', (0, -.0, 1.38), (.52, .45, .38), BK, .03, seed=4, dents=.03, keep=lambda c: c.z < .8 and c.z > -.75); bind(pl, ['Spine1', 'Spine2'])
grate = shell('grate', (0, -.1, 1.1), (.34, .39, .27), M.ember, .02, keep=lambda c: c.y < -.35); bind(grate, 'Spine')
for k in range(7): x = -.27 + k * .09; q = .1 * (1 - (x / .3) ** 2); bind(tube('bar', [(x * 1.02, -.36 - q, 1.3), (x * 1.12, -.42 - q, 1.1), (x, -.35 - q, .92)], .026, BK, 8, 4), 'Spine')
for z, r in ((1.31, .43), (.9, .4)): t = torus('gb', r, .045, (0, 0, z), M.brass, (0, 0, 0), 44, 8); shape(t, lambda c: V((c.x, c.y * 1.03 - .01, c.z))); bind(t, 'Spine')
sf = shell('sun', (0, -.42, 1.5), (.16, .08, .16), M.brass, .02, keep=lambda c: c.y < .1); bind(sf, 'Spine2')
for k in range(12): t = TAU * k / 12; bind(ray('sr', (0, -.42, 1.5), (math.sin(t), 0, math.cos(t)), (0, .35, 0), .14, .17, .034, M.brass, None, snap=k == 7), 'Spine2')
for s in (1, -1): bind(ball('se', (.028, .02, .02), (s * .055, -.495, 1.53), M.eye, 2), 'Spine2')
# skirt of torn colors taken from both armies
for k in range(11):
    a = TAU * k / 11 + .28; r = .4; mt = (M.red, ASH, M.red, OCH, M.cloth)[k % 5]; L = random.uniform(.55, .8); s_ = random.random() * 9
    def fn(u, v, a=a, L=L, s_=s_):
        if v > rag(u, v, s_, .4): return None
        b = a + (u - .5) * .75; q = r + .03 * (k % 2) + v * .2 + .03 * math.sin(u * 9 + v * 4 + s_) * v; return V((math.sin(b) * q, -math.cos(b) * q * .9, 1.0 - v * L))
    o = sheet('tas', fn, 12, 22, mt, .022); bind(o, ['Hips', 'LeftUpLeg', 'RightUpLeg'], 2)
bl = torus('belt', .42, .06, (0, 0, .97), M.leather, (3, 4, 0), 44, 8); shape(bl, lambda c: V((c.x, c.y * .92, c.z))); bind(bl, 'Hips')
bind(chain('ch', [(-.4, -.16, .98), (-.2, -.42, .82), (.12, -.44, .8), (.38, -.2, .98)], M.iron, .085, .02), 'Hips')
# shoulders and arms
for n, s in (('Left', 1), ('Right', -1)):
    a, b, c = J[n + 'Arm'], J[n + 'ForeArm'], J[n + 'Hand']; d = (c - b).normalized()
    arm = fuse([tube('arm', [a + V((-s * .1, 0, .02)), a.lerp(b, .5), b, c], [.2, .17, .15, .11], M.cloth), ball('el', .155, b, M.cloth)], .03); sculpt(arm, .03, 5, 'ridged'); bind(arm, ['Spine2', n + 'Arm', n + 'ForeArm'])
    for k in range(4): bind(shell('paul', a + V((s * (.0 + k * .075), 0, .1 - k * .1)), (.3 - k * .03, .31 - k * .025, .22), BK if k % 2 == 0 else M.rust, .028, 0, (0, s * (18 + k * 14), 0), seed=k + 2 * s, dents=.025), n + 'Arm')
    for q in (-.16, .02, .2): bind(ray('spk', a + V((s * .02, q, .2)), (s * .55, q * .6, 1), (0, .2, 0), .06, .3, .055, BK, M.hot, snap=(q == .2 and s > 0)), n + 'Arm')
    m0 = b.lerp(c, .55); fa = shell('va', m0, (.16, .16, .25), BK, .025, keep=lambda c: abs(c.z) < .8); fa.data.transform(Matrix.Translation(m0) @ V((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4() @ Matrix.Translation(-m0)); bind(fa, n + 'ForeArm')
    h = [ball('p', (.115, .105, .125), c + d * .09, BK, 3)] + [tube('f', [c + d * .14 + V((s * (.05 - i * .035), -.05, 0)), c + d * .25 + V((s * (.055 - i * .04), -.085, 0)), c + d * .27 + V((s * (.0 - i * .02), -.16, .02))], [.045, .04, .03], BK, 8, 3) for i in range(4)]
    hd = fuse(h, .018, smooth=3); sculpt(hd, .01, 10, 'cells'); bind(hd, n + 'Hand')
# the helm has sunk between the shoulders and melted shut
nk = J['Neck']; hz = V((nk.x, nk.y - .16, nk.z + .06))
hm = blob('helm', [(hz, (.2, .23, .24)), (hz + V((0, -.1, -.1)), (.15, .16, .15)), (hz + V((0, .1, -.12)), (.24, .2, .12))], BK, .014); sculpt(hm, .02, 6, 'cells'); bind(hm, ['Neck', 'Head'])
br = tube('brow', [hz + V(p) for p in ((-.21, -.06, .07), (-.12, -.215, .055), (0, -.29, -.01), (.12, -.215, .055), (.21, -.06, .07))], [.03, .042, .05, .042, .03], M.brass, 8, 6); bind(br, 'Head')
for s in (1, -1): dent(hm, hz + V((s * .078, -.235, -.02)), .065, .06); bind(blob('eye', [(hz + V((s * .078, -.212, -.015)), (.05, .035, .03))], M.eye, .009, 2), 'Head')
for k, (x, L) in enumerate(((-.09, .2), (0, .3), (.08, .16))): bind(tube('run', [hz + V((x, -.24, -.06)), hz + V((x * 1.1, -.28, -.06 - L * .5)), hz + V((x * 1.3, -.29, -.06 - L))], [.02, .028, .012], M.hot, 8, 4), 'Head')
col = lathe('gorget', [(1.5, .4), (1.62, .36), (1.74, .33), (1.84, .37)], M.rust, 48, None, thick=.035); shape(col, lambda c: V((c.x, c.y * .85 + .02, c.z + max(0, c.y) * .5))); sculpt(col, .02, 5); bind(col, 'Spine2')
# seven captured standards driven into his back, spread like a tail of colors
F = [(-1.12, 1.25, M.cloth), (-.78, 1.6, ASH), (-.4, 1.85, M.redhi), (.02, 2.1, M.redhi), (.42, 1.8, OCH), (.8, 1.62, M.redhi), (1.14, 1.2, ASH)]
for k, (a, L, mt) in enumerate(F):
    d = V((math.sin(a), .16, math.cos(a))); p0 = V((d.x * .15, .28, 1.3)); p1 = p0 + d * L; bn = 'FlagC' if abs(a) < .5 else 'FlagL' if a > 0 else 'FlagR'
    bind(tube('pole', [p0, p0.lerp(p1, .5) + V((0, .03, 0)), p1 + d * .16], [.045, .04, .03], M.wood, 9, 5), 'Fan'); W = .62 if k != 3 else .95; H = .85 if k != 3 else 1.25
    bind(tube('cb', [p1 - V((W * .52, 0, .02)), p1, p1 + V((W * .52, 0, -.02))], .026, M.woodx, 8, 3), 'Fan')
    f = flag('fl', p1 + V((0, .02, 0)), W, H, mt, 20 + k, 54 if mt is M.redhi else 26, 70 if mt is M.redhi else 36, .03, (math.sin(a) * .16, .2, 0), .42, 3, sunplain(0, -H * .37, W * .42) if mt is M.redhi else None, M.bone, M.ember if k in (1, 3, 4) else None); bind(f, ['Fan', bn], 2.5)
    if k % 2: bind(ball('tp', .06, p1 + d * .2, M.brass, 3), 'Fan')
    else: b = blade('bl', .26, .05, M.iron, .018, .8); b.data.transform(Matrix.Translation(p1 + d * .14) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()); bind(b, 'Fan')
bk = blob('packs', [((0, .3, 1.25), (.3, .14, .2)), ((-.16, .32, 1.45), .13), ((.17, .32, 1.42), .14)], M.leather, .03); sculpt(bk, .02, 6); bind(bk, 'Spine2')
for n in ('Walking', 'Cast', 'Slam', 'Charge', 'Roar', 'Kneel'):
    w = 1 if n == 'Walking' else 1.6; g = [(0, (3, 0, 0)), (.25, (3 + 5 * w, 2, 0)), (.5, (3, 0, 0)), (.75, (3 + 5 * w, -2, 0)), (1, (3, 0, 0))]
    f = lambda q: [(0, (4, 0, 3 * q)), (.25, (16 * w, 0, -3 * q)), (.5, (4, 0, 3 * q)), (.75, (16 * w, 0, -3 * q)), (1, (4, 0, 3 * q))]
    if n == 'Kneel': g = [(0, (3, 0, 0)), (.5, (24, 0, 0)), (1, (24, 0, 0))]
    clip_add(n, {'Fan': g, 'FlagL': f(1), 'FlagR': f(-1), 'FlagC': f(.6)})
finish(tris=14000, tex=768)
