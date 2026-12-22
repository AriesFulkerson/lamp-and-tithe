import sys; sys.path.insert(0, r'tools/blender/z6')
from common import *
start('z6soldier', zone=6); M = mats()
rig_custom([('Hips', None, (0, 0, .92)), ('Chest', 'Hips', (0, .02, 1.12)), ('Head', 'Chest', (0, -.05, 1.52)),
  ('LeftArm', 'Chest', (.3, -.02, 1.42)), ('LeftForeArm', 'LeftArm', (.42, -.1, 1.14)), ('Shield', 'LeftForeArm', (.22, -.42, 1.06)),
  ('RightArm', 'Chest', (-.3, 0, 1.42)), ('RightForeArm', 'RightArm', (-.5, .12, 1.2)), ('Spear', 'RightForeArm', (-.44, -.16, 1.3)),
  ('LeftUpLeg', 'Hips', (.15, 0, .88)), ('LeftLeg', 'LeftUpLeg', (.18, -.05, .48)), ('RightUpLeg', 'Hips', (-.15, 0, .88)), ('RightLeg', 'RightUpLeg', (-.18, -.02, .48)),
  ('Cape', 'Chest', (0, .22, 1.4))])
# legs: wrapped shins, heavy muddy boots
for s, n in ((1, 'Left'), (-1, 'Right')):
    leg = fuse([tube('leg', [(s * .14, 0, .9), (s * .17, -.05, .5), (s * .19, .02, .12)], [.15, .115, .1], M.cloth), ball('kn', .12, (s * .175, -.06, .5), M.cloth)], .02)
    sculpt(leg, .02, 5, 'ridged', stretch=(1, 1, 2)); bind(leg, [n + 'UpLeg', n + 'Leg'])
    for k in range(5): bind(torus('wrap', .108 - k * .002, .02, (s * (.18 + k * .002), -.03 + k * .01, .42 - k * .055), M.leather, (8 * (-1) ** k, 6, 0), 18, 6), n + 'Leg')
    boot = blob('boot', [((s * .19, .02, .12), .115), ((s * .19, -.05, .08), (.105, .15, .08)), ((s * .195, -.17, .06), (.1, .12, .062)), ((s * .19, .06, .06), (.09, .09, .06))], M.mud); sculpt(boot, .015, 9); bind(boot, n + 'Leg')
    kn = shell('knee', (s * .175, -.1, .52), (.1, .08, .13), M.iron, cutz=-.6, rot=(80, 0, 0), keep=lambda c: c.z > -.05); bind(kn, n + 'Leg')
# coat: thick quilted skirt over the hips, open and torn
coat = lathe('coat', [(1.3, .24), (1.12, .235), (.98, .235), (.8, .3), (.56, .36), (.32, .4)], M.red, 84, folds(.06, 9, .2, 3, .3), gap=.5, thick=.025); shape(coat, lambda c: V((c.x, c.y * .82 + .01, c.z)))
bind(coat, ['Hips', 'LeftUpLeg', 'RightUpLeg', 'Chest'], 2.2)
body = blob('torso', [((0, .02, 1.05), (.23, .19, .2)), ((0, .0, 1.25), (.27, .22, .2)), ((0, .03, 1.42), (.29, .2, .15)), ((0, .02, 1.52), .13)], M.cloth); bind(body, ['Hips', 'Chest'])
plate = shell('plate', (0, -.02, 1.27), (.29, .245, .27), M.iron, .02, seed=2, keep=lambda c: c.y < .25 and c.z < .72); sculpt(plate, .02, 4, seed=5); bind(plate, 'Chest')
belt = torus('belt', .245, .035, (0, .01, 1.0), M.leather, (4, 3, 0), 40, 8); shape(belt, lambda c: V((c.x, c.y * .85, c.z))); bind(belt, 'Hips')
bind(ball('buckle', (.06, .03, .055), (0, -.225, 1.0), M.brass, 3), 'Hips')
strap = tube('strap', [(.24, -.1, 1.47), (.08, -.27, 1.3), (-.15, -.25, 1.1), (-.22, -.1, 1.0)], .032, M.leather, 8, 6, flat=.4); bind(strap, 'Chest')
for k, (x, z) in enumerate(((-.21, .93), (.23, .92))): bind(blob('pouch', [((x, -.16, z), (.07, .05, .075)), ((x, -.17, z - .05), (.06, .045, .05))], M.leather, .012), 'Hips')
# arms already in the fighting pose
la = tube('la', [(.27, 0, 1.44), (.42, -.08, 1.15), (.24, -.36, 1.08)], [.12, .1, .075], M.cloth); sculpt(la, .015, 6, 'ridged'); bind(la, ['LeftArm', 'LeftForeArm'])
ra = tube('ra', [(-.27, 0, 1.44), (-.5, .11, 1.2), (-.45, -.14, 1.29)], [.12, .1, .075], M.cloth); sculpt(ra, .015, 6, 'ridged'); bind(ra, ['RightArm', 'RightForeArm'])
bind(blob('rg', [((-.445, -.17, 1.3), (.075, .085, .08)), ((-.4, -.17, 1.31), .05), ((-.46, -.08, 1.28), .085)], M.leather), 'RightForeArm')
for s, b in ((1, 'LeftArm'), (-1, 'RightArm')):
    for k in range(3): bind(shell('paul', (s * (.3 + k * .045), .01, 1.5 - k * .075), (.17 - k * .012, .19 - k * .01, .13), M.iron if k else M.rust, .02, .05, (0, s * (28 + k * 12), 0), seed=k + s), b)
