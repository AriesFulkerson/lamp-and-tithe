import sys; sys.path.insert(0, r'tools/blender/z6')
from common import *
which = [a for a in sys.argv[sys.argv.index('--') + 1:] if a != 'draft'][0]
start(which, zone=6); M = mats(); R = random.Random(4)
if which == 'z6standard':              # the great standard, planted in a heap of its dead
    p = tube('pole', [(.04, 0, 0), (0, 0, 1.4), (.02, 0, 2.8), (0, 0, 4.1)], [.075, .07, .06, .045], M.wood, 12, 6); sculpt(p, .015, 9)
    for k in range(9): torus('lash', .08, .02, (.01, 0, .7 + k * .038), M.leather, (R.uniform(-9, 9), R.uniform(-9, 9), 0), 16, 6)
    tube('bar', [(-1.0, .02, 3.62), (0, 0, 3.72), (1.0, .02, 3.62)], [.045, .055, .045], M.woodx, 10, 5)
    for s in (1, -1): chain('c', [(s * .98, 0, 3.6), (s * 1.0, 0, 3.3), (s * .96, 0, 3.02)], M.iron, .09, .02); rock('w', .1, (s * .96, 0, 2.95), M.brass, s + 2)
    flag('flag', (0, .03, 3.62), 1.8, 2.35, M.redhi, 8, 70, 84, .06, (.12, .22, 0), .34, 7, sunmark(0, -.95, .72, 14), M.bone, M.ember, .02)
    torus('d', .2, .045, (0, 0, 4.2), M.brass, (90, 0, 0), 30, 8); ball('f', .13, (0, 0, 4.2), M.ember, 3)
    for k in range(11): t = TAU * k / 11; ray('r', (0, 0, 4.2), (math.sin(t), 0, math.cos(t)), (0, .12, 0), .19, .34, .046, M.brass, M.hot, snap=k in (4, 7))
    for k in range(9): a = k * TAU / 9; rock('st', R.uniform(.2, .34), (math.cos(a) * .38, math.sin(a) * .34, .08), M.mud, k)
    for k in range(5): a = k * TAU / 5 + .4; s = sword('sw', 1.0, M, .045, k); place(s, (0, 0, 0), (180 + R.uniform(-14, 14), R.uniform(-14, 14), R.uniform(0, 90))); place(s, (math.cos(a) * .4, math.sin(a) * .38, 1.12))
    finish(tris=3000, tex=576)
elif which == 'z6sword':
    s = sword('s', 1.5, M, .062, 5); place(s, (0, 0, 0), (180, 0, 0)); place(s, (0, 0, 1.25), (4, -7, 0))
    for k in range(5): rock('m', R.uniform(.05, .1), (R.uniform(-.1, .1), R.uniform(-.1, .1), .01), M.mud, k)
    f = flag('rag', (.02, -.02, .98), .2, .5, M.cloth, 2, 12, 18, 0, (.12, .05, 0), .5, 1)
    finish(tris=700, tex=256)
elif which == 'z6stakes':              # sharpened stakes lashed over a log, with what ran into them
    lg = tube('log', [(-1.25, 0, .5), (-.4, .03, .52), (.5, -.02, .5), (1.25, 0, .47)], [.11, .125, .12, .1], M.woodx, 12, 6); sculpt(lg, .03, 6)
    for k in range(7):
        x = -1.05 + k * .35; s = 1 if k % 2 else -1; L = R.uniform(.95, 1.15); t = R.uniform(-.12, .12)
        st = tube('st', [(x, -s * .62, -.04), (x + t * .4, 0, .52), (x + t, s * L * .72, .52 + L * .55)], [.075, .07, .06], M.wood, 9, 4, cap=False); sculpt(st, .015, 8)
        tip = tube('tip', [(x + t * .98, s * L * .7, .51 + L * .53), (x + t * 1.1, s * L * .8, .52 + L * .62), (x + t * 1.2, s * L * .92, .53 + L * .72)], [.06, .036, .004], M.bone, 9, 3)
        for q in range(2): torus('r', .13, .02, (x, 0, .51), M.leather, (R.uniform(20, 60) * s, 90, R.uniform(-10, 10)), 14, 6)
    h = shell('helm', (.4, -.5, .82), (.17, .19, .2), M.iron, .02, -.3, (40, 20, 0), seed=3); flag('fg', (-.55, .5, .95), .5, .7, M.redhi, 6, 20, 24, .04, (.1, .1, 0), .5, 2, edge=M.ember)
    for k in range(6): rock('m', R.uniform(.12, .22), (R.uniform(-1.1, 1.1), R.uniform(-.4, .4), 0), M.mud, k)
    finish(tris=2000, tex=384)
