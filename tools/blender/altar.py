"""The altar of the three lamps: one stone, three gods. Vael's iron claws behind, Ysme's winged silver bowl right, Korr's heavy brass dish left.
  blender -b -t 6 -P tools/blender/altar.py -- [draft]   -> tools/blender/out/altar.js, copied to 3d/models/altar.js by hand
Flame seats (three.js axes, metres): Vael (0,1.62,-.60)  Ysme (.62,1.27,.36)  Korr (-.62,1.13,.36)"""
import sys; sys.path.insert(0, r'tools/blender')
from kit import *
start('altar', 0, 11); rr = random.Random(4)
stone = mat('stone', (.27,.25,.25), (.15,.13,.15), scale=4, bump=.7, bumpscale=24, edge=.7, dirt=.9)
char  = mat('char', (.25,.12,.11), (.11,.06,.07), scale=6, bump=.8, bumpscale=26, edge=.8, dirt=.9, dirtcolor=(.05,.01,.01))
pale  = mat('pale', (.27,.32,.41), (.15,.18,.26), scale=5, bump=.5, bumpscale=28, edge=.8, dirt=.9, dirtcolor=(.05,.08,.16))
ochre = mat('ochre', (.27,.18,.09), (.15,.09,.05), scale=5, bump=.7, bumpscale=24, edge=.8, dirt=.9, dirtcolor=(.09,.04,.01))
iron  = mat('iron', (.34,.09,.08), (.12,.05,.06), metal=True, scale=8, bump=.5, bumpscale=40, edge=1., dirt=.8)
silver= mat('silver', (.44,.50,.62), (.22,.27,.38), metal=True, scale=8, bump=.25, edge=.9, dirt=.9, dirtcolor=(.06,.09,.18))
brass = mat('brass', (.46,.24,.07), (.23,.11,.035), metal=True, scale=7, bump=.4, bumpscale=30, edge=.9, dirt=.9)
wax   = mat('wax', (.80,.64,.40), (.60,.40,.20), scale=6, bump=.15, edge=.4, dirt=.7, dirtcolor=(.30,.13,.05))
coal  = mat('coal', (.12,.08,.08), (.05,.03,.03), scale=9, bump=.8, edge=.4)
red = glow('red', (1.,.16,.05), 1.2); blue = glow('blue', (.28,.72,1.), 1.1); gold = glow('gold', (1.,.62,.14), 1.2); fire = glow('fire', (1.,.72,.34), 1.3)
STN = [char, pale, ochre]; GLW = [red, blue, gold]; MET = [iron, silver, brass]
D = [V((0,1,0)), V((.866,-.5,0)), V((-.866,-.5,0))]                       # where each god's side faces
Z = [1.50, 1.17, 1.02]; OUT = [.60, .72, .72]                              # height and reach of each seat
wob = lambda c: mnoise.noise(c*3.1+V((3,1,7)))*.55
def side(c):
    q = V((c.x,c.y,0)); a = math.atan2(q.x,-q.y)+wob(c); d = V((math.sin(a),-math.cos(a),0)); return max(range(3), key=lambda k:d.dot(D[k]))
def by_god(o, crack=.0, scale=4.):                                         # stone turns into each god's stone, with that god's light in the cracks
    for k in range(3): paint(o, STN[k], lambda c,n,k=k: side(c)==k)
    if crack:
        for k in range(3): paint(o, GLW[k], lambda c,n,k=k: side(c)==k and abs(mnoise.noise(c*scale+V((9,2,4))))<crack and mnoise.noise(c*1.7+V((1,8,3)))>-.02 and n.z<.97)
