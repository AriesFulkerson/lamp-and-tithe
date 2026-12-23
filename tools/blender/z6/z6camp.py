"""The camp of the endless watch: tent, watch post, cook fire and the two armies' way banners.
  blender.exe -b -P tools/blender/z6/z6camp.py -- z6tent|z6post|z6cook|z6flagr|z6flaga [draft]"""
import sys; sys.path.insert(0, r'tools/blender/z6')
from common import *
which = [a for a in sys.argv[sys.argv.index('--') + 1:] if a != 'draft'][0]
start(which, zone=6); M = mats(); R = random.Random(9)
M.sail = mat('sail', (.42, .33, .25), (.26, .19, .145), scale=4, bump=.5, bumpscale=55, edge=.4, dirt=.7, low=(.1, .06, .045), lowto=(.05, .7))
M.ash = mat('ash', (.3, .34, .4), (.12, .14, .18), scale=4, bump=.45, bumpscale=60, edge=.4, dirt=.65)
M.dark = mat('dark', (.035, .018, .018), (.02, .012, .012), bump=.1)

if which == 'z6tent':                  # a round field tent, slept in for four hundred years. the door is in front
    def fn(r, z, a, s):
        w = math.sin(a * 8); k = max(0, s)
        return r * (1 + .035 * w * math.sin(k * pi)) - .05 * math.sin(k * pi) * (1 - abs(w)), z - .05 * math.sin(k * pi) * (1 - abs(w))
    c = lathe('sail', [(2.02, .05), (1.75, .2), (1.35, .48), (.98, .78), (.72, 1.02), (.4, 1.1), (.03, 1.17)], M.sail, 96, fn, gap=.62, thick=.03); sculpt(c, .025, 5, 'ridged', stretch=(1, 1, .4))
    paint(c, M.redhi, lambda q, n: .7 < q.z < .8 + .03 * math.sin(math.atan2(q.y, q.x) * 9) or (q.z < 1.6 and int((math.atan2(q.y, q.x) + pi) * 8 / TAU) in (0, 5) and q.z > .82))
    lathe('in', [(1.7, .1), (.9, .7), (.02, 1.0)], M.dark, 40)
    for s in (1, -1):                  # door flaps, thrown back
        def f(u, v, s=s): t = .16 + .1 * u; z = 1.42 * (1 - v) + .03; r = .3 + (1.42 - z) * .62; a = s * (.32 + .34 * u); return V((math.sin(a) * (r + .06 + .07 * u * v), -math.cos(a) * (r + .06 + .07 * u * v), z))
        sheet('flap', f, 10, 16, M.sail, .025)
    p = tube('pole', [(0, 0, 0), (0, 0, 1.4), (.02, 0, 2.42)], [.05, .05, .035], M.wood, 9, 4); ball('k', .06, (.02, 0, 2.44), M.brass, 2)
    flag('pen', (.2, .02, 2.38), .34, .34, M.redhi, 3, 16, 14, .01, (.2, .05, 0), .6, 0)
    for k in range(9):
        a = -pi / 2 + .5 + (TAU - 1.0) * k / 8; d = V((math.cos(a), math.sin(a), 0)); tube('rope', [d * 1.03 + V((0, 0, .74)), d * 1.24 + V((0, 0, .36)), d * 1.45 + V((0, 0, .03))], .013, M.leather, 5, 3)
        q = tube('peg', [d * 1.5 + V((0, 0, .16)), d * 1.42 + V((0, 0, -.05))], [.035, .02], M.wood, 6, 2)
    for k in range(10): a = R.uniform(-pi / 2 + .7, pi * 1.5 - .7); rock('m', R.uniform(.08, .16), (math.cos(a) * 1.17, math.sin(a) * 1.17, 0), M.mud, k)
    sd = shell('sh', (0, 0, 0), (.3, .08, .3), M.redhi, .03, keep=lambda q: q.y < -.05, dents=.02, seed=3); place(sd, (.86, -.86, .32), (-22, 0, 42)); b = ball('bs', (.06, .05, .06), (.92, -.95, .34), M.brass, 2)
    finish(tris=2400, tex=512)
