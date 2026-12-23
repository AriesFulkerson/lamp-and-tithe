import sys; sys.path[:0] = ['tools/blender', 'tools/blender/gear']
from _z4 import *
# THE SAINT'S HOOD: warm indigo felt with a moth's collar and long feather antennae; his wick burns up through the open crown, and a thin halo stands behind it
begin('z4shood', 34)
felt = mat('felt', (.17,.20,.52), (.085,.10,.31), scale=6, bump=.6, bumpscale=60, edge=.9, dirt=.8, dirtcolor=(.015,.015,.07))
lining = mat('lining', (.80,.55,.42), (.55,.32,.30), scale=6, bump=.3, edge=.4)
fur = mat('fur', (.80,.62,.44), (.48,.33,.30), scale=9, bump=1., bumpscale=55, stretch=(1,1,.4), edge=.5, dirt=.8, dirtcolor=(.20,.15,.20))
chit = mat('quill', (.40,.28,.30), (.22,.14,.20), scale=7, bump=.3, edge=.8); feath = mat('feather', (.95,.85,.66), (.74,.60,.52), scale=9, bump=.3, edge=.4, dirt=.4)
gold = mat('gold', (.90,.62,.25), (.55,.34,.13), metal=True, scale=8, bump=.2, edge=.8); halo = glow('halo', (1.,.78,.38), 1.0)
rr = random.Random(3)
# the hood: a soft shape open at the face, a little pointed at the back
def hf(r, z, a, s):
    b = -math.cos(a); k = max(0, z - 1.52)                                 # b: 1 at the back
    return r * (1 + .12 * max(0, b) ** 2 + .025 * math.sin(a * 7 + z * 9) * s), z + .05 * max(0, b) * (s < .5) * (1 - s * 2) - .04 * s * b
def cowl(gap, k, m, thick, nm): 
    o = lathe(nm, [(1.80,.062*k),(1.785,.115*k),(1.73,.195*k),(1.64,.232*k),(1.54,.245*k),(1.46,.27*k),(1.38,.32*k)], m, 72, hf, gap=0., thick=0.)
    bm = bmesh.new(); bm.from_mesh(o.data)
    def face(c): a = math.atan2(c.x, -c.y); w = .80 * math.sqrt(max(0, 1 - ((c.z - 1.47) / .235) ** 2)) if c.z > 1.47 else .80; return abs(a) < w and c.z < 1.71
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if face(f.calc_center_median())], context='FACES'); bm.to_mesh(o.data); bm.free(); modify(o, 'SMOOTH', factor=.5, iterations=3); place(o, (0, .025, 0)); fit(o, .02)
    if thick: modify(o, 'SOLIDIFY', thickness=thick, offset=1)
    return o
c = cowl(0, 1., felt, .026, 'cowl'); paint(c, lining, lambda co, n: (co.x * n.x + (co.y - .025) * n.y) < -.02 and co.z < 1.76); bind(c, ['Head', 'Neck'])
# rolled face edge and a gold ring where the wick comes through
E_ = []
for i in range(25):
    t = -1 + 2 * i / 24; an = t * pi / 2; a = math.sin(an) * .80; z = 1.42 + (math.cos(an) * .285 if abs(t) < 1 else 0); r = np.interp(z, [1.40,1.46,1.54,1.64,1.73], [.325,.285,.262,.250,.215]); E_.append((math.sin(a) * r, .02 - math.cos(a) * r, z))
e = tube('edge', E_, .021, felt, 8, 2); fit(e, .015); bind(e, ['Head', 'Neck']); g = tube('edge2', [(x * 1.02, y - .012, z + .012) for x, y, z in E_], .0085, gold, 5, 2); bind(g, ['Head', 'Neck'])
cr = torus('ring', .072, .014, (0,.045,1.825), gold, (-8,0,0), 24, 8); bind(cr, 'Head')
# fur collar: a big soft ruff with tufts
ru = blob('ruff', [((math.sin(a)*(.285), .04-math.cos(a)*.275, 1.385+.03*math.cos(a+pi)), (.092,.085,.075)) for a in [TAU*i/14 for i in range(14)]], fur, .016, 3); sculpt(ru, .034, 12, 'ridged', 2, stretch=(1,1,.45)); bind(ru, ['Spine2','Neck']); T = []
for i in range(46):
    a = TAU * i / 46 + rr.uniform(-.06,.06); R = .335 + rr.uniform(-.03,.02); z = 1.37 + rr.uniform(-.03,.05); T.append(lock((math.sin(a)*(R-.03), .04-math.cos(a)*(R-.03)*.96, z), (math.sin(a), -math.cos(a), -.30+rr.uniform(-.25,.45)), rr.uniform(.11,.17), .046, fur, .6, i))
T = budget(join(T, 'tufts'), 9999); bind(T, ['Spine2','Neck'])
# antennae: two combs as long as his arms, sweeping out, up and back
for s in (1, -1):
    P = [V((s*.085,-.13,1.76)), V((s*.17,-.20,1.89)), V((s*.35,-.19,2.00)), V((s*.55,-.10,2.05)), V((s*.72,.04,2.01)), V((s*.82,.19,1.90))]
    ob = [tube('ant', P, [.026,.022,.018,.015,.012,.007], chit, 6, 6)]; C_ = catmull(P, 7); N = len(C_)
    for i in range(4, N):
        q = C_[i]; t = (C_[min(i+1,N-1)] - C_[i-1]).normalized(); L = .165 * math.sin(pi * min(1, (i - 2) / (N - 1.5))) ** .6 + .02; sd = t.cross(V((0, -.65, .8))).normalized()
        for k in (1, -1):
            d = (sd * k + t * .55 + V((0, 0, .15))).normalized(); w = t * .0165; m1 = q + d * L * .55; tip = q + d * L + t * L * .15 + V((0, 0, -.02)); ob.append(from_data('f', [q - w, q + w, m1 + w * 1.15, m1 - w, tip], [(0,1,2,3),(3,2,4)], feath, False))
    o = join(ob, 'ant'); budget(o, 1300); bind(o, 'Head')
# halo: a thin ring of light behind and above the crown, carried by three gold pins
hc = V((0, .215, 1.86)); h = torus('halo', .275, .017, (0,0,0), halo, sides=36, tsides=5); place(h, hc, (52,0,0)); budget(h, 360); bind(h, 'Head')
Q = Euler((math.radians(52),0,0)).to_matrix(); pins = []
for a in (-90, -38, -142): p = hc + Q @ V((math.cos(math.radians(a))*.275, math.sin(math.radians(a))*.275, 0)); pins.append(p)
z_ = []
for i in range(0): a = 0; d = Q @ V((math.cos(a), math.sin(a), 0)); z_.append(tube('ray', [hc + d * .275, hc + d * .33, hc + d * .375], [.012,.010,.001], gold, 5, 2, cap=False))
for a in (-50, -130): d = Q @ V((math.cos(math.radians(a))*.275, math.sin(math.radians(a))*.275, 0)); c0, n0 = near(hc + d); z_.append(tube('pin', [hc + d, (hc + d).lerp(V((d.x*.55,.19,1.68)), .5), V((d.x*.5,.18,1.66))], .011, gold, 5, 3))
z_ = join(z_, 'rays'); bind(z_, 'Head')
pack(3500, 512, .015, emap=1)
