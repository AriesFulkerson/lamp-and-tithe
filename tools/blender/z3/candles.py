import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tallow import *
start('z3candles', 3); m = stuffs()
blob('pool', puddle('p', (0, 0), .40, m['wax'], 2, .05), m['wax'], .02, 3)
for i, (x, y, r, h, c) in enumerate([(0, .05, .095, .62, 'wax'), (.20, -.02, .07, .40, 'pale'), (-.19, .02, .08, .48, 'red'), (.06, -.22, .075, .28, 'pale'), (-.16, -.20, .06, .18, 'wax'), (.27, .19, .055, .22, 'red'), (-.05, .26, .06, .32, 'wax')]): candle((x, y, 0), r, h, m[c], m['fire'], (0, 0), i, True, 10)
finish(tris=900, tex=512)
