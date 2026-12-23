import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from z3_common import *
# Bridal Shroud: a pale shroud gone stiff with wax, dripped lace over the shoulders, laced down the back in blood red, a long torn train
begin('z3shroud', 6); rr = random.Random(6)
ivory = mat('ivory', (.70, .60, .55), (.42, .31, .30), scale=3.5, bump=.3, bumpscale=40, fine=.12, dirt=.85, dirtcolor=(.24, .10, .09), edge=.45, stretch=(1, 1, .22), low=(.40, .20, .13), lowto=(.02, .42))
lace = mat('lace', (.84, .74, .58), (.60, .46, .32), scale=6, bump=.12, fine=.08, dirt=.8, dirtcolor=(.34, .16, .10), edge=.5)
red = mat('red', (.55, .05, .045), (.30, .02, .03), scale=8, bump=.5, dirt=.6)
sm = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
def fall(r, z, a, v):
    q = sm(v, .12, .9); w = math.sin(a * 9 + 1) * .6 + math.sin(a * 14 + 2.3 + math.sin(a * 3)) * .4; bk = max(0, -math.cos(a)); r *= 1 + .085 * w * q
    h = max(0, (v - .82) / .18); t = abs(math.sin(a * 4.5 + .4)) ** .7 * .10 + abs(math.sin(a * 11 + 1)) * .045
    r -= h * t * (1.9 * bk + .2); return r, max(.058, z + h * t * (1.35 - bk * .9))
cloth, at = drape('cloth', [(1.43, .27), (1.35, .345), (1.15, .37), (.85, .385), (.50, .47), (.20, .68), (.06, 1.0)], [(1.41, .22), (1.355, .35), (1.22, .49), (1.0, .55), (.70, .54), (.38, .56), (.09, .64)],
    [(1.38, .23), (1.28, .30), (1.1, .37), (.9, .40), (.6, .42), (.4, .44), (.1, .46)], ivory, lambda v: .25 + 1.3 * sm(v, .08, .42), 110, 40, fall)
noarms(); fit(cloth, .02); trim(cloth, lambda c: c.z > (1.25 if c.y > -.05 else 1.19)); lo(cloth, 1000)
# the lace: a stiff mantle whose hem is a row of scallops, every point run into a long drip
N = 13
def scal(r, z, a, v): h = sm(v, .45, 1); c = abs(math.cos(a * N / 2)); g = sm(v, .06, .5); return r * (1 + (.035 * math.sin(a * 21 + math.sin(a * 4)) + .02 * math.sin(a * 34 + 1)) * g + .03 * math.cos(a * N) * h), z - h * .085 * c ** 1.6
OPEN = lambda v: .10 + .62 * sm(v, .05, 1)
mant, mt = drape('mantle', [(1.45, .285), (1.38, .355), (1.27, .40), (1.13, .425)], [(1.43, .24), (1.385, .37), (1.27, .49), (1.14, .56)], [(1.40, .235), (1.31, .31), (1.22, .345), (1.12, .36)], lace, OPEN, 170, 16, scal)
fit(mant, .035); sculpt(mant, .006, 9, seed=2); lo(mant, 1000)
sp = []; loops = []
for k in range(N):
    a = TAU * k / N; u = (a - pi) / (pi - OPEN(1))
    if abs(u) > .97: continue
    p, n = mt(u, .985); sp.append(p + n * .012)
drip = lo(drips('drip', sp, lace, (.07, .20), .026, 3), 420)
roll = lo(tube('roll', [mt(u, .03)[0] + mt(u, .03)[1] * .012 + V((0, 0, .008)) for u in [i / 12 * 1.98 - .99 for i in range(13)]], .026, lace, 8, 3), 200)
# red lacing down the back, a slack bow, two tails lying on the train
R = []
b, bn = at(0, .28)
for i in range(5):
    v0, v1 = .30 + i * .085, .30 + (i + 1) * .085
    for s in (1, -1): p, n = at(.075 * s, v0); q, n2 = at(-.075 * s, v1); R.append(tube('red', [p + n * .012, (p + q) / 2 + (n + n2) * .02, q + n2 * .012], .012, red, 6, 3))
for s in (1, -1):
    R.append(tube('red', [b + bn * .035, b + bn * .06 + V((.09 * s, 0, .055)), b + bn * .05 + V((.17 * s, 0, .01)), b + bn * .05 + V((.09 * s, 0, -.045)), b + bn * .035], [.02, .032, .036, .03, .018], red, 8, 5, .4))
    R.append(tube('red', [b + bn * .04] + [at((.03 + .05 * v) * s + .02 * math.sin(v * 9), v)[0] + at(.05 * s, v)[1] * .03 for v in (.42, .58, .74, .88)], [.018, .024, .028, .032, .02], red, 7, 5, .35))
R.append(ball('red', (.034, .03, .034), b + bn * .045, red, 2)); lac = lo(join(R, 'lacing'), 560)
# throat: a wax seal with the red cord pressed in it
fp = mt(1, .16)[0]; seal = blob('seal', [((math.sin(k) * .035, 0, math.cos(k * 1.1) * .035), (.03, .018, .03)) for k in range(7)], red, .008, 2); place(seal, (0, fp.y - .02, fp.z - .01), 0 or (0, 0, 0), 1.25); lo(seal, 90)
wear(cloth, CLOAK); even(cloth); calm(cloth); wear(mant, CLOAK); even(mant); follow_all(roll, mant)
follow_all(drip, mant)
follow_all(lac, cloth); follow(seal, mant)
ship()
