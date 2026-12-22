import sys; sys.path.insert(0, r'tools/blender/z6')
from common import *
start('z6banner', zone=6); M = mats()
SOOT = mat('soot', (.2, .13, .115), (.075, .045, .045), scale=5, bump=.6, bumpscale=55, edge=.55, dirt=.7, low=(.11, .06, .04), lowto=(.1, .7))
# a man lashed to his own banner: arms bound along a yoke, and where his face should be, a war horn
rig_custom([('Hips', None, (0, .02, .98)), ('Chest', 'Hips', (0, .04, 1.22)), ('Head', 'Chest', (0, -.06, 1.62)), ('Yoke', 'Chest', (0, .1, 1.56)), ('Pole', 'Chest', (0, .22, 1.3)),
  ('Flag', 'Pole', (0, .24, 3.1)), ('Flag2', 'Flag', (0, .26, 2.45)), ('LTail', 'Yoke', (.74, .04, 1.52)), ('RTail', 'Yoke', (-.74, .04, 1.52)), ('Skirt', 'Hips', (0, .1, .8)),
  ('LeftUpLeg', 'Hips', (.12, 0, .94)), ('LeftLeg', 'LeftUpLeg', (.14, -.04, .5)), ('RightUpLeg', 'Hips', (-.12, 0, .94)), ('RightLeg', 'RightUpLeg', (-.14, -.04, .5))])
for s, n in ((1, 'Left'), (-1, 'Right')):
    leg = tube('leg', [(s * .11, 0, .96), (s * .14, -.05, .52), (s * .15, .02, .1)], [.115, .074, .055], M.cloth); sculpt(leg, .018, 6, 'ridged', stretch=(1, 1, 2)); bind(leg, [n + 'UpLeg', n + 'Leg'])
    boot = blob('boot', [((s * .15, .02, .14), .088), ((s * .15, -.05, .07), (.085, .14, .07)), ((s * .155, -.16, .05), (.08, .11, .05))], M.mud, .016); sculpt(boot, .015, 9); bind(boot, n + 'Leg')
    for k in range(4): bind(torus('wrap', .083, .016, (s * .147, -.02 + k * .01, .42 - k * .065), M.leather, (9 * (-1) ** k, 5, 0), 16, 6), n + 'Leg')
# long torn coat, ribs showing through the lacing
coat = lathe('coat', [(1.62, .13), (1.5, .24), (1.3, .235), (1.08, .19), (.9, .25), (.55, .33), (.16, .4)], SOOT, 110, folds(.075, 7, .17, 5, .4), gap=.34, thick=.024); shape(coat, lambda c: V((c.x, c.y * .78 + .02, c.z)))
bind(coat, ['Chest', 'Hips', 'Skirt', 'LeftUpLeg', 'RightUpLeg'], 2.4)
body = blob('torso', [((0, .02, 1.02), (.16, .13, .14)), ((0, .02, 1.25), (.19, .15, .18)), ((0, .04, 1.47), (.22, .15, .14)), ((0, .02, 1.6), .1)], M.skin); sculpt(body, .02, 9, 'ridged', stretch=(.4, .4, 2)); bind(body, ['Hips', 'Chest'])
for k in range(5): bind(tube('lace', [(-.075, -.155, 1.42 - k * .075), (0, -.175, 1.4 - k * .075), (.075, -.155, 1.425 - k * .075)], .012, M.leather, 6, 3), 'Chest')
bind(torus('belt', .2, .036, (0, .02, 1.03), M.leather, (5, -4, 0), 36, 8), 'Hips'); bind(ball('buckle', (.05, .03, .05), (0, -.185, 1.03), M.brass, 3), 'Hips')
# the yoke across his shoulders, arms roped to it, hands hanging open
yoke = tube('yoke', [(-1.02, .1, 1.5), (-.5, .12, 1.58), (0, .13, 1.61), (.5, .12, 1.58), (1.02, .1, 1.5)], [.045, .055, .062, .055, .045], M.woodx, 10, 6); sculpt(yoke, .012, 9); bind(yoke, 'Yoke')
for s in (1, -1):
    arm = tube('arm', [(s * .16, .02, 1.53), (s * .42, .02, 1.5), (s * .78, .01, 1.5)], [.105, .075, .055], M.cloth); sculpt(arm, .014, 7, 'ridged'); bind(arm, ['Chest', 'Yoke'])
    hand = [ball('h', (.06, .035, .06), (s * .84, .0, 1.46), M.skin, 3)] + [tube('f', [(s * (.82 + k * .028), -.005, 1.44), (s * (.835 + k * .03), -.03, 1.37), (s * (.835 + k * .028), -.02, 1.3)], [.017, .014, .009], M.skin, 7, 3) for k in range(4)]
    bind(fuse(hand, .009, smooth=2), 'Yoke')
    for x in (.36, .44, .7, .76): bind(torus('rope', .098 if x < .5 else .08, .017, (s * x, .06, 1.53), M.leather, (6, 90 + s * 6, 0), 18, 6), 'Yoke')
    bind(shell('paul', (s * .23, .03, 1.58), (.19, .19, .15), M.rust, .02, .0, (0, s * 26, 0), seed=s), 'Chest')
    b = 'LTail' if s > 0 else 'RTail'
    f = flag('tail', (s * .74, .1, 1.5), .4, .95, M.redhi, 11 + s, 20, 34, .02, (s * .06, .16, 0), .45, 2, edge=M.ember); bind(f, b)
    bind(chain('ch', [(s * .97, .1, 1.5), (s * .99, .08, 1.25), (s * .97, .1, 1.02)], M.iron, .05, .012), b)
    bind(blob('weight', [((s * .97, .1, .95), (.05, .05, .07))], M.brass, .012), b)
