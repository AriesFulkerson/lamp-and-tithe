import sys; sys.path.insert(0, r'tools/blender/z4')
from z4common import *
# THE SWADDLED: a pilgrim the Orchard wrapped up and would not let go. It hops. One arm got free and it still holds out a dead candle
start('z4bundle', 4, 61)
silk = mat('silk', (.86,.82,.72), (.56,.52,.50), scale=9, bump=.8, bumpscale=46, stretch=(1,1,3), edge=.6, dirt=.9, dirtcolor=(.09,.08,.17), low=(.38,.40,.48), lowto=(0,.3))
band = mat('band', (.62,.68,.78), (.36,.42,.58), scale=9, bump=.5, bumpscale=60, stretch=(1,1,4), edge=.6, dirt=.8)
skin = mat('skin', (.42,.38,.46), (.24,.20,.30), scale=8, bump=.4, edge=.5)
dark = mat('dark', (.05,.04,.08), (.03,.02,.05), scale=5)
wax = mat('wax', (.85,.76,.56), (.60,.48,.32), scale=6, bump=.2)
eye = glow('eye', (.60,.90,1.), 1.4); inner = glow('inner', (1.,.70,.32), 1.0)
b=blob('body',[((0,0,.20),(.20,.19,.20)),((0,.01,.48),(.30,.27,.28)),((0,.0,.80),(.27,.24,.24)),((.02,-.03,1.10),(.205,.20,.20)),((.05,-.02,1.32),(.10,.10,.14))],silk,.016,4)
shape(b,lambda c:V((c.x+.06*math.sin(c.z*4),c.y,c.z))); 
def wrap(c): return .018*(abs(math.sin(c.z*24+math.atan2(c.x,c.y)*2+2.*math.sin(c.z*3)))**.5)
nn=[v.normal.copy() for v in b.data.vertices]
for v,n in zip(b.data.vertices,nn): v.co+=n*wrap(v.co)
sculpt(b,.012,14)
# loose bands crossing it
for i,(z,t,r) in enumerate(((.34,14,.272),(.56,-17,.296),(.74,11,.274),(.93,-12,.236))):
    q=lathe('bd',[(.055,r),(0,r+.012),(-.055,r)],band,48,lambda rr,z,a,s:(rr*(1+.02*math.sin(a*5)),z+.01*math.sin(a*7)),thick=.014); place(q,(.06*math.sin(z*4),0,z),(t,t*.4,0))
for i,(x,y,z,L) in enumerate(((.30,.10,.52,.42),(-.28,.08,.72,.5),(.10,.27,.9,.6),(-.1,.25,.4,.3))):
    q=tube('end',[(x*.9,y*.9,z),(x*1.25,y*1.2,z-.08),(x*1.35,y*1.35,z-L*.6),(x*1.5,y*1.5,z-L)],[.05,.05,.045,.03],band,10,5,flat=.18)
# the face: a gap in the silk, two eyes looking out
h=ball('hole',(.12,.06,.135),(.045,-.185,1.13),dark,3); li=torus('lip',.125,.032,(.045,-.195,1.13),silk,(82,0,0),28,9); shape(li,lambda c:V((c.x,c.y,1.13+(c.z-1.13)*1.15))); sculpt(li,.012,16,'ridged')
f=blob('face',[((.045,-.185,1.14),(.075,.05,.09)),((.045,-.215,1.10),(.02,.03,.035))],skin,.009,3)
for s in (1,-1): e=ball('eye',(.026,.014,.030),(.045+s*.036,-.232,1.150),eye,2)
tube('fold',[(.05,0,1.42),(.10,.04,1.56),(.20,.08,1.60),(.27,.08,1.52)],[.07,.05,.035,.006],silk,10,6)
# a warm split low on the side: something else is in there with it
q=ball('split',(.05,.03,.13),(-.205,-.185,.52),inner,3); place(q,(0,0,0),(0,0,0))
# the free arm
a=tube('arm',[(-.24,-.02,.92),(-.42,-.14,.96),(-.46,-.34,1.06),(-.42,-.44,1.14)],[.062,.045,.036,.030],skin,11,7); sculpt(a,.008,16,'ridged')
for i in range(4): x=(i-1.5)*.02; tube('f',[(-.42+x,-.44,1.13),(-.42+x*1.4,-.50,1.16),(-.42+x*1.1,-.51,1.21)],[.014,.012,.005],skin,6,3)
c=tube('candle',[(-.42,-.475,1.10),(-.42,-.475,1.24),(-.415,-.475,1.38)],[.034,.032,.030],wax,12,4); drips('d',[(-.45,-.49,1.36),(-.39,-.49,1.37),(-.42,-.51,1.35)],wax,(.06,.15),.010,3); tube('w',[(-.415,-.475,1.38),(-.41,-.475,1.42),(-.395,-.475,1.445)],.007,dark,5,3)
for i in range(5): a=TAU*i/5; tube('foot',[(math.sin(a)*.1,math.cos(a)*.1,.08),(math.sin(a)*.24,math.cos(a)*.22,.04),(math.sin(a)*.34,math.cos(a)*.3,.01)],[.06,.045,.01],silk,7,4,flat=.6)
fin(4500,768,384)