# head: a slit helm whose crest is half an iron sun
neck = blob('neck', [((0, 0, 1.55), .12), ((0, -.03, 1.66), .13)], M.leather); bind(neck, ['Chest', 'Head'])
helm = blob('helm', [((0, -.04, 1.76), (.185, .21, .2)), ((0, -.05, 1.66), (.17, .2, .13)), ((0, -.16, 1.7), (.1, .12, .14)), ((0, .1, 1.62), (.16, .13, .06))], M.iron, .012)
dent(helm, (0, -.27, 1.75), .1, -.03); sculpt(helm, .012, 7, 'cells')
bind(helm, 'Head')
mask = blob('mask', [((0, -.2, 1.7), (.135, .09, .17)), ((0, -.27, 1.66), (.06, .06, .1))], M.rust, .012); bind(mask, 'Head')
for s in (-1, 1):
    dent(mask, (s * .068, -.28, 1.755), .062, .05); bind(blob('eye', [((s * .068, -.262, 1.755), (.042, .03, .026))], M.eye, .008, 2), 'Head')
brow = tube('brow', [(-.215, -.1, 1.84), (-.12, -.24, 1.825), (0, -.32, 1.77), (.12, -.24, 1.825), (.215, -.1, 1.84)], [.024, .036, .045, .036, .024], M.iron, 8, 6); bind(brow, 'Head')
for k in range(5): bind(tube('vent', [(-.08 + k * .04, -.285 - (.03 if k == 2 else .012 if k in (1, 3) else -.02), 1.655), (-.07 + k * .035, -.27 - (.03 if k == 2 else .012 if k in (1, 3) else -.02), 1.57)], .009, M.hot, 6, 3), 'Head')
# half an iron sun rises from the helm, its rays blown back like fire; two are snapped off
import random as rr
for k in range(9):
    a = (k - 4) / 4 * 1.75; L = (.5 if k % 2 == 0 else .34) * (.35 if k in (2, 7) else 1); r0 = .16
    q = lambda r, back, w=0: V((math.sin(a + w) * r, .0 + back, 1.8 + math.cos(a + w) * r))
    ry = tube('ray', [q(r0, -.05), q(r0 + L * .35, 0, .07), q(r0 + L * .7, .1, -.05), q(r0 + L, .24, .06)], [.05, .046, .03, .012 if k not in (2, 7) else .03], M.brass, 8, 5, flat=.4); paint(ry, M.hot, lambda c, n, L=L: L > .3 and math.hypot(c.x, c.z - 1.8) > .16 + L * .72); bind(ry, 'Head')
bind(torus('hub', .165, .032, (0, -.04, 1.8), M.brass, (84, 0, 0), 30, 8), 'Head')
# shield: a pavise as tall as his chest, burned, bitten, painted with Vael's sun
def sh(u, v):
    x = (u - .5) * .92; z = (v - .5) * 1.3; a = abs(x) / .46
    if z > .52 - .14 * a * a + .05 * math.sin(x * 21): return None
    if x > .22 and z > .2 + .5 * (x - .5) + .04 * math.sin(z * 40): return None      # the bite
    if z < -.58 + .3 * a ** 3 + .03 * math.sin(x * 30): return None
    return V((x, .32 * x * x / .46 + .05 * z * z, z))