# head: wrapped in bandage, two burning eyes, and a great curved horn for a mouth
head = blob('head', [((0, -.08, 1.74), (.125, .145, .155)), ((0, -.11, 1.65), (.1, .11, .1))], M.cloth, .012); sculpt(head, .02, 5, 'ridged', stretch=(.5, .5, 3)); bind(head, 'Head')
for s in (-1, 1):
    dent(head, (s * .055, -.21, 1.765), .05, .05); bind(blob('eye', [((s * .055, -.198, 1.765), (.034, .026, .024))], M.eye, .008, 2), 'Head')
horn = tube('horn', [(0, -.18, 1.66), (0, -.34, 1.56), (.03, -.5, 1.5), (.09, -.66, 1.56), (.13, -.74, 1.74)], [.04, .055, .08, .115, .16], M.bone, 18, 8, cap=False); modify(horn, 'SOLIDIFY', thickness=.018, offset=1); sculpt(horn, .008, 12, 'ridged'); bind(horn, 'Head')
for a, r in (((0, -.31, 1.575), .07), ((.055, -.58, 1.52), .108)): bind(torus('hb', r, .016, a, M.brass, (62, 0, 0) if a[1] > -.4 else (100, 20, 0), 20, 7), 'Head')
bind(ball('fire', (.1, .1, .05), (.128, -.735, 1.7), M.hot, 3), 'Head')
for a in (-80, -45, -10, 25, 62): t = math.radians(a); bind(ray('cr', (0, -.02, 1.76), (math.sin(t), 0, math.cos(t)), (0, .5, 0), .12, .3 if a in (-10,) else .22, .032, M.brass, M.hot), 'Head')
# the pole goes up his spine, nailed through; the banner is taller than he is
pole = tube('pole', [(0, .22, .85), (0, .21, 1.6), (.015, .22, 2.4), (0, .22, 3.36)], [.04, .05, .044, .035], M.wood, 10, 6); sculpt(pole, .008, 12); bind(pole, 'Pole')
for z in (1.1, 1.36): bind(tube('nail', [(0, .3, z), (0, .1, z + .01), (0, -.16, z + .02)], [.028, .016, .006], M.iron, 7, 3), 'Pole'); bind(torus('lash', .062, .018, (0, .22, z + .07), M.leather, (8, 0, 0), 16, 6), 'Pole')
bar = tube('bar', [(-.66, .24, 3.08), (0, .22, 3.14), (.66, .24, 3.08)], [.03, .038, .03], M.woodx, 9, 5); bind(bar, 'Pole')
for s in (1, -1): bind(ball('bk', .05, (s * .68, .24, 3.08), M.brass, 3), 'Pole')
fl = flag('flag', (0, .255, 3.09), 1.26, 1.62, M.redhi, 3, 60, 72, .05, (.05, .24, 0), .34, 6, sunmark(0, -.62, .47), M.bone, M.ember); bind(fl, ['Flag', 'Flag2'], 3)
bind(torus('disc', .13, .028, (0, .22, 3.44), M.brass, (90, 0, 0), 26, 8), 'Pole')
for k in range(9):
    t = TAU * k / 9 + .2; bind(ray('top', (0, .22, 3.44), (math.sin(t), 0, math.cos(t)), (0, .1, 0), .12, .2, .03, M.brass, M.hot, snap=k == 4), 'Pole')
