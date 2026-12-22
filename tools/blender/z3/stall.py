import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tallow import *
start('z3stall', 3); m = stuffs(); rr = R_.Random(3)
strip = mat('strip', (.55, .07, .05), (.30, .02, .03), scale=5, bump=.4, stretch=(1, .3, 1), edge=.4, dirt=.6)
cream = mat('cream', (.80, .62, .36), (.52, .34, .17), scale=5, bump=.4, stretch=(1, .3, 1), edge=.4, dirt=.6)
# crooked posts
for x, y, h in ((-1.0, -.55, 1.75), (1.02, -.55, 1.68), (-.98, .55, 2.25), (1.0, .55, 2.3)): tube('post', [(x, y, 0), (x + rr.uniform(-.04, .04), y, h * .5), (x + rr.uniform(-.05, .05), y, h)], [.075, .06, .065], m['wood'], 9, 4)
# sagging awning in broad stripes, wax caked on it
N, K = 36, 14; vs = []; fs = []
for i in range(N + 1):
    for k in range(K + 1):
        u, v = i / N, k / K; x = -1.28 + 2.56 * u; y = -1.0 + 1.75 * v; z = 1.72 + .62 * v - .16 * math.sin(pi * u) * math.sin(pi * min(1, v * 1.1)) + .025 * math.sin(u * 40)
        if k == 0: z -= .16 + .07 * abs(math.sin(u * pi * 9)); y += .04
        vs.append((x, y, z))
for i in range(N):
    for k in range(K): a = i * (K + 1) + k; fs.append((a, a + K + 1, a + K + 2, a + 1))
aw = from_data('awning', vs, fs, strip); paint(aw, cream, lambda c, n: int((c.x + 1.28) / 2.56 * 9) % 2 == 1); modify(aw, 'SOLIDIFY', thickness=.035, offset=0)
wx = []
for i in range(11): x = rr.uniform(-1.1, 1.1); wx.append(((x, rr.uniform(-.3, .5), 2.02 + rr.uniform(-.05, .05)), (rr.uniform(.1, .22), rr.uniform(.12, .25), .05)))
# counter: planks, cloth front, goods
for i in range(4): box('plank', (2.1, .19, .06), (rr.uniform(-.03, .03), -.72 + i * .2, .86 + rr.uniform(-.01, .01)), m['wood'], .012, (rr.uniform(-2, 2), 0, rr.uniform(-1, 1)))
fr = from_data('front', [(-1.0 + 2.0 * i / 40, -.80 - .035 * math.sin(i * 1.1) - .02 * k, .86 - .78 * k / 8 + (0.05 * abs(math.sin(i * .9)) if k == 8 else 0)) for i in range(41) for k in range(9)], [(i * 9 + k, i * 9 + 9 + k, i * 9 + 10 + k, i * 9 + k + 1) for i in range(40) for k in range(8)], m['cloth']); modify(fr, 'SOLIDIFY', thickness=.03, offset=0)
box('back', (2.0, .06, .95), (0, .5, .55), m['wood'], .015); box('shelf', (1.9, .28, .05), (0, .42, 1.35), m['wood'], .012)
cw, fl = [], []
for i in range(13):
    x = -.92 + i * .153; r = rr.uniform(.035, .065); a, b = candle((x, -.62 + rr.uniform(-.1, .22), .88), r, rr.uniform(.10, .36), [m['wax'], m['pale'], m['red']][i % 3], m['fire'], (rr.uniform(-.02, .02), 0), i, True, 9); cw += a; fl += b if i % 2 else []
    if not i % 2: drop(b[0])
for i in range(8): a, b = candle((-.8 + i * .22, .42, 1.37), .045, rr.uniform(.12, .32), m['pale'] if i % 2 else m['wax'], m['fire'], (0, 0), i + 30, False, 8); (fl.extend(b) if i % 3 == 0 else drop(b[0]))
# tapers hanging in pairs from the front beam, and one that is shaped like a child
tube('beam', [(-1.15, -.68, 1.60), (0, -.7, 1.55), (1.15, -.68, 1.58)], .035, m['wood'], 8, 5)
for i in range(9):
    x = -.95 + i * .235
    if i == 6: blob('doll', [((x, -.72, 1.36), (.05, .05, .06)), ((x, -.72, 1.22), (.06, .05, .10)), ((x, -.72, 1.07), (.08, .065, .09)), ((x + .06, -.72, 1.2), (.025, .03, .08)), ((x - .06, -.72, 1.2), (.025, .03, .08))], m['pale'], .012, 3); tube('cord', [(x, -.7, 1.56), (x, -.72, 1.40)], .008, m['soot'], 5, 2); continue
    for s in (-.035, .035): L = rr.uniform(.26, .42); tube('tap', [(x + s * .4, -.70, 1.55), (x + s, -.71, 1.46), (x + s, -.71, 1.46 - L)], [.006, .017, .028], m['wax'] if i % 2 else m['red'], 7, 3)
drips('edge', [(-1.2 + i * .2, -.97, 1.56) for i in range(13)], m['wax'], (.08, .26), .028, 4)
blob('cake', wx, m['wax'], .028, 3)
finish(tris=3000, tex=512, cage=.02)
