"""Sun-Woven Mantle: a tall sunrise of blades on both shoulders, and a woven sun on his back whose three arms (red, blue, gold) wind down the whole cloak."""
import sys; sys.path[:0] = ['tools/blender', 'tools/blender/gear']
from z7lib import *
begin('sunmantle'); M = sunmats()
SUN = .78                                                           # height of the sun on his back
Z = [(0, 1.22), (.22, 1.08), (.45, .80), (.72, .45), (1, .13)]; RX = [(0, .34), (.22, .40), (.45, .47), (.72, .53), (1, .64)]; RY = [(0, .30), (.22, .325), (.45, .39), (.72, .47), (1, .63)]; A = [(0, 88), (.22, 72), (.45, 71), (.72, 84), (1, 98)]
def base(u, v):
    a = rad(lerpt(A, v)) * (u * 2 - 1); k = 1 + (.01 + .06 * v * v) * math.cos(a * 11 + .5 * math.sin(a * 3)); return a, V((math.sin(a) * lerpt(RX, v) * k, math.cos(a) * lerpt(RY, v) * k, lerpt(Z, v)))
def look(u, v):
    """(material, relief) of the weaving at this spot. 0 gold cloth 1 metal 2 red 3 blue 4 pale 5 shine 6 dark"""
    a, p = base(u, v); X = a * .44; Y = p.z - SUN; r = math.hypot(X, Y); th = math.atan2(Y, X) + pi
    if v > .955: return 1, .006
    if min(u, 1 - u) < .025: return 1, .006
    if v > .925: return 6, 0
    if r < .062: return 5, .010
    if r < .122: k = int((r - .062) / .02); return (2, 4, 3)[min(k, 2)], .004 * abs(math.sin((r - .062) / .02 * pi)) + .006
    if r < .145: return 1, .012
    q = th / TAU * 16; ln = .25 if int(q) % 2 else .33; w = .46 * (1 - (r - .145) / (ln - .145)); f = abs(q % 1 - .5)
    if r < ln and f < w: return 1, .008
    if r < ln + .03 and f < w + .12: return 6, 0
    s = (th / TAU * 6 + 2.1 * r) % 6; f = s % 1
    if r > .20 and f < .50: return ((2, 3, 4)[int(s) % 3], .004) if .05 < f < .45 else (6, 0)
    return 0, 0
def cloak(u, v):
    a, p = base(u, v); n = V((math.sin(a), math.cos(a), .15)); p += n * look(u, v)[1]
    if v > .86: q = (v - .86) / .14; ray = abs(math.cos(a * 7)) ** 1.2; p.z += q * (.12 - .19 * ray); p += n * q * .04
    p.z = max(p.z, .055); return p
c = sheet('cloak', cloak, 300, 190, [M['gold'], M['metal'], M['red'], M['blue'], M['pale'], M['shine'], M['line']], lambda u, v: look(u, v)[0], .022); wear(c, CLOAK)
# ---- the short upper cape, cut like rays
def cape(u, v):
    a = rad(148 - 30 * v) * (u * 2 - 1); c = math.cos(a); k = 1 + .03 * math.cos(a * 13); z = 1.455 - .40 * v ** 1.15 - (.10 * abs(math.cos(a * 6.5)) - .05) * max(0, (v - .72) / .28)
    return V((math.sin(a) * (.27 + .25 * v ** .95) * k, c * (.33 + (.115 if c > 0 else .03) * v ** 1.1) * k, z))
cp = sheet('cape', cape, 170, 34, [M['pale'], M['metal'], M['red'], M['gold'], M['blue']], lambda u, v: 1 if v > .92 else 2 if v > .84 else 0 if v > .8 else 4 if v > .72 else 3, .022); fit(cp, .018); wear(cp, CLOAK + ['LeftArm', 'RightArm'])
cl = braid('collar', [cape(u, 0) + V((0, 0, .005)) for u in [k / 16 for k in range(17)]], .017, .018, [M['red'], M['blue'], M['pale']], 13, 6, 4); fit(cl, .012); wear(cl, ['Spine2', 'Neck', 'LeftShoulder', 'RightShoulder'])
# ---- sunrise shoulders: three rows of blades around a wound spool
O = V((.33, .03, 1.32)); sh = []
for row, (n, Ln, w, el, m, ed, off) in enumerate(((7, .44, .062, 34, M['metal'], M['pale'], 0), (6, .42, .064, 15, M['red'], M['metal'], .012), (7, .36, .058, -3, M['blue'], M['metal'], .02))):
    for k in range(n):
        g = rad(-74 + 158 * k / (n - 1)); L = Ln * (1 - .28 * abs((k / (n - 1)) * 2 - 1.1) ** 1.5); d = V((math.cos(g) * math.cos(rad(el)), math.sin(g) * math.cos(rad(el)), math.sin(rad(el)))); b = O + d * .05 + V((off, 0, .02 - .028 * row))
        sh.append(leaf('bl', [b, b + d * L * .4, b + d * L * .75 + V((0, 0, .025)), b + d * L + V((0, 0, .075 if row == 0 else .04))], [w * .6, w, w * .72, .002], m, ed, camber=.45, ew=.17 if row == 0 else .10, thick=.014, nu=10, n=5, root=M['root']))