bind(ball('topfire', .085, (0, .22, 3.44), M.ember, 3), 'Pole')
W = lambda a, b: [(0, a), (.55, b), (1.1, a)]
clip('Walking', 1.1, {'LeftUpLeg': W((-28, 0, 0), (24, 0, 0)), 'LeftLeg': [(0, (6, 0, 0)), (.55, (12, 0, 0)), (.8, (52, 0, 0)), (1.1, (6, 0, 0))], 'RightUpLeg': W((24, 0, 0), (-28, 0, 0)), 'RightLeg': [(0, (12, 0, 0)), (.25, (52, 0, 0)), (.55, (6, 0, 0)), (1.1, (12, 0, 0))],
  'Hips': W((8, 3, 5), (8, -3, -5)), 'Chest': W((9, -4, -7), (9, 4, 7)), 'Head': W((0, 3, 4), (0, -3, -4)), 'Pole': W((-9, 4, 0), (-9, -4, 0)), 'Yoke': W((0, -4, 3), (0, 4, -3)),
  'Flag': [(0, (4, 0, 3)), (.27, (13, 0, 0)), (.55, (4, 0, -3)), (.82, (13, 0, 0)), (1.1, (4, 0, 3))], 'Flag2': [(0, (10, 0, 0)), (.27, (2, 0, 5)), (.55, (16, 0, 0)), (.82, (2, 0, -5)), (1.1, (10, 0, 0))],
  'LTail': W((12, 8, 0), (-6, -6, 0)), 'RTail': W((-6, 6, 0), (12, -8, 0)), 'Skirt': W((8, 0, 4), (14, 0, -4))}, [(0, (0, 0, -.05)), (.27, (0, 0, .01)), (.55, (0, 0, -.05)), (.82, (0, 0, .01)), (1.1, (0, 0, -.05))])
clip('Running', .7, {'LeftUpLeg': [(0, (-46, 0, 0)), (.35, (34, 0, 0)), (.7, (-46, 0, 0))], 'LeftLeg': [(0, (18, 0, 0)), (.35, (26, 0, 0)), (.52, (80, 0, 0)), (.7, (18, 0, 0))], 'RightUpLeg': [(0, (34, 0, 0)), (.35, (-46, 0, 0)), (.7, (34, 0, 0))], 'RightLeg': [(0, (26, 0, 0)), (.17, (80, 0, 0)), (.35, (18, 0, 0)), (.7, (26, 0, 0))],
  'Hips': [(0, (20, 0, 6)), (.35, (20, 0, -6)), (.7, (20, 0, 6))], 'Chest': [(0, (14, 6, 0)), (.35, (14, -6, 0)), (.7, (14, 6, 0))], 'Flag': [(0, (34, 0, 0)), (.35, (44, 0, 0)), (.7, (34, 0, 0))], 'Flag2': [(0, (16, 0, 0)), (.35, (6, 0, 0)), (.7, (16, 0, 0))]}, [(0, (0, 0, -.05)), (.17, (0, 0, .03)), (.35, (0, 0, -.05)), (.52, (0, 0, .03)), (.7, (0, 0, -.05))])
# blows the horn: bends back, then throws head and banner forward
clip('Punch', 1.6, {'Hips': [(0, (6, 0, 0)), (.7, (-8, 0, 0)), (1., (14, 0, 0)), (1.6, (6, 0, 0))], 'Chest': [(0, (8, 0, 0)), (.7, (-22, 0, 0)), (1., (16, 0, 0)), (1.6, (8, 0, 0))], 'Head': [(0, (0, 0, 0)), (.7, (-46, 0, 0)), (1.35, (-40, 0, 0)), (1.6, (0, 0, 0))],
  'Yoke': [(0, (0, 0, 0)), (.7, (-14, 0, 0)), (1.6, (0, 0, 0))], 'Pole': [(0, (-9, 0, 0)), (.7, (4, 0, 0)), (1., (18, 0, 0)), (1.6, (-9, 0, 0))], 'Flag': [(0, (8, 0, 0)), (.7, (-20, 0, 0)), (1., (40, 0, 0)), (1.6, (8, 0, 0))], 'LTail': [(0, (0, 0, 0)), (.9, (30, 0, 0)), (1.6, (0, 0, 0))], 'RTail': [(0, (0, 0, 0)), (.9, (30, 0, 0)), (1.6, (0, 0, 0))]})
finish(tris=9000, tex=768)
