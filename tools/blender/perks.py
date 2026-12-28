"""One model for each ability perk. Sizes are game units (1 = 40 px); -Y is the way it travels.
  blender -b -t 4 -P tools/blender/perks.py -- <pember|pwheel|pcomet|pbell|pnova|plance|pchain|pshell|pcinder> [draft]   -> tools/blender/out/<name>.js"""
import sys; sys.path.insert(0, r'tools/blender')
from kit import *
import kit
WHO=[a for a in sys.argv[sys.argv.index('--')+1:] if a!='draft'][0]
start(WHO, 0, 31); rr=random.Random(7); Z0=(0,0,0)
coal=mat('coal',(.115,.085,.085),(.05,.035,.04),scale=7,bump=.7,bumpscale=40,edge=.9,dirt=.6)
iron=mat('iron',(.30,.27,.29),(.14,.12,.14),metal=True,scale=7,bump=.5,bumpscale=30,edge=1.,dirt=.9,dirtcolor=(.05,.02,.02))
brass=mat('brass',(.80,.58,.28),(.46,.29,.12),metal=True,scale=7,bump=.35,bumpscale=26,edge=1.,dirt=.9,dirtcolor=(.06,.10,.07))
wax=mat('wax',(.93,.86,.70),(.76,.62,.44),scale=5,bump=.15,edge=.5,dirt=.7,dirtcolor=(.40,.22,.12))
g1=glow('g1',(.62,.055,.008),.9); g2=glow('g2',(1.,.20,.018),1.); g3=glow('g3',(1.,.58,.16),1.15); gold=glow('gold',(1.,.88,.55),1.3)
nz=mnoise.noise
def cracks(o,s,w=.05,m=g2,hot=g3,seed=0,mask=None):                       # molten seams in stone
    f=lambda c:abs(nz(c*s+V((seed*3.3,1,seed)))); ok=mask or (lambda c:True)
    paint(o,g1,lambda c,n:ok(c) and f(c)<w*1.7); paint(o,m,lambda c,n:ok(c) and f(c)<w); paint(o,hot,lambda c,n:ok(c) and f(c)<w*.45); return o
def tongue(P,R,flat=.6,s=16,sides=9,hot=.26):                                     # a lick of fire, white at the root, red at the tip
    t=tube('fire',P,R,g2,sides,8,flat=flat); a,b=V(P[0]),V(P[-1]); ax=b-a; k=lambda c:(c-a).dot(ax)/ax.length_squared+.25*nz(c*s)
    paint(t,g3,lambda c,n:k(c)<hot); paint(t,g1,lambda c,n:k(c)>.70); return t
def wave(name,L,B,n=8): clip(name,L,{b:[(L*i/n,tuple(a*math.sin(TAU*(m*i/n)+ph) for a in amp)) for i in range(n+1)] for b,amp,ph,m in B})
def fly(name,bone,keys):                                                  # a bone that also moves, not only turns
    R=kit.RIG; i=R.names.index(bone); h=R.loc[i].translation; vv=[]
    for v in kit._track(None,keys,kit.CLIPS[name]['t']): m=kit.C3@v; vv+=[round(h.x+m.x,4),round(h.y+m.y,4),round(h.z+m.z,4)]
    kit.CLIPS[name]['tr'].append([i,vv])

if WHO=='pember':                                                         # a coal that would not go out
    rig_custom([('Hips',None,(0,0,0)),('T1','Hips',(0,.13,.01)),('T2','T1',(0,.30,.03))])
    c=rock('core',.17,(0,0,0),coal,3,.35); c=dense(c,.010); sculpt(c,.020,9,'ridged',2); cracks(c,8,.085); bind(c,'Hips')
    for i in range(7):
        a=TAU*i/7; x,z=math.sin(a)*.10,math.cos(a)*.10; L=.30+.16*rr.random()+.08*(z>0)
        t=tongue([(x*.8,.02,z*.8),(x*1.25,.14,z*1.25+.01),(x*.8,.14+L*.55,z*.8+.04),(x*.2,.14+L,z*.3+.07)],[.055,.070,.040,.003]); bind(t,['Hips','T1','T2'],3)
    wave('Idle',.6,[('T1',(10,0,12),0,1),('T2',(18,0,20),-1.2,1)]); FIN=(900,512)
