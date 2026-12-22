import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tallow import *
start('z3crate', 3); m = stuffs(); rr = R_.Random(5)
# a broken crate of goods: wax hands packed in straw, a jar of light
straw = mat('straw', (.55, .38, .12), (.3, .17, .05), bump=.8, bumpscale=50, stretch=(3, .4, 1))
for s in (1, -1):
    for i in range(3): box('sl', (.92, .035, .13), (0, .31 * s, .09 + i * .155), m['wood'], .008, (0, rr.uniform(-3, 3), rr.uniform(-2, 2))); box('sl', (.035, .60, .13), (.45 * s, 0, .09 + i * .155), m['wood'], .008, (rr.uniform(-3, 3), 0, 0))
    for t in (1, -1): box('cn', (.07, .07, .52), (.42 * s, .28 * t, .26), m['wood'], .01)
box('lid', (.95, .16, .03), (.25, -.52, .04), m['wood'], .008, (0, 3, 24))
S = blob('straw', [((x, y, .36), (.17, .15, .08)) for x in (-.27, 0, .27) for y in (-.13, .13)], straw, .02, 1); sculpt(S, .05, 14, 'ridged')
for x, y, a, h in ((-.22, -.05, 12, .30), (.02, .10, -14, .36), (.24, -.04, 22, .28)):
    q = [tube('w', [(0, 0, 0), (0, 0, h * .55)], [.05, .04], m['pale'], 9, 3), ball('p', (.052, .03, .06), (0, 0, h * .7), m['pale'], 3)] + [tube('f', [((i - 1.5) * .024, 0, h * .8), ((i - 1.5) * .034, -.02, h * 1.02), ((i - 1.5) * .034, -.05, h * 1.14)], [.015, .014, .009], m['pale'], 7, 3) for i in range(4)]
    place(fuse(q, .011, 'hand', 2), (x, y, .36), (0, a, a * 3))
j = lathe('jar', [(0, .09), (.02, .12), (.16, .13), (.21, .08), (.25, .085), (.24, .06)], m['fire'], 20); place(j, (-.62, -.18, 0)); cyl('cork', .07, .07, .06, (-.62, -.18, .27), m['wood'], sides=12); torus('jr', .13, .014, (-.62, -.18, .07), m['iron'], sides=18, tsides=6)
finish(tris=1500, tex=512)