def onsh(o): place(o, (.17, -.6, 1.0), (7, 0, -7)); bind(o, 'Shield'); return o
wd = sheet('shield', sh, 40, 56, M.wood, .045); sculpt(wd, .012, 5)
paint(wd, M.redhi, lambda c, n: n.y < .3 and .17 < math.hypot(c.x, c.z - .05) and (mnoise.noise(c * 5) > -.28)); onsh(wd)
face = shell('sunface', (0, -.035, .05), (.17, .07, .17), M.brass, .02, keep=lambda c: c.y < .1); sculpt(face, .01, 8); onsh(face)
ry = sun_rays('srays', 14, .15, .36, M.brass, 0, TAU, .55, .03, .5); shape(ry, lambda c: V((c.x, c.y + .3 * c.x * c.x / .46 - .03, c.z + .05))); onsh(ry)
for x in (-.055, .055): onsh(ball('sf', (.026, .02, .018), (x, -.1, .075), M.ember, 2))
rim = [(-.44, .33 * .42, .4), (-.45, .3, -.1), (-.38, .12, -.4), (-.15, .02, -.57), (.15, .02, -.57), (.38, .12, -.4), (.45, .28, -.1), (.4, .12, .12)]
onsh(tube('rim', [(x, .32 * x * x / .46 + .05 * z * z, z) for x, _, z in rim], .03, M.iron, 8, 6))
for z in (-.33, .33): onsh(tube('band', [(x, .32 * x * x / .46 + .05 * z * z - .035, z + .02 * x) for x in (-.4, -.2, 0, .2, .38 if z < 0 else .2)], .026, M.rust, 8, 5, flat=.5))
for x, z, a in ((-.25, .2, 40), (.12, -.22, -25)):                                  # broken arrows
    onsh(tube('arrow', [(x, .02, z), (x + .04, -.2, z + .06), (x + .07, -.33, z + .1)], .012, M.wood, 6, 3)); onsh(ball('fl', (.03, .05, .012), (x + .07, -.33, z + .1), M.redhi, 2))
# spear, over the shield
sp = tube('spear', [(-.46, 1.05, 1.2), (-.45, .3, 1.27), (-.44, -.3, 1.32), (-.43, -1.02, 1.36)], [.022, .028, .028, .024], M.wood, 9, 4); bind(sp, 'Spear')
hd = blade('head', .42, .068, M.iron, .022, .75); place(hd, (-.43, -1.0, 1.36), (87, 0, 0)); bind(hd, 'Spear')
bind(torus('col', .032, .016, (-.43, -1.0, 1.36), M.brass, (90, 0, 0), 14, 6), 'Spear')
pen = sheet('pen', lambda u, v: V((-.43 + .05 * math.sin(u * 7 + v * 2), -.92 + u * .34, 1.33 - v * .3 * rag(u, v, 2, .5) * (1 - u * .3))), 14, 10, M.redhi, .012); bind(pen, 'Spear')
# cape: torn at the bottom, blown a little to one side
def cape(u, v):
    if v > rag(u, v, 5, .4): return None
    a = (u - .5) * 2.1; w = .3 + v * .2; return V((math.sin(a) * w + v * .05, .13 + math.cos(a) * w * .55 + v * .2 + .035 * math.sin(u * 19 + v * 2) * v, 1.5 - v * .86))
cp = sheet('cape', cape, 40, 34, M.redhi, .02); bind(cp, ['Chest', 'Cape'], 3)
clip('Walking', 1., {
  'LeftUpLeg': [(0, (-34, 0, 0)), (.5, (26, 0, 0)), (.75, (-14, 0, 0)), (1, (-34, 0, 0))], 'LeftLeg': [(0, (4, 0, 0)), (.5, (14, 0, 0)), (.72, (62, 0, 0)), (1, (4, 0, 0))],
  'RightUpLeg': [(0, (26, 0, 0)), (.25, (-14, 0, 0)), (.5, (-34, 0, 0)), (1, (26, 0, 0))], 'RightLeg': [(0, (14, 0, 0)), (.22, (62, 0, 0)), (.5, (4, 0, 0)), (1, (14, 0, 0))],
  'Hips': [(0, (6, 0, 6)), (.5, (6, 0, -6)), (1, (6, 0, 6))], 'Chest': [(0, (4, 2, -9)), (.5, (4, -2, 9)), (1, (4, 2, -9))], 'Head': [(0, (-6, 0, 4)), (.5, (-6, 0, -4)), (1, (-6, 0, 4))],
  'LeftArm': [(0, (0, 0, 0)), (.25, (3, 0, 0)), (.5, (0, 0, 0)), (.75, (3, 0, 0)), (1, (0, 0, 0))], 'RightForeArm': [(0, (0, 0, 0)), (.25, (4, 0, 0)), (.5, (0, 0, 0)), (.75, (4, 0, 0)), (1, (0, 0, 0))],
  'Cape': [(0, (6, 0, 0)), (.25, (16, 0, 3)), (.5, (6, 0, 0)), (.75, (16, 0, -3)), (1, (6, 0, 0))]},
  [(0, (0, 0, -.06)), (.25, (0, 0, .0)), (.5, (0, 0, -.06)), (.75, (0, 0, .0)), (1, (0, 0, -.06))])
