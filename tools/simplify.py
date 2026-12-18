"""Shrink a mesh's triangle count by merging vertices (quadric error, half-edge collapse), so faraway or repeated
pieces (floor tiles, walls) cost less to draw. A vertex is only ever moved onto a neighbor that stays put; a vertex
on a texture seam or hard edge may only slide along that seam (each side keeps its own texture), and open borders
never move, so the picture stays where it was.
simplify(pos, idx, target) -> new idx (a list of vertex numbers into the same pos/uv/normal arrays)."""
import heapq
import numpy as np

def simplify(pos, idx, target, max_flip=.3):
    P = np.asarray(pos, dtype=np.float64).reshape(-1, 3); F = np.asarray(idx, dtype=np.int64).reshape(-1, 3).copy()
    key = np.round(P / (np.ptp(P, 0).max() * 1e-5)).astype(np.int64)  # weld points split only for texture/normals
    _, pid, = np.unique(key, axis=0, return_inverse=True); pid = pid.ravel()
    n = pid.max() + 1; pp = np.zeros((n, 3)); pp[pid] = P
    split = np.bincount(pid, minlength=n) > 1                         # seam or hard edge
    tp = pid[F]                                                       # triangles by welded point
    alive = np.ones(len(F), bool); vt = [set() for _ in range(n)]
    for t, (a, b, c) in enumerate(tp): vt[a].add(t); vt[b].add(t); vt[c].add(t)
    ec = {}
    for a, b, c in tp:
        for x, y in ((a, b), (b, c), (c, a)): k = (min(x, y), max(x, y)); ec[k] = ec.get(k, 0) + 1
    locked = np.zeros(n, bool)
    for (x, y), m in ec.items():
        if m != 2: locked[x] = locked[y] = True                       # open border
    Q = np.zeros((n, 4, 4))
    def plane(t):
        a, b, c = pp[tp[t]]; nn = np.cross(b - a, c - a); L = np.linalg.norm(nn)
        if L < 1e-12: return None
        nn /= L; return np.append(nn, -nn @ a), L
    for t in range(len(F)):
        r = plane(t)
        if r: p, area = r; Q[tp[t]] += np.outer(p, p) * area
    ver = np.zeros(n, int); heap = []
    def cost(v, u): h = np.append(pp[u], 1); return h @ (Q[v] + Q[u]) @ h
    def push(v):
        if locked[v]: return
        nb = {x for t in vt[v] for x in tp[t]} - {v}
        for u in nb: heapq.heappush(heap, (cost(v, u), v, u, ver[v], ver[u]))
    for v in range(n): push(v)
    left = int(alive.sum())
    while left > target and heap:
        c, v, u, a, b = heapq.heappop(heap)
        if locked[v] or ver[v] != a or ver[u] != b: continue
        shared = [t for t in vt[v] if u in tp[t]]
        if not shared: continue
        ok = True
        for t in vt[v]:                                               # no triangle may flip or squash
            if t in shared: continue
            q = tp[t].copy(); before = plane(t)
            q[q == v] = u; a3, b3, c3 = pp[q]; nn = np.cross(b3 - a3, c3 - a3); L = np.linalg.norm(nn)
            if before is None or L < 1e-12 or (nn / L) @ before[0][:3] < max_flip: ok = False; break
        if not ok: continue
        # each copy of v (one per side of a seam) takes the copy of u found beside it in a shared triangle
        mp = {F[t][tp[t] == v][0]: F[t][tp[t] == u][0] for t in shared}
        if any(F[t][tp[t] == v][0] not in mp for t in vt[v] if t not in shared): continue
        for t in list(vt[v]):
            if t in shared: alive[t] = False; left -= 1; [vt[x].discard(t) for x in tp[t]]; continue
            m = tp[t] == v; F[t][m] = mp[F[t][m][0]]; tp[t][m] = u; vt[u].add(t)
        vt[v] = set(); Q[u] += Q[v]; ver[u] += 1; ver[v] += 1; locked[v] = True
        for x in {x for t in vt[u] for x in tp[t]}: ver[x] += 1; push(x)
    return F[alive].ravel().tolist()


def relight(pos, uv, idx):
    """Drop the points no triangle uses, and give each point a normal from the triangles that now meet there
    (weighted by size; points split for a hard edge or seam are joined first, so the light stays smooth across seams).
    Returns pos, uv, nor, idx as flat lists."""
    P = np.asarray(pos, dtype=np.float64).reshape(-1, 3); U = np.asarray(uv, dtype=np.float64).reshape(-1, 2); F = np.asarray(idx, dtype=np.int64).reshape(-1, 3)
    used = np.unique(F); remap = -np.ones(len(P), np.int64); remap[used] = np.arange(len(used)); F = remap[F]; P = P[used]; U = U[used]
    key = np.round(P / (np.ptp(P, 0).max() * 1e-5)).astype(np.int64); _, pid = np.unique(key, axis=0, return_inverse=True); pid = pid.ravel()
    fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])          # length is twice the area: bigger triangles count more
    acc = np.zeros((pid.max() + 1, 3))
    for k in range(3): np.add.at(acc, pid[F[:, k]], fn)
    N = acc[pid]; N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
    return P.ravel().tolist(), U.ravel().tolist(), N.ravel().tolist(), F.ravel().tolist()
