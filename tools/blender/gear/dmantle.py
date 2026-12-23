"""Drowned Mantle: a jellyfish of cloth. A pale scalloped shoulder cape with a net of pearls, and under it long wet strips of torn robe and kelp that never dry."""
import sys; sys.path.insert(0, 'tools/blender')
import gear
from gear import *
begin('dmantle')
pale = mat('pale', (.2,.42,.46), (.07,.23,.32), scale=4, bump=.2, fine=.15, edge=.9, dirt=.95, dirtcolor=(.02,.08,.14), stretch=(1,1,.35))
deep = mat('deep', (.03,.12,.22), (.012,.05,.11), scale=5, bump=.4, edge=.7, dirt=.8, stretch=(1,1,.2), low=(.02,.08,.09), lowto=(.05,.5))
teal = mat('teal', (.07,.25,.31), (.025,.1,.16), scale=5, bump=.4, edge=.6, dirt=.8, stretch=(1,1,.2), low=(.03,.12,.1), lowto=(.05,.45))
weed = mat('weed', (.17,.25,.07), (.05,.12,.05), scale=9, edge=.6, dirt=.6, bump=.25, stretch=(1,1,.4))
pearl= mat('pearl', (.7,.72,.66), (.5,.6,.63), scale=9, bump=0, fine=.05, edge=.1, dirt=.5, dirtcolor=(.12,.25,.32))
wet  = glow('wet', (.12,.62,.85), .55)
SHO = CLOAK + ['LeftArm','RightArm']
R_ = random.Random(5)
LEG = ['Hips','Spine','Spine1','Spine2','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg']
def oval(z):
    """half width and half depth of the long part at height z"""
    t = max(0, min(1, (1.3 - z) / 1.25)); return .4 + .2 * t ** 1.3, .32 + .2 * t ** 1.3
# the lining: deep blue cloth round the back, so there is never a gap between the strips
f = folds(.035, 12, .1, 3, .15)
b = lathe('lining', [(1.35,1),(1.0,1),(.6,1),(.3,1),(.12,1)], deep, 90, f, gap=2.9, thick=.016)
shape(b, lambda p: (p.x * oval(p.z)[0] * .94, p.y * oval(p.z)[1] * .94, p.z)); fit(b, .016); wear(b, LEG)
# strips: robe, kelp, robe
def strip(a, z0, z1, w, m, out, wave=.02, ph=0, frill=0):
    n = 26; vs = []; k = 6
    for i in range(n + 1):
        t = i / n; z = z0 + (z1 - z0) * t; X, Y = oval(z); o_ = out * min(1, t * 2.6) - .06 * max(0, 1 - t * 2.6) + .05 * t * t + wave * math.sin(t * 7 + ph); q = a + .06 * math.sin(t * 5 + ph) * t
        ww = w * (.8 + .35 * t) * (1 if t < .8 else max(.05, 1 - ((t - .8) / .2) ** 1.6)) * (1 + .12 * math.sin(t * 19 + ph))
        for j in range(k + 1):
            s = j / k * 2 - 1; e = q + s * ww / (.5 * (X + Y)); r = o_ + .028 * (1 - s * s) + frill * abs(s) ** 3 * math.sin(t * 34 + s * 2 + ph)
            vs.append((math.sin(e) * (X + r), -math.cos(e) * (Y + r), z))
    o = from_data('strip', vs, [(i*(k+1)+j, i*(k+1)+j+1, (i+1)*(k+1)+j+1, (i+1)*(k+1)+j) for i in range(n) for j in range(k)], m); modify(o, 'SOLIDIFY', thickness=.016, offset=0); fit(o, .02); wear(o, LEG); return o
M = 11
for i in range(M):
    a = math.radians(97 + (360 - 194) * i / (M - 1)); back = 1 - abs(i - 5) / 5
    strip(a, 1.2 + .09 * min(1, back * 2), (.09 if i % 2 else .2) + .03 * R_.random(), .085, teal if i % 2 else deep, .012 + .016 * (i % 2), ph=i * 1.7)
for i in range(6):
    a = math.radians(114 + (360 - 228) * (i + .1 * R_.uniform(-1, 1)) / 5); strip(a, 1.17 + (.07 if 0 < i < 5 else 0), .3 + .22 * R_.random() - (.16 if i in (2, 3) else 0), .042, weed, .055, ph=i * 2.3, frill=.02)
# the shoulder cape: a pale bell with a scalloped rim, like the body of a jellyfish
S = 14
def bell(r, z, a, s):
    rib = abs(math.cos(a * S / 2)); q = max(0, (s - .3) / .7); return r * (1 + .05 * q * rib), z + q * q * .085 * (1 - rib) ** 1.0 + .0 * q
def cape(name, prof, m, ky=.74):
    o = lathe(name, prof, m, 168, bell, gap=.5, thick=.02); shape(o, lambda p: (p.x, p.y * ky + .035 + .12 * max(0, p.y) * min(1, max(0, 1.47 - p.z) * 8), p.z - .3 * max(0, p.y) * max(0, 1.45 - p.z))); return o
c = cape('cape', [(1.49,.27),(1.475,.34),(1.41,.45),(1.31,.54),(1.17,.585)], pale); fit(c, .05, 3); wear(c, SHO)
ribm = mat('ribm', (.5,.6,.56), (.3,.45,.46), scale=5, bump=.15, fine=.15, edge=.5, dirt=.8, dirtcolor=(.03,.12,.18))
paint(c, ribm, lambda p, n: abs(math.cos(math.atan2(p.x, -(p.y - .035) / .74) * S / 2)) > .955 and p.z < 1.45)
col = lathe('collar', [(1.44,.27),(1.5,.31),(1.545,.37)], teal, 120, lambda r, z, a, s: (r * (1 + .05 * s * math.sin(a * 16)), z + .02 * s * math.cos(a * 8)), gap=1.3, thick=.018)
shape(col, lambda p: (p.x, p.y * .84 + .045, p.z)); fit(col, .012); wear(col, ['Spine2','Neck','LeftShoulder','RightShoulder'])
# pearls: one at each point of the rim, and drops that never fall
rimv = {}
for v in c.data.vertices:
    a = math.atan2(v.co.x, -v.co.y); rimv.setdefault(round(a * 60), []).append(v.co.copy())
from mathutils.kdtree import KDTree
out = [min(l, key=lambda p: p.z) for l in rimv.values()]
for i in range(S):
    a = TAU * i / S; a = (a + pi) % TAU - pi
    if abs(a) < .28: continue
    # lowest rim point close to the direction of this scallop's tip on the ellipse
    t = V((math.sin(a) * .62, -math.cos(a) * .46 + .035, 0)); p = min(out, key=lambda q: (q.x - t.x) ** 2 + (q.y - t.y) ** 2)
    o = ball('pearl', .03, p, pearl, 2); wear(o, SHO)
    if i % 2: d = lathe('drop', [(-.06,.002),(-.035,.027),(0,.026),(.05,.005)], wet, 12); place(d, p - V((0,0,.065))); wear(d, SHO)
# clasp: a pearl in a shell at the throat, with two strings
for sx in (1, -1):
    P = [V((sx*.15,-.24,1.4)), V((sx*.09,-.31,1.3)), V((0,-.325,1.255))]; C = catmull(P, 16); s = tube('beads', C, [.016*abs(math.sin(i/4*pi))**.6+.004 for i in range(len(C))], pearl, 8, 1); fit(s, .02); wear(s)
sys.path.insert(0, 'tools/blender/gear'); from _z4 import pack      # keeps a fair share of triangles for small parts
pack(3200, 512, .03)