elif which == 'z6heap':                # a mound of shields, helmets and spears: what is left of a line
    m = blob('mound', [((0, 0, .1), (.95, .8, .4)), ((.35, .2, .3), (.5, .45, .3)), ((-.4, -.1, .25), (.45, .5, .28))], M.mud, .05); sculpt(m, .1, 3)
    def sh(x, y, z, rot, r, mt, seed):
        o = shell('shd', (0, 0, 0), (r, r * .28, r), mt, .035, keep=lambda c: c.y < -.05, dents=.03, seed=seed); paint(o, M.wood, lambda c, n: mnoise.noise(c * 4 + V((seed, 0, 0))) > .12)
        t = torus('rm', r * .97, .032, (0, -.02, 0), M.iron, (90, 0, 0), 28, 7); b = ball('bs', (.1, .07, .1), (0, -r * .27, 0), M.brass, 3)
        for q in (o, t, b): place(q, (x, y, z), rot)
    sh(-.35, -.55, .55, (-32, 0, 10), .5, M.redhi, 1); sh(.55, -.35, .5, (-20, 0, 38), .42, M.cloth, 2); sh(.1, .42, .75, (-60, 30, 160), .46, M.redhi, 3); sh(-.85, .1, .35, (-70, 0, -50), .4, M.rust, 4)
    for k in range(8):
        a = R.uniform(0, TAU); r = R.uniform(.1, .6); d = V((R.uniform(-.55, .55), R.uniform(-.45, .45), 1)).normalized(); L = R.uniform(1.0, 1.75); b = V((math.cos(a) * r, math.sin(a) * r, .1))
        tube('sp', [b, b + d * L * .5 + V((.02, 0, 0)), b + d * L], [.03, .032, .026], M.wood, 7, 3)
        if k % 3: h = blade('hd', .34, .055, M.iron, .02, .75); q = d.to_track_quat('Z', 'X'); h.data.transform(Matrix.Translation(b + d * (L - .03)) @ q.to_matrix().to_4x4())
    for k, (x, y, z) in enumerate(((-.05, -.62, .42), (.75, .2, .42), (-.55, .45, .5))):
        shell('hl', (x, y, z), (.17, .19, .2), M.iron, .02, -.35, (R.uniform(-60, 60), R.uniform(-60, 60), 0), seed=k)
        for q in (-50, 0, 50): t = math.radians(q); ray('r', (x, y, z + .02), (math.sin(t), -.2, math.cos(t)), (0, .3, 0), .15, .26, .034, M.brass, M.hot, snap=q == 50)
    for k in range(2): s = sword('sw', 1.1, M, .05, k); place(s, (0, 0, 0), (180, 0, 40 * k)); place(s, (.25 - k * .7, -.05 + k * .3, 1.25), (0, 14 - k * 30, 0))
    finish(tris=3600, tex=576)
elif which == 'z6helm':
    shell('h', (0, 0, .15), (.17, .2, .2), M.iron, .022, -.5, (62, 14, 0), seed=2)
    for q in (-60, -30, 0, 30, 60): t = math.radians(q); ray('r', (0, .06, .2), (math.sin(t), .5, math.cos(t)), (0, .3, 0), .14, .26, .032, M.brass, None, snap=q in (30,))
    DK = mat('dark', (.02, .012, .015), (.03, .02, .02), bump=.1)
    for s in (-1, 1): ball('ey', (.062, .04, .034), (s * .075, -.195, .17), DK, 2)
    tube('nose', [(0, -.17, .3), (0, -.24, .17), (0, -.22, .05)], [.02, .028, .018], M.brass, 8, 5); torus('brim', .19, .016, (0, .0, .1), M.rust, (-14, 0, 0), 26, 8)
    for k in range(4): rock('st', R.uniform(.05, .09), (R.uniform(-.2, .2), R.uniform(-.2, .2), 0), M.mud, k)
    finish(tris=800, tex=256)
elif which == 'z6horn':                # a war horn as long as a man, on crossed spears
    h = tube('horn', [(-.95, .0, .95), (-.5, 0, .93), (0, 0, .9), (.5, 0, 1.0), (.88, 0, 1.35)], [.045, .08, .13, .2, .33], M.bone, 24, 9, cap=False); modify(h, 'SOLIDIFY', thickness=.03, offset=1); sculpt(h, .012, 10, 'ridged', stretch=(2, 1, 1))
    for x, z, r, a in ((-.88, .95, .062, 90), (-.3, .915, .115, 90), (.3, .945, .18, 82)): torus('b', r, .028, (x, 0, z), M.brass, (0, a, 0), 24, 8)
    torus('lip', .335, .035, (.885, 0, 1.36), M.brass, (0, 48, 0), 34, 8); ball('mouth', (.035, .05, .05), (-.99, 0, .95), M.brass, 3); ball('in', (.18, .24, .14), (.66, 0, 1.14), M.hot, 3)
    for x in (-.45, .32):
        for s in (1, -1): p = tube('sp', [(x, s * .46, 0), (x, 0, .72), (x, -s * .33, 1.24)], [.035, .036, .03], M.wood, 8, 4); b = blade('bl', .3, .05, M.iron, .018, .75); place(b, (0, 0, 0), (s * 32, 0, 0)); place(b, (x, -s * .32, 1.2))
        for k in range(3): torus('l', .07, .018, (x, 0, .7 + k * .03), M.leather, (10 * k, 0, 0), 14, 6)
    flag('fg', (.32, -.02, .76), .46, .55, M.redhi, 4, 20, 22, .05, (0, -.1, 0), .5, 1, edge=None)
    for k in range(7): rock('m', R.uniform(.1, .2), (R.uniform(-.6, .5), R.uniform(-.45, .45), 0), M.mud, k)
    finish(tris=2200, tex=512)
