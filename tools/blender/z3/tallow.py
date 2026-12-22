"""shared stuffs of the Tallow Market"""
import sys; sys.path.insert(0, r'tools/blender')
import kit
from kit import *
import random as R_

def stuffs():
    m = {}
    m['wax'] = mat('wax', (.86, .68, .36), (.62, .38, .13), scale=4, bump=.15, fine=.12, dirt=.75, dirtcolor=(.16, .06, .02), edge=.5, stretch=(1, 1, .35))
    m['pale'] = mat('pale', (.92, .86, .72), (.66, .54, .42), scale=4, bump=.12, fine=.1, dirt=.7, dirtcolor=(.2, .08, .07), edge=.4, stretch=(1, 1, .3))
    m['soot'] = mat('soot', (.09, .065, .06), (.035, .025, .03), scale=6, bump=.5, edge=.8, dirt=.6)
    m['wood'] = mat('wood', (.30, .165, .08), (.13, .065, .035), scale=5, bump=.6, bumpscale=22, stretch=(.25, 1, 1), edge=.6, dirt=.8)
    m['iron'] = mat('iron', (.17, .16, .19), (.07, .06, .08), metal=True, bump=.4, edge=.9)
    m['brass'] = mat('brass', (.72, .45, .12), (.36, .19, .05), metal=True, bump=.25, edge=.9)
    m['red'] = mat('red', (.50, .05, .04), (.22, .015, .025), scale=5, bump=.3, edge=.5, stretch=(1, 1, .3))
    m['cloth'] = mat('cloth', (.16, .12, .27), (.06, .045, .12), scale=6, bump=.5, bumpscale=60, stretch=(1, 1, .25), edge=.45, low=(.3, .2, .1), lowto=(0, .5))
    m['green'] = mat('green', (.07, .22, .16), (.02, .085, .08), scale=5, bump=.4, bumpscale=50, stretch=(1, 1, .25), edge=.5, low=(.28, .2, .09), lowto=(0, .45))
    m['leather'] = mat('leather', (.34, .13, .06), (.15, .05, .03), scale=6, bump=.6, edge=.7, dirt=.8)
    m['fire'] = glow('fire', (1, .62, .2), 1.3)
    m['ember'] = glow('ember', (1, .3, .06), 1.1)
    return m

def slim():
    """motions the game never plays on a boss"""
    for k in ('Running', 'Hit'): kit.RIG.src['clips'].pop(k, None)

def candle(at, r, h, wax, fire, lean=(0, 0), seed=0, drip=True, sides=12):
    """one fat used candle with a sagging rim, runs of wax and a flame; returns [wax parts], [flame parts]"""
    rr = R_.Random(seed); x, y, z = at; top = (x + lean[0], y + lean[1], z + h); ob = []
    ob.append(tube('candle', [(x, y, z), (x + lean[0] * .4, y + lean[1] * .4, z + h * .5), top], [r * 1.12, r, r * .95], wax, sides, 4))
    if drip:
        for i in range(3):
            a = rr.random() * TAU; L = h * rr.uniform(.35, .8); dx, dy = math.cos(a) * r * .9, math.sin(a) * r * .9
            ob.append(tube('run', [(top[0] + dx * .8, top[1] + dy * .8, top[2] - r * .1), (top[0] + dx * 1.1, top[1] + dy * 1.1, top[2] - L * .5), (x + dx * 1.15 + lean[0] * .3, y + dy * 1.15 + lean[1] * .3, top[2] - L)], [r * .22, r * .2, r * .34], wax, 7, 4))
    f = flame((top[0], top[1], top[2] + r * .25), r * .8, fire)
    return ob, [f]

def flame(at, r, fire):
    x, y, z = at
    return tube('flame', [(x, y, z), (x, y, z + r * .9), (x + r * .1, y, z + r * 2), (x, y, z + r * 3.4)], [r * .35, r * .75, r * .5, r * .03], fire, 8, 3)

def puddle(name, at, r, m, seed=0, h=.05):
    """wax that ran and set on the ground"""
    rr = R_.Random(seed); x, y = at; b = [((x, y, h * .2), (r, r, h))]
    for i in range(7):
        a = TAU * i / 7 + rr.random(); q = r * rr.uniform(.75, 1.25); s = r * rr.uniform(.2, .42); b.append(((x + math.cos(a) * q, y + math.sin(a) * q, h * .1), (s, s, h * .8)))
    return b