if WHO=='pwheel':                                                         # the penitents' wheel, lying flat, burning at the rim
    rig_custom([('Hips',None,(0,0,0))])
    r=torus('rim',.52,.052,(0,0,0),iron,sides=64,tsides=10); shape(r,lambda c:V((c.x,c.y,c.z*1.25))); r=dense(r,.011); sculpt(r,.009,9,'cells',1); cracks(r,9,.045)
    torus('band',.50,.020,(0,0,.066),brass,sides=56,tsides=8); torus('band2',.50,.020,(0,0,-.066),brass,sides=56,tsides=8)
    for i in range(8):
        a=TAU*i/8; q=tube('spoke',[(0,.10,0),(0,.26,0),(0,.38,0),(0,.51,0)],[.036,.024,.030,.040],iron,10,6); sculpt(q,.004,20); s=ball('knop',.044,(0,.31,0),brass,2)
        for o in (q,s): place(o,Z0,(0,0,math.degrees(a)))
        b=tube('blade',[(0,.54,0),(.05,.66,0),(.16,.73,0),(.29,.70,0)],[.055,.050,.030,.002],iron,8,6,flat=.45); place(b,Z0,(0,0,math.degrees(a)+10)); paint(b,g2,lambda c,n:Vector((c.x,c.y,0)).length>.715 if 0 else c.length>.70)
        f=tongue([(0,.55,.02),(.12,.66,.03),(.28,.70,.05),(.46,.66,.07)],[.060,.070,.042,.003],.7); place(f,Z0,(0,0,math.degrees(a)+32))
        ball('rivet',.018,(math.sin(a+.39)*.52,math.cos(a+.39)*.52,.070),brass,2)
    h=lathe('hub',[(.12,.002),(.115,.05),(.085,.085),(.05,.13),(-.05,.13),(-.085,.085),(-.115,.05),(-.12,.002)],iron,32); sculpt(h,.004,16)
    for s in (1,-1): torus('ring',.088,.014,(0,0,s*.088),brass,sides=28,tsides=8); ball('eye',(.055,.055,.034),(0,0,s*.115),g3,3)
    clip('Idle',1.,{'Hips':[(0,Z0),(1.,Z0)]}); FIN=(2400,768)
if WHO=='pcomet':                                                         # a piece of the dead sun. It falls along -Z, its fire stands above
    rig_custom([('Hips',None,(0,0,0)),('T1','Hips',(0,0,.34)),('T2','T1',(0,0,.85)),('T3','T2',(0,0,1.4))])
    c=rock('core',.36,(0,0,0),coal,5,.42); c=dense(c,.017); sculpt(c,.045,4,'ridged',3); sculpt(c,.012,13,'cells',4); cracks(c,4.2,.10); paint(c,g3,lambda q,n:q.z<-.24+.10*nz(q*9)); bind(c,'Hips')
    for i in range(12):
        a=TAU*i/12+rr.uniform(-.15,.15); r=.24+.06*rr.random(); L=.75+.85*rr.random(); x,y=math.sin(a)*r,math.cos(a)*r; k=rr.uniform(-.10,.10)
        t=tongue([(x*1.05,y*1.05,-.12),(x*1.35,y*1.35,.16),(x*.85+k,y*.85,.16+L*.5),(x*.25-k,y*.25,.16+L)],[.09,.14,.085,.004],.6,8,9,.10); bind(t,['Hips','T1','T2','T3'],3)
    for i in range(6): a=TAU*i/6+.4; s=rock('chip',.045+.03*rr.random(),(math.sin(a)*.34,math.cos(a)*.34,.45+.14*i),coal,i+9,.4); paint(s,g2,lambda q,n:n.z<-.2); bind(s,['T1','T2'],3)
    wave('Idle',.5,[('T1',(6,6,0),0,1),('T2',(9,9,0),-1,1),('T3',(14,14,0),-2,1)]); FIN=(1700,512)
