"""Sun-Woven Hood: a cowl of gold cloth with a loom-wheel halo: gold spokes round his flame, three threads woven between them."""
import sys, os; sys.path[:0] = ['tools/blender', 'tools/blender/gear']
from z7lib import *
begin('sunhood'); M = sunmats()
# ---- the cowl: a is measured from his back
Z = [(0, 1.735), (.22, 1.675), (.5, 1.55), (.72, 1.44), (1, 1.31)]; RX = [(0, .228), (.22, .285), (.5, .335), (.72, .335), (1, .465)]; RY = [(0, .235), (.22, .30), (.5, .355), (.72, .36), (1, .465)]; A = [(0, 108), (.3, 112), (.6, 122), (1, 152)]
def cowl(u, v):
    a = rad(lerpt(A, v)) * (u * 2 - 1); c = math.cos(a); k = 1 + (.032 + .05 * v) * math.cos(a * 13); front = max(0, -c)
    z = lerpt(Z, v) + .045 * c * (1 - v) - (.13 * (abs(math.cos(a * 6.5)) ** 1.3) - .04 + .04 * front) * max(0, (v - .74) / .26)
    return V((math.sin(a) * lerpt(RX, v) * k, .0 + c * lerpt(RY, v) * k, z))
NK = ['Spine2', 'Neck', 'Head']
def ccls(u, v): return 1 if v > .93 else 2 if v > .88 else 3 if v > .84 else 0
c = sheet('cowl', cowl, 150, 40, [M['gold'], M['metal'], M['red'], M['blue']], ccls, .022); fit(c, .016); wear(c, NK)
E_ = [cowl(0, v) for v in (1, .85, .7, .55, .4, .25, .1, 0)] + [cowl(u, 0) for u in (.15, .3, .5, .7, .85)] + [cowl(1, v) for v in (0, .1, .25, .4, .55, .7, .85, 1)]
b = braid('hem', [p + V((p.x, p.y, 0)).normalized() * .006 for p in E_], .015, .0155, [M['red'], M['blue'], M['pale']], 17, 6, 5); fit(b, .012); wear(b, NK)
# ---- the halo, built flat (front = -Y), then tilted up at the back
N = 26; parts = []; r0, r1 = .23, .40
def arc(a): return min(1, max(0, (abs(a) - 38) / 25))                       # a: degrees from the front; nothing hangs over his face
def web(u, v):
    a = rad(-138 + 276 * u); q = a / TAU * N; R = r0 + (r1 - r0) * v; sag = .012 * (1 - abs(math.cos(q * pi))) * (1 if v > .5 else 0)
    return V((math.sin(a) * (R - sag), math.cos(a) * (R - sag), .006 * math.cos(q * pi * 1.) * (1 if int(v * 9) % 2 else -1)))
parts.append(sheet('web', web, 156, 27, [M['red'], M['blue'], M['pale'], M['metal'], M['line']], lambda u, v: [3, 0, 0, 4, 1, 1, 4, 2, 2][min(8, int(v * 9))], .016))
parts += [torus('in', r0, .021, m=M['metal'], sides=40, tsides=8)]
for s in (0,): parts.append(tube('out', [V((math.sin(rad(a)) * r1, math.cos(rad(a)) * r1, 0)) for a in range(-138, 139, 12)], .0135, M['metal'], 7, 2))
for k in range(N):
    a = 360 * k / N - 180; f = arc(180 - abs(a)); L = (.56 if k % 2 == 0 else .465); L = .275 + (L - .275) * f; d = V((math.sin(rad(a)), math.cos(rad(a)), 0)); s = d.cross(V((0, 0, 1)))
    if k % 2 == 0: p = [d * (r0 - .005), d * (r0 + (L - r0) * .45), d * (r0 + (L - r0) * .8), d * L]; w = [.014, .026, .020, .002]
    else: p = [d * r0, d * (r0 + (L - r0) * .4) + s * .012 * f, d * (r0 + (L - r0) * .75) - s * .012 * f, d * L]; w = [.012, .022, .017, .002]
    parts.append(leaf('ray%d' % k, p, w, M['spoke'], None, camber=.9, thick=.018, nu=4, n=4))
H = join(parts, 'halo'); place(H, (0, -.002, 1.77), (33, 0, 0))
g = ball('gem', .036, (0, 0, 0), M['shine'], 3); place(g, (0, -.213, 1.655), (0, 0, 0), (.8, .5, 1.25)); fr = torus('gemf', .04, .011, (0, -.215, 1.655), M['metal'], (90, 0, 0), 20, 6)
for o in (H, g, fr): bind(o, 'Head')
finish_parts({'cowl': 800, 'hem': 420, 'halo': 1300, 'gem': 100, '': 80}, tex=512, q=64)
