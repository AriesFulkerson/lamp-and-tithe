import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tallow import *
start('z3hound', 3); m = stuffs()
hide = mat('hide', (.80, .47, .16), (.46, .17, .05), scale=5, bump=.25, fine=.15, dirt=.9, dirtcolor=(.10, .025, .01), edge=.7, low=(.035, .02, .02), lowto=(.12, .5))
# long starved body, high arched back, deep chest, tiny waist
body = [ball('b', r, c, hide, 3) for c, r in [
    ((0, -.34, .74), (.20, .27, .25)), ((0, -.16, .80), (.165, .22, .19)), ((0, .06, .84), (.115, .2, .13)), ((0, .24, .81), (.13, .18, .15)), ((0, .40, .74), (.155, .17, .17))]]
body.append(tube('neck', [(0, -.40, .80), (0, -.56, .92), (0, -.72, .98)], [.15, .11, .10], hide))
body.append(blob('skull', [((0, -.74, .99), (.105, .13, .10)), ((0, -.86, .97), (.075, .12, .07)), ((0, -1.0, .945), (.055, .10, .048)), ((0, -1.1, .935), (.042, .05, .04))], hide, .014, 3))
for s in (1, -1):
    body += [tube('fl', [(.10 * s, -.36, .70), (.15 * s, -.33, .52), (.14 * s, -.27, .36), (.14 * s, -.34, .16), (.14 * s, -.38, .05)], [.12, .085, .05, .038, .05], hide),
             tube('hl', [(.09 * s, .38, .72), (.15 * s, .28, .56), (.15 * s, .27, .43), (.14 * s, .47, .26), (.14 * s, .43, .06)], [.15, .12, .062, .04, .048], hide),
             ball('fp', (.055, .095, .04), (.14 * s, -.43, .04), hide, 3), ball('hp', (.055, .095, .04), (.14 * s, .39, .04), hide, 3),
             tube('ear', [(.06 * s, -.68, 1.05), (.10 * s, -.60, 1.12), (.17 * s, -.44, 1.10)], [.05, .042, .012], hide, 10, 6, .45)]
body.append(tube('tail', [(0, .5, .78), (0, .70, .78), (0, .88, .62), (0, 1.02, .66), (0, 1.12, .80)], [.07, .045, .035, .03, .012], hide))
B = fuse(body, .016, 'body', 4)
# ribs, knuckled spine, hollow flanks
for i in range(5):
    for s in (1, -1): dent(B, (.17 * s, -.40 + i * .085, .72), .05, .035)
for s in (1, -1): dent(B, (.13 * s, .12, .74), .13, .04); dent(B, (.055 * s, -.83, 1.01), .038, .03); dent(B, (.06 * s, -.80, 1.04), .04, -.015)
sculpt(B, .012, 9, seed=2); sculpt(B, .02, 5, 'ridged', 3, lambda c: .5 if c.z > .5 else .15, (1, 1, .5))
# lower jaw hangs open by strings of wax
J = fuse([tube('jaw', [(0, -.74, .90), (0, -.86, .84), (0, -.98, .80), (0, -1.06, .80)], [.06, .05, .04, .03], hide, 12, 6, .7)], .012, 'jaw', 2)
teeth = []
for s in (1, -1):
    for i in range(4):
        y = -.88 - i * .065; teeth.append(tube('t', [(.05 * s - i * .006 * s, y, .925), (.05 * s - i * .006 * s, y - .005, .925 - .055)], [.014, .003], m['pale'], 6, 2)); teeth.append(tube('t', [(.036 * s - i * .004 * s, y + .02, .84), (.036 * s - i * .004 * s, y + .015, .885)], [.011, .003], m['pale'], 6, 2))
T = join(teeth, 'teeth')
strings = join([tube('str', [(x, y, .93), (x * 1.1, y - .01, .87), (x, y, .82)], [.013, .006, .012], m['wax'], 6, 4) for x, y in ((.045, -.80), (-.05, -.84), (.03, -1.0))], 'strings')
# the bold idea: a mane of burning candles stands along its spine
cw = []; fl = []; S = [(-.62, .99, .040, .15), (-.50, .955, .055, .24), (-.36, .965, .062, .31), (-.21, .965, .058, .27), (-.07, .955, .052, .21), (.08, .945, .045, .17), (.23, .93, .042, .13), (.38, .88, .036, .09)]
for i, (y, z, r, h) in enumerate(S):
    a, b = candle(((-1) ** i * .018, y, z - .05), r, h, m['pale'], m['fire'], ((-1) ** i * .035, .05), i); cw += a; fl += b
