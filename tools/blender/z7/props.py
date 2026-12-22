import sys; sys.path.insert(0, r'tools/blender/z7')
from lib7 import *
which = [a for a in sys.argv if a.startswith('z7')][0]
start(which, 7, 3); wood = mat('wood', (.13, .085, .075), (.045, .03, .035), scale=5, bump=.6, bumpscale=20, stretch=(1, 1, .2), edge=.6); paper = mat('paper', (.86, .74, .52) if which == 'z7book' else (.42, .33, .23), (.58, .42, .25) if which == 'z7book' else (.24, .16, .11), scale=6, bump=.15, dirt=.7); iron = mat('iron', (.24, .22, .26), (.10, .09, .12), scale=8, bump=.4, metal=True); brass = mat('brass', (.75, .5, .18), (.38, .2, .06), scale=8, bump=.3, metal=True, edge=.9); cloth = mat('cloth', (.38, .10, .14), (.17, .04, .07), scale=5, bump=.4); pane = mat('pane', (.16, .18, .26), (.05, .05, .09), bump=0); ink = mat('ink', (.08, .04, .06), (.04, .02, .03), bump=0); gl = glass(c=(.13, .115, .19), c2=(.03, .027, .05), edge=1.3); G = [glow('fr', RED, 1.), glow('fb', BLU, .95), glow('fy', YEL, .95)]
rr = random.Random(5)
if which == 'z7chair':                                            # the Warden's chair: tall back, a bell carved at the top, one arm worn smooth
    P = lambda *a, r=.05: tube('w', a, r, wood, 10, 5)
    P((.36, .34, 0), (.35, .32, .7), (.34, .42, 1.6), (.30, .50, 2.2), r=[.07, .06, .055, .045]); P((-.36, .34, 0), (-.35, .32, .7), (-.34, .42, 1.6), (-.30, .50, 2.2), r=[.07, .06, .055, .045]); P((.40, -.34, 0), (.38, -.32, .5), (.40, -.36, 1.02), r=[.075, .06, .06]); P((-.40, -.34, 0), (-.38, -.32, .5), (-.40, -.36, 1.02), r=[.075, .06, .06])
    for s in (1, -1): P((.42 * s, -.44, 1.05), (.40 * s, 0, 1.08), (.34 * s, .40, 1.12), r=[.075, .06, .05])
    box('seat', (.86, .80, .10), (0, 0, .62), wood, .03); c = box('cush', (.74, .68, .16), (0, -.02, .72), cloth, .07); sculpt(c, .03, 5)
    for x in (-.2, -.07, .07, .2): P((x, .36, .7), (x * .95, .43, 1.5), (x * .8, .49, 2.0), r=.028)
    a = tube('arch', [(-.36, .49, 2.0), (-.26, .52, 2.36), (0, .54, 2.56), (.26, .52, 2.36), (.36, .49, 2.0)], [.05, .07, .10, .07, .05], wood, 12, 7); lathe('bell', [(2.42, .16), (2.45, .14), (2.58, .10), (2.70, .06), (2.74, .02)], brass, 24).data.transform(Matrix.Translation((0, .47, 0)))
    v = lathe('shawl', [(1.18, .10), (1.12, .16), (.9, .2), (.62, .24)], cloth, 40, folds(.06, 7, .1, 2), thick=.025); v.data.transform(Matrix.Translation((.40, .02, 0)))