if WHO=='pbell':                                                          # a cracked funeral bell on a yoke
    rig_custom([('Hips',None,(0,0,1.16)),('Bell','Hips',(0,0,1.10)),('Clap','Bell',(0,0,.80))])
    b=lathe('bell',[(1.005,0),(1.00,.06),(.99,.16),(.93,.235),(.78,.275),(.55,.315),(.34,.385),(.20,.475),(.10,.545),(.045,.555),(.05,.50),(.20,.425),(.36,.335),(.60,.265),(.88,.205),(.925,.08),(.93,0)],brass,112,gap=0)
    b=dense(b,.0125); sculpt(b,.004,14,'cells',2); cr=lambda c:abs(c.x-.05*math.sin(c.z*17)-.025*math.sin(c.z*41)-.03) if c.y<-.02 and c.z<.72 else 9
    shape(b,lambda c:c if cr(c)>.016 else V((c.x,c.y+.03,c.z))); paint(b,gold,lambda c,n:cr(c)<.019*(1.15-c.z)); bind(b,'Bell')
    for z,r,w in ((.86,.262,.013),(.62,.305,.010),(.28,.428,.013),(.24,.452,.009),(.075,.557,.015)): t=torus('band',r,w,(0,0,z),brass,sides=64,tsides=8); bind(t,'Bell')
    for i in range(9):                                                    # the three gods' flames, cut round the waist
        a=TAU*(i+.5)/9; f=lathe('sign',[(.085,.002),(.040,.026),(0,.043),(-.030,.030),(-.046,.004)],gold,14); shape(f,lambda c:V((c.x,c.y*.35,c.z))); place(f,(0,0,0),(8,0,0)); place(f,(0,-.352,.455)); place(f,Z0,(0,0,math.degrees(a))); bind(f,'Bell')
    for i in range(4): a=TAU*i/4+.78; t=tube('crown',[(math.sin(a)*.10,-math.cos(a)*.10,.98),(math.sin(a)*.14,-math.cos(a)*.14,1.06),(math.sin(a)*.05,-math.cos(a)*.05,1.13)],[.026,.024,.024],brass,9,6); bind(t,'Bell')
    y=box('yoke',(.86,.13,.13),(0,0,1.20),iron,.02); y=dense(y,.012); sculpt(y,.010,10,'ridged',5,stretch=(.3,1,1)); bind(y,'Hips')
    for s in (1,-1): e=ball('end',(.07,.085,.085),(s*.45,0,1.20),brass,3); bind(e,'Hips'); t=torus('strap',.085,.016,(s*.20,0,1.20),brass,(0,90,0),20,8); bind(t,'Hips')
    dr=drips('drip',[(math.sin(a)*.17,-math.cos(a)*.17,.975) for a in (.3,1.7,2.6,4.1,5.4)],wax,(.10,.24),.020,4); bind(dr,'Bell')
    c=tube('clapper',[(0,0,.90),(0,0,.5),(0,0,.16)],[.020,.024,.030],iron,10,6); bind(c,'Clap'); c=ball('clapball',(.082,.082,.095),(0,0,.08),iron,3); bind(c,'Clap')
    S=[(0,Z0),(.12,(0,-30,0)),(.42,(0,34,0)),(.74,(0,-24,0)),(1.04,(0,15,0)),(1.35,(0,-7,0)),(1.6,Z0)]; clip('Toll',1.6,{'Bell':S,'Clap':[(max(0,t+.07) if t else 0,(0,-v[1]*.9,0)) for t,v in S[:-1]]+[(1.67,Z0)]}); FIN=(3000,1024)
if WHO=='pnova':                                                          # a crown of fire that opens like a flower. Radius 1 when open
    B=[('Hips',None,(0,0,0))]; N=9
    for i in range(N): a=TAU*i/N; B+=[('P%d'%i,'Hips',(math.sin(a)*.30,-math.cos(a)*.30,.03)),('Q%d'%i,'P%d'%i,(math.sin(a)*.62,-math.cos(a)*.62,.10))]
    rig_custom(B)
    for i in range(N):
        a=TAU*i/N; A=math.degrees(a); ob=[]
        for x0,L,w,z in ((0,1.0,.125,.0),(.13,.80,.080,.03),(-.13,.84,.080,.02)):
            ob.append(tongue([(x0*.4,-.22,.0),(x0,-.42,.05+z),(x0*1.25,-.42-(L-.42)*.55,.17+z),(x0*.9,-L,.34+z)],[w*.7,w,w*.62,.004],.42,7,10))
        o=join(ob,'petal'); place(o,Z0,(0,0,A)); bind(o,['P%d'%i,'Q%d'%i],3)
        e=rock('emb',.05,(0,0,0),coal,i,.4); cracks(e,20,.12); place(e,(0,-.30,.05)); place(e,Z0,(0,0,A+20)); bind(e,'P%d'%i)
    T={}
    for i in range(N):                                                    # folded up at first, then thrown open and past flat, a lick rising at the tip
        a=TAU*i/N; ax=V((math.cos(a),math.sin(a),0)); r=lambda d:tuple(ax*d); T['P%d'%i]=[(0,r(-78)),(.20,r(6)),(.34,r(10)),(.6,r(4))]; T['Q%d'%i]=[(0,r(-40)),(.12,r(28)),(.28,r(6)),(.6,r(-30))]
    clip('Burst',.6,T); FIN=(1900,512)