def block(r0,r1,a0,a1,z0,z1,m,sd):                                          # one dressed stone of a ring, chipped by hand
    nx=max(4,int((a1-a0)*r1/.028)); ny=max(3,int((r1-r0)/.035)); nz=max(3,int((z1-z0)/.030)); vs={}; fs=[]; V_=[]
    def v(i,j,k):
        if (i,j,k) not in vs: vs[(i,j,k)]=len(V_); V_.append((i/nx,j/ny,k/nz))
        return vs[(i,j,k)]
    for i in range(nx):
        for j in range(ny): fs+=[(v(i,j,nz),v(i+1,j,nz),v(i+1,j+1,nz),v(i,j+1,nz)),(v(i,j,0),v(i,j+1,0),v(i+1,j+1,0),v(i+1,j,0))]
        for k in range(nz): fs+=[(v(i,0,k),v(i+1,0,k),v(i+1,0,k+1),v(i,0,k+1)),(v(i,ny,k),v(i,ny,k+1),v(i+1,ny,k+1),v(i+1,ny,k))]
    for j in range(ny):
        for k in range(nz): fs+=[(v(0,j,k),v(0,j,k+1),v(0,j+1,k+1),v(0,j+1,k)),(v(nx,j,k),v(nx,j+1,k),v(nx,j+1,k+1),v(nx,j,k+1))]
    R=random.Random(sd); dz=R.uniform(-.014,.010); tl=R.uniform(-.018,.018); dr=R.uniform(-.018,.014); P=[]; wd=(a1-a0)*r1; dp=r1-r0; h=z1-z0; e=.020
    for x,y,z in V_:
        q=[(x-.5)*wd,(y-.5)*dp,(z-.5)*h]; hs=[wd/2,dp/2,h/2]; c=[max(-hs[i]+e,min(hs[i]-e,q[i])) for i in range(3)]; d=V(q)-V(c)   # rounded edges
        if d.length>e: q=list(V(c)+d*(e/d.length))
        A=(a0+a1)/2+q[0]/r1; r=(r0+r1)/2+q[1]+dr; lobe=1+.055*math.cos(3*(A-pi)); r*=lobe
        P.append((math.sin(A)*r,-math.cos(A)*r,(z0+z1)/2+q[2]+dz+tl*(x-.5)+(-.014*(y*y))))
    o=from_data('block',P,fs,m); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
    sculpt(o,.008,5,'noise',sd); sculpt(o,.006,13,'ridged',sd+3)
    for _ in range(R.choice([1,2,3])): p=o.data.vertices[R.randrange(len(P))].co.copy(); p.z=max(p.z,z1-.02); dent(o,p,R.uniform(.05,.11),R.uniform(.02,.05))
    return o
def ring(r0,r1,z0,z1,n,off,sd):
    cu=[0]+sorted((i+random.Random(sd+i).uniform(-.16,.16))/n for i in range(1,n))+[1]
    for i in range(n):
        a0,a1=[off+TAU*c for c in (cu[i],cu[i+1])]; g=.011/r1; A=(a0+a1)/2; k=max(range(3),key=lambda k:V((math.sin(A),-math.cos(A),0)).dot(D[k])); m=STN[k] if random.Random(sd*7+i).random()<.86 else stone
        block(r0,r1,a0+g,a1-g,z0,z1,m,sd*20+i)
    c=lathe('core',[(z1-.045,0),(z1-.045,r1*.5),(z1-.047,r1*.88),(z1-.065,r1*.915),(z0,r1*.915),(z0,0)],coal,96,lambda r,z,a,s:(r*(1+.055*math.cos(3*(a-pi))),z))   # light sleeps under the stones
    for k in range(3): paint(c,GLW[k],lambda c_,n,k=k: max(range(3),key=lambda j:V((c_.x,c_.y,0)).dot(D[j]))==k and mnoise.noise(c_*2.6+V((3,sd,1)))>-.12)
ring(.80,1.16,0,.17,15,.1,1); ring(.48,.88,.15,.355,10,.4,2); ring(.10,.56,.33,.52,6,.05,3)
k = box('kneel',(.74,.30,.11),(0,-1.19,.05),stone,.03); k = dense(k,.014); dent(k,(-.17,-1.19,.11),.15,.035); dent(k,(.17,-1.19,.11),.15,.035); sculpt(k,.010,8,'ridged',4)   # worn by knees