C = join(cw, 'candles'); F = join(fl, 'flames')
runs = drips('runs', [(x * s, y, z) for s in (1, -1) for x, y, z in ((.15, -.42, .86), (.16, -.28, .85), (.13, -.12, .84), (.11, .22, .80), (.13, .38, .78), (.12, -.52, .86))] + [(0, -.38, .52), (.05, -.2, .60), (-.04, -.06, .68), (0, .14, .72)], m['wax'], (.14, .30), .026)
E = join([ball('eye', (.03, .034, .03), (.060 * s, -.85, 1.0), m['ember'], 2) for s in (1, -1)], 'eyes')
throat = tube('throat', [(0, -.76, .90), (0, -.90, .885)], [.035, .02], m['ember'], 8, 3)
rig_custom([('Hips', None, (0, .36, .76)), ('Spine', 'Hips', (0, .08, .84)), ('Chest', 'Spine', (0, -.22, .80)), ('Neck', 'Chest', (0, -.46, .86)), ('Head', 'Neck', (0, -.70, .98)), ('Jaw', 'Head', (0, -.75, .92)),
            ('Tail1', 'Hips', (0, .52, .78)), ('Tail2', 'Tail1', (0, .86, .64))] +
           [b for s, n in ((1, 'L'), (-1, 'R')) for b in ((n + 'FU', 'Chest', (.12 * s, -.36, .66)), (n + 'FL', n + 'FU', (.14 * s, -.27, .36)), (n + 'FF', n + 'FL', (.14 * s, -.38, .07)),
                                                         (n + 'HU', 'Hips', (.12 * s, .36, .68)), (n + 'HL', n + 'HU', (.15 * s, .27, .43)), (n + 'HF', n + 'HL', (.14 * s, .47, .25)))])
bind(B, [n for n in kit.RIG.names if n != 'Jaw'], 5); 
# each leg must not pull the other side
for v in B.data.vertices:
    if v.co.z < .62 and abs(v.co.x) > .03:
        for g in B.vertex_groups:
            if g.name[0] == ('R' if v.co.x > 0 else 'L') and g.name[1] in 'FH' and len(g.name) == 3: g.add([v.index], 0, 'REPLACE')
for o in (C, F): bind(o, ['Hips', 'Spine', 'Chest', 'Neck'], 6)
bind(runs, ['Hips', 'Spine', 'Chest', 'Neck'], 5); bind(J, 'Jaw'); bind(T, ['Head', 'Jaw'], 8); bind(strings, ['Head', 'Jaw'], 3); bind(E, 'Head'); bind(throat, 'Head')
def leg(L, amp, ph, kind):
    """ph 0..1 phase; swing leg folded, stance leg straight"""
    U_ = []; K = []; f = []
    for i in range(9):
        t = i / 8; q = (t + ph) % 1; a = -amp * math.cos(TAU * q); fold = max(0, math.sin(TAU * q + pi)) # forward swing in second half
        U_.append((t * L, (a, 0, 0))); K.append((t * L, ((1 if kind == 'F' else -1) * fold * amp * 1.5 * (1 if kind == 'F' else .9), 0, 0))); f.append((t * L, ((-.6 if kind == 'F' else 1.0) * fold * amp, 0, 0)))
    return U_, K, f
def gait(name, L, amp, phases, spine, bob, head):
    t = {}
    for n, p in phases.items(): u, k, f = leg(L, amp, p, n[1]); t[n + 'U'] = u; t[n + 'L'] = k; t[n + 'F'] = f
    t['Spine'] = [(0, (spine, 0, 0)), (L / 2, (-spine, 0, 0)), (L, (spine, 0, 0))]; t['Neck'] = [(0, (-head, 0, 3)), (L / 2, (head, 0, -3)), (L, (-head, 0, 3))]; t['Jaw'] = [(0, (4, 0, 0)), (L / 2, (16, 0, 0)), (L, (4, 0, 0))]
    t['Tail1'] = [(0, (10, 0, 14)), (L / 2, (-8, 0, -14)), (L, (10, 0, 14))]; t['Tail2'] = [(0, (0, 0, -18)), (L / 2, (0, 0, 18)), (L, (0, 0, -18))]
    clip(name, L, t, [(0, (0, 0, -bob)), (L / 4, (0, 0, bob)), (L / 2, (0, 0, -bob)), (L * .75, (0, 0, bob)), (L, (0, 0, -bob))])
gait('Walking', .56, 25, {'LF': 0, 'RH': .06, 'RF': .5, 'LH': .56}, 2, .012, 5)
gait('Running', .42, 40, {'LF': 0, 'RF': .1, 'LH': .5, 'RH': .6}, 11, .05, 10)
clip('Punch', .7, {'Neck': [(0, (0, 0, 0)), (.25, (-28, 0, 0)), (.4, (24, 0, 0)), (.7, (0, 0, 0))], 'Head': [(0, (0, 0, 0)), (.25, (-14, 0, 0)), (.4, (6, 8, 0)), (.7, (0, 0, 0))], 'Jaw': [(0, (4, 0, 0)), (.25, (34, 0, 0)), (.42, (-8, 0, 0)), (.7, (4, 0, 0))],
    'LFU': [(0, (0, 0, 0)), (.25, (-26, 0, 0)), (.4, (-6, 0, 0)), (.7, (0, 0, 0))], 'RFU': [(0, (0, 0, 0)), (.25, (-12, 0, 0)), (.4, (-20, 0, 0)), (.7, (0, 0, 0))], 'LFL': [(0, (0, 0, 0)), (.25, (30, 0, 0)), (.4, (0, 0, 0)), (.7, (0, 0, 0))],
    'Spine': [(0, (0, 0, 0)), (.25, (-8, 0, 0)), (.4, (8, 0, 0)), (.7, (0, 0, 0))], 'Tail1': [(0, (0, 0, 0)), (.3, (-30, 0, 0)), (.7, (0, 0, 0))]}, [(0, (0, 0, 0)), (.25, (0, .06, -.03)), (.4, (0, -.12, 0)), (.7, (0, 0, 0))])
finish(tris=6500, tex=1024)