elif which == 'z6pot':
    b = blob('pot', [((0, 0, .15), (.15, .15, .14)), ((0, 0, .27), (.08, .08, .06))], M.rust, .012); sculpt(b, .02, 6); paint(b, M.ember, lambda c, n: abs(mnoise.noise(c * 9)) < .06 and c.z < .26)
    torus('l', .085, .022, (0, 0, .3), M.leather, (0, 0, 0), 18, 6); ball('f', (.06, .06, .05), (0, 0, .31), M.eye, 2); finish(tris=400, tex=256)
elif which == 'z6wall':                # earthwork faced with stakes, sandbags and nailed-up shields. long side is x
    m = blob('bank', [((x, .1, .3), (.5, .5, .62)) for x in (-1.2, -.7, -.2, .3, .8, 1.2)], M.mud, .06); sculpt(m, .13, 2.5)
    for k in range(13):
        x = -1.28 + k * .214; h = R.uniform(1.35, 1.95); s = tube('s', [(x, -.2, -.05), (x + R.uniform(-.04, .04), -.12, h * .6), (x + R.uniform(-.08, .08), 0, h), (x + R.uniform(-.1, .1), .02, h + .22)], [.1, .1, .085, .006], M.wood, 9, 4); sculpt(s, .02, 6)
    for z in (.5, 1.1): t = tube('r', [(-1.3, -.27, z), (0, -.24, z + .04), (1.3, -.27, z - .02)], .055, M.woodx, 8, 4)
    for k in range(9): b = blob('bag', [((-1.15 + (k % 5) * .55 + (.28 if k > 4 else 0), -.48, .13 + (k > 4) * .22), (.3, .19, .13))], M.cloth, .03); sculpt(b, .02, 7)
    for x, z, r, mt, sd in ((-.6, .95, .4, M.redhi, 1), (.65, 1.0, .36, M.cloth, 2)):
        o = shell('sh', (0, 0, 0), (r, r * .25, r), mt, .035, keep=lambda c: c.y < -.05, dents=.03, seed=sd); paint(o, M.wood, lambda c, n: mnoise.noise(c * 4 + V((sd, 0, 0))) > .15); place(o, (x, -.24, z), (-6, 0, 0)); torus('rm', r, .03, (x, -.27, z), M.iron, (84, 0, 0), 26, 7); ball('bs', (.08, .06, .08), (x, -.37, z), M.brass, 3)
    finish(tris=1500, tex=512)
elif which == 'z6slab':                # one of Sister Wren's stones, with tally marks and a stub of candle
    SL = mat('slab', (.42, .41, .43), (.24, .22, .24), scale=5, bump=.7, bumpscale=20, edge=.7, dirt=.7); CH = mat('chalk', (.85, .8, .68), (.7, .62, .5), bump=.1); WX = mat('wax', (.85, .74, .55), (.62, .48, .3), scale=5, bump=.2)
    s = blob('slab', [((x, 0, z), (.17, .08, .19)) for x in (-.18, 0, .18) for z in (.12, .35, .58)] + [((-.1, 0, .8), (.15, .075, .14)), ((.08, 0, .74), (.14, .07, .12))], SL, .02); sculpt(s, .03, 5, 'cells'); shape(s, lambda c: V((c.x, max(c.y * .8, -.05), c.z)))
    for r_ in range(4):
        n = (5, 4, 5, 3)[r_]
        for k in range(n): tube('l', [(-.24 + k * .085, -.052, .7 - r_ * .14), (-.235 + k * .085 + R.uniform(-.02, .02), -.052, .59 - r_ * .14)], .014, CH, 6, 2)
    ball('b1', (.055, .012, .04), (.17, -.052, .3), CH, 2); ball('b2', (.03, .012, .028), (.115, -.052, .335), CH, 2); tube('b3', [(.09, -.055, .335), (.06, -.055, .33)], .008, CH, 5, 2); tube('b4', [(.21, -.055, .29), (.29, -.055, .33)], [.02, .01], CH, 6, 2); tube('b5', [(.16, -.055, .27), (.155, -.055, .22)], .007, CH, 5, 2)
    tube('c', [(.34, -.16, 0), (.34, -.16, .16)], [.06, .05], WX, 14, 3); ball('d', (.1, .09, .02), (.34, -.16, .01), WX, 2); ball('f', (.018, .018, .04), (.34, -.16, .21), M.eye, 2)
    for k in range(5): rock('m', R.uniform(.06, .12), (R.uniform(-.35, .3), R.uniform(-.1, .1), 0), M.mud, k)
    finish(tris=900, tex=384)
