"""Choir Veil: a drowned chorister's halo. A pleated scallop shell stands up behind the candle, a wet veil falls from a tarnished circlet, strings of pearls hide the mouth."""
import sys; sys.path.insert(0, 'tools/blender')
import gear
from gear import *
begin('veil')
shell_m = mat('shell', (.2,.42,.46), (.09,.27,.36), scale=3, bump=.15, fine=.15, edge=.9, dirt=.95, dirtcolor=(.01,.05,.1))
pale = mat('pale', (.38,.52,.5), (.22,.4,.43), scale=5, bump=.15, fine=.15, edge=.5, dirt=.8, dirtcolor=(.03,.12,.18))
rim   = mat('rim', (.025,.11,.2), (.012,.05,.11), scale=6, bump=.15, edge=.7, dirt=.6)
cloth = mat('veil', (.09,.26,.34), (.03,.11,.18), scale=5, bump=.25, edge=.6, dirt=.9, stretch=(1,1,.25), low=(.03,.1,.12), lowto=(1.2,1.45))
silver= mat('silver', (.45,.5,.47), (.15,.27,.27), scale=6, bump=.3, metal=True, edge=.7, dirt=.8)
pearl = mat('pearl', (.7,.72,.66), (.5,.6,.63), scale=9, bump=0, fine=.05, edge=.1, dirt=.5, dirtcolor=(.12,.25,.32))
weed  = mat('weed', (.12,.2,.06), (.03,.09,.05), scale=9, edge=.6, dirt=.6, bump=.4)
drop_ = glow('dropglow', (.12,.62,.85), .55)

# the halo: ribs fan out, the edge is scalloped, the whole shell is cupped and leans back so the camera above sees its face
N, U0, C0, LEAN = 11, math.radians(118), V((0,.115,1.6)), math.radians(44)
up, fw = V((0, math.sin(LEAN), math.cos(LEAN))), V((0, -math.cos(LEAN), math.sin(LEAN)))
def halo(u, v, off=0):
    """u -1..1 around, v 0..1 outward"""
    a = u * U0; rib = math.cos(u * N * pi); R = .15 + v * (.35 + .1 * math.cos(a) ** 2 * (abs(a) < pi / 2) + .035 * v * rib)
    return C0 + V((1, 0, 0)) * math.sin(a) * R * 1.02 + up * math.cos(a) * R + fw * (.04 * rib * v + .1 * v * v + off)
nu, nv = 176, 16; vs = [halo(2*i/nu-1, j/nv) for i in range(nu+1) for j in range(nv+1)]; w = nv + 1
fan = from_data('halo', vs, [(i*w+j, i*w+j+1, (i+1)*w+j+1, (i+1)*w+j) for i in range(nu) for j in range(nv)], shell_m)
r2 = lambda c: ((c - C0).dot(up) ** 2 + c.x ** 2) ** .5
modify(fan, 'SOLIDIFY', thickness=.02, offset=0); paint(fan, rim, lambda c, n: r2(c) > .435 + .08 * max(0, (c - C0).dot(up) / max(r2(c), .01)) ** 2 or n.dot(fw) < -.35)
def ang(c): return math.atan2(c.x / 1.02, (c - C0).dot(up)) / U0
paint(fan, pale, lambda c, n: n.dot(fw) > -.35 and .19 < r2(c) < .43 + .08 * max(0, (c - C0).dot(up) / max(r2(c), .01)) ** 2 and math.cos(ang(c) * N * pi) > .72); bind(fan, 'Head')
for k in range(N + 1):                                        # a pearl on every rib, bigger toward the top
    u = (2 * k - N + (N % 2) * 0) / N
    if abs(u) > .99: continue
    p = halo(u, 1.0, .0); b = ball('pearl', .043 - .013 * abs(u), p, pearl, 3); bind(b, 'Head')
for sx in (1, -1):                                             # glowing drops hang from the low ends of the shell
    for u, L in ((.985, .16), (.82, .1)):
        p = halo(sx * u, .97); s = tube('string', [p, p - V((0,0,L*.5)), p - V((0,0,L))], .007, silver, 6, 3); bind(s, 'Head')
        d = lathe('drop', [(-.055,.002),(-.035,.03),(0,.03),(.05,.004)], drop_, 14); place(d, p - V((0,0,L+.03))); bind(d, 'Head')

# the wet veil: from the circlet, over the back and sides of the head
f = folds(.035, 13, .07, 4, .1)
v = lathe('cloth', [(1.755,.196),(1.7,.215),(1.6,.24),(1.5,.27),(1.41,.305),(1.33,.33)], cloth, 96, f, gap=2.35)
shape(v, lambda p: (p.x * (.98 if p.z > 1.5 else 1.0), p.y * (.95 if p.y > 0 else 1) + .012, p.z)); shape(v, lambda p: (p.x, p.y + .05 * max(0, min(1, (1.7 - p.z) * 6)) * max(0, p.y * 3.5), p.z)); fit(v, .055, 4); modify(v, 'SMOOTH', factor=.4, iterations=2); fit(v, .045); modify(v, 'SOLIDIFY', thickness=.014, offset=0); v['tris'] = 900; bind(v, 'Head')
c = torus('circlet', .2, .022, (0, .0, 1.735), silver, (-5,0,0), 48, 10); shape(c, lambda p: p + V((0,0,.012*math.cos(math.atan2(p.x,-p.y)*8)))); bind(c, 'Head')
for a in (-74,-58,-42,42,58,74):                            # strings of pearls over the face, longest at the sides
    q = math.radians(a); n = 4 + abs(a)//18; P = []; R = []
    for i in range(n * 4 + 1):
        t = i / 4 * .037; r = .212 + .03 * (t / .3); P.append((math.sin(q) * r, -math.cos(q) * r, 1.725 - t)); R.append(.0195 * abs(math.sin(i / 4 * pi)) ** .6 + .005)
    s = tube('beads', P, R, pearl, 8, 1); fit(s, .012); bind(s, 'Head')
    e = P[-1]; d = lathe('drop', [(-.045,.002),(-.028,.023),(0,.022),(.03,.004)], drop_, 12); place(d, V(e) + V((0,-.012,-.028))); bind(d, 'Head')
for z, w, dz in ((1.565,.86,.075),(1.535,.8,.12)):                # two more strings hang across the mouth, under his eyes
    P = [V((math.sin(w*t)*.25, -math.cos(w*t)*.25, z - dz*(1-t*t))) for t in [i/14 for i in range(-14,15)]]; P = catmull(P, 3); s = tube('swag', P, [.017*abs(math.sin(i/4*pi))**.6+.004 for i in range(len(P))], pearl, 8, 1); fit(s, .02); bind(s, 'Head')
g = lathe('gem', [(-.055,.002),(-.02,.036),(.02,.034),(.07,.003)], drop_, 14); place(g, (0,-.222,1.765)); bind(g, 'Head')
for sx, y in ((1,.06),(-1,.1),(1,.17)):                        # weed caught in the circlet
    s = tube('weed', [(sx*.2,y,1.76),(sx*.25,y+.02,1.68),(sx*.29,y+.03,1.55),(sx*.31,y+.02,1.42)], [.02,.034,.028,.006], weed, 8, 6, flat=.25, twist=5); bind(s, 'Head')
sys.path.insert(0, 'tools/blender/gear'); from _z4 import pack      # keeps a fair share of triangles for small parts
pack(3200, 512, .03)
