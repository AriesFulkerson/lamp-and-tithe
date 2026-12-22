import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tallow import *
start('z3rind', 3); m = stuffs(); rr = R_.Random(14)
skin = mat('skin', (.60, .42, .26), (.34, .17, .10), scale=6, bump=.5, dirt=.95, edge=.6)
shawl = mat('shawl', (.30, .10, .30), (.12, .035, .14), scale=6, bump=.5, bumpscale=60, edge=.6, stretch=(1, 1, .3))
# Mother Rind: a snail of a woman. Her shop is a shell on her back: a leaning cupboard of drawers and little lights
blob('body', [((0, 0, .26), (.36, .33, .28)), ((0, -.04, .56), (.28, .25, .24)), ((0, -.10, .76), (.20, .18, .14)), ((.22, -.18, .56), (.10, .13, .14)), ((-.22, -.18, .56), (.10, .13, .14)), ((.15, -.34, .47), (.10, .10, .08)), ((-.15, -.34, .47), (.10, .10, .08))], shawl, .02, 4)
lathe('skirt', [(.70, .20), (.50, .33), (.22, .45), (.04, .55), (.02, .55)], shawl, 80, folds(.07, 12, .08, 2, .2), thick=.03)
hood = blob('hood', [((0, -.20, .98), (.19, .20, .18)), ((0, -.14, .86), (.21, .19, .13))], m['cloth'], .016, 3); dent(hood, (0, -.40, .97), .17, .15, 4)
face = blob('face', [((0, -.28, .97), (.115, .10, .13)), ((0, -.34, .90), (.07, .07, .06)), ((0, -.40, .96), (.026, .06, .032)), ((0, -.45, .93), (.02, .03, .025))], skin, .010, 3)
for s in (1, -1): dent(face, (.045 * s, -.365, 1.0), .036, .035); dent(face, (.05 * s, -.35, 1.035), .035, -.012)
join([ball('eye', .017, (.044 * s, -.352, 1.0), m['fire'], 2) for s in (1, -1)], 'eyes'); tube('mouth', [(-.045, -.385, .895), (0, -.395, .885), (.045, -.385, .90)], [.006, .01, .006], m['soot'], 6, 3)
for s in (1, -1):
    fuse([ball('p', (.05, .06, .03), (.09 * s, -.44, .47), skin, 3)] + [tube('f', [(.09 * s + (i - 1.5) * .022, -.47, .47), (.09 * s + (i - 1.5) * .027, -.53, .475), (.09 * s + (i - 1.5) * .025, -.57, .455)], [.015, .013, .008], skin, 7, 3) for i in range(4)], .010, 'hand', 1)
# a dish with one steady flame held out to you
d = lathe('dish', [(-.02, .03), (-.01, .10), (.03, .13), (.03, .11), (.005, .08)], m['brass'], 28); place(d, (0, -.52, .52)); candle((0, -.52, .52), .035, .10, m['red'], m['fire'], (0, 0), 3)
# the shell
for k, (y, z, w, h, t) in enumerate(((.34, .56, .92, .62, -4), (.36, 1.10, .80, .50, 5), (.38, 1.55, .62, .42, -7))):
    box('case', (w, .40, h), (0, y, z), m['wood'], .02, (0, t, 0)); nx, nz = (4, 3) if k == 0 else (3, 2); c, s = math.cos(math.radians(t)), math.sin(math.radians(t))
    for i in range(nx):
        for j in range(nz):
            x, zz = (i - (nx - 1) / 2) * w / nx * .94, (j - (nz - 1) / 2) * h / nz * .92; X, Z = x * c + zz * s, z - x * s + zz * c
            for f in (-1, 1):
                lit = rr.random() < .3; box('dr', (w / nx * .82, .03, h / nz * .78), (X, y + .205 * f, Z), m['fire'] if lit else m['leather'], .008, (0, t, 0))
                if not lit: ball('kn', .018, (X, y + .225 * f, Z), m['brass'], 2)
for i in range(4): box('sh', (.30, .62, .035), (-.33 + i * .22, .38, 1.84 + .05 * math.sin(i)), m['red'] if i % 2 else m['cloth'], .008, (0, -7 + rr.uniform(-6, 6), 0))
for x, r, h in ((-.05, .07, .28), (.16, .05, .18), (-.24, .055, .16)): candle((x, .38, 1.86), r, h, m['wax'], m['fire'], (0, 0), int(x * 90) + 30)
blob('w', [((x, .36, 1.87), (.12, .14, .04)) for x in (-.25, -.05, .15)], m['wax'], .02, 2); drips('wd', [(x, .07, 1.84) for x in (-.36, -.22, -.1, .05, .2, .34)], m['wax'], (.10, .3), .025, 3)
for s in (1, -1):
    tube('arm', [(.38 * s, .30, 1.34), (.60 * s, .22, 1.42), (.72 * s, .10, 1.36)], [.03, .024, .02], m['wood'], 7, 4); x, y, z = .72 * s, .10, 1.10; tube('c', [(x, y, 1.36), (x, y, z + .12)], .008, m['iron'], 5, 2)
    cyl('l', .07, .055, .15, (x, y, z), m['fire'], sides=10); cyl('lt', .09, .02, .07, (x, y, z + .11), m['iron'], sides=10); cyl('lb', .08, .085, .03, (x, y, z - .09), m['iron'], sides=10)
finish(tris=5000, tex=1024)
