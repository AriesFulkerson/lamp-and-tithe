"""Shared pieces of the Red Vigil: materials, plates, cloth, swords. Import after start()."""
import sys; sys.path.insert(0, r'tools/blender')
from kit import *
from kit import _n, _mix, _ramp

class Mats: pass
def mats():
    M = Mats()
    M.iron = mat('iron', (.3, .29, .32), (.12, .095, .1), scale=5, bump=.5, bumpscale=26, metal=True, edge=.6, dirt=.75, dirtcolor=(.07, .03, .02))
    M.rust = mat('rust', (.3, .115, .05), (.12, .06, .045), scale=7, bump=.7, bumpscale=30, edge=.35, dirt=.7)
    M.brass = mat('brass', (.4, .22, .065), (.13, .07, .03), scale=6, bump=.4, metal=True, edge=.6, dirt=.8, dirtcolor=(.06, .03, .01))
    M.red = mat('red', (.34, .02, .02), (.085, .012, .014), scale=5, bump=.45, bumpscale=60, edge=.35, dirt=.7, low=(.075, .04, .03), lowto=(.1, .7))
    M.redhi = mat('redhi', (.42, .024, .02), (.1, .012, .014), scale=4, bump=.45, bumpscale=60, edge=.4, dirt=.65)
    M.cloth = mat('cloth', (.26, .2, .16), (.14, .1, .085), scale=6, bump=.5, bumpscale=50, edge=.35, dirt=.7, low=(.07, .045, .032), lowto=(.05, .6))
    M.leather = mat('leather', (.22, .105, .05), (.1, .045, .022), scale=7, bump=.5, bumpscale=35, edge=.5)
    M.wood = mat('wood', (.3, .18, .1), (.14, .075, .04), scale=5, bump=.8, bumpscale=18, stretch=(1, 1, .14), edge=.45)
    M.woodx = mat('woodx', (.3, .18, .1), (.14, .075, .04), scale=5, bump=.8, bumpscale=18, stretch=(.14, 1, 1), edge=.45)
    M.bone = mat('bone', (.72, .62, .46), (.45, .33, .2), scale=8, bump=.35, edge=.3, dirt=.8, dirtcolor=(.1, .04, .02))
    M.mud = mat('mud', (.12, .07, .048), (.06, .034, .026), scale=6, bump=.9, bumpscale=20, edge=.25)
    M.skin = mat('skin', (.4, .27, .22), (.24, .13, .11), scale=9, bump=.5, edge=.25, dirt=.8, dirtcolor=(.1, .02, .015))
    M.eye = glow('eye', (1., .36, .06), 1.7)
    M.hot = glow('hot', (1., .2, .03), .8, (.5, .1, .03))
    M.ember = glow('ember', (1., .3, .05), 1.2)
    return M

def shell(name, c, r, m, thick=.018, cutz=-.1, rot=(0, 0, 0), dents=.012, seed=0, keep=None):
    """a hammered plate: part of an ellipsoid, open underneath"""
    o = ball(name, 1, (0, 0, 0), m, 4)
    bm = bmesh.new(); bm.from_mesh(o.data)
    kill = [f for f in bm.faces if (f.calc_center_median().z < cutz if keep is None else not keep(f.calc_center_median()))]
    bmesh.ops.delete(bm, geom=kill, context='FACES'); bm.to_mesh(o.data); bm.free()
    s = (r,) * 3 if isinstance(r, (int, float)) else r
    o.data.transform(Matrix.Diagonal((*s, 1))); sculpt(o, dents, 6, seed=seed)
    modify(o, 'SOLIDIFY', thickness=thick, offset=0); return place(o, c, rot)

def sheet(name, fn, nu, nv, m, thick=.014):
    """cloth from fn(u, v) -> point, u and v 0..1; fn may return None for a hole"""
    vs = []; ix = {}; fs = []
    for i in range(nu + 1):
        for j in range(nv + 1):
            p = fn(i / nu, j / nv)
            if p is not None: ix[i, j] = len(vs); vs.append(p)
    for i in range(nu):
        for j in range(nv):
            q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
            if all(k in ix for k in q): fs.append([ix[k] for k in q])
    o = from_data(name, vs, fs, m); modify(o, 'SOLIDIFY', thickness=thick, offset=0); return o

