"""Shared colors and small sea-things for the Sunken Choir models."""
import sys; sys.path.insert(0, r'tools/blender')
from kit import *
def stone(n='stone'): return mat(n, (.27,.33,.33), (.12,.18,.2), scale=3, bump=.5, bumpscale=18, edge=.4, dirt=.75, low=(.09,.16,.12), lowto=(0,.45))
def bronze(n='bronze'): return mat(n, (.3,.19,.075), (.07,.22,.18), scale=4, bump=.35, metal=True, edge=.6, dirt=.7)
def wood(n='wood'): return mat(n, (.27,.17,.1), (.12,.09,.07), scale=4, bump=.6, bumpscale=22, stretch=(6,1,6), edge=.5, low=(.06,.12,.08), lowto=(0,.3))
def weed(n='weed'): return mat(n, (.13,.17,.05), (.035,.075,.04), scale=9, edge=.6, dirt=.6, bump=.4)
def barn(n='barn'): return mat(n, (.52,.5,.42), (.28,.28,.25), scale=14, bump=.5, edge=.4, dirt=.9)
def wax(n='wax'): return mat(n, (.8,.7,.5), (.5,.38,.22), scale=5, bump=.2, edge=.3)
def barnacles(spots, m, r=(.03,.06), seed=3):
    """little volcano shells; spots = [(point, outward normal)]"""
    R_ = random.Random(seed); out = []
    for p, n in spots:
        q = R_.uniform(*r); n = V(n).normalized(); k = 9
        o = lathe('barn', [(-q*.3, q*1.15), (q*.35, q*.85), (q*.95, q*.5), (q*.85, q*.3), (q*.3, q*.12)], m, k, lambda rr, z, a, s: (rr*(1+.14*math.cos(a*5)), z))
        o.data.transform(Matrix.Translation(V(p)) @ n.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation(R_.random()*6, 4, 'Z')); out.append(o)
    return join(out, 'barnacles') if len(out) > 1 else out[0]
def on_surface(o, n, seed=1, ok=None):
    """n random (point, normal) places on a part"""
    R_ = random.Random(seed); P = [p for p in o.data.polygons if not ok or ok(p.center, p.normal)]
    return [(p.center.copy(), p.normal.copy()) for p in R_.sample(P, min(n, len(P)))]
_sr = random.Random(11)
def strand(pts, w, m, twist=2.):
    """kelp: a flat, wavy, uneven ribbon"""
    P = catmull(pts, 4); j = lambda k: V((_sr.uniform(-1,1),_sr.uniform(-1,1),_sr.uniform(-.5,.5)))*w*k
    Q = [P[0]] + [q + j(.55) for q in P[1:]]; n = len(Q)
    return tube('weed', Q, [w*.5] + [w*_sr.uniform(.65,1.35)*(1-.45*i/n) for i in range(1,n-1)] + [w*.12], m, 6, 2, flat=.2, twist=twist*1.6)