if WHO=='plance':                                                         # a processional lance made of dawn, point toward -Y
    rig_custom([('Hips',None,(0,0,0))]); up=lambda o:place(o,Z0,(90,0,0))   # built along +Z, then laid down
    b=lathe('blade',[(1.62,0),(1.60,.006),(1.42,.040),(1.12,.095),(.90,.135),(.74,.120),(.63,.050),(.62,0)],brass,48); shape(b,lambda c:V((c.x,c.y*.30,c.z))); b=dense(b,.009); shape(b,lambda c:V((c.x,c.y*(1+.9*max(0,1-abs(c.x)/.022)),c.z)))
    sculpt(b,.0025,18); paint(b,gold,lambda c,n:abs(c.x)<.020 and c.z>.70 or abs(c.x)>.118*min(1,(1.66-c.z)/.62) and c.z>.80); up(b)
    for s in (1,-1): w=tube('wing',[(s*.03,0,.66),(s*.15,0,.64),(s*.25,0,.74),(s*.27,0,.90)],[.036,.034,.024,.003],brass,9,8,flat=.7); up(w)
    t=torus('sun',.150,.022,(0,0,.44),brass,(90,0,0),44,10); up(t); e=ball('sunheart',(.078,.045,.078),(0,0,.44),gold,3); up(e)
    for i in range(12): a=TAU*i/12; q=tube('ray',[(math.sin(a)*.150,0,.44+math.cos(a)*.150),(math.sin(a)*(.235 if i%2 else .20),0,.44+math.cos(a)*(.235 if i%2 else .20))],[.018,.002],gold if i%2 else brass,6,3); up(q)
    c=cyl('collar',.055,.070,.09,(0,0,.60),iron); up(c)
    for k in range(2): h=tube('shaft',[(math.cos(z*7+pi*k)*.024,math.sin(z*7+pi*k)*.024,z) for z in [(-1.5+1.78*i/22) for i in range(23)]],.028,gold if k else brass,8,3); up(h)
    for z in (-1.5,-.62,.24): t=torus('grip',.050,.017,(0,0,z),iron,sides=20,tsides=8); up(t)
    c=lathe('butt',[(-1.78,.002),(-1.68,.034),(-1.58,.052),(-1.50,.040)],iron,18); up(c)
    clip('Idle',1.,{'Hips':[(0,Z0),(1.,Z0)]}); FIN=(1900,768)
if WHO=='pchain':                                                         # two links, one lying and one standing. Repeats every .36 along Y
    rig_custom([('Hips',None,(0,0,0))])
    for k in range(2):
        P=[V((math.sin(TAU*i/36)*.080,math.cos(TAU*i/36)*.085+(.075 if math.cos(TAU*i/36)>0 else -.075),0)) for i in range(36)]; n=len(P)
        o=join([tube('l',[P[i],P[(i+1)%n],P[(i+2)%n]],.029,iron,8,2) for i in range(0,n,2)],'link'); o=dense(o,.0075); sculpt(o,.005,18,'cells',k); cracks(o,13,.10,seed=k,m=gold,hot=gold); place(o,(0,(k-.5)*.18,0),(0,0 if k else 90,0))
    clip('Idle',1.,{'Hips':[(0,Z0),(1.,Z0)]}); FIN=(420,256)