if which == 'z7book':                                             # the ledger, open on a heap of older ledgers and spilled pages
    y = 0; z = 0
    for i, (w, h, a) in enumerate(((1.0, .20, 12), (.92, .17, -20), (.96, .22, 6), (.84, .15, -9))):
        box('c', (w, w * .74, h), (0, 0, z + h / 2), cloth if i % 2 else wood, .02, (0, 0, a)); box('p', (w * .96, w * .77, h * .66), (.01, -.02, z + h / 2), paper, .01, (0, 0, a)); z += h
    for s in (1, -1):
        vs = []; fs = []; n, m = 20, 24
        for i in range(n):
            for j in range(m): u = i / (n - 1); v = j / (m - 1) - .5; vs.append((s * (.01 + u * .62), v * .84, z + .06 + .15 * math.sin(min(1, u * 1.3) * pi) ** .8 * (1 - .3 * u)))
        for i in range(n - 1):
            for j in range(m - 1): fs.append((i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1, i * m + j + 1))
        o = from_data('lf', vs, fs, paper); modify(o, 'SOLIDIFY', thickness=.08, offset=-1 if s > 0 else 1); modify(o, 'SUBSURF', levels=2, render_levels=2); paint(o, ink, lambda c, n: n.z > .3 and .06 < abs(c.x) < .56 and abs(c.y) < .34 and (c.y * 19) % 1 < .3 and mnoise.noise(V((c.x * 17, s, math.floor(c.y * 19) * 2.7))) > -.2)
    pages('sp', [((math.cos(a) * r, math.sin(a) * r, .05), (math.cos(a) * .15, math.sin(a) * .15, 1), (math.cos(a + 1), math.sin(a + 1), 0)) for a, r in ((.3, .8), (1.2, .7), (2.2, .75), (3.2, .85), (3.9, .7), (4.8, .75), (5.6, .9))], paper, (.32, .42), .15, 4, .012, 14)
    tube('q', [(.62, .1, z + .02), (.78, .2, z + .4), (.70, .34, z + .85)], [.012, .02, .01], paper, 8, 6); lathe('inkw', [(0, .11), (.04, .13), (.14, .10), (.17, .05), (.20, .06)], iron, 20).data.transform(Matrix.Translation((-.62, .05, z - .15)))
if which == 'z7lan':                                              # a lantern that never got this far, half in the glass
    dead_lantern('l', (.05, 0, 1.05), 2.2, mat('dk', (.085, .075, .095), (.03, .025, .035), scale=6, bump=.4, metal=True, edge=.6), mat('dp', (.10, .10, .14), (.03, .03, .05), scale=4, bump=.1, rough=.3)); PARTS[-1].data.transform(Matrix.Rotation(.42, 4, 'Y')); 
    for i in range(5): a = i * 1.3; shard('s', (math.cos(a) * .15, math.sin(a) * .15, -.05), (math.cos(a) * .55, math.sin(a) * .5, .22 + .1 * (i % 2)), .13, gl, i)
if which == 'z7chip':
    for i in range(7): a = i * .95; r = rr.uniform(.0, .55); c = V((math.cos(a) * r, math.sin(a) * r, 0)); shard('s', c, c + V((rr.uniform(-.4, .4), rr.uniform(-.4, .4), rr.uniform(.18, .62))), rr.uniform(.12, .2), gl, i, 5, .6)
    o = join(list(PARTS)); cracks(o, G, 3, .05, 2)
if which == 'z7leaf':
    pages('p', [((rr.uniform(-.55, .55), rr.uniform(-.55, .55), .03 + i * .012), (rr.uniform(-.15, .15), rr.uniform(-.15, .15), 1), (math.cos(i * 2.1), math.sin(i * 2.1), .0)) for i in range(9)], paper, (.34, .46), .16, 6, .012, 10)
    for i in range(7): cyl('coin', .06, .06, .018, (rr.uniform(-.5, .5), rr.uniform(-.5, .5), .06), brass, (rr.uniform(-30, 30), rr.uniform(-20, 20), 0), 12, .004)
if which == 'z7rim':                                              # a length of the crater's lip; its long side is x
    for i in range(11): x = -1.35 + i * .27; h = 1.1 + .75 * abs(math.sin(i * 1.9)) + rr.uniform(-.15, .25); shard('r', (x, 0, -.2), (x + rr.uniform(-.2, .2), rr.uniform(-.35, .1), h), rr.uniform(.28, .4), gl, i, 6, .7)
    for i in range(6): x = -1.2 + i * .48; shard('r2', (x, .25, -.2), (x + rr.uniform(-.2, .2), .55, .5 + .3 * (i % 2)), .3, gl, 30 + i, 6, .7)
    o = join(list(PARTS)); cracks(o, G, .8, .020, 6, lambda c: 0 if c.x < -.5 else 1 if c.x < .5 else 2, lambda c: mnoise.noise(c * 1.3) > -.1)
finish(tris={'z7chair': 1800, 'z7book': 1500, 'z7lan': 700, 'z7chip': 260, 'z7leaf': 330, 'z7rim': 800}[which], tex=512 if which in ('z7chair', 'z7book', 'z7rim') else 256)
