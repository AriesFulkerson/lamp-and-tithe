import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from z3_common import *
# Cloak of Small Pockets: forty stuffed pockets, coins spilling out, saddlebags on the shoulders, and one pocket watch still ticking
begin('z3ccloak', 9); rr = random.Random(9)
green = mat('green', (.045, .12, .085), (.022, .06, .045), scale=5, bump=.5, bumpscale=60, edge=.5, dirt=.85, dirtcolor=(.01, .03, .025), stretch=(1, 1, .4))
moss = mat('moss', (.24, .27, .10), (.12, .14, .05), scale=8, bump=.5, bumpscale=60, edge=.6, dirt=.9, dirtcolor=(.01, .04, .02))
teal = mat('plum', (.26, .075, .08), (.13, .035, .045), scale=8, bump=.5, bumpscale=60, edge=.6, dirt=.9, dirtcolor=(.03, .008, .01))
hide_ = mat('hide', (.40, .22, .09), (.22, .11, .045), scale=8, bump=.5, edge=.7, dirt=.9, dirtcolor=(.04, .02, .01))
gold = mat('gold', (.70, .46, .13), (.40, .23, .06), scale=9, bump=.12, metal=True, edge=.12, dirt=.4, dirtcolor=(.14, .06, .01))
trimm = mat('trim', (.62, .38, .10), (.36, .19, .05), scale=14, bump=.6, bumpscale=50, dirt=.7)
dial = glow('dial', (.22, .85, .45), .5, (.30, .55, .38)); black = mat('black', (.03, .03, .03), bump=0)
sm = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
def fall(r, z, a, v):
    q = sm(v, .15, .9); r *= 1 + (.045 * math.sin(a * 8 + .6) + .03 * math.sin(a * 13)) * q; h = sm(v, .90, .97); tab = sm(math.sin(a * 11), -.95, -.1); return r, z + h * (1 - tab) * .11
cloth, at = drape('cloth', [(1.44, .27), (1.36, .35), (1.15, .385), (.85, .41), (.50, .47), (.24, .55), (.09, .62)], [(1.42, .23), (1.37, .35), (1.24, .50), (1.0, .57), (.70, .56), (.38, .585), (.11, .64)],
    [(1.39, .235), (1.29, .30), (1.1, .37), (.9, .40), (.6, .42), (.4, .44), (.1, .46)], green, lambda v: .10 + 1.30 * sm(v, .16, .44), 110, 40, fall)
noarms(); fit(cloth, .02); lo(cloth, 640); wear(cloth, CLOAK); even(cloth); calm(cloth); P = []
def pouch(w, h, d, m, seed):
    """a stuffed pocket facing -Y, its flap buttoned down with a coin"""
    r_ = random.Random(seed); b = ball('pouch', 1, (0, 0, 0), m, 3); k = lambda x, p: math.copysign(abs(x) ** p, x)
    shape(b, lambda c: ((w * k(c.x, .62) * (1 - .16 * c.z)), -d * .35 + d * .85 * k(c.y, .8) * (1 - .35 * c.z), h * k(c.z, .62))); sculpt(b, w * .12, 1.6 / w * .6, seed=seed)
    vs = []; fs = []
    for i in range(9):
        for j in range(7):
            x = i / 4 - 1; q = j / 6; vs.append((w * 1.10 * x * (1 - .12 * q), -d * (.10 + 1.22 * math.sin(min(1, q * 1.25) * pi / 2) * (1 - .35 * x ** 4)) - .004, h * (1.04 - q * (.98 - .34 * x * x)) + .004))
    for i in range(8):
        for j in range(6): fs.append((i * 7 + j, i * 7 + j + 1, i * 7 + j + 8, i * 7 + j + 7))
    f = from_data('pouch', vs, fs, m); modify(f, 'SOLIDIFY', thickness=.010, offset=0); return b, f, V((0, -d * 1.30, h * .10))
