import sys; sys.path.insert(0, r'tools/blender/z7')
from lib7 import *
start('z7first', 7)
rig_human('organist', height=4.6); J = joint
robe = mat('robe', (.13, .095, .17), (.05, .035, .08), scale=3, bump=.35, bumpscale=22, stretch=(1, 1, .25), low=(.33, .27, .25), lowto=(0, .9), edge=.5)
gold = mat('gold', (.72, .44, .12), (.36, .18, .05), scale=6, bump=.3, metal=True, edge=.8)
wax = mat('wax', (.86, .74, .55), (.62, .43, .27), scale=3.5, bump=.2, bumpscale=14, stretch=(1, 1, .3), edge=.25, dirt=.8, dirtcolor=(.2, .07, .04))
paper = mat('paper', (.80, .68, .47), (.52, .38, .22), scale=7, bump=.15, edge=.3, dirt=.7, dirtcolor=(.10, .05, .04))
ink = mat('ink', (.10, .03, .05), (.05, .02, .04), scale=14, bump=0)
iron = mat('iron', (.2, .18, .22), (.09, .08, .11), scale=8, bump=.4, metal=True)
pane = mat('pane', (.12, .14, .2), (.05, .05, .09), bump=0)
eye = glow('eye', (1, .8, .45), 1.5); fr, fb, fy = glow('fr', RED, 1.4), glow('fb', BLU, 1.3), glow('fy', YEL, 1.4)