# the stem: three metals braided into one, then parting
ends = []
for i in range(3):
    b = math.atan2(D[i].x,-D[i].y); P = []; R = []
    for s in range(9):
        u = s/8; a = b-TAU*.72*(1-u); q = .20-.085*math.sin(u*pi); P.append((math.sin(a)*q,-math.cos(a)*q,.46+u*.46)); R.append([.115,.10,.088,.08,.076,.076,.078,.08,.078][s])
    z = Z[i]; o = OUT[i]
    for f,dz,r in ((.40,-.13 if i else -.24,.072),(.72,-.17 if i else -.27,.064),(.98,-.11,.066),(1.,-.02,.085)): P.append(tuple(D[i]*o*f+V((0,0,z+dz)))); R.append(r)
    s = tube('strand',P,R,MET[i],18,7); s = dense(s,.012)
    if i==0: sculpt(s,.018,9,'ridged',1,stretch=(1,1,.5)); paint(s,red,lambda c,n:abs(mnoise.noise(c*9))<.045 and mnoise.noise(c*2.3)>.0)
    if i==1: sculpt(s,.012,16,'ridged',2,stretch=(1,1,.22))
    if i==2: sculpt(s,.013,9,'cells',3)
    C = catmull([V(p) for p in P],6)
    if i==0:
        for q in range(16,len(C)-8,5): n=(C[q]-V((0,0,C[q].z))).normalized(); w=V((-n.y,n.x,0))*(1 if q%2 else -1); tube('thorn',[C[q],C[q]+(n*.5+w).normalized()*.10+V((0,0,.02)),C[q]+(n*.6+w).normalized()*.17+V((0,0,.08))],[.034,.022,.003],iron,8,3)
    if i==2:
        for q in (30,44,56): 
            if q<len(C)-1: r=torus('band',.088,.022,(0,0,0),brass,(0,0,0),24,8); t=(C[q+1]-C[q]).normalized(); r.data.transform(Matrix.Translation(C[q])@t.to_track_quat('Z','Y').to_matrix().to_4x4())
def seat(ob, i):
    for o in ob: place(o,(0,0,0),(0,0,math.degrees(math.atan2(D[i].x,-D[i].y)))); place(o,tuple(D[i]*OUT[i]+V((0,0,Z[i]))))

# Vael: a claw of black-red iron shut round its coals
ob=[]; c=lathe('cup',[(.10,.205),(.115,.235),(.09,.25),(.0,.20),(-.08,.10),(-.11,.02)],iron,48,lambda r,z,a,s:(r*(1+.03*math.sin(a*8)),z)); modify(c,'SOLIDIFY',thickness=.03,offset=-1); ob.append(c)
for q in range(7):
    a=TAU*(q+.5)/7; d=V((math.sin(a),-math.cos(a),0)); h=.50+.12*((q*3)%4)/3; w=V((-d.y,d.x,0))*.05
    b=tube('claw',[d*.17+V((0,0,-.03)),d*.27+V((0,0,.08)),d*.315+V((0,0,.26))+w*.5,d*.25+V((0,0,h*.83))+w,d*.13+V((0,0,h+.07))+w*1.6],[.050,.066,.058,.036,.003],iron,12,6,flat=.55); b=dense(b,.010); sculpt(b,.010,13,'ridged',q,stretch=(1,1,.5)); paint(b,red,lambda c,n,d=d: n.dot(d)<-.55 and c.z<.36 and abs(mnoise.noise(c*11))<.16); ob.append(b)
    ob.append(tube('barb',[d*.305+V((0,0,.20)),d*.38+V((0,0,.24)),d*.41+V((0,0,.33))],[.032,.020,.002],iron,8,3))