elif which == 'z6post':                # a watch post on four legs, with a fire basket at the top
    T_ = 2.55
    for x in (-1, 1):
        for y in (-1, 1): s = tube('leg', [(x * .72, y * .66, -.05), (x * .6, y * .56, 1.3), (x * .5, y * .46, 3.35)], [.1, .09, .07], M.wood, 10, 5); sculpt(s, .02, 6)
    for z in (.75, 1.65):
        k = .72 - z * .075
        for y in (-1, 1): tube('br', [(-k - .1, y * k * .92, z), (k + .1, y * k * .92, z + R.uniform(-.06, .06))], .045, M.woodx, 7, 2)
        for x in (-1, 1): tube('br', [(x * k, -k, z + .08), (x * k, k, z + .04)], .045, M.wood, 7, 2)
    for s in (1, -1): tube('x', [(-.68 * s, -.62, .15), (.62 * s, -.52, 1.6)], .04, M.wood, 7, 2)
    for k in range(7): box('bd', (.21, 1.42 + R.uniform(-.1, .1), .06), (-.66 + k * .22, R.uniform(-.03, .03), T_ + R.uniform(-.015, .015)), M.wood, .012)
    for k in range(17):                # a breastwork of stakes and shields
        a = TAU * k / 17; x, y = math.cos(a) * .74, math.sin(a) * .7
        if abs(a - pi / 2) < .3: continue
        tube('st', [(x, y, T_ - .1), (x * 1.04, y * 1.04, T_ + .5), (x * 1.07, y * 1.07, T_ + .72 + R.uniform(-.08, .08))], [.062, .058, .01], M.wood, 7, 3)
    for a, mt, sd in ((-pi / 2, M.redhi, 1), (-.35, M.cloth, 2), (pi + .35, M.redhi, 3)):
        o = shell('sh', (0, 0, 0), (.3, .08, .3), mt, .03, keep=lambda c: c.y < -.05, dents=.03, seed=sd); place(o, (math.cos(a) * .8, math.sin(a) * .78, T_ + .27), (-6, 0, math.degrees(a) + 90)); ball('bs', .055, (math.cos(a) * .9, math.sin(a) * .88, T_ + .27), M.brass, 2)
    tube('mast', [(0, .1, T_), (0, .1, 3.75)], .05, M.wood, 8, 3); lathe('bask', [(3.62, .08), (3.72, .24), (4.0, .34)], M.iron, 20, thick=.03)
    for k in range(8): a = TAU * k / 8; tube('rb', [(math.cos(a) * .1, .1 + math.sin(a) * .1, 3.62), (math.cos(a) * .3, .1 + math.sin(a) * .3, 3.85), (math.cos(a) * .37, .1 + math.sin(a) * .37, 4.12)], .02, M.iron, 5, 4)
    for o in PARTS[-9:-8]: place(o, (0, .1, 0))
    for k in range(6): rock('co', .13, (R.uniform(-.16, .16), .1 + R.uniform(-.16, .16), 3.95), M.ember if k % 2 else M.rust, k)
    for s in (-.17, .17): tube('ld', [(s, 1.02, 0), (s, .72, T_ + .35)], .035, M.wood, 6, 3)
    for k in range(7): z = .25 + k * .36; tube('rg', [(-.2, 1.0 - z * .115, z), (.2, 1.0 - z * .115, z)], .026, M.woodx, 6, 2)
    flag('fl', (0, -.6, T_ - .08), .8, 1.25, M.redhi, 5, 34, 44, .04, (.05, -.05, 0), .36, 4, sunplain(0, -.48, .34, 8), M.bone)
    for k in range(10): a = R.uniform(0, TAU); rock('m', R.uniform(.12, .22), (math.cos(a) * .8, math.sin(a) * .75, 0), M.mud, k)
    finish(tris=3400, tex=640)
elif which == 'z6cook':                # a pot over a fire that nobody lets go out
    for k in range(11): a = TAU * k / 11; rock('st', R.uniform(.13, .19), (math.cos(a) * .58, math.sin(a) * .58, .05), M.mud, k)
    for k in range(6): a = TAU * k / 6 + .3; tube('lg', [(math.cos(a) * .5, math.sin(a) * .5, .07), (math.cos(a) * .05, math.sin(a) * .05, .24)], [.07, .05], M.wood, 8, 3)
    for k in range(8): rock('co', R.uniform(.07, .12), (R.uniform(-.28, .28), R.uniform(-.28, .28), .08), M.ember, k)
    for k in range(3): a = TAU * k / 3 + pi / 2; tube('tr', [(math.cos(a) * .78, math.sin(a) * .78, 0), (math.cos(a) * -.06, math.sin(a) * -.06, 1.62)], [.04, .03], M.wood, 8, 3)
    for k in range(3): torus('l', .07, .02, (0, 0, 1.5 + k * .035), M.leather, (8 * k, 0, 0), 14, 6)
    chain('c', [(0, 0, 1.48), (0, 0, 1.0)], M.iron, .06, .014)
    p = lathe('pot', [(.42, .03), (.44, .2), (.56, .33), (.74, .34), (.86, .27), (.9, .31)], M.iron, 40, thick=.035); sculpt(p, .012, 8)
    torus('hd', .3, .018, (0, 0, .86), M.iron, (90, 0, 0), 26, 6); ball('stew', (.27, .27, .03), (0, 0, .8), M.rust, 3)
    tube('sp', [(.1, 0, .8), (.34, -.08, 1.12)], .022, M.wood, 6, 2)
    for x, y in ((.95, -.35), (-.9, -.45)): b = lathe('bw', [(0, .06), (.04, .12), (.12, .15)], M.wood, 20, thick=.02); place(b, (x, y, .02), (0, 6, 0))
    finish(tris=1800, tex=384)
else:                                  # a way banner: a spear with a cloth on it, planted by the road
    C = M.redhi if which == 'z6flagr' else M.ash
    p = tube('pole', [(0, 0, -.05), (.015, 0, 1.3), (-.01, 0, 2.5), (0, 0, 3.3)], [.055, .05, .045, .036], M.wood, 9, 5); b = blade('tip', .42, .075, M.iron, .025, .7); place(b, (0, 0, 3.26))
    torus('t', .055, .022, (0, 0, 3.26), M.brass, (0, 0, 0), 14, 6); tube('bar', [(-.52, -.03, 2.92), (0, -.05, 2.98), (.52, -.03, 2.92)], [.026, .034, .026], M.woodx, 8, 4)
    for k in range(4): torus('l', .06, .016, (0, -.02, 2.92 + k * .03), M.leather, (12 * k - 18, 0, 0), 12, 5)
    flag('fl', (0, -.06, 2.93), .92, 1.62, C, 6 if which == 'z6flagr' else 12, 44, 60, .04, (.1, -.12, 0), .34, 5, sunplain(0, -.55, .36, 8), M.bone)
    for k in range(6): a = TAU * k / 6; rock('st', R.uniform(.13, .22), (math.cos(a) * .2, math.sin(a) * .2, .03), M.mud, k)
    h = shell('hl', (.24, -.2, .13), (.13, .15, .15), M.iron, .02, -.3, (50, 20, 0), seed=4)
    finish(tris=1000, tex=384)
