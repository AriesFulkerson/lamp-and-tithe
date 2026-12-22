import sys; sys.path.insert(0, r'tools/blender/z7')
from lib7 import *
# Echo: your own steps, a moment late. A Lamplighter made of ash, still walking with his staff.
start('z7echo', 7)
ash = mat('ash', (.34, .31, .36), (.14, .12, .16), scale=4, bump=.5, bumpscale=18, stretch=(1, 1, .35), edge=.4, low=(.10, .08, .11), lowto=(0, .55)); wax = mat('wax', (.80, .74, .70), (.55, .48, .48), scale=4, bump=.2); em = glow('em', (1, .5, .2), 1.4); wd = mat('wd', (.25, .2, .22), (.12, .1, .12), scale=8, bump=.4)
r = lathe('robe', [(1.32, .10), (1.24, .22), (1.05, .28), (.7, .33), (.35, .42), (.06, .50)], ash, 72, folds(.07, 9, .16, 3), thick=.03); r.data.transform(Matrix.Rotation(.14, 4, 'X')); 
h = fuse([ball('hd', (.17, .17, .22), (0, -.10, 1.48), wax, 3), tube('hd', [(0, -.06, 1.25), (0, -.1, 1.5), (0, -.1, 1.70)], [.12, .15, .14], wax, 12)] + [drips('d', [(math.sin(a) * .13, -.1 - math.cos(a) * .13, 1.66) for a in (0, .9, 1.9, 2.8, 3.9, 5.1)], wax, (.1, .3), .025, 3)], .012, smooth=2)
for s in (1, -1): dent(h, (s * .065, -.27, 1.52), .06, .06); ball('e', (.024, .016, .03), (s * .062, -.235, 1.52), em, 2)
hd = lathe('hood', [(1.86, .02), (1.84, .13), (1.68, .24), (1.45, .26), (1.22, .32)], ash, 40, folds(.03, 7, .05, 6), gap=1.25, thick=.03); hd.data.transform(Matrix.Translation((0, -.05, 0)))
flame('smoke', (0, -.1, 1.72), .30, .035, em, (0, .06), 2)
for s in (1, -1): fuse([tube('arm', [(s * .2, 0, 1.18), (s * .36, -.14, .98), (s * .30, -.42, .98)], [.10, .10, .085], ash, 12)], .02)
tube('staff', [(.30, -.44, .05), (.31, -.43, .9), (.30, -.44, 1.75)], [.025, .03, .03], wd, 8); dead_lantern('ln', (.30, -.44, 1.98), .75, wd, ash)
finish(tris=2400, tex=512)