for q in range(15): a=rr.uniform(0,TAU); r=rr.uniform(0,.15); e=rock('ember',rr.uniform(.040,.062),(math.sin(a)*r,math.cos(a)*r,.045+rr.uniform(0,.03)),coal,q); paint(e,red,lambda c,n:mnoise.noise(c*14)>-.02); ob.append(e)
seat(ob,0)

# Ysme: a silver bowl held between two wings that rise into a crescent
ob=[]; c=lathe('bowl',[(.10,.02),(.045,.14),(.055,.235),(.10,.285),(.125,.300),(.10,.312),(.03,.285),(-.06,.18),(-.12,.07),(-.15,.05)],silver,72,lambda r,z,a,s:(r*(1+.022*abs(math.sin(a*8))*(s>.55)),z)); ob.append(c)
ob.append(torus('rim',.303,.018,(0,0,.112),silver,sides=60,tsides=10))
w=ball('pool',(.225,.225,.03),(0,0,.065),wax,3); ob.append(w)
for s in (1,-1):
    ob.append(tube('horn',[(s*.20,0,-.05),(s*.36,0,.06),(s*.43,0,.27),(s*.38,0,.47),(s*.25,0,.64)],[.050,.064,.054,.036,.003],silver,14,7,flat=.7))
    for row,(n,L0,y) in enumerate(((7,.34,.035),(6,.24,-.03))):
        for q in range(n):
            u=q/(n-1); a=math.radians(30+u*56); L=L0*(1-.28*abs(u-.6)); p=V((s*(.33+.10*math.sin(u*pi)),y,-.02+u*.36)); e=V((s*math.cos(a),0,math.sin(a)))
            f=tube('plume',[p,p+e*L*.5+V((0,y*.5,.0)),p+e*L+V((-s*L*.10,y,.05*L))],[.026,.062,.010],silver,10,5,flat=.24); ob.append(f)
seat(ob,1)

# Korr: a heavy hammered dish, banded, hung with chains and weights
ob=[]; c=lathe('dish',[(.0,0),(.005,.09),(.035,.18),(.05,.33),(.115,.405),(.15,.425),(.125,.455),(.03,.43),(-.05,.31),(-.10,.14),(-.13,.06),(-.135,0)],brass,80,lambda r,z,a,s:(r*(1+.02*math.sin(a*3+1)),z+.022*math.sin(a*2+.6)*(r>.3))); c=dense(c,.013); sculpt(c,.013,8,'cells',5); ob.append(c)
for q in range(8):
    a=TAU*q/8; d=V((math.sin(a),-math.cos(a),0)); ob.append(tube('strap',[d*.10+V((0,0,-.13)),d*.33+V((0,0,-.05)),d*.455+V((0,0,.04)),d*.462+V((0,0,.13))],[.026,.028,.028,.030],brass,8,4,flat=.6)); ob.append(ball('stud',.030,tuple(d*.475+V((0,0,.125))),brass,2))
for q in range(16): a=rr.uniform(0,TAU); r=rr.uniform(0,.24); e=rock('slag',rr.uniform(.045,.070),(math.sin(a)*r,math.cos(a)*r,.045),coal,q+30); paint(e,gold,lambda c,n:mnoise.noise(c*12)>-.02); ob.append(e)
seat(ob,2)
B=D[2]*OUT[2]+V((0,0,Z[2]))
for (dx,dy),(ex,ey,ez) in (((-.40,-.20),(-.98,-.28,.20)),((.16,-.43),(-.36,-.93,.20)),((-.20,.40),(-.92,.34,.20))):
    p=B+V((dx,dy,.06)); e=V((ex,ey,ez)); m=(p+e)/2+V((0,0,-.18)); chain('chain',[p,p.lerp(m,.55)+V((0,0,-.05)),m,e.lerp(m,.4)+V((0,0,-.03)),e],brass,.055,.013); ball('shackle',.045,tuple(e+V((0,0,-.01))),brass,2)