def rag(u, v, seed=0, deep=.22):
    """how far down (0..1) a torn cloth reaches at u: use to cut v"""
    s = seed * 3.7
    return 1 - deep * (.5 + .5 * math.sin(u * 17 + s)) * (.6 + .4 * math.sin(u * 41 + s * 2)) - .5 * deep * max(0, math.sin(u * 7 + s)) ** 3

def blade(name, L, w, m, t=.016, tip=.22, notch=0, seed=0):
    """a sword blade standing on z=0 pointing up; notch = bites taken out of the edge"""
    r = random.Random(seed); n = 14; vs = []; fs = []; bite = [1 - (notch if r.random() < .3 else 0) for _ in range(n + 1)]
    for i in range(n + 1):
        z = L * i / n; k = min(1, (L - z) / (L * tip)) ** .8; a = w * max(k, .02)
        vs += [(-a * bite[i], 0, z), (0, -t * max(k, .1), z), (a * bite[-i - 1], 0, z), (0, t * max(k, .1), z)]
    for i in range(n):
        for k in range(4): q = (k + 1) % 4; fs.append((i * 4 + k, i * 4 + q, i * 4 + 4 + q, i * 4 + 4 + k))
    fs += [(0, 1, 2, 3), tuple(n * 4 + k for k in (3, 2, 1, 0))]
    return from_data(name, vs, fs, m, smooth=False)

def sword(name, L, M, w=.05, seed=0, rusty=True, tilt=0):
    """whole sword, hilt end at the origin, blade up. returns one object"""
    b = blade(name, L, w, M.rust if rusty else M.iron, notch=.45, seed=seed); place(b, (0, 0, L * .27))
    g = tube(name, [(-w * 3.4, 0, L * .25), (-w * 1.6, 0, L * .275), (0, 0, L * .27), (w * 1.6, 0, L * .275), (w * 3.4, 0, L * .25)], [w * .5, w * .33, w * .5, w * .33, w * .5], M.iron, 10, 4)
    h = tube(name, [(0, 0, L * .03), (0, 0, L * .14), (0, 0, L * .27)], [w * .32, w * .42, w * .34], M.leather, 10, 4)
    p = ball(name, w * .62, (0, 0, L * .01), M.brass, 2)
    return join([b, g, h, p], name)

def sun_rays(name, n, r0, r1, m, a0=0, a1=pi, wid=.5, thick=.02, wave=.25, alt=.72):
    """flame-shaped rays in the XZ plane around the origin (a flat iron sun)"""
    ob = []
    for i in range(n):
        a = a0 + (a1 - a0) * (i + .5) / n if abs(a1 - a0) < TAU - .01 else a0 + TAU * i / n
        R = r1 if i % 2 == 0 else r0 + (r1 - r0) * alt; step = abs(a1 - a0) / n * wid; vs = []; fs = []; k = 7
        for j in range(k + 1):
            t = j / k; r = r0 + (R - r0) * t; w = step * r0 * (1 - t) ** .8 + .001; b = a + math.sin(t * pi * 1.6) * wave * step
            d = V((math.cos(b), 0, math.sin(b))); s = V((-math.sin(b), 0, math.cos(b)))
            for q in (-1, 1): vs += [d * r + s * w * q + V((0, -thick / 2, 0)), d * r + s * w * q + V((0, thick / 2, 0))]
        for j in range(k):
            A = j * 4; B = A + 4; fs += [(A, A + 2, B + 2, B), (A + 1, B + 1, B + 3, A + 3), (A, B, B + 1, A + 1), (A + 2, A + 3, B + 3, B + 2)]
        fs += [(0, 1, 3, 2), (k * 4, k * 4 + 2, k * 4 + 3, k * 4 + 1)]; ob.append(from_data(name, vs, fs, m, smooth=False))
    return join(ob, name)

def ray(name, at, d, back, r0, L, w, m, hot=None, bendy=.07, snap=False):
    """one blown-back flame of iron: from at + d*r0 outward along d, curling toward back"""
    d = V(d).normalized(); back = V(back); s = d.cross(back.normalized()).normalized(); LL = L * (.35 if snap else 1); at = V(at)
    q = lambda f, b, k: at + d * (r0 + LL * f) + back * (b * L) + s * (k * L)
    o = tube(name, [q(0, 0, 0), q(.35, .05, bendy), q(.7, .22, -bendy), q(1, .5, bendy * .7)], [w, w * .92, w * .6, w * .22 if not snap else w * .6], m, 8, 5, flat=.42)
    if hot and not snap: tip = at + d * (r0 + LL * .74); paint(o, hot, lambda c, n: (c - tip).dot(d) > 0)
    return o