def put(u, v, w, h, d, m, seed, k=44, spill=0, but=True, roll=None):
    p, n = at(u, v); n = V((n.x, n.y, n.z * .6)); ro = rr.uniform(-9, 9) if roll is None else roll; b, f, bt = pouch(w, h, d, m, seed); new = [lo(join([b, f], 'pouch'), k)]
    if but: c = coin(w * .24, gold, seed, .25, 7); place(c, bt); new.append(lo(c, 10))
    for i in range(spill): r = rr.uniform(.026, .034); c = coin(r, gold, seed * 7 + i, .16, 9); place(c, (rr.uniform(-.6, .6) * w, -d * .4 - i * .012, h * (1.0 + .22 * rr.random())), (rr.uniform(-25, 10), rr.uniform(-40, 40), rr.uniform(-35, 35))); new.append(lo(c, 24))
    for o in new: stick(o, p + n * .004, n, roll=ro); follow(o, cloth, p); P.append(o)
    return p, n
M = [moss, hide_, teal, moss, green, hide_, teal]; sd = 1
for row, (v, c, um) in enumerate(((.40, 5, .52), (.53, 6, .60), (.65, 6, .60), (.765, 7, .66), (.87, 7, .66))):
    for k in range(c):
        u = -um + 2 * um * (k + (.5 if row % 2 else .35)) / c + rr.uniform(-.02, .02); sd += 1
        if row == 1 and k == 3: W_ = (u, v); continue
        w = rr.uniform(.058, .082); put(u, v + rr.uniform(-.012, .012), w, w * rr.uniform(.95, 1.25), w * rr.uniform(.60, .85), M[(k * 3 + row * 2) % 7], sd, 26, (1 if rr.random() < .2 else 0), rr.random() < .3)
# saddlebags riding on the shoulders
for s in (1, -1): put(.53 * s, .235, .135, .125, .095, hide_, 90 + s, 70, 3, True, 0); put(.30 * s, .20, .085, .085, .07, moss, 94 + s, 50, 1, True, 0)
# the one that ticks: a watch hanging out of its pocket, its face lit
p, n = put(*W_, .088, .085, .07, teal, 77, 50, 0, False, 0)
w = [torus('watch', .056, .013, (0, 0, 0), gold, (90, 0, 0), 22, 7), cyl('watch', .056, .056, .022, (0, .004, 0), gold, (90, 0, 0), 20, 0), torus('watch', .016, .006, (0, 0, .078), gold, (90, 0, 0), 10, 5)]; w = join(w, 'watch')
face = cyl('dial', .046, .046, .008, (0, -.010, 0), dial, (90, 0, 0), 16, 0); hands = join([box('hand', (.007, .006, .036), (0, -.017, .016), black, 0), box('hand', (.026, .006, .007), (.012, -.017, 0), black, 0)], 'hand')
ch = chain('chain', [(0, 0, .09), (.045, -.03, .125), (.10, -.035, .07), (.13, .02, .11)], gold, .024, .005)
for o, k in ((w, 100), (face, 20), (hands, 24), (ch, 60)): stick(o, p + n * .085 - V((0, 0, .045)), n); follow(o, cloth, p); lo(o, k); P.append(o)
# collar rope and coins weighting the hem tabs
P.append(wear(lo(tube('rope', [at(u, .02)[0] + at(u, .02)[1] * .012 for u in [i / 14 * 1.96 - .98 for i in range(15)]], .024, trimm, 8, 3), 130), CLOAK))
for k in range(11):
    a = (pi / 2 + TAU * k) / 11; u = (a - pi) / (pi - 1.40)
    if abs(u) < .97: p, n = at(u, .945); c = coin(.038, gold, 120 + k); stick(c, p + n * .012, n); follow(c, cloth, p); P.append(lo(c, 24))
# clasp: two coins and a chain across the chest
for s in (1, -1): p, n = at(.965 * s, .17); c = coin(.046, gold, 130 + s, .2); stick(c, p + n * .022, n); follow(c, cloth, p); lo(c, 40)
ship(less=9)
