/* The Lamp and the Tithe: the land. Builds each zone's map from a seed: clearings for altars, lairs, chests and the zone's own
   set pieces, joined by paths, with solid ground between them. The same seed always gives the same map, so a run keeps its maps.
   Pure rules, no drawing and no DOM, so tools/maptest.mjs can check hundreds of maps outside the browser.
     MAPS.make(z, seed, Z, W, H, opt) -> M        the guide for zone files is zones/README.md ("The land")
   clear(x,y) is the heart of it: how far a point is from the nearest wall in pixels; below 0 means inside the wall. */
(typeof window === 'undefined' ? globalThis : window).MAPS = (() => {
  const C = 20, R = 170, TAU = Math.PI * 2, hyp = Math.hypot, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const rngOf = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mix = (...a) => { let h = 7; for (const x of a) { h = Math.imul(h ^ ((x | 0) + 0x9e3779b9), 0x5bd1e995); h ^= h >>> 15; } return h >>> 0; };
  const noise = seed => { const v = (i, j) => mix(seed, i, j) / 4294967296, s = t => t * t * (3 - 2 * t); return (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = s(x - i), b = s(y - j); return (v(i, j) * (1 - a) + v(i + 1, j) * a) * (1 - b) + (v(i, j + 1) * (1 - a) + v(i + 1, j + 1) * a) * b; }; };
  const STYLE = { room: 'blob', path: 'wind', half: [120, 185], loops: .4, rooms: 20, roomR: [200, 340], walk: .5, rough: 26, altarR: 215, startR: 300, lairR: 350, chestR: 125, sites: [] };

  function attempt(z, seed, Z, W, H, opt) {
    const o = { ...STYLE, ...(Z.land || {}) }, r = rngOf(mix(seed, z, 77)), rr = (a, b) => a + r() * (b - a);
    const M = { z, seed, W, H, r, rr, C, style: o, nodes: [], links: [], altars: [], lairs: [], chests: [], sites: {}, solids: [], keep: [], marks: [] };
    /* ---- where things are: best of many tries, so each kind spreads over the whole map ---- */
    const put = (kind, rad, n) => {
      let best = null, bs = -1e9; const e = rad + 110;
      for (let t = 0; t < 90; t++) {
        const x = rr(e, W - e), y = rr(e, H - e); let ok = true, same = 2600, st = 0;
        for (const q of M.nodes) { const d = hyp(q.x - x, q.y - y); if (d < q.r + rad + (kind === 'room' ? 40 : 90)) { ok = false; break; } if (q.kind === kind) same = Math.min(same, d); if (q.start) st = d; }
        if (!ok) continue;
        if (M.nodes.length && (kind === 'lair' && st < 1900 || kind === 'chest' && st < 900 || n?.far && st < n.far || n?.near && st > n.near)) continue;
        const s = same + (kind === 'lair' ? Math.min(st, 3500) * .5 : 0) + r() * 500; if (s > bs) { bs = s; best = { x, y }; }
      }
      if (!best) return null; const q = { kind, r: rad, ...best, ...(n || {}) }; M.nodes.push(q); return q;
    };
    const s0 = { kind: 'altar', start: 1, r: opt?.title ? 640 : o.startR, x: opt?.title ? W / 2 : rr(W * .14, W * .86), y: opt?.title ? H / 2 : rr(H * .16, H * .84) }; M.nodes.push(s0); M.altars.push([Math.round(s0.x), Math.round(s0.y - (opt?.title ? 210 : 0))]);
    for (let i = 0; i < 2; i++) { const q = put('lair', o.lairR, { dead: 1, i }); if (!q) return null; M.lairs.push([Math.round(q.x), Math.round(q.y)]); }
    for (const s of o.sites) for (let i = 0; i < (s.n || 1); i++) { const q = put('site', s.r || 200, { ...s, n: undefined, i }); if (!q) { if (s.maybe) continue; return null; } q.a = r() * TAU; (M.sites[s.id] = M.sites[s.id] || []).push(q); }
    for (let i = 1; i < 8; i++) { const q = put('altar', o.altarR); if (!q) return null; M.altars.push([Math.round(q.x), Math.round(q.y)]); }
    for (let i = 0; i < 4; i++) { const q = put('chest', o.chestR, { dead: 1, i }); if (!q) return null; M.chests.push([Math.round(q.x), Math.round(q.y)]); }
    for (let i = 0; i < o.rooms; i++) put('room', rr(...o.roomR));

    /* ---- what joins what: a tree that reaches everything, then extra links so there are ways around. Lairs and chests stay dead ends ---- */
    const N = M.nodes, live = N.filter(q => !q.dead), par = new Map(N.map(q => [q, q])), top = q => { while (par.get(q) !== q) q = par.get(q); return q; }, E = [];
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const a = live[i], b = live[j], d = hyp(a.x - b.x, a.y - b.y); E.push([d - a.r - b.r, a, b, d]); }
    E.sort((a, b) => a[0] - b[0]);
    const link = (a, b) => M.links.push({ a, b, w: rr(...o.half), pts: null });
    for (const e of E) { const [, a, b, d] = e, A = top(a), B = top(b); if (A !== B) { par.set(A, B); link(a, b); e[4] = 1; } }
    for (const e of E) { const [, a, b, d] = e; if (e[4] || d > 2700) continue; const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; if (live.some(q => q !== a && q !== b && hyp(q.x - mx, q.y - my) < d / 2)) continue; if (r() < o.loops) link(a, b); }
    for (const q of N) if (q.dead) { let b = null, bd = 1e9; for (const p of live) { const d = hyp(p.x - q.x, p.y - q.y) - p.r; if (d < bd) { bd = d; b = p; } } link(b, q); q.from = b; q.a = Math.atan2(b.y - q.y, b.x - q.x); }

    /* ---- the lines the paths follow ---- */
    for (const L of M.links) {
      const { a, b } = L, dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || 1;
      if (o.path === 'bend') { const f = rr(.35, .65); L.pts = Math.abs(dx) > Math.abs(dy) ? [[a.x, a.y], [a.x + dx * f, a.y], [a.x + dx * f, b.y], [b.x, b.y]] : [[a.x, a.y], [a.x, a.y + dy * f], [b.x, a.y + dy * f], [b.x, b.y]]; }
      else if (o.path === 'straight') L.pts = [[a.x, a.y], [b.x, b.y]];
      else { const n = Math.max(2, Math.round(d / 330)), P = [[a.x, a.y]], am = Math.min(170, d * .16); let s = r() < .5 ? 1 : -1; for (let i = 1; i < n; i++) { const t = i / n, k = s * rr(.25, 1) * am; s = -s; P.push([cl(a.x + dx * t - dy / d * k, 230, W - 230), cl(a.y + dy * t + dx / d * k, 230, H - 230)]); } P.push([b.x, b.y]); L.pts = smooth(P); }
    }

    /* ---- cut it out of the solid ground ---- */
    const NX = Math.round(W / C) + 1, NY = Math.round(H / C) + 1, g = new Float32Array(NX * NY).fill(-400);
    const area = (x0, y0, x1, y1, f) => { for (let j = Math.max(0, Math.floor(y0 / C)); j <= Math.min(NY - 1, Math.ceil(y1 / C)); j++) for (let i = Math.max(0, Math.floor(x0 / C)); i <= Math.min(NX - 1, Math.ceil(x1 / C)); i++) { const k = j * NX + i, v = f(i * C, j * C); if (v > g[k]) g[k] = v; } };
    const box = (x, y, w, h) => area(x - w - 60, y - h - 60, x + w + 60, y + h + 60, (X, Y) => Math.min(w - Math.abs(X - x), h - Math.abs(Y - y)));
    M.carveCircle = (x, y, q) => area(x - q - 60, y - q - 60, x + q + 60, y + q + 60, (X, Y) => q - hyp(X - x, Y - y)); M.carveBox = box;
    for (const q of N) {
      const kind = q.shape || o.room;
      if (kind === 'rect') { const k = q.start || q.kind === 'lair' ? 1 : rr(.8, 1.3); q.w = q.r * k; q.h = q.r / k; box(q.x, q.y, q.w, q.h); }
      else if (kind === 'round') M.carveCircle(q.x, q.y, q.r);
      else { const p = [rr(0, 9), rr(0, 9)], A = q.r * .13; area(q.x - q.r * 1.4, q.y - q.r * 1.4, q.x + q.r * 1.4, q.y + q.r * 1.4, (X, Y) => { const t = Math.atan2(Y - q.y, X - q.x); return q.r * 1.06 + A * Math.sin(t * 2 + p[0]) + A * .7 * Math.sin(t * 3 + p[1]) - hyp(X - q.x, Y - q.y); }); }
    }
    for (const L of M.links) for (let i = 1; i < L.pts.length; i++) { const [ax, ay] = L.pts[i - 1], [bx, by] = L.pts[i], w = L.w, dx = bx - ax, dy = by - ay, n = dx * dx + dy * dy || 1;
      if (o.path === 'bend') box((ax + bx) / 2, (ay + by) / 2, Math.abs(dx) / 2 + w, Math.abs(dy) / 2 + w);
      else area(Math.min(ax, bx) - w - 60, Math.min(ay, by) - w - 60, Math.max(ax, bx) + w + 60, Math.max(ay, by) + w + 60, (X, Y) => { const t = cl(((X - ax) * dx + (Y - ay) * dy) / n, 0, 1); return w - hyp(ax + dx * t - X, ay + dy * t - Y); }); }
    const frac = () => { let n = 0; for (let k = 0; k < g.length; k++) if (g[k] > 0) n++; return n / g.length; };
    if (o.room === 'rect') { for (let t = 0; t < 140 && frac() < o.walk; t++) { const q = N[r() * N.length | 0]; if (q.dead) continue; box(cl(q.x + rr(-700, 700), 420, W - 420), cl(q.y + rr(-600, 600), 380, H - 380), rr(140, 330), rr(130, 280)); } }
    else { const n1 = noise(mix(seed, z, 5)), n2 = noise(mix(seed, z, 6)), v = new Float32Array(g.length); for (let j = 0, k = 0; j < NY; j++) for (let i = 0; i < NX; i++, k++) v[k] = n1(i * C / 620, j * C / 620) * .75 + n2(i * C / 230, j * C / 230) * .25;
      let a = .2, b = 1; for (let t = 0; t < 12; t++) { const th = (a + b) / 2; let n = 0; for (let k = 0; k < g.length; k++) if (g[k] > 0 || v[k] > th) n++; if (n / g.length > o.walk) a = th; else b = th; }
      for (let k = 0; k < g.length; k++) { const q = (v[k] - b) * 900; if (q > g[k]) g[k] = Math.min(q, 200); }
      if (o.rough) { const n3 = noise(mix(seed, z, 9)); for (let j = 0, k = 0; j < NY; j++) for (let i = 0; i < NX; i++, k++) if (g[k] < 75 && g[k] > -90) g[k] += (n3(i * C / 85, j * C / 85) - .4) * o.rough * 1.6; } }
    for (let j = 0, k = 0; j < NY; j++) for (let i = 0; i < NX; i++, k++) g[k] = Math.min(g[k], Math.min(i, NX - 1 - i, j, NY - 1 - j) * C - 70);
    /* ground nobody can walk to becomes solid; crumbs of wall become floor */
    const cell = (x, y) => cl(Math.round(y / C), 0, NY - 1) * NX + cl(Math.round(x / C), 0, NX - 1);
    const flood = (from, ok) => { const s = new Uint8Array(g.length), q = [from]; s[from] = 1; for (let h = 0; h < q.length; h++) { const k = q[h], i = k % NX; for (const n of [i ? k - 1 : -1, i < NX - 1 ? k + 1 : -1, k - NX, k + NX]) if (n >= 0 && n < s.length && !s[n] && ok(n)) { s[n] = 1; q.push(n); } } return [s, q]; };
    { const [s] = flood(cell(s0.x, s0.y), k => g[k] > 0); for (let k = 0; k < g.length; k++) if (g[k] > 0 && !s[k]) g[k] = -8; }
    { const seen = new Uint8Array(g.length); for (let k = 0; k < g.length; k++) if (g[k] <= 0 && !seen[k]) { const q = [k]; seen[k] = 1; for (let h = 0; h < q.length; h++) { const c = q[h], i = c % NX; for (const n of [i ? c - 1 : -1, i < NX - 1 ? c + 1 : -1, c - NX, c + NX]) if (n >= 0 && n < g.length && !seen[n] && g[n] <= 0) { seen[n] = 1; q.push(n); } } if (q.length < 60) for (const c of q) g[c] = 12; } }

    /* ---- the wall line, and the true distance to it ---- */
    const pt = new Map(), adj = new Map(), cross = (k1, k2, id) => { if (!pt.has(id)) { const t = g[k1] / (g[k1] - g[k2]), t1 = cl(t, .04, .96), x1 = k1 % NX, y1 = k1 / NX | 0, x2 = k2 % NX, y2 = k2 / NX | 0; pt.set(id, [(x1 + (x2 - x1) * t1) * C, (y1 + (y2 - y1) * t1) * C]); } return id; }, segs = [];
    for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
      const a = j * NX + i, b = a + 1, c = a + NX + 1, d = a + NX, A = g[a] > 0, B = g[b] > 0, CC = g[c] > 0, D = g[d] > 0; if (A === B && B === CC && CC === D) continue;
      const e = []; if (A !== B) e.push(cross(a, b, a * 2)); if (B !== CC) e.push(cross(b, c, b * 2 + 1)); if (CC !== D) e.push(cross(d, c, d * 2)); if (D !== A) e.push(cross(a, d, a * 2 + 1));
      const P = e.length === 4 ? (A ? [[e[0], e[1]], [e[2], e[3]]] : [[e[0], e[3]], [e[1], e[2]]]) : [[e[0], e[1]]];
      for (const [u, v] of P) { segs.push([u, v]); (adj.get(u) || adj.set(u, []).get(u)).push(v); (adj.get(v) || adj.set(v, []).get(v)).push(u); }
    }
    const f = new Float32Array(g.length).fill(R);
    for (const [u, v] of segs) { const [ax, ay] = pt.get(u), [bx, by] = pt.get(v), dx = bx - ax, dy = by - ay, n = dx * dx + dy * dy || 1, i0 = Math.max(0, Math.ceil((Math.min(ax, bx) - R) / C)), i1 = Math.min(NX - 1, Math.floor((Math.max(ax, bx) + R) / C)), j0 = Math.max(0, Math.ceil((Math.min(ay, by) - R) / C)), j1 = Math.min(NY - 1, Math.floor((Math.max(ay, by) + R) / C));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = i * C, y = j * C, t = cl(((x - ax) * dx + (y - ay) * dy) / n, 0, 1), ex = ax + dx * t - x, ey = ay + dy * t - y, q = ex * ex + ey * ey, k = j * NX + i; if (q < f[k] * f[k]) f[k] = Math.sqrt(q); } }
    for (let k = 0; k < f.length; k++) if (g[k] <= 0) f[k] = -f[k];
    M.f = f; M.NX = NX; M.NY = NY;
    M.clear = (x, y) => { const a = cl(x / C, 0, NX - 1.001), b = cl(y / C, 0, NY - 1.001), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * NX + i; return (f[k] * (1 - u) + f[k + 1] * u) * (1 - v) + (f[k + NX] * (1 - u) + f[k + NX + 1] * u) * v; };
    M.dir = (x, y) => { const e = 9, a = M.clear(x + e, y) - M.clear(x - e, y), b = M.clear(x, y + e) - M.clear(x, y - e), d = hyp(a, b); return d > 1e-3 ? [a / d, b / d] : [0, 0]; };
    /* the wall as long lines of points, for drawing */
    const used = new Set(); M.lines = [];
    for (const id of adj.keys()) { if (used.has(id)) continue; const L = [id]; used.add(id); let c = id; for (; ;) { const n = adj.get(c).find(q => !used.has(q)); if (n === undefined) break; used.add(n); L.push(n); c = n; } const P = L.map(q => pt.get(q)); if (adj.get(c).includes(id) && L.length > 2) P.push(P[0]); M.lines.push(P); }

    /* ---- helpers for zone files ---- */
    M.keep.push(...M.altars.map((a, i) => [a[0], a[1], i ? 175 : 230]), ...M.lairs.map(a => [a[0], a[1], 260]), ...M.chests.map(a => [a[0], a[1], 95]));
    M.open = (x, y, rad = 0) => M.clear(x, y) > rad;
    M.free = (x, y, rad = 20, gap = 60, wall = 0) => M.clear(x, y) > rad + wall && !M.keep.some(k => hyp(x - k[0], y - k[1]) < k[2] + rad) && !M.solids.some(q => hyp(x - q.x, y - q.y) < q.r + rad + gap);
    M.solid = q => { M.solids.push(q); return q; };
    M.pick = (rad = 30, p = {}) => { for (let t = 0; t < (p.tries || 400); t++) { const x = p.at ? p.at[0] + rr(-1, 1) * (p.within || 300) : rr(90, W - 90), y = p.at ? p.at[1] + rr(-1, 1) * (p.within || 300) : rr(90, H - 90); if (M.free(x, y, rad, p.gap ?? 60, p.wall ?? 0) && !(p.away && hyp(x - s0.x, y - s0.y) < p.away) && !(p.max && M.clear(x, y) > p.max)) return [x, y]; } return null; };
    /* points every `step` px along each path: {x,y,a (direction),w (half width),L}. */
    M.along = (step = 200) => { const out = []; for (const L of M.links) { let acc = step / 2; for (let i = 1; i < L.pts.length; i++) { const [ax, ay] = L.pts[i - 1], [bx, by] = L.pts[i], d = hyp(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax); for (; acc < d; acc += step) { const x = ax + (bx - ax) * acc / d, y = ay + (by - ay) * acc / d; if (N.some(q => hyp(q.x - x, q.y - y) < q.r)) continue; out.push({ x, y, a, w: L.w, L }); } acc -= d; } } return out; };
    /* points along the walls, standing `off` px out from them: {x,y,a (facing away from the wall)} */
    M.walls = (step = 200, off = 40) => { const out = []; for (const P of M.lines) { let acc = step / 2; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], d = hyp(bx - ax, by - ay); for (; acc < d; acc += step) { const x = ax + (bx - ax) * acc / d, y = ay + (by - ay) * acc / d, [nx, ny] = M.dir(x, y); if (nx || ny) out.push({ x: x + nx * off, y: y + ny * off, a: Math.atan2(ny, nx) }); } acc -= d; } } return out; };
    /* rows of solid circles for one long model. offs are places along the model's long side */
    M.long = (m, x, y, ry, h, rad, offs, gap = 60, extra) => { const c = Math.cos(ry), s = -Math.sin(ry), P = offs.map(q => [x + c * q, y + s * q]); if (!P.every(p => M.free(p[0], p[1], rad, gap))) return false; for (const p of P) M.solids.push({ x: p[0], y: p[1], r: rad, hide: true }); M.solids.push({ x, y, r: rad, m, h, ry, ...(extra || {}) }); return true; };

    if (Z.land?.arrange) Z.land.arrange(M);
    /* the zone's scattered columns. n is for the old map size, so it grows with the ground there is to stand on */
    const K = Z.cols || {}, cr = K.r || [20, 34], want = Math.round((K.n ?? 72) * 1.5 * (o.walk / .5)); for (let i = 0, n = 0; i < 9000 && n < want; i++) { const x = rr(110, W - 110), y = rr(110, H - 110), q = cr[0] + r() * (cr[1] - cr[0]), w = M.clear(x, y) - q; if (w < 0 || w > 14 && w < 62) continue; if (M.free(x, y, q, (K.gap || 170) - 40)) { M.solids.push({ x, y, r: q, loose: 1 }); n++; } }

    for (const [x, y] of M.altars) M.solids.push({ x, y, r: 42, hide: true, altar: true });       // the altar itself is stone
    /* ---- can everything be reached, by the player and by the biggest bosses? ---- */
    const blocked = new Uint8Array(g.length); const block = q => { const e = q.r + 17; for (let j = Math.max(0, Math.ceil((q.y - e) / C)); j <= Math.min(NY - 1, Math.floor((q.y + e) / C)); j++) for (let i = Math.max(0, Math.ceil((q.x - e) / C)); i <= Math.min(NX - 1, Math.floor((q.x + e) / C)); i++) if (hyp(i * C - q.x, j * C - q.y) < e) blocked[j * NX + i] = 1; };
    for (const q of M.solids) block(q);
    const [foot] = flood(cell(s0.x, s0.y + 70), k => f[k] > 17 && !blocked[k]), [bigS] = flood(cell(s0.x, s0.y), k => f[k] > 66);
    const near = (s, x, y, d) => { for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) if (s[cell(x + i * C, y + j * C)]) return true; return false; };
    M.foot = foot; M.canReach = (x, y, d = 1) => near(foot, x, y, d); M.bad = [];
    M.altars.forEach((a, i) => { if (!foot[cell(a[0], a[1] + 70)]) M.bad.push('altar ' + i); if (!near(bigS, a[0], a[1], 2)) M.bad.push('altar for bosses ' + i); });
    M.lairs.forEach((a, i) => { if (!near(foot, a[0], a[1], 2) || !near(bigS, a[0], a[1], 2)) M.bad.push('lair ' + i); });
    M.chests.forEach((a, i) => { if (!near(foot, a[0], a[1], 2)) M.bad.push('chest ' + i); });
    for (const [x, y, name, d] of M.marks) if (!near(foot, x, y, d || 2)) M.bad.push('mark ' + (name || ''));
    { let n = 0; for (let k = 0; k < g.length; k++) if (g[k] > 0) n++; M.walkable = n / g.length; }
    return M;
  }
  function smooth(P) { const Q = [P[0], ...P, P[P.length - 1]], out = []; for (let i = 1; i < Q.length - 2; i++) for (let k = 0; k < 6; k++) { const t = k / 6, f = j => { const a = Q[i - 1][j], b = Q[i][j], c = Q[i + 1][j], d = Q[i + 2][j]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); }; out.push([f(0), f(1)]); } out.push(P[P.length - 1]); return out; }

  /* try seeds in a fixed order until one map has everything in reach; the same run always lands on the same one */
  function make(z, seed, Z, W, H, opt) {
    let last = null; for (let t = 0; t < 40; t++) { const M = attempt(z, mix(seed, t), Z, W, H, opt); if (!M) continue; M.tries = t + 1; last = M; if (M.bad.length) continue; play(M); ways(M); if (!M.bad.length) break; }
    if (last?.bad.length) console.error('map with something out of reach', z, seed, last.bad.join(', ')); if (last && !last.flow) play(last); return last;
  }
  /* the ways enemies use must lead everywhere too: a gap can be wide enough for feet and still too tight for them */
  function ways(M) { const a = M.altars[0], F = M.flow(a[0], a[1] + 75, 30000), ok = (x, y) => { for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (M.dist(F, x + i * 40, y + j * 40) < 65535) return true; return false; };
    M.altars.forEach((q, i) => { if (!ok(q[0], q[1] + 75)) M.bad.push('way to altar ' + i); }); M.lairs.forEach((q, i) => { if (!ok(q[0], q[1])) M.bad.push('way to lair ' + i); }); M.chests.forEach((q, i) => { if (!ok(q[0], q[1])) M.bad.push('way to chest ' + i); }); for (const [x, y, name] of M.marks) if (!ok(x, y)) M.bad.push('way to ' + name); }

  /* ---- what the running game asks of a map ---- */
  function play(M) {
    const { W, H, NX, NY } = M, G = 200, GX = Math.ceil(W / G) + 1, grid = [], none = [];
    M.addSolid = q => { for (let j = Math.floor((q.y - q.r - 60) / G); j <= Math.floor((q.y + q.r + 60) / G); j++) for (let i = Math.floor((q.x - q.r - 60) / G); i <= Math.floor((q.x + q.r + 60) / G); i++) { const k = j * GX + i; if (k >= 0) (grid[k] = grid[k] || []).push(q); } };
    M.dropSolid = q => { for (const L of grid) if (L) { const i = L.indexOf(q); if (i >= 0) L.splice(i, 1); } const i = M.solids.indexOf(q); if (i >= 0) M.solids.splice(i, 1); M.ver++; };
    M.ver = 0; for (const q of M.solids) M.addSolid(q);
    M.cols = (x, y) => grid[Math.floor(y / G) * GX + Math.floor(x / G)] || none;
    /* the closest open place, for anything that ends up inside a wall */
    M.snap = (x, y, r = 14) => { x = cl(x, 30, W - 30); y = cl(y, 30, H - 30); if (M.clear(x, y) >= r) return [x, y]; for (let d = 20; d < 1600; d += 20) for (let i = 0, n = Math.ceil(d / 4) + 6; i < n; i++) { const a = i / n * TAU, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; if (X > 30 && Y > 30 && X < W - 30 && Y < H - 30 && M.clear(X, Y) >= r) return [X, Y]; } return [M.altars[0][0], M.altars[0][1] + 70]; };
    M.pushOut = (o, r = o.r) => { let c = M.clear(o.x, o.y); if (c >= r) return false; if (c < -60) { [o.x, o.y] = M.snap(o.x, o.y, r); return true; } for (let i = 0; i < 3 && c < r; i++) { const [nx, ny] = M.dir(o.x, o.y); if (!nx && !ny) { [o.x, o.y] = M.snap(o.x, o.y, r); break; } o.x += nx * (r - c); o.y += ny * (r - c); c = M.clear(o.x, o.y); } return true; };
    /* does a straight line stay out of the walls? r = room it needs on each side */
    M.sees = (ax, ay, bx, by, r = 3) => { const d = hyp(bx - ax, by - ay), ux = (bx - ax) / (d || 1), uy = (by - ay) / (d || 1); for (let t = 0; t < d;) { const c = M.clear(ax + ux * t, ay + uy * t); if (c < r) return false; t += Math.max(8, (c - r) * .9); } return true; };
    /* the same, but solid things (columns, props) count too: can something of radius r walk straight there? */
    M.walks = (ax, ay, bx, by, r = 13) => { if (!M.sees(ax, ay, bx, by, r)) return false; const dx = bx - ax, dy = by - ay, n = dx * dx + dy * dy || 1, d = Math.sqrt(n), m = Math.ceil(d / 90); let last = null; for (let i = 0; i <= m; i++) { const L = M.cols(ax + dx * i / m, ay + dy * i / m); if (L === last) continue; last = L; for (const q of L) { const t = cl(((q.x - ax) * dx + (q.y - ay) * dy) / n, 0, 1); if (t > 0 && hyp(ax + dx * t - q.x, ay + dy * t - q.y) < Math.min(q.r + r * .9, hyp(ax - q.x, ay - q.y) - 1) && hyp(bx - q.x, by - q.y) > q.r) return false; } } return true; };
    /* how far along a direction before a wall */
    M.reach = (x, y, a, L) => { const ux = Math.cos(a), uy = Math.sin(a); for (let t = 0; t < L;) { const c = M.clear(x + ux * t, y + uy * t); if (c < 3) return t; t += Math.max(6, c * .9); } return L; };
    /* ways around walls: distances spreading out from a target over 40 px cells, for enemies that cannot see it */
    const S = 40, SX = Math.ceil(W / S), SY = Math.ceil(H / S), cost = new Uint8Array(SX * SY), gapX = new Uint8Array(SX * SY), gapY = new Uint8Array(SX * SY); let cv = -1;   // gapX/gapY: no thin wall between a cell and the one right of it / below it
    for (let j = 0; j < SY; j++) for (let i = 0; i < SX; i++) { const x = (i + .5) * S, y = (j + .5) * S, k = j * SX + i, ok = (dx, dy) => M.clear(x + dx * 10, y + dy * 10) > 9 && M.clear(x + dx * 20, y + dy * 20) > 9 && M.clear(x + dx * 30, y + dy * 30) > 9; gapX[k] = ok(1, 0); gapY[k] = ok(0, 1); }
    const costs = () => { cv = M.ver; for (let j = 0; j < SY; j++) for (let i = 0; i < SX; i++) { const x = (i + .5) * S, y = (j + .5) * S, c = M.clear(x, y); cost[j * SX + i] = c < 14 ? 0 : c < 40 ? 4 : c < 72 ? 2 : 1; } for (const q of M.solids) { const e = q.r + 16; for (let j = Math.max(0, Math.floor((q.y - e) / S)); j <= Math.min(SY - 1, Math.floor((q.y + e) / S)); j++) for (let i = Math.max(0, Math.floor((q.x - e) / S)); i <= Math.min(SX - 1, Math.floor((q.x + e) / S)); i++) if (hyp((i + .5) * S - q.x, (j + .5) * S - q.y) < e) cost[j * SX + i] = 0; } };
    M.flow = (x, y, far = 75) => { if (cv !== M.ver) costs(); const D = new Uint16Array(SX * SY).fill(65535), at = cl(Math.floor(y / S), 0, SY - 1) * SX + cl(Math.floor(x / S), 0, SX - 1), B = [[at]]; D[at] = 0;
      for (let d = 0; d < B.length && d < far * 2; d++) { const L = B[d]; if (!L) continue; for (const k of L) { if (D[k] !== d) continue; const i = k % SX; for (const n of [i ? k - 1 : -1, i < SX - 1 ? k + 1 : -1, k - SX, k + SX]) { if (n < 0 || n >= D.length || !cost[n] || !(n === k - 1 ? gapX[n] : n === k + 1 ? gapX[k] : n < k ? gapY[n] : gapY[k])) continue; const v = d + cost[n]; if (v < D[n]) { D[n] = v; (B[v] = B[v] || []).push(n); } } } }
      return { D, x, y }; };
    /* the next place to walk to: of the cells nearby that can be reached in a straight line, the one with the shortest way left, counting the walk to it.
       What is left gets smaller with every step, so nobody walks back and forth. null when there is no way from here */
    M.next = (F, x, y, r = 14) => { const i = cl(Math.floor(x / S), 0, SX - 1), j = cl(Math.floor(y / S), 0, SY - 1), Q = [];
      for (let w = Math.max(0, j - 3); w <= Math.min(SY - 1, j + 3); w++) for (let u = Math.max(0, i - 3); u <= Math.min(SX - 1, i + 3); u++) { const d = F.D[w * SX + u]; if (d === 65535) continue; const X = (u + .5) * S, Y = (w + .5) * S, h = hyp(X - x, Y - y); if (h > 4) Q.push([d + h / S, X, Y]); }
      if (!Q.length) return null; Q.sort((a, b) => a[0] - b[0]); r = Math.min(r, 13);
      for (const q of Q) if (M.walks(x, y, q[1], q[2], r)) return [q[1], q[2]];
      for (const q of Q) if (M.walks(x, y, q[1], q[2], 4)) return [q[1], q[2]];
      return [Q[0][1], Q[0][2]]; };
    M.dist = (F, x, y) => F.D[cl(Math.floor(y / S), 0, SY - 1) * SX + cl(Math.floor(x / S), 0, SX - 1)];
  }
  return { make, mix, rngOf, noise };
})();