_EM = {}
def emblem_mat(m, m2):
    """m with m2's color where the point attribute 'mark' is high: smooth painted signs on cloth"""
    k = m.name + '>' + m2.name
    if k in _EM: return _EM[k]
    q = m.copy(); q.name = k; nt = q.node_tree; nd, s = m['_c'].split('|'); col = nt.nodes[nd].outputs[int(s)]
    b = [e.default_value[:3] for n in m2.node_tree.nodes if n.type == 'MIX' for e in n.inputs if e.enabled and e.type == 'RGBA' and not e.is_linked][:2]
    at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'mark'; at.attribute_type = 'GEOMETRY'
    nz = _n(nt, 'ShaderNodeTexNoise', Scale=14, Detail=6); lit = _mix(nt, _ramp(nt, nz.outputs[0], .35, .65), b[0], b[1])
    r = _mix(nt, _ramp(nt, at.outputs['Fac'], .4, .6), col, lit); nt.links.new(r, nt.nodes[q['_n']].inputs['Base Color'])
    q['_c'] = '%s|%d' % (r.node.name, list(r.node.outputs).index(r)); _EM[k] = q; return q

def flag(name, top, w, h, m, seed=0, nu=44, nv=52, sag=.06, blow=(0, .1, 0), deep=.3, holes=5, emblem=None, m2=None, edge=None, thick=.014):
    """a hanging torn banner: top = middle of its upper edge. emblem(x, z) true -> m2; edge = glowing burnt rim material"""
    r = random.Random(seed); T_ = V(top); H = [(r.uniform(.15, .85), r.uniform(.45, .8), r.uniform(.03, .06)) for _ in range(holes if edge is None else 0)]
    ln = lambda u: rag(u, 0, seed + 1, deep)
    def fn(u, q):
        v = q * ln(u)
        if any(math.hypot((u - a) * w, (v - b) * h) < c_ for a, b, c_ in H): return None
        x = (u - .5) * w * (1 - .1 * v * math.sin(u * 5 + seed)); b = V(blow) * v ** 1.6
        return T_ + V((x, 0, -h * v - sag * math.sin(u * pi) * (1 - v))) + b + V((0, .06 * math.sin(u * 11 + v * 5 + seed) * (.25 + v), 0))
    o = sheet(name, fn, nu, nv, emblem_mat(m, m2) if emblem else m, thick)
    if emblem:
        A = o.data.attributes.new('mark', 'FLOAT', 'POINT'); st = w / nu / 5
        for k, p in enumerate(o.data.vertices):
            x, z = p.co.x - T_.x, p.co.z - T_.z; A.data[k].value = sum(bool(emblem(x + a * st, z + b * st)) for a in range(-2, 3) for b in range(-2, 3)) / 25
    if edge:
        def near(c):
            u = min(.999, max(0, (c.x - T_.x) / w + .5)); v = (T_.z - c.z) / h; return v > ln(u) - .035 - .03 * math.sin(u * 60)
        paint(o, edge, lambda c, n: near(c))
    return o

def sunplain(cx, cz, r, n=8):
    """the same sun painted in a hurry: a broken disc and fat bent rays"""
    def f(x, z):
        x -= cx; z -= cz; d = math.hypot(x, z); a = math.atan2(z, x)
        if d < r * .42: return not (r * .2 < d < r * .27)
        return r * .5 < d < r * (.98 - .14 * (int((a + 4) * n / TAU) % 2)) and math.cos((a + math.sin(d / r * 5) * .16) * n) > .1 + .75 * (d / r - .5) * 2
    return f

def sunmark(cx, cz, r, n=12):
    """emblem test: a painted sun with wavy rays"""
    def f(x, z):
        x -= cx; z -= cz; d = math.hypot(x, z); a = math.atan2(z, x)
        if d < r * .5: return not (d > r * .38 and d < r * .43) and not (abs(abs(x) - r * .17) < r * .07 and abs(z - r * .08) < r * .045) and not (abs(z + r * .17 - .4 * x * x / r) < r * .035 and abs(x) < r * .22)
        return d < r and math.cos((a + math.sin(d / r * 7) * .12) * n) > -.1 + 1.1 * (d / r - .5) * 1.7
    return f