# the wax all three have shared: it runs down the braid and holds a few small candles
balls=[((0,0,.93),.17),((.05,-.06,.99),.12),((-.07,.02,.98),.12)]
for q in range(9): a=TAU*q/9+rr.uniform(-.2,.2); L=rr.uniform(.12,.42); balls+= [((math.sin(a)*.15,-math.cos(a)*.15,.90-L*t),.058-.012*t) for t in (0,.33,.66)]+[((math.sin(a)*.155,-math.cos(a)*.155,.90-L),.052)]
blob('melt',balls,wax,.013,5)
def candle(x,y,z,h,r=.040):
    lathe('candle',[(h,.004),(h-.006,r*.55),(h+.012,r*.92),(h-.012,r*1.03),(h*.5,r*.98),(0,r*1.12),(-.02,r*1.7)],wax,16,lambda q,zz,a,s:(q*(1+.06*math.sin(a*3+zz*20)),zz)); o=PARTS[-1]; place(o,(x,y,z))
    lathe('flame',[(.115,.002),(.07,.013),(.03,.023),(.006,.014),(0,.003)],fire,10); place(PARTS[-1],(x,y,z+h+.004))
for x,y,z,h in ((0,-.02,1.05,.20),(.10,-.09,1.00,.12),(-.10,-.05,1.02,.09),(.03,.10,1.02,.13)): candle(x,y,z,h)
for x,y,z,h in ((.36,-.62,.36,.13),(.47,-.55,.36,.08),(-.10,-.72,.36,.10),(.94,.18,.17,.12),(.86,.32,.17,.17),(-.62,.62,.17,.10),(-.50,.74,.17,.16),(.60,.74,.17,.09),(-.02,-.62,.36,.06)): candle(x,y,z,h,.045); ball('puddle',(.10,.085,.018),(x,y,z+.005),wax,2)
ys=D[1]*OUT[1]+V((0,0,Z[1]+.10)); drips('run',[tuple(ys+V((math.sin(a)*.305,-math.cos(a)*.305,0))) for a in (-.5,-.15,.35,2.6,3.6)],wax,(.10,.26),.022,3)

# the tithe: coins left on the steps, and the three flames cut into the front
for q in range(26):
    a=rr.choice([-.75,-.25,.55,2.3,-2.2])+rr.gauss(0,.13); r,z=rr.choice([(1.02,.175),(.72,.365),(.99,.175)]); cyl('coin',.043,.043,.014,(math.sin(a)*r+rr.uniform(-.03,.03),-math.cos(a)*r,z+rr.choice([0,.012,.024])),brass if q%4 else silver,(rr.uniform(-14,14),rr.uniform(-14,14),0),12,.003)
for i,(x,z,s) in enumerate(((0,.300,1.),(.105,.235,.9),(-.105,.235,.9))):
    f=lathe('sign',[(.060,.002),(.030,.017),(.0,.030),(-.022,.022),(-.034,.003)],GLW[i],16); shape(f,lambda c:V((c.x*s*1.15,c.y*.45*s,c.z*s*1.15))); place(f,(x,-.905+.02*(i>0),z))
for o in list(PARTS): shape(o,lambda c:V((c.x,c.y,max(c.z,-.02))))
finish(tris=16000, tex=1024, cage=.02)
lo=bpy.data.objects['low']; B=[V(v.co) for v in lo.data.vertices]; mn=[min(b[i] for b in B) for i in range(3)]; mx=[max(b[i] for b in B) for i in range(3)]; c=[(a+b)/2 for a,b in zip(mn,mx)]; k=max(b-a for a,b in zip(mn,mx))
f=os.path.join(HERE,'out','altar.js'); t=open(f).read(); j=json.loads(t[t.index('altar=')+6:-1]); j['at']=[round(c[0],4),round(c[2],4),round(-c[1],4)]; j['k']=round(k,4); open(f,'w').write('(window.MODELS=window.MODELS||{}).altar=%s;'%json.dumps(j,separators=(',',':'))); print('PACKED at',j['at'],j['k'],j['size'])