# --- robe: long, heavy, open at the front over a second darker layer
hem = lathe('robe', [(3.0, .30), (2.75, .36), (2.3, .47), (1.5, .72), (.7, .95), (.22, 1.12), (.03, 1.2)], robe, 96, folds(.055, 13, .09, 4), thick=.05)
sculpt(hem, .02, 3); bind(hem, ['Hips', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'], 2.)
trim = lathe('trim', [(.34, 1.10), (.26, 1.15), (.17, 1.19)], gold, 96, folds(.055, 13, 0, 4, -4), thick=.05); bind(trim, ['LeftLeg', 'RightLeg'], 2.)
drop(trim)
tor = fuse([blob('body', [((0, .1, 2.75), (.36, .3, .4)), ((0, .1, 3.2), (.40, .32, .42)), ((0, .11, 3.65), (.52, .36, .4)), ((.40, .13, 3.97), .29), ((-.40, .13, 3.97), .29), ((0, .12, 4.1), .22)], robe, .035)], .03)
bind(tor, ['Hips', 'Spine', 'Spine1', 'Spine2', 'LeftShoulder', 'RightShoulder'])
belt = lathe('belt', [(2.95, .40), (2.9, .43), (2.78, .42), (2.74, .38)], gold, 48, thick=.03); belt.data.transform(Matrix.Translation((0, .1, 0))); bind(belt, 'Hips')
# --- sleeves and hands
for s, n in ((1, 'Left'), (-1, 'Right')):
    a, e, h = J(n + 'Arm'), J(n + 'ForeArm'), J(n + 'Hand'); d = (h - e).normalized()
    up = tube('sl', [a + V((-.05 * s, 0, .05)), a.lerp(e, .5), e, e.lerp(h, .55)], [.24, .21, .22, .30], robe, 20, 8); sculpt(up, .02, 5, stretch=(1, 1, .4)); bind(up, [n + 'Arm', n + 'ForeArm'])
    cuff = lathe('cuff', [(0, .2), (-.18, .27), (-.42, .36), (-.62, .42)], robe, 40, folds(.05, 7, .1, 3 + s), thick=.035)
    cuff.data.transform(Matrix.Translation(e.lerp(h, .45)) @ (-d).to_track_quat('Z', 'Y').to_matrix().to_4x4()); bind(cuff, n + 'ForeArm')
    palm = [ball('hand', (.10, .07, .13), h + d * .08, wax, 3), tube('hand', [e.lerp(h, .6), h], [.075, .07], wax, 12)]
    for k in range(4): o = V((.0, (k - 1.5) * .055, 0)); q = h + d * .16 + o; palm.append(tube('hand', [h + d * .1 + o * .8, q + d * .1 + V((-.03 * s, 0, 0)), q + d * .22 + V((-.10 * s, 0, 0)), q + d * .28 + V((-.18 * s, 0, .02))], [.035, .032, .027, .014], wax, 8, 4))
    palm.append(tube('hand', [h + d * .04, h + d * .1 + V((-.03 * s, -.12, 0)), h + d * .22 + V((-.09 * s, -.15, 0))], [.036, .032, .016], wax, 8, 4))
    pm = fuse(palm, .014, smooth=3); bind(pm, n + 'Hand')
    pm2 = drips('dr', [tuple(h + d * .1 + V((0, y, 0))) for y in (-.06, .02, .07)], wax, (.1, .28), .02, 5 + s); bind(pm2, n + 'Hand')
# --- mantle of ledger pages: rows of sheets over the shoulders and down the back
sp = []
for row, (z, rx, ry) in enumerate(((4.12, .30, .27), (3.98, .50, .36), (3.78, .66, .44), (3.52, .72, .50), (3.24, .74, .54))):
    n = 12 + row * 2
    for k in range(n):
        a = TAU * (k + .5 * (row % 2)) / n; fx = math.sin(a); fy_ = -math.cos(a)
        if fy_ < -.55 and row > 0: continue                       # open at the chest
        sp.append(((fx * rx, .12 + fy_ * ry, z), (fx, fy_, .55), (fx * .55, fy_ * .5, -1)))
mant = pages('mantle', sp, paper, (.30, .42), .12, 3); bind(mant, ['Spine1', 'Spine2', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm'], 3)
tail = []
for row in range(6):
    w = .62 + row * .1
    for k in range(6):
        u = (k + .5 * (row % 2)) / 5.5 - .5; tail.append(((u * w * 2, .52 + row * .085 - abs(u) * .35, 3.0 - row * .42), (u * .6, 1, .25), (u * .3, .22, -1)))
tl = pages('tail', tail, paper, (.36, .56), .10, 8); bind(tl, ['Spine', 'Hips', 'LeftUpLeg', 'RightUpLeg'], 2)
for o in (mant, tl):                                              # rows of writing, and a few red debts
    pass
# two long scrolls of accounts hanging down the front
for x, z0, z1, sd in ((.17, 3.9, 1.2, 1), (-.19, 3.85, 1.7, 2)):
    vs = []; fs = []; n = 26
    for sde in (0, 1):
        for i in range(n):
            t = i / (n - 1); z = z0 + (z1 - z0) * t; y = -.30 - .30 * t - (.10 * math.sin(t * 9 + sd) * t) + .12 * max(0, 1 - t * 8)
            for u in (-.5, 0, .5): vs.append((x + x * .6 * t + u * .25, y - .02 * sde - .02 * (1 - abs(u) * 2), z))
        b = sde * n * 3
        for i in range(n - 1):
            for k in range(2): q = (b + i * 3 + k, b + i * 3 + k + 1, b + i * 3 + k + 4, b + i * 3 + k + 3); fs.append(q)
    b = n * 3
    for i in range(n - 1): fs += [(i * 3, i * 3 + 3, b + i * 3 + 3, b + i * 3), (i * 3 + 2, i * 3 + 5, b + i * 3 + 5, b + i * 3 + 2)]
    fs += [((n - 1) * 3, (n - 1) * 3 + 1, b + (n - 1) * 3 + 1, b + (n - 1) * 3), ((n - 1) * 3 + 1, (n - 1) * 3 + 2, b + (n - 1) * 3 + 2, b + (n - 1) * 3 + 1)]
    sc = from_data('scroll', vs, fs, paper); modify(sc, 'SUBSURF', levels=2, render_levels=2)
    paint(sc, ink, lambda c, n: n.y < -.2 and (c.z * 11) % 1 < .28 and mnoise.noise(V((c.x * 14, 0, math.floor(c.z * 11) * 3.1))) > -.22 and abs(c.x - x - x * .6 * (z0 - c.z) / (z0 - z1)) < .095)
    bind(sc, ['Spine2', 'Spine1', 'Spine', 'Hips'], 3)
# --- head: a burnt-down candle with a man's face still in it
hz = J('Head').z
pr = lathe('head', [(hz - .32, .0), (hz - .30, .15), (hz - .16, .20), (hz - .02, .27), (hz + .20, .29), (hz + .42, .27), (hz + .52, .29), (hz + .555, .24), (hz + .52, .10), (hz + .50, .0)], wax, 56)
pr.data.transform(Matrix.Translation((0, .05, 0))); nose = tube('nose', [(0, -.20, hz + .26), (0, -.29, hz + .16), (0, -.31, hz + .07), (0, -.22, hz + .04)], [.05, .05, .06, .04], wax, 10, 5)
brow = tube('brow', [(-.22, -.14, hz + .24), (-.1, -.24, hz + .29), (0, -.235, hz + .25), (.1, -.24, hz + .29), (.22, -.14, hz + .24)], [.04, .055, .05, .055, .04], wax, 10, 6)
chk = [ball('c', (.07, .06, .09), (s * .15, -.17, hz + .03), wax, 3) for s in (1, -1)]
rim = drips('rim', [(math.sin(a) * .27, .05 - math.cos(a) * .27, hz + .5) for a in [k * TAU / 11 + .2 for k in range(11)]], wax, (.10, .42), .04, 3)
head = fuse([pr, nose, brow, rim] + chk, .016, 'head', 3)
for s in (1, -1): dent(head, (s * .105, -.245, hz + .165), .10, .12)
dent(head, (0, -.25, hz - .06), .09, .05); sculpt(head, .012, 7)
HK=[head]
ey = [ball('ey', (.046, .03, .05), (s * .10, -.175, hz + .165), eye, 3) for s in (1, -1)]; HK.append(join(ey))
BE = drips('beard', [(x, -.19 + abs(x) * .6, hz - .06 - abs(x) * .3) for x in (-.17, -.12, -.07, -.02, .03, .08, .13, .18)], wax, (.35, .85), .045, 9)
col = lathe('collar', [(3.94, .50), (4.08, .47), (4.22, .52), (4.32, .62)], gold, 56, lambda r, z, a, s: (r * (1 + .05 * math.sin(a * 12) * s), z + .10 * s * abs(math.sin(a * 6)) - .42 * s * max(0, math.cos(a))), thick=.025); col.data.transform(Matrix.Translation((0, .12, 0))); bind(col, 'Spine2')
for (x, y), m, sd in (((-.11, -.02), fr, 1), ((.11, -.02), fb, 2), ((0, .13), fy, 3)):
    w = tube('wick', [(x, y + .03, hz + .48), (x, y + .03, hz + .60)], .016, ink, 6, 2); HK.append(w)
    f = flame('fl', (x, y + .03, hz + .58), (.62 if sd == 3 else .5), .10, m, (x * .7, 0), sd); HK.append(f)
big = lambda c: V((c.x * 1.5, (c.y - .1) * 1.45 + .06, (c.z - hz + .3) * 1.42 + hz - .22))
for o in HK: shape(o, big); bind(o, 'Head')
shape(BE, lambda c: V((c.x * 1.5, (c.y - .1) * 1.45 + .06 - .10 * max(0, min(1, (hz - .1 - c.z) * 3)), (c.z - hz + .3) * 1.35 + hz - .2))); bind(BE, ['Head', 'Spine2'], 2)
# --- the broken sun behind him: three arcs that no longer meet
cz, cy, R = 4.72, .56, 1.2; hal = []
for k, m in enumerate((fr, fb, fy)):
    a0 = pi / 2 + k * TAU / 3 + .20; a1 = a0 + TAU / 3 - .40; off = V((math.cos((a0 + a1) / 2), 0, math.sin((a0 + a1) / 2))) * .09
    P = lambda a, r, y=0: V((math.cos(a) * r, cy + y, cz + math.sin(a) * r)) + off
    n = 9; ts = [a0 + (a1 - a0) * i / (n - 1) for i in range(n)]
    hal.append(tube('arc', [P(a, R) for a in ts], [.06] + [.10] * (n - 2) + [.06], gold, 12, 5, .7)); hal.append(tube('in', [P(a, R * .87) for a in ts], .035, gold, 8, 4))
    g = tube('gl', [P(a, R * .935, -.05) for a in ts], .05, m, 8, 4); bind(g, 'Spine2')
    for i in range(5):
        a = a0 + (a1 - a0) * (i + .5) / 5; L = .52 if i % 2 == 0 else .3
        hal.append(tube('ray', [P(a, R + .03), P(a + .03, R + L * .55), P(a - .02, R + L)], [.055, .035, .006], gold, 8, 4, .5))
strut = tube('st', [(0, .3, 3.8), (0, .5, 4.0), (0, .52, cz - R + .1)], .05, iron, 8); hal.append(strut)
bind(join(hal, 'halo'), 'Spine2')
# --- chains and lanterns of the ones he sent
for s, z, y in ((1, 2.75, -.28), (-1, 2.72, -.30), (1, 2.7, .42), (-1, 2.74, .40)):
    x = s * (.36 if y < 0 else .32); L = .5 if y < 0 else .35
    c = chain('ch', [(x, y, z), (x * 1.18, y * 1.15, z - L)], iron, .06, .013); l = dead_lantern('lan', (x * 1.2, y * 1.18, z - L), 1.05, iron, pane)
    bind(c, 'Hips'); bind(l, 'Hips')
# --- the first lamp-staff (turned upright by the game through its own bone)
hr = J('RightHand') + (J('RightHand') - J('RightForeArm')).normalized() * .14; bone_add('Staff', 'RightHand', hr)
x, y, z = hr; st = [tube('staff', [(x, y, z - 2.35), (x + .02, y, z - 1.2), (x - .02, y, z), (x + .015, y, z + 1.0), (x, y, z + 1.75)], [.035, .05, .045, .05, .06], mat('wood', (.22, .12, .09), (.10, .05, .05), scale=6, bump=.5, stretch=(1, 1, .15)), 12, 8)]
st += [lathe('cap', [(z + q, r) for q, r in ((1.6, .05), (1.66, .13), (1.74, .1), (1.82, .2), (1.86, .2))], gold, 20)]
st[1].data.transform(Matrix.Translation((x, y, 0)))
for k, m in enumerate((fr, fb, fy)):
    a = TAU * k / 3 + .5; dx, dy = math.cos(a), math.sin(a)
    st.append(tube('cage', [(x + dx * .17, y + dy * .17, z + 1.84), (x + dx * .36, y + dy * .36, z + 2.1), (x + dx * .30, y + dy * .30, z + 2.42), (x + dx * .06, y + dy * .06, z + 2.62)], [.03, .04, .035, .02], gold, 8, 6)); st.append(flame('sf', (x + dx * .1, y + dy * .1, z + 1.88), .42, .085, m, (0, 0), k + 4))
bind(join(st, 'staff'), 'Staff')
finish(tris=14000, tex=1024)
