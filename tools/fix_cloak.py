"""Lamplighter only: cut away the short cape Meshy made, because the sleeves sat on top of it. hero.js drapes a new one."""
import math,collections
def fix(P,N,J,W,I,bone):
    key={};ix=[key.setdefault(tuple(round(c,5) for c in v),len(key)) for v in P];par=list(range(len(key)))
    def f(x):
        while par[x]!=x:par[x]=par[par[x]];x=par[x]
        return x
    for t in range(0,len(I),3):
        a=f(ix[I[t]])
        for q in(1,2):par[f(ix[I[t+q]])]=a
    g=collections.defaultdict(list)
    for i in range(len(P)):g[f(ix[i])].append(i)
    def cut(i):
        x,y,z=P[i];r=math.hypot(x,z);return .86<y<1.12 and r>.262 and y>1.15-(r-.2)-.14
    c={i for i in max(g.values(),key=len) if cut(i)};n=len(I)
    I[:]=[q for t in range(0,n,3) if not any(i in c for i in I[t:t+3]) for q in I[t:t+3]]
    print('cloak: cut',(n-len(I))//3,'triangles');return P,N,J,W