for k, (r, m) in enumerate(((.085, M['metal']), (.066, M['red']), (.048, M['blue']), (.030, M['pale']))): sh.append(torus('sp', r, .0135, (0, 0, .012 + .009 * k), m, (0, 0, 0), 26, 7)); sh[-1].data.transform(Matrix.Translation(O + V((.0, 0, .055))) @ V((.42, 0, 1)).to_track_quat('Z', 'Y').to_matrix().to_4x4())
bs = ball('hub', .032, (0, 0, .045), M['shine'], 2); bs.data.transform(Matrix.Translation(O + V((.0, 0, .055))) @ V((.42, 0, 1)).to_track_quat('Z', 'Y').to_matrix().to_4x4()); sh.append(bs); s = join(sh, 'sunrise'); both(s, 'LeftShoulder')
# ---- sun brooch and its cords
br = [torus('b', .045, .013, (0, 0, 0), M['metal'], (90, 0, 0), 22, 7), ball('b2', (.034, .018, .034), (0, 0, 0), M['shine'], 3)]
for k in range(10): d = V((math.sin(TAU * k / 10), 0, math.cos(TAU * k / 10))); br.append(leaf('bl', [d * .05, d * .075, d * (.115 if k % 2 == 0 else .09)], [.013, .013, .001], M['metal'], up=(0, -1, 0), camber=.8, thick=.012, nu=4, n=3))
br = join(br, 'brooch'); place(br, (0, -.29, 1.30), scale=1.25); fit(br, .004, 1); bind(br, 'Spine2')
# ---- a stole down each side of his front: one red, one blue
def stcls(u, v):
    if min(u, 1 - u) < .13 or v > .97: return 1
    if .80 < v < .84 or .88 < v < .92: return 2
    q = v * 11 % 1; return 2 if v < .78 and q < .3 and abs(u - .5) < .36 * (1 - abs(q / .15 - 1)) else 0
for s, m in ((-1, M['red']), (1, M['blue'])):
    def st(u, v): x = u * 2 - 1; return V((s * (.215 + .03 * v) + x * (.062 + .012 * v), -.27 - .06 * v * v, 1.34 - .86 * v - .06 * (1 - abs(x)) * max(0, (v - .9) / .1)))
    t = sheet('stole', st, 18, 90, [m, M['metal'], M['pale']], stcls, .02); fit(t, .02, 3); modify(t, 'SMOOTH', factor=.5, iterations=6); fit(t, .012, 1); wear(t, CLOAK)
# ---- loose glowing threads
r = random.Random(4); th = []
for k in range(13):
    a = rad(-78 + 156 * k / 12 + r.uniform(-4, 4)); d = V((math.sin(a), math.cos(a), 0)); s = V((d.y, -d.x, 0)); L = r.uniform(.16, .34) * (1.15 if d.y > .6 else .8); b = V((d.x * .60, d.y * .60, .14)); q = r.choice((-1, 1)) * .05
    th.append(leaf('th', [b - d * .03 + V((0, 0, .06)), b + d * L * .3 + s * q, b + d * L * .65 - s * q + V((0, 0, .0)), b + d * L + s * q * .6 + V((0, 0, .04))], [.014, .016, .014, .004], (M['gred'], M['gblue'], M['shine'])[k % 3], thick=.012, nu=3, n=5))
th = join(th, 'threads'); shape(th, lambda c: V((c.x, c.y, max(c.z, .06)))); wear(th, CLOAK)
finish_parts({'cloak': 640, 'cape': 360, 'collar': 200, 'sunrise': 1140, 'brooch': 160, 'stole': 160, 'threads': 300}, tex=512, q=64, cage=.02)
