/* Zone 1, the Ash Cloister (index 0). The zone itself (bosses, gear, lairs, lore) lives in index.html; this file adds to it:
   the land (halls, courts and cloister walks) and what stands in it: shelves of urns, fallen saints, broken arches, urns that break,
   Urn-Crawlers, the Urn-Bearer, fire grates, great censers, Sister Wren's first note, the last empty urn, the kiln that still breathes,
   the flues that join the cold ovens, the dry well, the listening halls, and the Tallyman, who follows you through every zone. */
(() => {
  const TAU = Math.PI * 2, Q = {};                                  // Q = what this file remembers about the scene (rebuilt with it)
  const hash = (...a) => { let h = 7; for (const x of a) { h = Math.imul(h ^ ((x | 0) + 0x9e3779b9), 0x5bd1e995); h ^= h >>> 15; } return (h >>> 0) / 4294967296; };
  const api = () => LTZ.api, hyp = Math.hypot;

  /* ---------------- the land. P = where everything stands on the map that is alive now ---------------- */
  let P = null;
  const NAT = { niche: 2.84, saint: 1.8, arch: 4.98, kiln: 3.45, oven: 3.45, tree: 4.72, bench: .95, well: 2.3, bed: 1.17 };   // each model's own height
  const FEET = {                                                    // where each one is solid: [along x, r] in model units
    niche: [[-1.35, .5], [-.68, .52], [0, .52], [.68, .52], [1.35, .5]],
    saint: [[-1.7, .5], [-.9, .6], [0, .58], [.8, .56], [1.6, .62]],
    arch: [[-1.8, .56], [1.7, .56]],
    kiln: [[-.75, .85], [0, 1.2], [.75, .85]], oven: [[-.75, .85], [0, 1.2], [.75, .85]], tree: [[0, .6]], bench: [[-.85, .34], [0, .34], [.85, .34]], well: [[0, 1.15]], bed: [[-.95, .66], [0, .68], [.95, .66]]
  };
  const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];                     // up, right, down, left on the map
  const NAMES = ['Altar of Waking', 'Altar of the Night Office', 'Altar of the Scribes', 'Altar of Last Bread', 'Altar of the Novices', 'Altar of Small Bells', 'Altar of the Lamp Oil', 'Altar of the Long Quiet'], altNames = [...NAMES];

  /* stand a model down with its solid circles. o.gap = room it leaves to other solids, o.near = may stand close to an altar or lair, o.back = side of the wall it must lean on */
  function stand(M, m, x, y, ry, h, o = {}) {
    const s = h / NAT[m] * 40, C = FEET[m].map(([dx, r]) => ({ x: x + Math.cos(ry) * dx * s, y: y - Math.sin(ry) * dx * s, r: r * s, hide: true }));
    for (const c of C) {
      if (M.clear(c.x, c.y) < c.r + (o.wall ?? 2) || M.solids.some(q => hyp(q.x - c.x, q.y - c.y) < q.r + c.r + (o.gap ?? 44)) || P.no.some(q => hyp(q[0] - c.x, q[1] - c.y) < q[2] + c.r)) return null;
      if (!o.near && M.keep.some(k => hyp(c.x - k[0], c.y - k[1]) < k[2] + c.r)) return null;
      if (o.back != null && M.clear(c.x + DIR[o.back][0] * (o.off + 14), c.y + DIR[o.back][1] * (o.off + 14)) > 4) return null;
    }
    M.solids.push(...C); const q = { m, x, y, ry, h, s }; P.props.push(q); return q;
  }
  /* walk from a point toward one side until the wall is `off` px away */
  function wallAt(M, x, y, d, off, max) { const [dx, dy] = DIR[d]; for (let t = 0; t <= max; t += 5) { const X = x + dx * t, Y = y + dy * t; if (M.clear(X, Y) <= off) return t && M.clear(X + dx * (off + 12), Y + dy * (off + 12)) < 4 ? [X, Y] : null; } return null; }
  const face = d => Math.atan2(-DIR[d][0], -DIR[d][1]);             // the turn that puts a model's back to that side
  /* up to n of one model in a row against one side of a clearing */
  function row(M, q, d, m, h, n, step, off, o) { const out = [], L = q.w ? (d % 2 ? q.h : q.w) : q.r, R = q.w ? (d % 2 ? q.w : q.h) : q.r; n = Math.min(n, Math.floor((2 * L - 40) / step)); for (let i = 0; i < n; i++) { const s = (i - (n - 1) / 2) * step, w = wallAt(M, q.x + (d % 2 ? 0 : s), q.y + (d % 2 ? s : 0), d, off, R + 90); const k = w && stand(M, m, w[0], w[1], face(d) + M.rr(-.04, .04), typeof h === 'function' ? h() : h, { back: d, off, gap: 8, ...o }); if (k) out.push(k); } return out; }

  function arrange(M) {
    P = { props: [], no: [], cols: [], vents: [], censers: [], urns: [], saints: [], ovens: [], halls: [], kiln: null, garden: null, well: null, note: null, last: null }; altNames.splice(0, 8, ...NAMES);
    const rr = M.rr, r = M.r, nh = () => rr(2.6, 2.95), rooms = M.nodes.filter(q => q.kind === 'room'), start = M.nodes[0], [sx, sy] = M.altars[0], S = M.sites, no = (x, y, q) => P.no.push([x, y, q]);
    const shuffle = L => { for (let i = L.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[L[i], L[j]] = [L[j], L[i]]; } return L; }, spread = (L, n, d) => { const out = []; for (const q of L) { if (out.length >= n) break; if (out.every(o => hyp(o.x - q.x, o.y - q.y) > d)) out.push(q); } return out; };

    /* the hall of waking: Wren's stone and one warm urn in sight of the altar, a saint, a broken gate, places to sit */
    { let sd = r() < .5 ? 1 : -1, w = null, d = 0;
      for (const [k, s] of [[0, sd], [0, -sd], [0, 0], [sd > 0 ? 1 : 3, -1], [sd > 0 ? 3 : 1, -1], [1, 1], [3, 1], [2, 1]]) { w = wallAt(M, sx + (k % 2 ? 0 : s * 125), sy + (k % 2 ? s * 90 : 0), k, 52, 420); if (w) { d = k; break; } }
      w = w || M.snap?.(sx + 150, sy - 150, 40) || [sx + 170, sy - 150]; P.note = w; no(w[0], w[1], 62); M.marks.push([w[0], w[1] + 30, 'the first note', 3]);
      const t = d % 2 ? [0, 1] : [1, 0], g = [1, -1].map(k => [w[0] + t[0] * k * 88, w[1] + t[1] * k * 88]).sort((a, b) => M.clear(...b) - M.clear(...a) + (hyp(a[0] - sx, a[1] - sy) - hyp(b[0] - sx, b[1] - sy)) * .2)[0]; P.gift = g; no(g[0], g[1], 85);
      row(M, start, 3, 'bench', .78, 2, 130, 26, { near: 1 }); row(M, start, 1, 'saint', 1.75, 1, 200, 46, { near: 1 });
      for (const [a, b, ry] of [[-1, -1, .75], [1, -1, -.75], [-1, 1, -.75], [1, 1, .75]]) if (stand(M, 'arch', start.x + a * start.r * .72, start.y + b * start.r * .72, ry, 4.3, { near: 1, gap: 34, wall: 12 })) break; }

    /* the Abbot's crypt: his shelves on every wall. The Kiln-Mother's yard: the great kiln with its mouth to the room */
    { const L = { ...M.nodes.find(q => q.kind === 'lair' && q.i === 0) }; for (const d of [0, 1, 3]) row(M, L, d, 'niche', nh, 3, 190, 32, { near: 1 }); row(M, L, 2, 'saint', 1.7, 1, 220, 46, { near: 1 }); }
    { const L = M.nodes.find(q => q.kind === 'lair' && q.i === 1), kh = 4;
      const setKiln = (k, d) => { const a = Math.atan2(-DIR[d][1], -DIR[d][0]), c = Math.cos(a), n = Math.sin(a), f = k.s * 1.3; P.kiln = { ...k, a, mx: k.x + c * f, my: k.y + n * f, px: k.x + c * (f + 22) - n * 88, py: k.y + n * (f + 22) + c * 88 }; no(P.kiln.px, P.kiln.py, 40); no(P.kiln.mx, P.kiln.my, 60); M.marks.push([P.kiln.px, P.kiln.py, 'the kiln']); };
      const ds = [0, 1, 3].sort((a, b) => (DIR[a][0] * Math.cos(L.a) + DIR[a][1] * Math.sin(L.a)) - (DIR[b][0] * Math.cos(L.a) + DIR[b][1] * Math.sin(L.a)));
      out: for (const d of ds) for (const s of [0, 90, -90, 170, -170]) for (const h of [kh, 3.2]) { const off = h * 40 / NAT.kiln * 1.2 + 6, w = wallAt(M, L.x + (d % 2 ? 0 : s), L.y + (d % 2 ? s : 0), d, off, 420); const k = w && stand(M, 'kiln', w[0], w[1], face(d), h, { near: 1, back: d, off: off + 10 }); if (k) { setKiln(k, d); break out; } }
      if (!P.kiln) for (const d of ds) { const x = L.x + DIR[d][0] * 262, y = L.y + DIR[d][1] * 262, k = stand(M, 'kiln', x, y, face(d), 3.4, { near: 1, wall: -6 }); if (k) { setKiln(k, d); break; } }   // no whole wall there: it stands free
      if (!P.kiln) M.marks.push([5, 5, 'no wall for the kiln']);      // not a place anyone can reach: asks for another map
      for (const d of [0, 1, 3]) row(M, L, d, 'niche', nh, 2, 380, 32, { near: 1 }); row(M, L, 2, 'bench', .78, 2, 260, 26, { near: 1 }); }

    /* saints' row: they lie with their heads to the wall, each with a dead lamp on its chest */
    { const q = S.saints[0], put = (d, n) => { const L = Math.min(n, Math.floor((2 * q.w - 50) / 122)); for (let i = 0; i < L; i++) { const x = q.x + (i - (L - 1) / 2) * 122, w = wallAt(M, x, q.y, d, 104, q.h + 90) || [x, q.y + DIR[d][1] * (q.h - 104)], k = stand(M, 'saint', w[0], w[1], d ? Math.PI / 2 : -Math.PI / 2, 1.75, { gap: 8 }); if (k) { const lx = w[0], ly = w[1] + (d ? .38 : -.38) * k.s; P.saints.push({ x: lx, y: ly, ex: w[0], ey: w[1] + (d ? -1 : 1) * 108 }); } } };
      put(0, 5); if (q.h > 285) put(2, 4); if (P.saints.length < 3) M.marks.push([5, 5, 'no room for the saints']); for (const s of P.saints) M.marks.push([s.ex, s.ey, 'a saint', 2]);
      for (const d of [1, 3]) row(M, q, d, 'bench', .78, 1, 120, 26); }

    /* the dead garden: one burned tree, beds of ash, a dry well */
    { const q = P.garden = S.garden[0]; stand(M, 'tree', q.x, q.y - 20, rr(0, TAU), 5, { gap: 40 }); const sd = r() < .5 ? 1 : -1;
      for (const [a, b] of [[sd * .56, .5], [-sd * .56, .5], [sd * .56, -.45], [-sd * .56, -.45]]) { const w = stand(M, 'well', q.x + a * q.w, q.y + b * q.h, 0, 2.1, { gap: 40, wall: 26 }); if (w) { P.well = w; M.marks.push([w.x, w.y + 68, 'the well']); break; } }
      if (!P.well) M.marks.push([5, 5, 'no room for the well']);
      for (const a of [-1, 1]) for (const b of [-1, 1]) stand(M, 'bed', q.x + a * q.w * .58, q.y + b * q.h * .56, rr(-.06, .06), 1.2, { gap: 34, wall: 20 });
      for (const d of [0, 1, 3]) row(M, q, d, 'bench', .78, 2, 210, 26, { gap: 34 }); }

    /* the urn walk: a lane between shelves, and the last empty place at the end of a row */
    { const q = S.walk[0], A = row(M, q, 0, 'niche', nh, 3, 186, 32); if (!A.length) for (const s of [-1, 0, 1]) { const k = stand(M, 'niche', q.x + s * 186, q.y - q.h + 34, 0, nh(), { gap: 8 }); if (k) A.push(k); }   // the way in is on that side: the shelves stand free
      const y1 = A.length ? A[0].y : q.y - q.h + 40; for (let i = 0; i < 3; i++) stand(M, 'niche', q.x + (i - 1) * 186, y1 + 215, rr(-.05, .05), nh(), { gap: 8, wall: 40 });
      let e = A[A.length - 1]; if (!e) M.marks.push([5, 5, 'no shelf for the last urn']); else { const c = [[e.x + 34, e.y + 58], [e.x - 34, e.y + 58], [e.x, e.y + 60]].find(p => M.clear(...p) > 24) || [e.x, e.y + 60]; P.last = c; no(c[0], c[1], 34); M.marks.push([c[0], c[1] + 16, 'the empty place']); }
      stand(M, 'arch', q.x + (r() < .5 ? -1 : 1) * q.w * .62, q.y + q.h * .55, rr(-.3, .3), 4.3, { gap: 40, wall: 14 }); }

    /* the listening halls: a sealed urn, and a ring of others around it */
    for (const q of S.hall) { M.solids.push({ x: q.x, y: q.y, r: 25, hide: true }); M.marks.push([q.x, q.y + 62, 'the sealed urn', 2]); P.halls.push({ x: q.x, y: q.y }); no(q.x, q.y, 150); for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = q.x + a * 178, y = q.y + b * 150; if (M.free(x, y, 24, 50, 4)) { M.solids.push({ x, y, r: 24, hide: true }); P.cols.push({ x, y, R: .6, h: b > 0 ? rr(.9, 1.4) : rr(2.9, 3.4), ry: rr(0, TAU) }); } } row(M, q, 0, 'niche', nh, 2, 190, 32); for (const d of [1, 3]) row(M, q, d, 'bench', .78, 1, 130, 26); }

    /* censers hang in halls far from each other */
    for (const q of spread(shuffle([...rooms]), 6, 1500)) if (M.free(q.x, q.y, 58, 60, 50)) { P.censers.push([q.x, q.y]); q.cen = 1; M.solids.push({ x: q.x, y: q.y, r: 58, hide: true }); }
    for (let i = 0; i < 12 && P.censers.length < 4; i++) { const p = M.pick(58, { gap: 80, wall: 60, away: 700 }); if (p && P.censers.every(c => hyp(c[0] - p[0], c[1] - p[1]) > 1100)) { P.censers.push(p); M.solids.push({ x: p[0], y: p[1], r: 58, hide: true }); } }

    /* the other halls: a shelf hall, a refectory, a fallen gate, a little dead court, a chapter house */
    rooms.forEach((q, i) => {
      const k = i % 5; q.theme = k;
      if (k === 0) { if (row(M, q, 0, 'niche', nh, 4, 188, 32).length < 2) for (const b of [-1, 1]) stand(M, 'niche', q.x + b * 110, q.y - (q.cen ? 165 : 60), b * -.05, nh(), { gap: 8, wall: 36 }); row(M, q, 1, 'niche', nh, 2, 200, 32); row(M, q, 3, 'niche', nh, 2, 200, 32); }
      if (k === 1) { for (let a = -1; a <= 1; a++) for (const b of [-1, 1]) stand(M, 'bench', q.x + b * (q.cen ? 150 : 82), q.y + a * 96, rr(-.07, .07), .78, { gap: 30, wall: 40 }); row(M, q, 0, 'niche', nh, 1, 190, 32); }
      if (k === 2) { stand(M, 'arch', q.x + rr(-.3, .3) * q.w, q.y - q.h * .35, rr(-.5, .5), rr(4.1, 4.5), { gap: 46, wall: 46 }); row(M, q, r() < .5 ? 1 : 3, 'saint', 1.75, 1, 200, 46); row(M, q, 2, 'bench', .78, 2, 170, 26); }
      if (k === 3) { if (!q.cen) stand(M, 'tree', q.x, q.y, rr(0, TAU), rr(3.6, 4.4), { gap: 50 }); for (const b of [-1, 1]) stand(M, 'bed', q.x + b * q.w * .55, q.y + q.h * .4 * (r() < .5 ? 1 : -1), rr(-.08, .08), 1.15, { gap: 40, wall: 26 }); row(M, q, 0, 'bench', .78, 2, 180, 26); }
      if (k === 4) { for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = q.x + a * q.w * .5, y = q.y + b * q.h * .5; if (M.free(x, y, 24, 60, 30)) { M.solids.push({ x, y, r: 24, hide: true }); P.cols.push({ x, y, R: .6, h: b > 0 ? rr(1, 1.5) : rr(2.8, 3.5) }); } } row(M, q, 0, 'niche', nh, 2, 200, 32); if (!q.cen && M.free(q.x, q.y, 50, 20)) P.vents.push([q.x, q.y]); }
    });
    for (const q of M.nodes) if (q.kind === 'altar' && !q.start) { row(M, q, 0, 'niche', nh, 1, 190, 32, { near: 1 }); for (const d of [1, 3]) row(M, q, d, 'bench', .78, 1, 130, 26, { near: 1 }); }

    /* cold ovens, far apart, joined by their flues: a way across the map between nights */
    { const L = shuffle(M.walls(170, 60).filter(p => Math.sin(p.a) > .98)); let first = null;
      for (const far of [2900, 2200, 1500]) for (const p of L) { if (P.ovens.length >= 4) break; if (P.ovens.some(o => hyp(o.x - p.x, o.y - p.y) < far) || hyp(p.x - sx, p.y - sy) < 700) continue; const h = 2.5, off = 42, w = wallAt(M, p.x, p.y, 0, off, 60); const k = w && stand(M, 'oven', w[0], w[1], 0, h, { back: 0, off: off + 6 }); if (k) { P.ovens.push({ x: k.x, y: k.y + k.s * 1.3 + 26 }); no(k.x, k.y + k.s * 1.3 + 26, 46); M.marks.push([k.x, k.y + k.s * 1.3 + 30, 'a cold oven']); } } }

    /* cloister walks: columns down both sides of the long ways. Those on the near side are broken low, so they never hide you */
    for (const L of M.links) { if (r() < .12) continue; for (let i = 1; i < L.pts.length; i++) {
      const [ax, ay] = L.pts[i - 1], [bx, by] = L.pts[i], D = hyp(bx - ax, by - ay), hz = Math.abs(bx - ax) > Math.abs(by - ay); if (D < 300) continue; const step = 165, n = Math.floor(D / step);
      for (let k = 0; k <= n; k++) { const t = (k + .5) / (n + 1), x = ax + (bx - ax) * t, y = ay + (by - ay) * t; for (const d of hz ? [0, 2] : [1, 3]) { if (r() < .1) continue; const w = wallAt(M, x, y, d, 25, L.w + 14); if (!w || !M.free(w[0], w[1], 17, 70) || P.no.some(q => hyp(q[0] - w[0], q[1] - w[1]) < q[2] + 20)) continue; M.solids.push({ x: w[0], y: w[1], r: 17, hide: true }); P.cols.push({ x: w[0], y: w[1], R: .42, h: d === 2 ? rr(.7, 1.15) : r() < .22 ? rr(1.1, 1.8) : rr(2.7, 3.3), ry: rr(0, TAU), walk: 1 }); } } } }
    /* a few loose columns and gates in the open */
    for (let i = 0, n = 0; i < 3000 && n < 46; i++) { const x = rr(110, M.W - 110), y = rr(110, M.H - 110), q = rr(20, 33), w = M.clear(x, y) - q; if (w < 62 || !M.free(x, y, q, 130) || P.no.some(k => hyp(k[0] - x, k[1] - y) < k[2] + q)) continue; M.solids.push({ x, y, r: q, hide: true }); P.cols.push({ x, y, R: q / 40, h: rr(2.1, 3.6), ry: rr(0, TAU) }); n++; }
    for (let i = 0, n = 0; i < 60 && n < 5; i++) { const p = M.pick(30, { gap: 110, wall: 100, away: 500 }); if (p && stand(M, 'arch', p[0], p[1], rr(-.5, .5) + (r() < .3 ? 1.5 : 0), rr(4.1, 4.5), { gap: 80, wall: 60 })) n++; }

    /* grates with a fire asleep underneath */
    for (let i = 0; i < 900 && P.vents.length < 46; i++) { const p = M.pick(44, { gap: 16, wall: 26, tries: 30 }); if (p && !P.vents.some(v => hyp(v[0] - p[0], v[1] - p[1]) < 340) && !P.no.some(q => hyp(q[0] - p[0], q[1] - p[1]) < q[2] + 50)) P.vents.push(p); }

    /* urns: against walls, shelves and columns, never in the middle of a way. A few are warm: something was kept in them */
    { const out = P.urns, cell = new Map(), key = (x, y) => (x / 60 | 0) + ',' + (y / 60 | 0), nearU = (x, y) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const o of cell.get(((x / 60 | 0) + a) + ',' + ((y / 60 | 0) + b)) || []) if (hyp(o.x - x, o.y - y) < 26) return true; return false; };
      const add = (x, y, o) => { const u = { x, y, h: .72 + r() * .42, ry: r() * TAU, ...o }; out.push(u); const k = key(x, y); (cell.get(k) || cell.set(k, []).get(k)).push(u); return u; };
      const ok = (x, y) => M.clear(x, y) > 11 && !nearU(x, y) && !M.solids.some(c => Math.abs(x - c.x) < 90 && hyp(x - c.x, y - c.y) < c.r + 13) && !M.altars.some((a, i) => hyp(x - a[0], y - a[1]) < (i ? 125 : 200)) && !M.chests.some(a => hyp(x - a[0], y - a[1]) < 80) && !P.vents.some(a => hyp(x - a[0], y - a[1]) < 60) && !P.no.some(q => hyp(x - q[0], y - q[1]) < q[2]);
      const put = (x, y) => ok(x, y) && add(x, y);
      add(P.gift[0], P.gift[1], { h: 1, warm: 2 });
      P.halls.forEach((q, i) => { for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + .45; add(q.x + Math.cos(a) * 108, q.y + Math.sin(a) * 108, { hall: i }); } });
      for (const p of P.props) if (p.m === 'niche') for (let i = 0; i < 8; i++) { const a = -95 + r() * 190, b = 30 + r() * 18; put(p.x + Math.cos(p.ry) * a + Math.sin(p.ry) * b, p.y - Math.sin(p.ry) * a + Math.cos(p.ry) * b); }
      for (const c of P.cols) if (c.walk && r() < .4) { const a0 = r() * TAU, n = 2 + r() * 3 | 0, R = c.R * 40; for (let i = 0; i < n; i++) { const a = a0 + i * .62 + r() * .2, d = R + 17 + r() * 10, x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d; if (M.clear(x, y) < 26) put(x, y); } }
      for (const w of M.walls(105, 18)) if (r() < .2 && M.clear(w.x - Math.sin(w.a) * 95, w.y + Math.cos(w.a) * 95) < 22 && M.clear(w.x + Math.sin(w.a) * 70, w.y - Math.cos(w.a) * 70) < 22) { const n = 2 + r() * 3 | 0, c = Math.cos(w.a), s = Math.sin(w.a); for (let k = 0; k < n; k++) { const e = r() * 6; put(w.x - s * k * 31 + c * e, w.y + c * k * 31 + s * e); } }
      const warm = []; for (const u of shuffle(out.filter(u => u.hall === undefined && !u.warm && hyp(u.x - sx, u.y - sy) > 700))) { if (warm.length >= 14) break; if (warm.every(o => hyp(o.x - u.x, o.y - u.y) > 1050)) { u.warm = 1; u.h = 1; warm.push(u); } }
      P.cells = new Map(); out.forEach((u, i) => { const k = (u.x / 200 | 0) + (u.y / 200 | 0) * 64; (P.cells.get(k) || P.cells.set(k, []).get(k)).push(i); }); }

    /* two halls can end up with a wall between them so thin that the way-finding (40 px cells) steps through it. Small unseen stones inside such a wall close it */
    for (let y = 60; y < M.H - 60; y += 40) for (let x = 60; x < M.W - 60; x += 40) if (M.clear(x, y) >= 14) for (const [i, j] of [[20, 0], [0, 20]]) if (M.clear(x + i, y + j) < 5 && M.clear(x + i * 2, y + j * 2) >= 14) M.solids.push({ x: x + i, y: y + j, r: 8, hide: true });

    /* an altar takes its name from what it stands closest to */
    const used = new Set(); for (const [x, y, n] of [[...M.lairs[0], 'Altar of the Urns'], [...M.lairs[1], 'Altar of the Kiln'], [S.saints[0].x, S.saints[0].y, 'Altar of the Saints'], [S.garden[0].x, S.garden[0].y, 'Altar of the Garden'], [S.walk[0].x, S.walk[0].y, 'Altar of the Long Shelves']]) { let b = -1, bd = 1700; M.altars.forEach((a, i) => { const d = hyp(a[0] - x, a[1] - y); if (i && !used.has(i) && d < bd) { bd = d; b = i; } }); if (b > 0) { used.add(b); altNames[b] = n; } }
  }

  /* ---------------- urns that break ---------------- */
  const alive = (z, i) => !z.br[i];
  function nearUrns(x, y, f) { const a = x / 200 | 0, b = y / 200 | 0; for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) { const L = P.cells.get(i + j * 64); if (L) for (const k of L) f(k, Q.urns[k]); } }
  function smash(G, i) {                                            // break urn i. A listening one lets its crawler out
    const u = Q.urns[i], z = G.S.zs; if (!alive(z, i)) return; z.br[i] = 1; z.dirty.push(i);
    G.fx(u.x, u.y, '#b5613c', 9, 150); G.fx(u.x, u.y, '#a79fa6', 9, 80); G.snd(420, .09, 'square', .025, 170); G.snd(1300, .05, 'triangle', .02, 600);
    if (u.warm) {
      const k = 'warm' + (G.S.cyc || 0), F = G.S.flags, got = F[k] = F[k] || [];
      if (!got.includes(i)) { got.push(i); G.fx(u.x, u.y, '#ffd28a', 24, 170); G.snd(523, .5, 'sine', .06, 784); G.ember(u.x, u.y, 10); if (u.warm === 2) { for (let g = 0; g < 3; g++) G.drop(u.x, u.y, g, 2); G.say('Something was kept in it. Look for other urns that glow.', 5); } else G.drop(u.x, u.y, i % 3, 4); }
      return;
    }
    if (z.nest?.has(i)) return wake(G, i);
    if (Math.random() < .07) G.drop(u.x, u.y, Math.random() * 3 | 0, 1);
  }
  function wake(G, i) {
    const u = Q.urns[i], z = G.S.zs; z.nest?.delete(i); if (alive(z, i)) { z.br[i] = 2; z.dirty.push(i); }
    const e = hatch(G, u.x, u.y); if (!e) return; e.roam = 1; e.agro = 1; e.home = { x: u.x, y: u.y };      // like the roaming dead, so it never holds up the dawn
    G.fx(u.x, u.y, '#a79fa6', 14, 110); G.ring(u.x, u.y, 46, '#ff9a4a'); G.snd(190, .3, 'sawtooth', .035, 420); return e;
  }
  function hatch(G, x, y) { if (G.clear(x, y) < 16) [x, y] = G.snap(x, y, 16); const e = G.spawn('urncrawler', { x, y }); if (!e) return null; e.x = x; e.y = y; e.born = .5; e.rise = .75; e.cd = 1.3; G.push(e); return e; }

  /* ---------------- enemies ---------------- */
  LTZ.kind('urncrawler', {
    name: 'Urn-Crawler', hp: 28, sp: 96, dmg: 0, r: 15, em: 5, model: 'z1crawler', h: 1.25, walk: 1.7, near: 14, base: 'shade',
    hint: 'Some of the urns are listening. The ones that tremble are not empty.',
    ai(G, e, dt, o) {                                               // unfolds, scuttles in bursts, then leaps in a straight line it shows first
      const p = G.S.p;
      if (e.rise > 0) { e.rise -= dt; e.born = Math.min(e.born, .5); o.sp = 0; return; }
      if (e.leap > 0) { e.leap -= dt; e.x += Math.cos(e.la) * 330 * dt; e.y += Math.sin(e.la) * 330 * dt; G.push(e); if (!e.bit && Math.hypot(p.x - e.x, p.y - e.y) < e.r + p.r + 3) { e.bit = 1; G.hurt(8 * (1 + G.lv() * .05)); } if (e.leap <= 0) e.rest = .7; o.sp = 0; return; }   // only the leap hurts, once
      if (e.wind > 0) { e.wind -= dt; o.sp = 0; if (e.wind <= 0) { e.leap = .42; e.bit = 0; G.snd(520, .15, 'sawtooth', .02, 240); } return; }
      if (e.rest > 0) { e.rest -= dt; o.sp = 0; return; }
      if (o.d < 165 && o.d > 40 && e.cd <= 0) {
        e.cd = 2.8 + Math.random(); e.wind = .65; e.la = Math.atan2(p.y - e.y, p.x - e.x); o.sp = 0;
        G.area({ shape: { line: [e.x, e.y, e.la, 150, 15] }, t: .65, dmg: 0, quiet: 1, c: '#ff9a4a' }); return;
      }
      if (o.d < 70) { o.tx = e.x - o.ux * 200; o.ty = e.y - o.uy * 200; return; }   // too close to jump: backs away
      o.sp *= Math.sin(e.ph * 1.15) > -.35 ? 1.35 : .1;              // stop and go
    },
    die(G, e) { G.fx(e.x, e.y, '#b5613c', 12, 170); G.fx(e.x, e.y, '#a79fa6', 12, 90); G.snd(380, .12, 'square', .03, 150); },
    pose(v, e, o, w) {
      const A = w.R?.act; if (!A?.Fold) return;
      const k = e.rise > 0 ? Math.min(1, e.rise / .45) : e.wind > 0 ? .4 : 0; w.fo = e.rise > .6 ? 1 : (w.fo || 0) + (k - (w.fo || 0)) * Math.min(1, o.dt * 14);
      if (!A.Fold.isRunning()) A.Fold.play(); A.Fold.setEffectiveWeight(w.fo * 6);
      if (e.leap > 0) v.position.y = Math.sin(e.leap / .42 * Math.PI) * .55;
      v.rotation.z = e.rise > 0 || e.wind > 0 ? Math.sin(o.t * 60) * .05 : 0;
    }
  });

  LTZ.kind('urnbearer', {
    name: 'Urn-Bearer', elite: 'Urn-Bearer', sz: 1, hp: 210, sp: 40, dmg: 15, r: 25, em: 16, model: 'z1bearer', h: 3.7, walk: 1.15, near: 30, base: 'husk',
    hint: 'An Urn-Bearer. It throws what it carries, and what it carries wakes up. Hurt it enough and the whole rack falls.',
    ai(G, e, dt, o) {
      const p = G.S.p, z = G.S.zs; e.urns = e.urns ?? 4; e.heave = Math.max(0, (e.heave || 0) - dt);
      if (e.urns > 0 && e.hp < e.max * .6) {                         // the rack gives way
        const n = Math.min(2, e.urns); e.urns = 0; G.word(e.x, e.y - 60, 'the rack falls', '#ffb98a'); G.fx(e.x, e.y, '#b5613c', 30, 230); G.shake(.25); G.snd(200, .4, 'square', .05, 60);
        for (let i = 0; i < n; i++) hatch(G, e.x + (i ? 55 : -55), e.y + 30);
      }
      if (e.heave > 0) { o.sp = 0; return; }
      if (e.urns > 0 && e.cd <= 0 && o.d > 120 && o.d < 460 && e.born > 1.2) {
        e.cd = 4.6; e.heave = .9; e.urns--; o.sp = 0;
        const a = Math.atan2(p.y - e.y, p.x - e.x), T = 1.25, x = p.x, y = p.y;
        (z.fly = z.fly || []).push({ x0: e.x - Math.cos(a) * 10, y0: e.y - Math.sin(a) * 10, x1: x, y1: y, t: 0, T });
        G.area({ x, y, r: 74, t: T, dmg: 13, c: '#ff9a4a', then: G => { G.fx(x, y, '#b5613c', 16, 200); if (G.S.en.filter(q => q.k === 'urncrawler' && !q.gone).length < 5) hatch(G, x, y); } });
        G.snd(170, .3, 'sine', .05, 330);
      }
    },
    die(G, e) { G.fx(e.x, e.y, '#b5613c', 26, 220); },
    pose(v, e, o, w) {                                              // the rack bucks forward to throw; urns it no longer has are hidden
      const b = w.R?.bone; if (!b?.Rack) return; w.q0 = w.q0 || b.Rack.quaternion.clone(); w.ax = w.ax || new v.position.constructor(1, 0, 0);
      const h = e.heave > 0 ? 1 - e.heave / .9 : 0, tilt = h ? (h < .3 ? -h / .3 * .28 : (1 - (h - .3) / .7) * .75 * Math.min(1, (h - .3) / .08)) : Math.sin(o.t * 3.1) * .02;
      b.Rack.quaternion.copy(w.q0); b.Rack.rotateOnAxis(w.ax, tilt); const n = e.urns ?? 4; for (let i = 0; i < 4; i++) b['U' + i]?.scale.setScalar(i < n ? 1 : .001);
    }
  });

  /* ---------------- Sister Wren, the last urn, the censers, and the quiet places ---------------- */
  function people(G) {
    const S = G.S, F = S.flags, NOTE = P.note, LAST = P.last, cyc = S.cyc || 0;
    G.spot({
      id: 'wren1', x: NOTE[0], y: NOTE[1] + 14, r: 72, label: 'read the scratched stone', name: '', h: 1.8, use(G) {
        const F = G.S.flags, first = !F.note1; if (first) { F.note1 = 1; F.wrenNotes = (F.wrenNotes || 0) + 1; G.snd(660, .6, 'sine', .05, 990); }
        G.ask('Scratched into the stone', '"Hello, whoever wakes next! It is not so bad. Plant a lamp, stay near it, and hum something. I am going down to find where the light goes. I will leave you notes, so you will not be the only one talking. Sister Wren." Under it she has drawn a small bird.',
          [{ b: first ? 'Touch the bird' : 'Go on', t: first ? 'The scratches are still sharp. She was not here long ago.' : 'You know it by heart now.', fn(G) { if (first) { G.heal(15); G.fx(NOTE[0], NOTE[1], '#ffd28a', 18, 110); } } }]);
      }
    });
    if (!F.lastUrn && LAST) G.spot({
      id: 'lastUrn', x: LAST[0], y: LAST[1], r: 62, label: 'look at the empty place', name: '', h: 2, mark: false, use(G) {
        const S = G.S, n = S.wake || 1;
        G.ask('An empty place on the shelf', 'Every urn here has a number cut into it. They run in order, and they stop just before yours. The place after it is swept clean, and someone has already cut the number ' + (n + 1) + ' behind it.',
          [{ b: 'Leave a little light for them', t: 'It costs 10 light.', off: S.p.light < 25, fn(G) { G.S.p.light -= 10; G.S.flags.lastUrn = 1; G.unspot('lastUrn'); G.drop(LAST[0], LAST[1], 1, 5); G.fx(LAST[0], LAST[1], '#a9e2ff', 26, 120); G.say('For a moment every urn in the row is warm.', 5); G.snd(523, 1, 'sine', .06, 784); } },
          { b: 'Step back', t: 'Not yet.' }]);
      }
    });
    P.censers.forEach(([x, y], i) => G.spot({
      id: 'censer' + i, x, y, r: 118, label: 'swing the censer', name: '', h: 3.6, mark: false, use(G) {
        const S = G.S, c = S.zs.cen[i];
        if (S.night < 2) return G.say('A great censer. It is cold, and too heavy to move for nothing.', 4);
        if (c.t > 0) return; if (c.cd > 0) return G.say('The coals need ' + Math.ceil(c.cd) + ' more seconds.', 2);
        if (S.p.light < 20) return G.say('It wants 8 light to wake the coals, and you have too little.', 3);
        S.p.light -= 8; c.t = 9; c.cd = 38; c.k = 0; G.ring(x, y, 230, '#ffb04d'); G.fx(x, y, '#ffb04d', 40, 260); G.snd(98, 1.6, 'sine', .11, 74); G.snd(196, 1.2, 'sine', .05, 147); G.buzz(300, .6, .4);
        if (!S.seen.censer) { S.seen.censer = 1; G.say('The censer swings. While it burns, its smoke slows and scorches the dead around it.', 6); }
      }
    }));
    /* the fallen saints: light the lamp each one holds */
    const sk = 'saints' + cyc, lit = F[sk] = F[sk] || [];
    P.saints.forEach((s, i) => { if (!lit.includes(i)) G.spot({ id: 'saint' + i, x: s.x, y: s.y, r: 76, label: 'light the dead lamp', name: '', h: 1.8, mark: false, use(G) {
      const S = G.S, L = S.flags[sk], n = P.saints.length; if (S.p.light < 12) return G.say('It wants 3 light, and you have too little.', 3);
      S.p.light -= 3; L.push(i); G.unspot('saint' + i); G.fx(s.x, s.y, '#ffd28a', 16, 90); G.snd(392 * 2 ** (L.length * 2 / 12), 1, 'sine', .06);
      if (L.length < n) return G.say(L.length === 1 ? 'The stone hands seem to close around it.' : (n - L.length === 1 ? 'One lamp is' : n - L.length + ' lamps are') + ' still dark.', 4);
      G.heal(40); for (let g = 0; g < 3; g++) G.drop(S.p.x, S.p.y, g, 5); G.ring(S.p.x, S.p.y, 260, '#ffd28a'); G.snd(523, 1.6, 'sine', .08, 1046); G.say('Every lamp is lit. For a moment they look like people who are only asleep.', 7);
    } }); });
    /* the dry well in the dead garden */
    if (P.well) G.spot({ id: 'well', x: P.well.x, y: P.well.y + 30, r: 88, label: 'look into the well', name: '', h: 2.4, use(G) {
      const S = G.S, F = S.flags, k = 'well' + (S.cyc || 0), done = F[k];
      G.ask('The dry well', done ? 'Far down, a small light is still falling.' : 'The bucket holds ash. The brothers drew water here for the garden, and later they came only to listen. You cannot see the bottom.', [
        { b: 'Let some light fall', t: done ? 'You have already done this.' : 'It costs 10 light.', off: !!done || S.p.light < 25, fn(G) { G.S.p.light -= 10; F[k] = 1; const w = P.well; G.fx(w.x, w.y, '#a9e2ff', 26, 110); G.snd(880, 2.4, 'sine', .06, 110); for (let g = 0; g < 3; g++) G.drop(w.x, w.y + 70, g, 3); G.say('It falls for a long time. Then something below hums the note back.', 6); } },
        { b: 'Step back', t: 'The rope moves a little, though there is no wind.' }]);
    } });
    /* the sealed urns in the listening halls: a reward with a guard around it */
    P.halls.forEach((h, i) => { if (!F['hall' + cyc + i]) G.spot({ id: 'hall' + i, x: h.x, y: h.y, r: 74, label: 'break the seal', name: '', h: 2.5, use(G) {
      const S = G.S; if (S.zs.hall[i]) return;
      G.ask('A sealed urn', 'The wax is thick, and pressed with many thumbs. The urns around it have all been turned to face it.', [
        { b: 'Break the seal', t: 'The others are listening.', fn(G) { const z = G.S.zs, L = []; Q.urns.forEach((u, k) => { if (u.hall === i && L.length < (G.S.night < 3 ? 3 : 5)) L.push(k); }); z.hall[i] = { foes: L.map(k => wake(G, k)).filter(Boolean) }; G.unspot('hall' + i); G.snd(120, .8, 'sawtooth', .05, 60); G.shake(.25); G.say('They were not empty.', 4); } },
        { b: 'Leave it', t: 'Someone wanted this kept.' }]);
    } }); });
    /* cold ovens: their flues still join */
    P.ovens.forEach((o, i) => G.spot({ id: 'oven' + i, x: o.x, y: o.y, r: 66, label: 'crawl into the flue', name: '', h: 2.6, use(G) {
      const S = G.S, p = S.p, L = P.ovens; if (L.length < 2) return G.say('The flue has fallen in.', 3);
      if (S.phase === 'night' && !S.clear || S.en.some(e => !e.gone && e.agro && G.D(e, p) < 420)) return G.say('Not with the dead so close behind you.', 3);
      const q = L[(i + 1) % L.length]; G.fx(p.x, p.y, '#8d868f', 20, 120);[p.x, p.y] = G.snap(q.x, q.y + 14, 16); G.push(p); p.inv = Math.max(p.inv, 1); G.fx(p.x, p.y, '#8d868f', 24, 140); G.snd(120, .7, 'sine', .07, 60); G.buzz(200, .4, .3);
      G.say(S.seen.flue ? 'You come out covered in ash.' : 'You come out of another oven, covered in ash. The flues join them all, one after the next.', S.seen.flue ? 2 : 6); S.seen.flue = 1;
    } }));
    /* the great kiln: stand beside the mouth, pull, and let the dead walk into it */
    if (P.kiln) G.spot({ id: 'kiln', x: P.kiln.px, y: P.kiln.py, r: 54, label: 'pull the damper', name: '', h: 2.2, mark: false, use(G) { const z = G.S.zs; if (z.kcd > 0) return G.say('The kiln is drawing breath. ' + Math.ceil(z.kcd) + ' more seconds.', 2); breathe(G); } });
  }
  function breathe(G) {                                              // a line of fire out of the kiln's mouth, shown first. It burns the dead far more than you
    const k = P.kiln, z = G.S.zs, L = Math.max(120, G.reach(k.mx, k.my, k.a, 430)); z.kcd = 12; z.kon = 1.4; G.snd(70, 1.3, 'sawtooth', .05, 130);
    G.area({ shape: { line: [k.mx, k.my, k.a, L, 46] }, t: 1.35, dmg: 12, en: 48, quiet: 1, c: '#ff7a32', then: G => { for (let d = 20; d < L; d += 46) G.fx(k.mx + Math.cos(k.a) * d, k.my + Math.sin(k.a) * d, d % 3 ? '#ffb04d' : '#ff6a1f', 5, 150); G.shake(.3); G.snd(90, .6, 'square', .06, 40); z.kon = 1.2; } });
    if (!G.S.seen.kiln) { G.S.seen.kiln = 1; G.say('The kiln breathes out. Stand beside its mouth, never in front.', 5); }
  }

  LTZ.extend(0, {
    models: ['urn', 'shards', 'niche', 'saint', 'arch', 'drift', 'vent', 'censer', 'bowl', 'note', 'crawler', 'bearer', 'kiln', 'tree', 'bench', 'well', 'bed', 'oven'].map(m => 'z1/z1' + m),
    kinds: ['urncrawler', 'urnbearer'],
    elites: { 3: ['wick'], 4: ['knight'], 5: ['thief', 'urnbearer'], 6: ['wick', 'knight'], 7: ['thief'] },
    altNames, cols: { n: 0 },                                       // this file sets its own columns, so urns can lean on them
    land: {
      room: 'rect', path: 'bend', half: [122, 180], loops: .45, rooms: 18, roomR: [205, 320], walk: .5, startR: 300, altarR: 220,
      sites: [{ id: 'walk', r: 325, far: 900, near: 4200 }, { id: 'saints', r: 335, far: 1100 }, { id: 'garden', r: 345, far: 900 }, { id: 'hall', n: 2, r: 250, far: 1300 }], arrange
    },
    decor: [{ m: 'z1drift', n: 40, h: [.28, .6], keep: 150, hug: true }, { m: 'z1drift', n: 12, h: [.2, .34], keep: 170 }, { m: 'z1shards', n: 30, h: [.22, .34], keep: 90 }],
    enter(G) { const z = G.S.zs; z.br = {}; z.dirty = []; z.fly = []; z.hall = []; z.kcd = 3; z.kon = 0; z.cen = P.censers.map(() => ({ t: 0, cd: 0, k: 0 })); z.vent = P.vents.map((v, i) => ({ t: 2 + (i * 2.7) % 6, on: 0 })); people(G); },
    night(G, n) {                                                   // a few walk in from the dark; the first zone's own mix stays as it was
      const q = G.S.queue; if (n >= 4) for (let i = 0; i < (n >= 6 ? 2 : 1); i++) q.push({ k: 'urncrawler', t: 9 + i * 8 + Math.random() * 6 }); q.sort((a, b) => a.t - b.t);
    },
    step(G, dt) {
      const S = G.S, z = S.zs, p = S.p, n = S.night, L = Q.urns; if (!z.cen) return;
      if (L) {
        const open = n > 2 || (n === 2 && S.phase === 'night');       // nothing hides in the urns before the second night
        if (open && z.nk !== n) {                                    // each night, new ones listen
          z.nk = n; z.nest = new Set(); const want = [0, 0, 15, 21, 27, 32, 36, 36][Math.min(7, n)];
          for (let i = 0; i < 900 && z.nest.size < want; i++) { const k = Math.random() * L.length | 0, u = L[k]; if (alive(z, k) && !u.warm && u.hall === undefined && hyp(u.x - p.x, u.y - p.y) > 260 && ![...z.nest].some(j => hyp(L[j].x - u.x, L[j].y - u.y) < 220)) z.nest.add(k); }
        }
        let moved = -1;
        nearUrns(p.x, p.y, (i, u) => {
          if (!alive(z, i)) return; const dx = p.x - u.x, dy = p.y - u.y, d = hyp(dx, dy);
          if (d < 92 && z.nest?.has(i)) return wake(G, i);
          if (d < 27) { if (p.dash > 0) return smash(G, i); if (d > 0) { p.x = u.x + dx / d * 27; p.y = u.y + dy / d * 27; moved = i; } }
        });
        if (moved >= 0) { G.push(p); if (!z.lean) { z.lx = p.x; z.ly = p.y; } z.lean = (z.lean || 0) + dt; if (z.lean > .35) { z.lean = 0; if (hyp(p.x - z.lx, p.y - z.ly) < 16) smash(G, moved); } } else if (z.lean && (z.lean -= dt * .5) < .01) z.lean = 0;   // lean on an urn and it tips over: they never shut you in
        for (const s of S.shots) if (s.by === 'you' && s.t > 0) nearUrns(s.x, s.y, (i, u) => { if (s.t > 0 && Math.abs(s.x - u.x) < 15 && Math.abs(s.y - u.y) < 15) smash(G, i); });
        if (n === 1 && !S.seen.warm && S.phase === 'calm' && S.msgT <= 0 && alive(z, 0) && hyp(L[0].x - p.x, L[0].y - p.y) < 330) { S.seen.warm = 1; G.say('One of the urns by the wall is glowing. Dash through it.', 6); }
      }
      z.hall.forEach((h, i) => {                                     // a listening hall pays when its guards are beaten. Losing them any other way seals it again
        if (!h || h.done) return; const q = P.halls[i]; if (h.foes.some(e => !e.gone && !S.en.includes(e))) { z.hall[i] = null; people(G); return; }
        if (h.foes.some(e => !e.gone)) return; h.done = 1; S.flags['hall' + (S.cyc || 0) + i] = 1; for (let g = 0; g < 3; g++) G.drop(q.x, q.y + 50, g, 6); G.ember(q.x, q.y + 45, 25); G.ring(q.x, q.y, 170, '#ffd28a'); G.fx(q.x, q.y, '#ffd28a', 40, 220); G.snd(392, 1, 'sine', .08, 784); G.say('The seal opens by itself. It was full of offerings no one ever paid.', 6);
      });
      for (const f of z.fly) f.t += dt; if (z.fly.length && z.fly[0].t >= z.fly[0].T) z.fly.shift();
      /* the grates: they glow, then breathe out. From the third night they burn whoever stands on them, the dead too */
      P.vents.forEach(([x, y], i) => {
        if (Math.abs(x - p.x) > 560 || Math.abs(y - p.y) > 460) return; const v = z.vent[i]; v.t -= dt; v.on = Math.max(0, v.on - dt * .8);
        if (v.t > 0) return; v.t = 7 + (i * 1.3) % 3;
        if (n < 3 || S.phase !== 'night') { v.on = .5; for (let k = 0; k < 5; k++) G.fx(x + G.rnd(-20, 20), y + G.rnd(-20, 20), '#8d868f', 1, 30); return; }
        v.on = 1.6; if (!S.seen.vent) { S.seen.vent = 1; G.say('The floor grates breathe fire now. It burns the dead as well as you.', 5); }
        G.area({ x, y, r: 62, t: 1.3, dmg: 9, en: 20, c: '#ff7a32', then: G => { G.fx(x, y, '#ffb04d', 22, 240); G.fx(x, y, '#8d868f', 10, 90); v.on = 1.8; } });
      });
      z.kcd = Math.max(0, z.kcd - dt); z.kon = Math.max(0, z.kon - dt * .7); if (P.kiln && z.kcd <= 0 && n >= 3 && S.phase === 'night' && hyp(P.kiln.x - p.x, P.kiln.y - p.y) < 560) breathe(G);
      z.cen.forEach((c, i) => {
        c.cd = Math.max(0, c.cd - dt); if (c.t <= 0) return; c.t -= dt; const [x, y] = P.censers[i]; c.k -= dt; const hit = c.k <= 0; if (hit) c.k = .6;
        for (const e of [...S.en]) if (!e.gone && hyp(e.x - x, e.y - y) < 230 + e.r) { e.slow = S.t + .3; if (hit && !e.broken) { G.hurtEnemy(e, 5 + G.lv() * .5); G.fx(e.x, e.y, '#ffb04d', 2, 60); } }
      });
    },
    build(G3, group) {
      const { T, U } = G3, M = window.MODELS || {}; Q.urns = Q.at = null; if (!api() || !P || !M.z1urn || !M.z1bowl) return;
      const add = () => new T.MeshBasicMaterial({ map: G3.halo, color: '#ff6a1f', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
      const soot = (x, y, s, o) => { const f = G3.flat(new T.MeshBasicMaterial({ map: G3.halo, color: '#0b0507', transparent: true, opacity: o, depthWrite: false }), .025); f.position.x = x / U; f.position.z = y / U; f.scale.set(s, s, 1); group.add(f); };
      for (const m of Object.keys(NAT)) { const L = P.props.filter(p => p.m === m); if (M['z1' + m] && L.length) group.add(G3.many('z1' + m, L, true)); }
      if (M.column) group.add(G3.many('column', P.cols, true));
      /* urns are drawn in squares of the map; Q.at says which mesh and which slot each one is in */
      const L = Q.urns = P.urns, gu = G3.many('z1urn', L, false), gs = G3.many('z1shards', L.map(u => ({ ...u, h: u.h * .42 })), false), id = new Map(L.map((u, i) => [Math.round(u.x) + ',' + Math.round(u.y), i])), v = new T.Matrix4(); group.add(gu, gs);
      Q.at = L.map(() => ({})); for (const [k, g] of [['u', gu], ['s', gs]]) for (const me of g.children) for (let i = 0; i < me.count; i++) { me.getMatrixAt(i, v); const q = Q.at[id.get(Math.round(v.elements[12] * U) + ',' + Math.round(v.elements[14] * U))]; if (q) { q[k] = me; q[k + 'i'] = i; q[k + 'm'] = v.clone(); } }
      Q.none = new T.Matrix4().makeScale(0, 0, 0); for (const q of Q.at) if (q.s) q.s.setMatrixAt(q.si, Q.none); Q.of = null; Q.mt = new T.Matrix4(); Q.rt = new T.Matrix4();
      group.add(G3.many('z1vent', P.vents.map(([x, y], i) => ({ x, y, h: .3, ry: i * 1.7 })), false)); if (P.censers.length) group.add(G3.many('z1censer', P.censers.map(([x, y], i) => ({ x, y, h: 3.75, ry: i * .7 })), true));
      Q.vg = P.vents.map(([x, y]) => { const f = G3.flat(add(), .32); f.position.x = x / U; f.position.z = y / U; group.add(f); return f; });
      Q.bowls = P.censers.map(([x, y]) => {
        const g = new T.Group(), b = G3.prop('z1bowl', 2.05), s = G3.sprite('#ff9a3a', 2.2, .45), r = G3.flat(add(), .05); b.position.y = -2.05; s.position.y = -1.4; g.add(b, s); g.position.set(x / U, 2.86, y / U);
        r.position.x = x / U; r.position.z = y / U; r.scale.set(230 / U * 1.25, 230 / U * 1.25, 1); group.add(g, r); return { g, s, r, a: 0 };
      });
      Q.warm = []; L.forEach((u, i) => { if (!u.warm) return; const s = G3.sprite('#ffb85c', 2, .85), f = G3.flat(add(), .05); s.position.set(u.x / U, 1.15, u.y / U + .35); f.position.x = u.x / U; f.position.z = u.y / U; f.material.color.set('#ffb04d'); f.material.opacity = u.warm === 2 ? .85 : .6; f.scale.set(u.warm === 2 ? 4.2 : 3.2, u.warm === 2 ? 4.2 : 3.2, 1); group.add(s, f); Q.warm.push([i, s, f]); });
      Q.saints = P.saints.map(s => { const g = new T.Group(), f = G3.flame3('#ffc46a', .28), h = G3.sprite('#ffb85c', 2.2, .6); f.position.y = 1.4; h.position.y = 1.4; g.add(f, h); g.position.set(s.x / U, 0, s.y / U); g.visible = false; group.add(g); return g; });
      if (P.halls.length) { group.add(G3.inst('z1urn', P.halls.map(h => ({ x: h.x, y: h.y, h: 1.75, ry: .4 })), true)); Q.seal = P.halls.map(h => { const s = G3.sprite('#ffb04d', 2.6, .5); s.position.set(h.x / U, 1.7, h.y / U); group.add(s); soot(h.x, h.y, 9, .5); return s; }); } else Q.seal = [];
      if (P.garden) soot(P.garden.x, P.garden.y, 15, .6);
      if (P.well) { const s = Q.well = G3.sprite('#8fc4ff', 1.7, .45); s.position.set(P.well.x / U, .75, P.well.y / U); group.add(s); }
      if (P.kiln) { const k = P.kiln, s = Q.kiln = G3.sprite('#ff7a26', 3, .6), f = Q.kfloor = G3.flat(add(), .05); s.position.set(k.mx / U, .85, k.my / U); f.position.x = (k.mx + Math.cos(k.a) * 50) / U; f.position.z = (k.my + Math.sin(k.a) * 50) / U; f.scale.set(7, 7, 1); group.add(s, f); soot(k.mx, k.my, 13, .7); } else Q.kiln = null;
      if (P.last) { const f = G3.flat(new T.MeshBasicMaterial({ map: G3.halo, color: '#8fc4ff', transparent: true, opacity: .32, depthWrite: false, blending: T.AdditiveBlending }), .05); f.position.x = P.last[0] / U; f.position.z = P.last[1] / U; f.scale.set(1.7, 1.7, 1); group.add(f); }
      Q.puff = Q.puff || G3.pool(() => new T.Sprite(new T.SpriteMaterial({ map: G3.halo, color: '#b9a7a0', transparent: true, opacity: .2, depthWrite: false })));
      Q.fly = Q.fly || G3.pool(() => G3.prop('z1urn', .85));
      const nt = G3.prop('z1note', 1.5); if (nt) { nt.position.set(P.note[0] / U, 0, P.note[1] / U); nt.rotation.y = -.2; const s = G3.sprite('#ffb85c', 1.3, .5); s.position.set(-.45, .42, .42); nt.add(s); group.add(nt); }
    },
    draw(G3, t, dt) {
      const S = G3.S, z = S.zs, U = G3.U, px = S.p.x, py = S.p.y, by = (x, y, a = 900, b = 800) => Math.abs(x - px) < a && Math.abs(y - py) < b; if (!Q.at || !z.cen) return;
      const show = i => { const q = Q.at[i], k = z.br[i]; if (q.u) { q.u.setMatrixAt(q.ui, k ? Q.none : q.um); q.u.instanceMatrix.needsUpdate = true; } if (q.s) { q.s.setMatrixAt(q.si, k === 1 ? q.sm : Q.none); q.s.instanceMatrix.needsUpdate = true; } };
      if (Q.of !== z) { Q.of = z; z.dirty.length = 0; Q.at.forEach((q, i) => show(i)); }     // a new visit: every urn stands again
      if (z.dirty.length) { z.dirty.forEach(show); z.dirty.length = 0; }                    // hide the broken, show their shards
      if (z.nest) for (const i of z.nest) { const u = Q.urns[i], q = Q.at[i]; if (!q.u || !by(u.x, u.y, 520, 420)) continue; Q.mt.copy(q.um).multiply(Q.rt.makeRotationZ(Math.sin(t * 1.7 + i) > .15 ? Math.sin(t * 46 + i) * .09 : 0)); q.u.setMatrixAt(q.ui, Q.mt); q.u.instanceMatrix.needsUpdate = true; }   // the tell: a listening urn shivers now and then
      const puffs = [];
      Q.vg.forEach((f, i) => {
        const [x, y] = P.vents[i], v = z.vent[i]; if (!(f.visible = by(x, y))) return; const on = Math.min(1, v.on), s = 1 + on * .7; f.material.opacity = .16 + .05 * Math.sin(t * 2 + i) + on * .75; f.scale.set(s, s, 1);
        if (v.on > .1) for (let k = 0; k < 3; k++) { const q = (t * .6 + k / 3) % 1; puffs.push({ x: x / U + Math.sin(k * 4 + t) * .2, z: y / U, y: .3 + q * 1.8, s: .7 + q * 1.3, o: Math.min(.3, v.on * .3) * Math.sin(q * Math.PI) }); }
      });
      Q.bowls.forEach((b, i) => {
        const [x, y] = P.censers[i], c = z.cen[i], on = c.t > 0 ? Math.min(1, c.t) : 0, a = b.a += (on - b.a) * Math.min(1, dt * 3); if (!(b.g.visible = b.r.visible = by(x, y, 1100, 1000))) return;
        b.g.rotation.x = Math.cos(t * 2.3) * .5 * a + Math.sin(t * .8 + i) * .02; b.g.rotation.z = Math.sin(t * 2.3) * .5 * a; b.s.scale.setScalar(2 + a * 2.5); b.r.material.opacity = a * (.3 + .05 * Math.sin(t * 5));
        if (a > .05) for (let k = 0; k < 12; k++) { const q = (t * .22 + k / 12) % 1, an = k * 2.4 + t * .7; puffs.push({ x: x / U + Math.cos(an) * q * 5.4, z: y / U + Math.sin(an) * q * 5.4, y: .5 + q * .8, s: 1.8 + q * 3.2, o: a * .5 * Math.sin(q * Math.PI) }); }
      });
      const F = S.flags, cyc = S.cyc || 0, got = F['warm' + cyc], lit = F['saints' + cyc];
      for (const [i, s, f] of Q.warm) if (s.visible = f.visible = !z.br[i] && !got?.includes(i)) s.scale.setScalar((i ? 2 : 2.8) + Math.sin(t * 2.2 + i) * .35);
      Q.saints.forEach((g, i) => { if (g.visible = !!lit?.includes(i)) g.children[0].scale.set(.28, .28 * (1 + Math.sin(t * 9 + i * 2) * .14), .28); });
      Q.seal.forEach((s, i) => { s.visible = !F['hall' + cyc + i]; s.scale.setScalar(2.4 + Math.sin(t * 1.4 + i) * .35); });
      if (Q.well) Q.well.scale.setScalar((F['well' + cyc] ? 3 : 1.7) + Math.sin(t * 1.1) * .2);
      if (Q.kiln && P.kiln) { const k = P.kiln, on = Math.min(1, z.kon); Q.kiln.scale.setScalar(2.6 + Math.sin(t * 7) * .12 + on * 3); Q.kfloor.material.opacity = .4 + Math.sin(t * 5) * .04 + on * .5; if (on > .05 && by(k.x, k.y)) for (let i = 0; i < 9; i++) { const q = (t * 1.1 + i / 9) % 1; puffs.push({ x: (k.mx + Math.cos(k.a) * q * 380) / U, z: (k.my + Math.sin(k.a) * q * 380) / U, y: .8 + q * .5, s: 1 + q * 2.2, o: on * .35 * Math.sin(q * Math.PI) }); } }
      Q.puff(puffs, (m, q) => { m.position.set(q.x, q.y, q.z); m.scale.set(q.s, q.s, 1); m.material.opacity = q.o; });
      Q.fly(z.fly, (m, f) => { const k = Math.min(1, f.t / f.T); m.position.set((f.x0 + (f.x1 - f.x0) * k) / U, 2.9 * (1 - k) + Math.sin(k * Math.PI) * 2.6, (f.y0 + (f.y1 - f.y0) * k) / U); m.rotation.set(k * 7, 0, k * 3); });
    }
  });
  /* zone 1 is on screen from the first moment, so its models are fetched right behind the title and the scene is built again once */
  LTZ.on('build', () => {
    if (Q.asked) return; Q.asked = 1;
    setTimeout(() => { const L = window.__lt; if (L) L.loadZone(0).then(() => { if (L.S.zone !== 0) return; L.setZone(0); try { L.R3.compile(L.scene3, L.eye); } catch (e) { } }); }, 0);
  });

  /* ================= THE TALLYMAN =================
     Some calms, in every zone, he sits near an altar and writes. He never speaks. All he keeps is in S.flags, so a saved run finds him again:
     ty {k: which calm, on, x, y, done}, tally (deals made), bet (the wager), lien (the calm and night 20 light is pledged for), pardon (one saved death). */
  const CUR = ['blood', 'tears', 'daring'], key = S => (S.cyc || 0) * 1000 + S.zone * 10 + S.night, ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
  const BETS = [
    { k: 'spare', g: 1, n: 'Wager on mercy', t: q => 'Beat ' + q + ' of them tonight and let them walk away.', need: S => Math.min(8, 4 + (S.night > 3 ? 1 : 0) + (S.zone / 2 | 0)) },
    { k: 'kill', g: 0, n: 'Wager on slaughter', t: q => 'Kill ' + q + ' of them tonight.', need: S => Math.min(26, Math.round((6 + S.night * 5 + S.zone * 3) * .6)) },
    { k: 'lamp', g: 2, n: 'Wager on your lamps', t: () => 'Hold at least two lamps, and lose none of them tonight.', need: () => 2 },
    { k: 'hurt', g: 2, n: 'Wager on your skin', t: q => 'Be struck no more than ' + q + ' times tonight.', need: () => 4, shard: 1 }];
  let man = null, asked = 0;
  function roll(G) {                                                // the same run always finds him in the same places
    const S = G.S, k = key(S), w = S.wake || 1, F = S.flags, last = F.ty, ty = F.ty = { k, on: 0 };
    if (S.zone === 0 && S.night < 3) return;                        // the first two nights belong to the player
    if (F.tyMet && (hash(w, k, 3) > .45 || (last?.on && last.k === k - 1))) return;
    const Z = G.ZONES[S.zone], far = a => Math.hypot(a[0] - S.p.x, a[1] - S.p.y), A = [...Z.altars].sort((a, b) => far(a) - far(b)).slice(0, 3), a = A[hash(k, w, 9) * A.length | 0];
    for (let i = 0; i < 60; i++) {
      const an = .3 + i * .7, d = 175 + i * 3, x = a[0] + Math.cos(an) * d, y = a[1] + Math.sin(an) * d, off = (q, r) => Math.hypot(x - q[0], y - q[1]) < r;
      if (G.clear(x, y) < 56 || G.clear(x, y + 60) < 20 || !G.M.canReach(x, y + 70, 1) || !G.sees({ x: a[0], y: a[1] }, { x, y }, 14) || G.COLS.some(c => off([c.x, c.y], c.r + 62)) || Z.chests.some(c => off(c, 130)) || Z.altars.some(c => off(c, 150)) || Z.lairs.some(l => off(l.at, 330)) || S.spots.some(s => off([s.x, s.y], 130)) || S.lamps.some(l => off([l.x, l.y], 70))) continue;
      const ns = a[1] < G.WH * .33 ? 'north' : a[1] > G.WH * .66 ? 'south' : '', ew = a[0] < G.WW * .33 ? 'west' : a[0] > G.WW * .66 ? 'east' : '';
      Object.assign(ty, { on: 1, x: Math.round(x), y: Math.round(y), new: 1, dir: ns + ew || 'center', by: Z.altNames?.[Z.altars.indexOf(a)] || '' }); F.tyMet = 1; return;
    }
  }
  function ledger(G) {
    const S = G.S, F = S.flags, k = key(S), w = S.wake || 1, n = F.tally || 0, order = [0, 1, 2].sort((a, b) => S.cur[a] - S.cur[b]), low = order[0], rich = order[2];
    const gift = 7 + 2 * S.zone + Math.min(3, S.night / 2 | 0), stake = 4 + S.zone * 2, pay = stake * 3, debt = 12 + 4 * S.zone, from = hash(w, k, 5) * 4 | 0;
    let L = [0, 1, 2, 3].map(i => BETS[(from + i) % 4]).filter(b => !b.shard || ((S.night >= 4 || S.zone) && !F['tyShard' + S.zone])); const B = L.find(b => S.cur[b.g] >= stake) || L[0], need = B.need(S);
    const deal = (G, word) => { F.tally = n + 1; F.ty.done = 1; G.unspot('tally'); G.snd(1500, .08, 'triangle', .03, 700); G.snd(92, .8, 'sine', .07, 70); G.say(word, 6); };
    const line = n === 0 ? 'There is room left under your name.' : n < 3 ? 'Under it, in fresh ink: ' + n + (n > 1 ? ' bargains.' : ' bargain.') : n < 6 ? 'The writing under your name looks like your own.' : 'On every page, the first name has been scraped away.';
    G.ask('The ledger', 'He does not look up. The page turns by itself. "' + ord(w) + ' Lamplighter. Killed: ' + S.kills + '. Spared: ' + S.spared + '. Owed: one sun." ' + line, [
      { b: 'Pledge 20 light', t: 'You are paid ' + gift + ' ' + CUR[low] + ' now. Your lantern holds 20 less until the next dawn.', fn(G) { F.lien = k; S.p.light = Math.min(S.p.light, G.maxL()); G.drop(S.p.x, S.p.y, low, gift); deal(G, 'The pen adds a line. Your lantern feels lighter.'); } },
      { b: B.n, t: B.t(need) + ' Stake ' + stake + ' ' + CUR[B.g] + '. He pays ' + (B.shard ? 'a lantern shard.' : pay + '.') + ' If you wake at an altar, or start the night over, he keeps the stake.', off: S.cur[B.g] < stake, fn(G) { if (!G.pay(B.g, stake)) return; F.bet = { k: B.k, g: B.g, key: k, z: S.zone, need, pay, shard: B.shard ? 1 : 0, c: 0 }; deal(G, 'The wager is written down. The ink is already dry.'); } },
      { b: 'Have a debt struck out', t: F.pardon ? 'He has already done this for you, and it has not been needed yet.' : 'It costs ' + debt + ' ' + CUR[rich] + '. Once, when your light would go out, it does not.', off: !!F.pardon || S.cur[rich] < debt, fn(G) { if (!G.pay(rich, debt)) return; F.pardon = 1; deal(G, 'He draws one line through a very old name.'); } },
      { b: 'Leave him to his work', t: 'The pen never stopped.' }]);
  }
  function settle(G) {
    const S = G.S, F = S.flags, b = F.bet; if (!b || !b.on || b.key === key(S)) return; F.bet = null;
    const ok = !b.fail && (b.k === 'lamp' ? b.peak >= b.need && b.len >= b.peak : b.k === 'hurt' ? b.c <= b.need : b.c >= b.need);
    if (!ok) return G.say('In the ledger, a line is ruled off. The Tallyman keeps your stake.', 7);
    if (b.shard) { F['tyShard' + b.z] = 1; window.__lt?.shard?.({ x: S.p.x, y: S.p.y }); G.say('The wager is paid. A lantern shard lies on the page where your name was.', 7); }
    else { S.cur[b.g] += b.pay; G.say('The wager is paid: ' + b.pay + ' ' + CUR[b.g] + ', counted twice.', 7); }
  }
  const bet = S => { const b = S.flags.bet; return b && b.on && b.key === key(S) && S.phase === 'night' ? b : null; };
  const met = (G, k) => { const b = bet(G.S); if (b?.k === k && ++b.c === b.need) G.say('Somewhere, a pen makes a small mark. The wager is met.', 4); };
  LTZ.on('night', G => { const b = G.S.flags.bet; G.unspot('tally'); if (!b || b.key !== key(G.S)) return; if (b.on) b.fail = 1; b.on = 1; b.c = 0; b.peak = b.len = G.S.lamps.length; });
  LTZ.on('dawn', settle); LTZ.on('enter', settle);
  LTZ.on('kill', G => met(G, 'kill')); LTZ.on('spare', G => met(G, 'spare'));
  LTZ.on('hurt', G => { const b = bet(G.S); if (b?.k === 'hurt' && ++b.c === b.need + 1) G.say('Somewhere, a line is ruled off. The wager is lost.', 4); });
  LTZ.mod('maxLight', (G, v) => G?.S?.flags?.lien === undefined || G.S.flags.lien !== key(G.S) ? v : Math.max(40, v - 20));
  const pardon = G => { const S = G.S, p = S.p; S.flags.pardon = 0; p.light = G.maxL() * .5; p.inv = 2; G.ring(p.x, p.y, 200, '#ffd28a'); G.fx(p.x, p.y, '#ffd28a', 40, 260); G.snd(196, 1.2, 'sine', .1, 784); G.say('Your light goes out. In the ledger, the line says it did not.', 6); };
  LTZ.mod('taken', (G, d) => { if (G.S.flags.pardon && d >= G.S.p.light) { pardon(G); return 0; } });
  LTZ.mod('drain', (G, v) => { if (G.S.flags.pardon && G.S.p.light < 1) { pardon(G); return 0; } });
  LTZ.on('step', (G, dt) => {
    const S = G.S, F = S.flags, b = bet(S); if (b) { b.len = S.lamps.length; b.peak = Math.max(b.peak || 0, b.len); }
    if (S.phase !== 'calm') return; if (F.ty?.k !== key(S)) roll(G);
    const y = F.ty; if (!y.on) return;
    if (!window.MODELS?.z1tally && !asked) { asked = 1; const s = document.createElement('script'); s.src = 'models/z1/z1tally.js'; s.async = true; document.head.append(s); }
    if (y.new && S.msgT <= 0) { delete y.new; G.say((y.by ? 'By the ' + y.by.replace(/^the /i, '') : 'Near the ' + y.dir + ' altar') + ', a pen is scratching.', 6); }
    if (!y.done && !S.spots.some(s => s.id === 'tally')) G.spot({ id: 'tally', x: y.x, y: y.y + 30, r: 95, label: 'read his ledger', name: 'The Tallyman', h: 3.1, use: ledger });
    const dx = S.p.x - y.x, dy = S.p.y - y.y - 8, d = Math.hypot(dx, dy); if (d < 52 && d > 0) { S.p.x = y.x + dx / d * 52; S.p.y = y.y + 8 + dy / d * 52; G.push(S.p); }
  });
  LTZ.on('draw', (G, G3, t, dt) => {
    const S = G.S, y = S.flags.ty, on = !!(y?.on && y.k === key(S) && S.phase === 'calm' && window.MODELS?.z1tally && window.loadRig);
    if (!on) { if (man?.a > 0) { man.a = Math.max(0, man.a - dt * 1.5); man.g.scale.setScalar(Math.max(.01, man.a)); if (man.a <= 0) man.g.visible = false; } return; }
    if (!man) {
      const T = G3.T, R = loadRig(T, MODELS.z1tally, 2.75), g = new T.Group(), s = G3.sprite('#ffb85c', 2.6, .4), f = G3.flat(new T.MeshBasicMaterial({ map: G3.halo, color: '#d98a3a', transparent: true, opacity: .4, depthWrite: false, blending: T.AdditiveBlending }), .04);
      s.position.set(0, 2.5, .3); f.scale.set(3.4, 3.4, 1); g.add(R.root, s, f); G3.scene.add(g); man = { g, R, a: 0, w: 0 }; for (const n of ['Write', 'Look']) R.act[n]?.play();
    }
    man.g.visible = true; man.a = Math.min(1, man.a + dt * .9); man.g.scale.setScalar(Math.max(.01, 1 - (1 - man.a) ** 3)); man.g.position.set(y.x / G3.U, 0, y.y / G3.U);
    const near = !y.done && Math.hypot(S.p.x - y.x, S.p.y - y.y) < 175; man.w += ((near ? 1 : 0) - man.w) * Math.min(1, dt * 2.5);
    man.R.act.Write?.setEffectiveWeight(1 - man.w); man.R.act.Look?.setEffectiveWeight(man.w); man.R.mixer.update(dt);
  });
})();