if WHO=='pshell':                                                         # plates of wax that close round you and run
    N=6; rig_custom([('Hips',None,(0,0,.7))]+[('S%d'%i,'Hips',(math.sin(TAU*i/N)*.84,-math.cos(TAU*i/N)*.84,.72+.10*(i%2))) for i in range(N)])
    for i in range(N):
        h=.92+.16*(i%2); half=.40; vs=[]; fs=[]; U_,V_=26,34
        for v in range(V_+1):
            q=v/V_; w=half*(.62+.55*math.sin(pi*min(1,q*1.02))**.8)*(1-.75*max(0,q-.72)/.28)
            for u in range(U_+1): p=(u/U_*2-1); a=p*w/.84; R=.84-.13*(2*q-1)**2-.05*p*p; vs.append((math.sin(a)*R,-math.cos(a)*R,.24+q*h+.05*math.sin(p*9+i)*(q<.05)))
        for v in range(V_):
            for u in range(U_): j=v*(U_+1)+u; fs.append((j,j+1,j+U_+2,j+U_+1))
        o=from_data('plate',vs,fs,wax); modify(o,'SOLIDIFY',thickness=.055,offset=0); o=dense(o,.014); sculpt(o,.016,5,'noise',i,stretch=(1,1,.4)); paint(o,g2,lambda c,n:abs(nz(c*3.2+V((i*5,0,0))))<.022); paint(o,gold,lambda c,n:abs(nz(c*3.2+V((i*5,0,0))))<.010)
        top=.24+h; ds=drips('dr',[(math.sin(a)*(.885),-math.cos(a)*(.885),z) for a,z in ((-.32,top*.62),(-.12,top*.80),(.08,top*.70),(.27,top*.84),(.36,top*.52))],wax,(.12,.34),.030,i+2)
        f=lathe('sign',[(.12,.002),(.055,.036),(0,.060),(-.042,.044),(-.064,.004)],gold,14); shape(f,lambda c:V((c.x,c.y*.35,c.z))); place(f,(0,-.87,.78))
        for q in (o,ds,f): place(q,Z0,(0,0,360*i/N)); bind(q,'S%d'%i)
    L=3.; clip('Idle',L,{'S%d'%i:[(L*j/8,(4*math.sin(TAU*j/8+i),0,5*math.sin(TAU*j/8+i*1.7))) for j in range(9)] for i in range(N)})
    clip('Dead',.7,{'S%d'%i:[(0,Z0),(.7,(rr.uniform(-240,240),rr.uniform(-160,160),rr.uniform(-160,160)))] for i in range(N)})
    for i in range(N): a=TAU*i/N; d=rr.uniform(1.5,2.1); fly('Dead','S%d'%i,[(0,Z0),(.22,(math.sin(a)*d*.62,-math.cos(a)*d*.62,.45)),(.7,(math.sin(a)*d,-math.cos(a)*d,-.75))])
    FIN=(2400,768)
if WHO=='pcinder':                                                        # a coal heart that splits. The inside is still burning
    N=9; D=[]
    for i in range(N): z=1-2*(i+.5)/N; a=i*2.4; D.append(V((math.cos(a)*math.sqrt(1-z*z),math.sin(a)*math.sqrt(1-z*z),z)))
    rig_custom([('Hips',None,(0,0,.4))]+[('S%d'%i,'Hips',tuple(D[i]*.20+V((0,0,.4)))) for i in range(N)])
    for i,d in enumerate(D):
        s=rock('shard',(.17,.17,.15),(0,0,0),coal,i+2,.45); s=dense(s,.012); sculpt(s,.018,8,'ridged',i); place(s,d*.20+V((0,0,.4)))
        paint(s,g1,lambda c,n:n.dot(d)<.25); paint(s,g2,lambda c,n:n.dot(d)<-.05+.2*nz(c*12)); paint(s,g3,lambda c,n:n.dot(d)<-.45); cracks(s,9,.05,seed=i); bind(s,'S%d'%i)
    clip('Dead',.55,{'S%d'%i:[(0,Z0),(.55,(rr.uniform(-330,330),rr.uniform(-330,330),0))] for i in range(N)})
    for i,d in enumerate(D): r=rr.uniform(.8,1.15); fly('Dead','S%d'%i,[(0,Z0),(.05,Z0),(.22,(d.x*r*.72,d.y*r*.72,.30+max(0,d.z)*.6)),(.55,(d.x*r,d.y*r,-.32-d.z*.2))])
    FIN=(1500,512)
finish(tris=FIN[0], tex=FIN[1], cage=.02)