clip('Running', .62, {
  'LeftUpLeg': [(0, (-50, 0, 0)), (.31, (36, 0, 0)), (.62, (-50, 0, 0))], 'LeftLeg': [(0, (20, 0, 0)), (.31, (30, 0, 0)), (.46, (85, 0, 0)), (.62, (20, 0, 0))],
  'RightUpLeg': [(0, (36, 0, 0)), (.31, (-50, 0, 0)), (.62, (36, 0, 0))], 'RightLeg': [(0, (30, 0, 0)), (.15, (85, 0, 0)), (.31, (20, 0, 0)), (.62, (30, 0, 0))],
  'Hips': [(0, (16, 0, 8)), (.31, (16, 0, -8)), (.62, (16, 0, 8))], 'Chest': [(0, (8, 0, -14)), (.31, (8, 0, 14)), (.62, (8, 0, -14))], 'LeftArm': [(0, (20, 0, 30)), (.62, (20, 0, 30))], 'RightArm': [(0, (30, 0, 0)), (.62, (30, 0, 0))],
  'Cape': [(0, (40, 0, 0)), (.31, (52, 0, 0)), (.62, (40, 0, 0))]}, [(0, (0, 0, -.05)), (.15, (0, 0, .04)), (.31, (0, 0, -.05)), (.46, (0, 0, .04)), (.62, (0, 0, -.05))])
# thrust: draws back for .55 s, stabs, recovers
clip('Punch', 1.1, {'Hips': [(0, (6, 0, 0)), (.45, (0, 0, -22)), (.62, (16, 0, 20)), (.8, (14, 0, 16)), (1.1, (6, 0, 0))], 'Chest': [(0, (4, 0, 0)), (.45, (-6, 0, -26)), (.62, (16, 0, 26)), (.8, (14, 0, 22)), (1.1, (4, 0, 0))],
  'RightArm': [(0, (0, 0, 0)), (.45, (26, 0, 10)), (.62, (-40, 0, 6)), (.8, (-36, 0, 6)), (1.1, (0, 0, 0))], 'RightForeArm': [(0, (0, 0, 0)), (.45, (0, 0, 0)), (.62, (-34, 0, 0)), (.8, (-30, 0, 0)), (1.1, (0, 0, 0))],
  'Spear': [(0, (0, 0, 0)), (.45, (-18, 0, 14)), (.62, (58, 0, -26)), (.8, (52, 0, -24)), (1.1, (0, 0, 0))],
  'LeftUpLeg': [(0, (-10, 0, 0)), (.62, (-34, 0, 0)), (1.1, (-10, 0, 0))], 'LeftLeg': [(0, (10, 0, 0)), (.62, (30, 0, 0)), (1.1, (10, 0, 0))], 'RightUpLeg': [(0, (12, 0, 0)), (.62, (30, 0, 0)), (1.1, (12, 0, 0))], 'RightLeg': [(0, (6, 0, 0)), (1.1, (6, 0, 0))]},
  [(0, (0, 0, -.03)), (.45, (0, .1, -.04)), (.62, (0, -.22, -.12)), (.8, (0, -.18, -.1)), (1.1, (0, 0, -.03))])
# down on one knee, leaning on the shield: felled by the war, or standing down in the ring
clip('Kneel', .9, {'Hips': [(0, (6, 0, 0)), (.9, (16, 0, 0))], 'Chest': [(0, (4, 0, 0)), (.9, (26, 0, -6))], 'Head': [(0, (0, 0, 0)), (.9, (28, 0, 8))], 'LeftUpLeg': [(0, (0, 0, 0)), (.9, (-92, 0, 0))], 'LeftLeg': [(0, (0, 0, 0)), (.9, (84, 0, 0))],
  'RightUpLeg': [(0, (0, 0, 0)), (.9, (-14, 0, 0))], 'RightLeg': [(0, (0, 0, 0)), (.9, (92, 0, 0))], 'LeftArm': [(0, (0, 0, 0)), (.9, (8, 0, 0))], 'RightArm': [(0, (0, 0, 0)), (.9, (26, 0, 0))], 'Spear': [(0, (0, 0, 0)), (.9, (34, 0, 0))], 'Cape': [(0, (4, 0, 0)), (.9, (-26, 0, 0))]},
  [(0, (0, 0, 0)), (.9, (0, 0, -.43))])
# hunch: the whole upper body curls forward over the shield
for o in PARTS:
    pass
finish(tris=5400, tex=704)
