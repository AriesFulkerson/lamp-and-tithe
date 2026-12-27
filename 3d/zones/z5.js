/* Zone 5: The Penitent Forge (index 4). Korr's prison-forge: iron, chains, anvils, slow channels of molten metal, gold light on black stone.
   Its own things: metal channels that burn whoever steps in them, a wind when the forge breathes (gone once The Bellows is beaten),
   anvils to strike, cages to open, a blind smith, Wren's note, and a count of the blows you take. Also vaults behind a ring of metal
   with a wheel to cool it, quenching troughs, walls of tally strokes, circles of people who count, heaps to search,
   and the weighing plate, which only sinks under someone who burns.
   The map, and with it the way the metal runs, is new in every run: see arrange. */
(() => {
  const Z = 4, U = 40, TAU = Math.PI * 2, WW = 9200, WH = 6300, hyp = Math.hypot, ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  const GOLD = '#ffb03a', HOT = '#ff8a2a';

  /* ---------- the place: every position is worked out from the map ---------- */
  const HW = 21, GS = 10, GW = Math.ceil(WW / GS), GH = Math.ceil(WH / GS); // HW: half width of the metal in px. GS: cell size of the "where is the metal" picture
  const grid = new Uint8Array(GW * GH); // 0 none, 1 metal, 2 metal under a grate, 4+i the moat of vault i
  const POT = { x: 0, y: 0 }, SMITH = [0, 0], WREN = [0, 0];
  let CH = [], GR = [], RING = [], DOTS = [], ALT = [], LAIR = [], ANV = [], CAGE = [], TALLY = [], CIRC = [], TROUGH = [], HEAP = [], VAULT = [], CAPT = [], WEI = [], DEC = {}, SOL = [];
  const cellAt = (x, y) => x > 0 && y > 0 && x < WW && y < WH ? grid[(y / GS | 0) * GW + (x / GS | 0)] : 0;
  const inMetal = (x, y) => { const v = cellAt(x, y); if (v < 4) return v === 1; const z = LTZ.api?.S?.zs; return !(z?.cool?.[v - 4] > z?.t); };
  const each = (x, y, r, f) => { for (let gy = Math.max(0, (y - r) / GS | 0); gy <= Math.min(GH - 1, (y + r) / GS | 0); gy++) for (let gx = Math.max(0, (x - r) / GS | 0); gx <= Math.min(GW - 1, (x + r) / GS | 0); gx++) f(gy * GW + gx, (gx + .5) * GS, (gy + .5) * GS); };
  const pour = (P, v) => { for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], n = Math.ceil(hyp(bx - ax, by - ay) / 6) || 1; for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n; each(x, y, HW, (i, cx, cy) => { if (hyp(cx - x, cy - y) < HW) grid[i] = v; }); } } };
  /* an iron grate to walk across: 88 px along the metal, 180 px over it */
  const lay = g => { GR.push(g); const c = Math.cos(g.a), s = Math.sin(g.a); each(g.x, g.y, 100, (i, x, y) => { const dx = x - g.x, dy = y - g.y; if (grid[i] === 1 && Math.abs(dx * c + dy * s) < 40 && Math.abs(-dx * s + dy * c) < 90) grid[i] = 2; }); };
  /* no metal within m of here */
  const dry = (x, y, m) => { if (cellAt(x, y)) return false; for (let q = m; q > 0; q -= 34) for (let k = 0; k < 16; k++) if (cellAt(x + Math.cos(k * TAU / 16) * q, y + Math.sin(k * TAU / 16) * q)) return false; return true; };

  /* The channels run out from under the great crucible, down the corridors and across the halls, and out through the walls.
     One spread of distances from the crucible over 40 px cells, where turning costs extra, gives long straight runs. They keep
     near one wall, so the rest of the way is a walkway, and stay out of the altars, the lairs and the small set pieces */
  function channels(M) {
    const S = 40, ox = POT.x % S, oy = POT.y % S, NX = Math.floor((WW - ox) / S) + 1, NY = Math.floor((WH - oy) / S) + 1, X = i => i * S + ox, Y = j => j * S + oy, cost = new Uint8Array(NX * NY), DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
    const no = [...M.altars.map((a, i) => [a[0], a[1], i ? 165 : 260]), ...M.lairs.map(a => [a[0], a[1], 430]), ...M.nodes.filter(q => q.dead && q.kind !== 'lair').map(q => [q.x, q.y, q.r + 60]), ...(M.sites.vault || []).map(q => [q.x, q.y, 270]), [SMITH[0], SMITH[1], 170]];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = X(i), y = Y(j), c = M.clear(x, y); if (c >= 64 && !no.some(q => hyp(q[0] - x, q[1] - y) < q[2])) cost[j * NX + i] = c > 128 ? 5 : 4; }
    const D = new Int32Array(NX * NY * 4).fill(1e9), from = new Int32Array(NX * NY * 4).fill(-1), k0 = Math.round((POT.y - oy) / S) * NX + Math.round((POT.x - ox) / S), B = [[]]; cost[k0] = 4;
    for (let d = 0; d < 4; d++) { D[k0 * 4 + d] = 0; B[0].push(k0 * 4 + d); }
    for (let c = 0; c < B.length; c++) for (const s of B[c] || []) {
      if (D[s] !== c) continue; const k = s >> 2, d = s & 3, i = k % NX, j = k / NX | 0;
      for (let e = 0; e < 4; e++) { if (e === (d + 2) % 4) continue; const a = i + DX[e], b = j + DY[e]; if (a < 0 || b < 0 || a >= NX || b >= NY) continue; const n = b * NX + a; if (!cost[n]) continue; const v = c + cost[n] + (e === d ? 0 : 30), t = n * 4 + e; if (v < D[t]) { D[t] = v; from[t] = s; (B[v] = B[v] || []).push(t); } }
    }
    /* where a channel can leave: beside a wall, going straight into it */
    const ends = [];
    for (let t = 0; t < 900 && ends.length < 90; t++) {
      const i = M.r() * NX | 0, j = M.r() * NY | 0, k = j * NX + i, x = X(i), y = Y(j), c = M.clear(x, y); if (!cost[k] || c > 104 || hyp(x - POT.x, y - POT.y) < 700) continue;
      const [nx, ny] = M.dir(x, y), d = Math.abs(nx) > .94 ? (nx > 0 ? 2 : 0) : Math.abs(ny) > .94 ? (ny > 0 ? 3 : 1) : -1; if (d < 0 || D[k * 4 + d] > 1e8 || M.nodes.some(q => q.dead && hyp(q.x - x, q.y - y) < q.r + 160)) continue;
      ends.push({ k, d, x, y, ex: x + DX[d] * (c + 26), ey: y + DY[d] * (c + 26) });
    }
    let sum = 0; const used = new Uint8Array(NX * NY), near = new Uint8Array(NX * NY), paths = []; used[k0] = 1;
    for (let n = 0; n < 9 && ends.length && sum < 560; n++) {
      /* the end farthest from everything poured so far */
      let b = null, bs = -1; for (const e of ends) { let m = hyp(e.x - POT.x, e.y - POT.y); for (const P of paths) for (let i = 0; i < P.length; i += 3) m = Math.min(m, hyp(P[i][0] - e.x, P[i][1] - e.y)); if (m > bs) { bs = m; b = e; } }
      ends.splice(ends.indexOf(b), 1); if (bs < 420) break;
      const L = []; let s = b.k * 4 + b.d; while (s >= 0) { L.push(s >> 2); if (used[s >> 2]) break; s = from[s]; } L.reverse();
      if (L.length < 8 || new Set(L).size < L.length || L.slice(5).filter(k => near[k]).length > 3) { n -= .7; continue; }
      const Q = L.map(k => [X(k % NX), Y(k / NX | 0)]); sum += L.length; Q.push([b.ex, b.ey]); paths.push(bendy(Q));
      for (const k of L) { used[k] = 1; if (hyp(X(k % NX) - POT.x, Y(k / NX | 0) - POT.y) > 260) for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) { const a = k % NX + u, c = (k / NX | 0) + v; if (a >= 0 && c >= 0 && a < NX && c < NY) near[c * NX + a] = 1; } }
    }
    return paths.map(P => { let i = 0; while (i < P.length - 2 && hyp(P[i][0] - POT.x, P[i][1] - POT.y) < 70) i++; return P.slice(i); });
  }
  /* straight runs with rounded corners, a point every 26 px */
  function bendy(Q) {
    const C = Q.filter((p, i) => !i || i === Q.length - 1 || Math.abs((p[0] - Q[i - 1][0]) * (Q[i + 1][1] - p[1]) - (p[1] - Q[i - 1][1]) * (Q[i + 1][0] - p[0])) > 1), R = [C[0]];
    for (let i = 1; i < C.length - 1; i++) { const a = C[i - 1], b = C[i], c = C[i + 1], la = hyp(a[0] - b[0], a[1] - b[1]), lc = hyp(c[0] - b[0], c[1] - b[1]), r = Math.min(64, la / 2, lc / 2), p = [b[0] + (a[0] - b[0]) / la * r, b[1] + (a[1] - b[1]) / la * r], q = [b[0] + (c[0] - b[0]) / lc * r, b[1] + (c[1] - b[1]) / lc * r]; for (let k = 0; k <= 6; k++) { const t = k / 6, u = 1 - t; R.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]); } }
    R.push(C[C.length - 1]); const out = [R[0]];
    for (let i = 1; i < R.length; i++) { const [ax, ay] = R[i - 1], [bx, by] = R[i], d = hyp(bx - ax, by - ay), n = Math.max(1, Math.round(d / 26)); if (d < 1) continue; for (let k = 1; k <= n; k++) out.push([ax + (bx - ax) * k / n, ay + (by - ay) * k / n]); }
    return out;
  }
  /* places on a straight run where a grate fits. wide: both sides must be ground you can stand on */
  function grateSpots(M) {
    const out = []; for (const P of CH) for (let i = 3; i < P.length - 3; i++) {
      const [x, y] = P[i], a = Math.atan2(P[i + 1][1] - P[i - 1][1], P[i + 1][0] - P[i - 1][0]), t = k => Math.abs(Math.sin(Math.atan2(P[i + k][1] - P[i + k - 1][1], P[i + k][0] - P[i + k - 1][0]) - a)) < .03; if (![-1, 0, 1, 2].every(t) || hyp(x - POT.x, y - POT.y) < 150) continue;
      const nx = -Math.sin(a) * 62, ny = Math.cos(a) * 62; if (M.clear(x + nx, y + ny) < 20 || M.clear(x - nx, y - ny) < 20 || cellAt(x + nx, y + ny) || cellAt(x - nx, y - ny)) continue; out.push({ x, y, a, P, i });
    } return out;
  }
  const apart = (g, d) => !GR.some(q => hyp(q.x - g.x, q.y - g.y) < d);
  /* nobody may ever need to step in the metal: patches of ground that the channels cut off from each other get a grate between them.
     Returns false if some place that matters is still cut off */
  function joinUp(M, spots) {
    const C = 20, NX = M.NX, NY = M.NY, lab = new Int32Array(NX * NY), ok = new Uint8Array(NX * NY), at = (x, y) => Math.round(y / C) * NX + Math.round(x / C);
    for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const v = cellAt(i * C, j * C); ok[j * NX + i] = M.f[j * NX + i] > 17 && v !== 1 ? 1 : 0; }
    for (const q of M.solids) { const e = q.r + 15; for (let j = Math.max(0, Math.ceil((q.y - e) / C)); j <= Math.min(NY - 1, (q.y + e) / C); j++) for (let i = Math.max(0, Math.ceil((q.x - e) / C)); i <= Math.min(NX - 1, (q.x + e) / C); i++) if (hyp(i * C - q.x, j * C - q.y) < e) ok[j * NX + i] = 0; }
    let n = 0; const top = [0], size = [0], find = a => { while (top[a] !== a) a = top[a]; return a; };
    for (let k = 0; k < ok.length; k++) { if (!ok[k] || lab[k]) continue; top.push(++n); lab[k] = n; const q = [k]; for (let h = 0; h < q.length; h++) for (const m of [q[h] - 1, q[h] + 1, q[h] - NX, q[h] + NX]) if (ok[m] && !lab[m]) { lab[m] = n; q.push(m); } size.push(q.length); }
    const side = (x, y) => { for (const [a, b] of [[0, 0], [C, 0], [-C, 0], [0, C], [0, -C]]) { const l = lab[at(x + a, y + b)]; if (l) return find(l); } return 0; };
    const tie = g => { const nx = -Math.sin(g.a) * 60, ny = Math.cos(g.a) * 60; return [side(g.x + nx, g.y + ny), side(g.x - nx, g.y - ny)]; };
    for (const g of spots) { const [a, b] = tie(g); if (!a || !b || a === b || Math.min(size[a], size[b]) < 12 || M.solids.some(q => hyp(q.x - g.x, q.y - g.y) < q.r + 84)) continue; if (!apart(g, 90)) continue; lay({ x: g.x, y: g.y, a: g.a }); top[a] = b; size[b] += size[a]; }
    const home = side(M.altars[0][0], M.altars[0][1] + 70), there = (x, y) => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const l = lab[at(x + i * C, y + j * C)]; if (l && find(l) === home) return true; } return false; };
    return M.altars.every(a => there(a[0], a[1] + 70)) && M.lairs.every(a => there(a[0], a[1])) && M.chests.every(a => there(a[0], a[1])) && M.marks.every(a => there(a[0], a[1]));
  }

  function arrange(M) {
    CH = []; GR = []; RING = []; DOTS = []; ANV = []; CAGE = []; TALLY = []; CIRC = []; TROUGH = []; HEAP = []; VAULT = []; CAPT = []; WEI = []; DEC = { z5chains: [], z5ingots: [], z5nails: [] }; grid.fill(0);
    ALT = M.altars; LAIR = M.lairs; SOL = M.solids; const r = M.r, rr = M.rr, rooms = M.nodes.filter(q => q.kind === 'room'), pot = M.sites.pot[0], sm = M.sites.smith[0], wr = M.sites.wren[0];
    for (let i = rooms.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[rooms[i], rooms[j]] = [rooms[j], rooms[i]]; }
    Object.assign(POT, { x: Math.round(pot.x), y: Math.round(pot.y) }); SMITH[0] = Math.round(sm.x); SMITH[1] = Math.round(sm.y - 50);
    CH = channels(M); for (const P of CH) pour(P, 1);
    (M.sites.vault || []).forEach((q, i) => { const x = Math.round(q.x), y = Math.round(q.y), P = []; for (let k = 0; k <= 32; k++) { const a = (k % 32) / 32 * TAU; P.push([x + Math.cos(a) * 108, y + Math.sin(a) * 108]); } RING.push(P); pour(P, 4 + i); VAULT.push({ x, y, q }); });
    for (const P of CH) { const D = P.filter((p, i) => i % 4 === 0 || i === P.length - 1); DOTS.push(D); }

    /* grates: first where the ways between clearings cross the metal, then every few steps */
    const spots = grateSpots(M);
    for (const L of M.links) for (let i = 1; i < L.pts.length; i++) { const [ax, ay] = L.pts[i - 1], [bx, by] = L.pts[i], n = Math.ceil(hyp(bx - ax, by - ay) / 16); for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n; if (cellAt(x, y) !== 1) continue; let b = null, bd = 110; for (const g of spots) { const d = hyp(g.x - x, g.y - y); if (d < bd) { bd = d; b = g; } } if (b && apart(b, 190)) lay({ x: b.x, y: b.y, a: b.a }); } }
    for (const g of spots) if (apart(g, 290)) lay({ x: g.x, y: g.y, a: g.a });

    /* ---- helpers to put things down ---- */
    const S = q => M.solid(q), clearOfGrates = (x, y, d) => !GR.some(g => hyp(g.x - x, g.y - y) < d);
    /* a solid thing needs its place, no metal, and either to touch the wall or to leave room to walk behind it */
    const fits = (x, y, q, gap = 46, m = 34) => { const w = M.clear(x, y) - q; return w >= -6 && (w <= 14 || w >= 50) && !M.keep.some(k => hyp(x - k[0], y - k[1]) < k[2] + q) && !M.solids.some(s => hyp(x - s.x, y - s.y) < s.r + q + gap) && dry(x, y, q + m) && clearOfGrates(x, y, q + 92); };
    const put = (x, y, q, m, h, ry, gap, wet, more) => fits(x, y, q, gap, wet) ? S({ x, y, r: q, m, h, ry: ry ?? r() * TAU, ...more }) : null;
    /* from the middle of a clearing toward the wall: the last place where something of radius q still stands free */
    const edge = (q, a, rad, L = 520) => { let x = q.x, y = q.y; for (let d = 0; d < L; d += 8) { const X = q.x + Math.cos(a) * d, Y = q.y + Math.sin(a) * d; if (M.clear(X, Y) < rad + 2) break; x = X; y = Y; } return [x, y]; };
    const inward = (x, y) => { const [a, b] = M.dir(x, y); return Math.atan2(b, a); }, face = a => Math.atan2(Math.cos(a), Math.sin(a));
    const corners = (q, h = 2.9) => { for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const [x, y] = edge(q, Math.atan2(v * (q.h || q.r), u * (q.w || q.r)), 26); put(x, y, 25, 'z5pillar', h + r() * .7); } };
    const dec = (m, x, y, h, ry) => { if (M.clear(x, y) > 12 && dry(x, y, 40) && !M.solids.some(s => hyp(s.x - x, s.y - y) < s.r + 14)) DEC[m].push({ x, y, h, ry: ry ?? r() * TAU }); };
    const mark = (x, y, n) => M.marks.push([x, y, n]);
    const anvil = (x, y) => { const s = put(x, y, 25, 'z5anvil', 1.25, r() * TAU, 60); if (s) { ANV.push([x, y]); mark(x, y + 50, 'anvil'); M.keep.push([x, y, 70]); for (let k = 0; k < 3; k++) dec(k ? 'z5ingots' : 'z5nails', x + rr(-90, 90), y + rr(-80, 80), k ? .34 : .7); } return !!s; };

    /* ---- the great crucible ---- */
    S({ x: POT.x, y: POT.y, r: 74, m: 'z5crucible', h: 3.1, ry: 0 }); M.keep.push([POT.x, POT.y, 130]); corners(pot, 3.6);
    for (let k = 0; k < 12; k++) { const [x, y] = edge(pot, k / 12 * TAU + .13, 26); put(x, y, 25, 'z5pillar', 3 + r() * .6, null, 90); }
    /* ---- the lairs: four posts each. The Bellows is chained to the first four ---- */
    LAIR.forEach(([x, y], i) => { for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + TAU / 8; S({ x: x + Math.cos(a) * 300, y: y + Math.sin(a) * 270, r: 27, m: 'z5pillar', h: 3.3, ry: k, post: 1, li: i }); } for (let k = 0; k < 14; k++) { const a = r() * TAU, d = rr(170, 300); dec(k % 3 ? 'z5chains' : 'z5nails', x + Math.cos(a) * d, y + Math.sin(a) * d, k % 3 ? .36 : .9); } });
    /* ---- the smith and his bench ---- */
    S({ x: SMITH[0], y: SMITH[1], r: 46, m: 'z5smith', h: 3.1, ry: 0 }); mark(SMITH[0], SMITH[1] + 70, 'smith'); M.keep.push([SMITH[0], SMITH[1] + 60, 80]);
    anvil(SMITH[0] - 130, SMITH[1] + 20) || anvil(SMITH[0] + 130, SMITH[1] + 20); corners(sm);
    for (let k = 0; k < 8; k++) { const [x, y] = edge(sm, -Math.PI * (k + .5) / 8, 42); k % 2 ? put(x, y, 40, 'z5ingots', .95, null, 30) : dec('z5nails', x, y, .9); }
    /* ---- cells: a cage at the far end of its own dead end ---- */
    for (const q of M.sites.cage) {
      const [ex, ey] = edge(q, q.a + Math.PI, 78), x = Math.round((q.x + ex * 2) / 3), y = Math.round((q.y + ey * 2) / 3); CAGE.push([x, y]); S({ x, y, r: 33, m: 'z5cage', h: 2.7, ry: rr(-.3, .3) }); mark(x, y + 64, 'cage'); M.keep.push([x, y, 85]); corners(q, 2.3);
      for (let k = 0; k < 6; k++) { const a = r() * TAU, d = rr(60, 130); dec(k % 3 ? 'z5chains' : 'z5nails', x + Math.cos(a) * d, y + Math.sin(a) * d, k % 3 ? .34 : .8); }
    }
    /* ---- Wren's note, at the end of a way that leads nowhere else ---- */
    { const [ex, ey] = edge(wr, wr.a + Math.PI, 60); WREN[0] = Math.round((wr.x + ex) / 2); WREN[1] = Math.round((wr.y + ey) / 2); mark(WREN[0], WREN[1], 'wren'); M.keep.push([WREN[0], WREN[1], 80]); corners(wr, 2.4); for (let k = 0; k < 7; k++) { const a = r() * TAU, d = rr(85, 130); dec('z5nails', WREN[0] + Math.cos(a) * d, WREN[1] + Math.sin(a) * d, .6 + r() * .4); } }
    /* ---- the cold vaults: something kept inside a ring of metal, and the wheel that shuts the metal off ---- */
    VAULT.forEach((v, i) => {
      mark(v.x, v.y, 'vault'); M.keep.push([v.x, v.y, 175]); let b = null; for (let k = 0; k < 24; k++) { const a = r() * TAU, d = rr(190, 330), x = Math.round(v.x + Math.cos(a) * d), y = Math.round(v.y + Math.sin(a) * d); if (fits(x, y, 24, 50)) { b = [x, y]; break; } }
      if (b) { v.wh = b; S({ x: b[0], y: b[1], r: 24, hide: true }); mark(b[0], b[1] + 54, 'wheel'); M.keep.push([b[0], b[1], 80]); } corners(v.q, 3.3);
    });

    /* ---- a small theme for every plain hall ---- */
    const trough = (x, y) => { if (!fits(x, y, 30, 46) || !fits(x - 34, y, 26, 46) || !fits(x + 34, y, 26, 46)) return false; for (const u of [-34, 0, 34]) S({ x: x + u, y, r: 26, hide: true }); TROUGH.push([x, y]); mark(x, y + 56, 'trough'); M.keep.push([x, y, 95]); return true; };
    const some = (q, rad, f, n = 30, k = .7) => { for (let t = 0; t < n; t++) { const x = Math.round(q.x + rr(-k, k) * (q.w || q.r)), y = Math.round(q.y + rr(-k, k) * (q.h || q.r)); if (M.clear(x, y) > rad && f(x, y)) return true; } return false; };
    const stack = (q, n) => { const a = r() * TAU; for (let k = 0; k < n; k++) { const [x, y] = edge(q, a + (k - n / 2) * .36, 42); put(x, y, 40, 'z5ingots', .85 + r() * .25, null, 14); } };
    const THEME = {
      row(q) { corners(q); const y = q.y + rr(-30, 30); for (const u of [-1, 0, 1]) (u || r() < .3) && anvil(Math.round(q.x + u * (q.w || q.r) * .5), Math.round(y)); stack(q, 3); },
      tally(q) { corners(q, 2.3); some(q, 60, (x, y) => { if (![-32, 0, 32].every(u => fits(x + u, y, 20, 46))) return false; for (const u of [-32, 0, 32]) S({ x: x + u, y, r: 20, hide: true }); S({ x, y, r: 20, m: 'z5wall', h: 2.5, ry: 0 }); TALLY.push([x, y]); mark(x, y + 54, 'tally'); M.keep.push([x, y, 100]); for (let k = 0; k < 5; k++) dec('z5nails', x + rr(-90, 90), y + rr(10, 60), .5 + r() * .4); return true; }, 60); },
      circle(q) { corners(q); some(q, 150, (x, y) => { if (!dry(x, y, 170) || !clearOfGrates(x, y, 230) || !M.free(x, y, 130, 10)) return false; for (let k = 0; k < 7; k++) { if (k === 2) continue; const a = k / 7 * TAU - .22, X = x + Math.cos(a) * 104, Y = y + Math.sin(a) * 92; S({ x: X, y: Y, r: 19, hide: true }); CAPT.push({ x: X, y: Y, h: 1.2, ry: face(a + Math.PI) }); } CIRC.push([x, y]); mark(x, y, 'circle'); M.keep.push([x, y, 135]); return true; }, 60, .5); },
      quench(q) { some(q, 80, trough, 60); stack(q, 2); corners(q, 2.4); some(q, 40, anvil); },
      /* an iron plate, a post beside it, and a cage hanging from the same chain */
      weigh(q, late) { if (WEI.length) return; if (!some(q, 120, (x, y) => { if (!dry(x, y, 150) || !clearOfGrates(x, y, 200) || !M.free(x, y, 120, 20) || !fits(x + 62, y - 92, 25, 20) || !fits(x + 140, y - 62, 33, 14)) return false; S({ x: x + 62, y: y - 92, r: 25, m: 'z5pillar', h: 4.4, ry: 0 }); S({ x: x + 140, y: y - 62, r: 33, hide: true }); WEI.push({ x, y, cx: x + 140, cy: y - 62, px: x + 62, py: y - 92 }); mark(x, y, 'weigh'); M.keep.push([x, y, 135]); return true; }, 70, .55)) return late || THEME.row(q); corners(q); for (let k = 0; k < 4; k++) dec('z5chains', q.x + rr(-160, 160), q.y + rr(-130, 130), .36); },
      stock(q) { for (const u of [-1, 0, 1]) for (const v of [-1, 1]) put(q.x + u * 150, q.y + v * 95, 40, 'z5ingots', .9 + r() * .3, r() < .5 ? 0 : Math.PI / 2, 40); corners(q); stack(q, 3); },
      cells(q) { corners(q); const a = r() * TAU; for (let k = 0; k < 6; k++) { const [x, y] = edge(q, a + k * TAU / 6, 34); if (put(x, y, 33, 'z5cage', 2.2 + r() * .5, face(inward(x, y)) + rr(-.2, .2))) dec('z5chains', x + Math.cos(inward(x, y)) * 60, y + Math.sin(inward(x, y)) * 60, .34); } },
      pillars(q) { for (const u of [-1.5, -.5, .5, 1.5]) for (const v of [-1, 1]) put(q.x + u * 150, q.y + v * 110, 25, 'z5pillar', 2.6 + r() * .9); for (let k = 0; k < 5; k++) dec('z5chains', q.x + rr(-180, 180), q.y + rr(-150, 150), .38); some(q, 40, anvil); }
    };
    const PLAN = ['tally', 'circle', 'quench', 'weigh', 'cells', 'tally', 'circle', 'quench', 'stock', 'row', 'pillars', 'quench', 'tally', 'cells', 'row', 'stock', 'quench', 'pillars', 'cells', 'row'];
    rooms.forEach((q, i) => { THEME[PLAN[i % PLAN.length]](q); });
    M.nodes.filter(q => q.kind === 'altar').forEach((q, i) => { corners(q, 2.8); if (i && i % 2 === 0) stack(q, 2); });
    for (const q of M.nodes) if (q.kind === 'chest') { const [x, y] = edge(q, q.a + Math.PI * .6, 40); put(x, y, 33, 'z5cage', 2.3, face(q.a), 20); for (let k = 0; k < 3; k++) dec('z5chains', q.x + rr(-110, 110), q.y + rr(-100, 100), .34); }
    /* what the halls were too full for goes somewhere else */
    for (const q of [...rooms].sort((a, b) => b.r - a.r)) if (CIRC.length < 2) THEME.circle(q);
    for (const q of [...rooms].sort((a, b) => b.r - a.r)) if (!WEI.length) THEME.weigh(q, 1);
    for (let i = 0; i < 40 && TROUGH.length < 5; i++) { const p = M.pick(70, { gap: 40 }); if (p) trough(Math.round(p[0]), Math.round(p[1])); }
    for (let i = 0; i < 80 && ANV.length < 11; i++) { const p = M.pick(40, { gap: 60, away: 500 }); if (p && !ANV.some(a => hyp(a[0] - p[0], a[1] - p[1]) < 800)) anvil(Math.round(p[0]), Math.round(p[1])); }
    /* ---- heaps of scrap along the ways, worth a look ---- */
    for (let i = 0; i < 400 && HEAP.length < 11; i++) { const p = M.pick(44, { gap: 50, max: 62, away: 600, tries: 60 }); if (!p) continue; const x = Math.round(p[0]), y = Math.round(p[1]); if (HEAP.some(h => hyp(h[0] - x, h[1] - y) < 900) || !put(x, y, 38, 'z5ingots', 1, null, 40)) continue; HEAP.push([x, y]); { const [a, b] = M.dir(x, y); mark(x + a * 66, y + b * 66, 'heap'); } M.keep.push([x, y, 90]); }
    /* ---- pillars march beside the metal and along the ways ---- */
    for (const P of CH) for (let i = 5; i < P.length - 3; i += 9) { const [x, y] = P[i], a = Math.atan2(P[i + 1][1] - P[i - 1][1], P[i + 1][0] - P[i - 1][0]); for (const s of [-1, 1]) put(x - Math.sin(a) * 96 * s, y + Math.cos(a) * 96 * s, 25, 'z5pillar', 2.7 + r() * .9, null, 120, 30); }
    for (const w of M.walls(330, 27)) if (r() < .6) put(w.x, w.y, 25, 'z5pillar', 2.3 + r() * 1.1, null, 150);

    /* two halls can end up with a wall between them so thin that the way-finder, which looks every 40 px, does not see it. Small hidden stones inside it make it look */
    { const f = M.f, N = M.NX, C = M.C; for (let j = 1; j < M.NY - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; if (f[k] <= 0 && (f[k - 1] > 13 && f[k + 1] > 13 || f[k - N] > 13 && f[k + N] > 13)) S({ x: i * C, y: j * C, r: 7, hide: true }); } }
    if (!joinUp(M, spots)) M.marks.push([10, 10, 'cut off by the metal']); // no way around without burning: the engine then tries another map
    /* ---- small things on the floor ---- */
    const strew = (m, n, h, hug) => { for (let t = 0, k = 0; t < n * 14 && k < n; t++) { const x = rr(60, WW - 60), y = rr(60, WH - 60), c = M.clear(x, y); if (c < 12 || hug && c > 44 || cellAt(x, y) || !dry(x, y, 44) || [...ALT, ...M.chests].some(q => hyp(q[0] - x, q[1] - y) < 80) || SOL.some(q => hyp(q.x - x, q.y - y) < q.r + 12)) continue; DEC[m].push({ x, y, h: rr(...h), ry: r() * TAU }); k++; } };
    strew('z5chains', 80, [.28, .42]); strew('z5ingots', 40, [.36, .5]); strew('z5nails', 60, [.7, 1.4], true);
  }
  const LAND = {
    room: 'rect', path: 'bend', half: [130, 185], loops: .5, rooms: 18, roomR: [230, 340], walk: .47, lairR: 370, chestR: 130, altarR: 235,
    sites: [{ id: 'pot', r: 380, shape: 'rect' }, { id: 'smith', r: 260 }, { id: 'vault', n: 2, r: 290, far: 1200, maybe: true }, { id: 'cage', n: 4, r: 165, dead: 1, far: 900 }, { id: 'wren', r: 150, dead: 1, far: 1600 }], arrange
  };

  /* ---------- chains: thrown, pulling, or holding something ---------- */
  let pull = null, thr = [], drag = [], lock = null, tether = null, linkM = null, wind = null, streaks = [], cageFx = null;
  const clearAll = () => { pull = null; thr = []; drag = []; lock = null; wind = null; streaks = []; cageFx = null; };
  LTZ.on('enter', () => { clearAll(); }); LTZ.on('night', clearAll);
  const safe = G => { const p = G.S.p; return p.dash > 0 || p.inv > 0 || G.S.ward > 0; };
  const scale = G => 1 + G.lv() * .03;
  /* true when the blow landed on the player */
  const blow = (G, shape, d) => { if (!G.inShape(shape, G.S.p, 6) || safe(G)) return false; G.hurt(d * scale(G)); return G.mode === 'play'; };
  const chainFx = (x, y, a, L, h = 1.1) => thr.push({ x, y, a, L, h, t: .42, T: .42 });
  /* how far a chain flies before a solid thing stops it */
  function reach(G, x, y, a, L) {
    const c = Math.cos(a), s = Math.sin(a); L = Math.max(30, G.reach(x, y, a, L));
    for (const q of G.COLS) { const dx = q.x - x, dy = q.y - y, al = dx * c + dy * s; if (al < 0 || al > L + q.r) continue; if (Math.abs(-dx * s + dy * c) < q.r + 4) L = Math.min(L, Math.max(30, al - q.r)); }
    return L;
  }
  /* in small steps, so nothing is pushed through a wall */
  function shove(G, o, a, d) { for (; d > 0; d -= 18) { const q = Math.min(18, d); o.x += Math.cos(a) * q; o.y += Math.sin(a) * q; G.push(o); } }
  const grab = (G, e, t = .7) => { pull = { e, t }; G.snd(500, .3, 'sawtooth', .04, 160); G.buzz(200, .6, .4); };

  LTZ.on('step', (G, dt) => {
    if (thr.length) { for (const c of thr) c.t -= dt; thr = thr.filter(c => c.t > 0); }
    for (const w of G.S.lamps) if (w.temp > 0) { w.temp -= dt; if (Math.random() < dt * 12) G.fx(w.x + G.rnd(-12, 12), w.y + G.rnd(-10, 6), '#ffd87a', 1, 60); }
    /* what a Chained Wick has on its hook comes to it, through whatever lies between */
    if (drag.length) { for (const q of drag) { const { e, w } = q, d = G.D(e, w); q.t -= dt; if (e.gone || w.gone || q.t <= 0 || d < e.r + w.r + 8) { q.t = 0; continue; } e.stun = Math.max(e.stun || 0, G.S.t + .7); e.z5k = .8; shove(G, e, ang(e, w), Math.min(d - e.r - w.r - 6, 430 * dt)); } drag = drag.filter(q => q.t > 0); }
    if (!pull) return;
    const p = G.S.p, e = pull.e, d = G.D(p, e); pull.t -= dt;
    if (p.dash > 0) { G.word(p.x, p.y - 30, 'broke free', '#ffe0a0'); G.snd(900, .15, 'square', .03, 300); G.fx((p.x + e.x) / 2, (p.y + e.y) / 2, '#cdb5ac', 10, 140); pull = null; }
    else if (pull.t <= 0 || e.gone || e.broken > 0 || d < e.r + p.r + 16) pull = null;
    else shove(G, p, ang(p, e), Math.min(d - e.r - p.r - 12, 470 * dt));
  });

  function makeLinks(G3) {
    const T = G3.T, g = new T.TorusGeometry(.105, .03, 5, 9); g.rotateY(Math.PI / 2); g.scale(1, .8, 1.5);
    linkM = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#8d827c', emissive: '#4a2a10', roughness: .5, metalness: .3 }), 480);
    linkM.frustumCulled = false; linkM.count = 0; linkM.visible = false; linkM.o = new T.Object3D(); G3.scene.add(linkM);
  }
  LTZ.on('build', (G, G3) => { if (!linkM && G3 && G3.S && G.ZONES[G3.S.zone]?.roster?.chained) makeLinks(G3); });
  LTZ.on('draw', (G, G3, t) => {
    const segs = [], S = G.S, p = S.p;
    for (const e of S.en) if (e.cw > 0) segs.push([e.x, e.y, 1.5, e.x + Math.cos(t * 13) * 46, e.y + Math.sin(t * 13) * 46, 1.7, 0]);
    for (const w of S.lamps) { if (w.cw > 0) segs.push([w.x, w.y, 1.5, w.x + Math.cos(t * 13) * 46, w.y + Math.sin(t * 13) * 46, 1.7, 0]); if (w.k === 'penitent' && w.ps === 'pray') segs.push([w.x, w.y, 1.5, p.x, p.y, .9, .25]); }
    for (const q of drag) segs.push([q.w.x, q.w.y, 1.2, q.e.x, q.e.y, .9, .03]);
    for (const e of S.en) if (e.k === 'boss' && !e.gone && e.chn?.m.id === 'take') for (const w of e.chn.A.L || []) segs.push([e.x, e.y, 2.6, w.x, w.y, 1, .3]);
    if (S.zone === Z) for (const v of WEI) if (hyp(v.x - p.x, v.y - p.y) < 1000) { const h = hang(S); segs.push([v.px, v.py, 4.5, v.cx, v.cy, 4.7, .1], [v.cx, v.cy, 4.7, v.cx, v.cy, h + 2.3, 0], [v.px, v.py, 4.5, v.x + 34, v.y - 20, .2, .05]); }
    for (const c of thr) { const q = 1 - c.t / c.T, k = q < .3 ? q / .3 : 1 - (q - .3) / .7 * .9, L = c.L * k; segs.push([c.x, c.y, c.h, c.x + Math.cos(c.a) * L, c.y + Math.sin(c.a) * L, .5, .1]); }
    if (pull) segs.push([pull.e.x, pull.e.y, 1.3, p.x, p.y, .9, .05]);
    if (tether && S.zone === Z) { const e = S.en.find(q => q.k === 'boss' && q.b?.n === 'The Bellows' && !q.gone); if (e) for (const q of tether) segs.push([q.x, q.y, 2.5, e.x, e.y, 2.3, Math.max(.1, 1.7 - hyp(q.x - e.x, q.y - e.y) / 300)]); }
    if (!linkM) { if (!segs.length) return; makeLinks(G3); }
    let n = 0; const o = linkM.o;
    for (const [x0, y0, h0, x1, y1, h1, sag] of segs) {
      const dx = (x1 - x0) / U, dz = (y1 - y0) / U, dy = h1 - h0, k = Math.max(1, Math.min(60, Math.sqrt(dx * dx + dy * dy + dz * dz) / .27 | 0));
      for (let i = 0; i <= k && n < 480; i++) { const f = i / k; o.position.set(x0 / U + dx * f, h0 + dy * f - sag * 4 * f * (1 - f), y0 / U + dz * f); o.lookAt(o.position.x + dx, o.position.y + dy - sag * 4 * (1 - 2 * f), o.position.z + dz); if (i % 2) o.rotateZ(Math.PI / 2); o.updateMatrix(); linkM.setMatrixAt(n++, o.matrix); }
    }
    linkM.count = n; linkM.visible = n > 0; if (n) linkM.instanceMatrix.needsUpdate = true;
  });

  /* ---------- who lives here ---------- */
  /* our own motions on top of the walking the game plays: v.u.force names one that wins */
  function forceable(v) { const w = v.u; if (!w.play || w.z5) return; w.z5 = 1; const p0 = w.play; w.play = (n, f, once) => w.force && w.R.act[w.force] ? p0(w.force, f, w.once) : p0(n, f, once); }

  /* what a blow of this Wick is worth: the same sum the game uses for a plain one */
  const wdmg = (G, w, e, base) => G.wickHit(w, e, LTZ.val('wickDmg', base * (1 + G.lv() * .11) * [1.35, .7, .8][w.g] * (G.tier(w) > 0 ? 1.35 : 1) * G.power(w) * (w.el ? 1.35 : 1), w, e));
  const strikeBy = (G, w, e, d) => { if (w.g === 0) e.burnT = Math.max(e.burnT || 0, G.S.t + 1.5); const q = wdmg(G, w, e, d); if (q > 0) G.hurtEnemy(e, q, 'lamp'); };
  const foeOk = (G, e) => !e.gone && !e.hid && !(e.broken > 0) && !(e.safe > 0) && e.born > .4 && !(e.roam && !e.agro);
  const temper = (G, w, t) => { w.temp = Math.max(w.temp || 0, t); w.grit = Math.min(100, (w.grit || 0) + 25); G.ring(w.x, w.y, 60, GOLD); G.fx(w.x, w.y, '#ffd87a', 14, 150); };
  LTZ.mod('wickDmg', (G, v, w) => w.temp > 0 ? v * 1.35 : v);

  LTZ.kind('chained', {
    name: 'Chained', hp: 58, sp: 84, dmg: 10, r: 16, em: 8, model: 'z5chained', h: 2.15, walk: 1.5, near: 26,
    hint: 'The Chained throw a hook along the marked line and pull you in. Step out of the line, or dash to break the chain.',
    ai(G, e, dt) {
      const p = G.S.p; if (e.roam && !e.agro) return;
      if (e.cw > 0) { e.cw -= dt; return true; }
      if (e.rest > 0) { e.rest -= dt; return true; }
      const d = G.D(e, p); if (e.cd > 0 || e.born < 1 || d < 125 || d > 330 || pull) return;
      let busy = 0; for (const q of G.S.en) if (q.cw > 0) busy++; if (busy > 2) { e.cd = .4; return; }
      const a = ang(e, p), L = reach(G, e.x, e.y, a, 360); if (L < d - 10) { e.cd = .5; return; }
      e.cw = .85; e.cd = G.rnd(4.5, 7); G.snd(420, .7, 'triangle', .025, 700);
      const w = G.area({ shape: { line: [e.x, e.y, a, L, 15] }, t: .85, quiet: true, c: GOLD, then(G) {
        if (e.gone || e.broken > 0 || e.stun > G.S.t) return; e.rest = .5; chainFx(e.x, e.y, a, L); G.snd(260, .2, 'square', .03, 520); if (blow(G, w.shape, 7)) grab(G, e);
      } });
      return true;
    },
    /* its Wick throws the same hook, at whoever stands farthest off, and drags them in */
    wick: {
      hint: 'A Chained Wick hooks whoever stands farthest off and drags them to it. Through molten metal, if there is any in the way.', flame: 2.15,
      start(G, w) { w.cw = 0; w.rest = 0; w.hk = .6; },
      step(G, w, dt) {
        const p = G.S.p; w.hk = (w.hk ?? 1) - dt;
        if (w.cw > 0) {
          const e = w.he; if (!e || !foeOk(G, e)) { w.cw = 0; w.he = null; w.hk = .5; return; }
          w.fa = ang(w, e); w.cw -= dt; if (w.cw > 0) return true;
          w.cw = 0; w.he = null; w.rest = .35; w.hk = 3.4; w.jab = .25; const d = G.D(w, e); if (d > 400 || !G.sees(w, e, 2)) return true;
          chainFx(w.x, w.y, w.fa, d, 1.3); G.snd(260, .2, 'square', .03, 520); G.fx(e.x, e.y, G.GODS[w.g].c, 10, 140);
          strikeBy(G, w, e, 15); if (e.gone || e.k === 'boss' || G.mode !== 'play') return true;
          drag.push({ e, w, t: e.r > 22 ? .4 : .85 }); return true;
        }
        if (w.rest > 0) { w.rest -= dt; return true; }
        if (w.hk > 0) return;
        let b = null, bs = 0; for (const e of G.S.en) { if (!foeOk(G, e) || G.D(e, p) > 430 + e.r) continue; const d = G.D(e, w); if (d > 340 + e.r || d < 90 + e.r || drag.some(q => q.e === e)) continue; const s = e.k === 'boss' ? 1 : d + (e.k === 'spit' ? 150 : 0); if (s > bs && G.sees(w, e, 2)) { bs = s; b = e; } }
        if (!b) { w.hk = .3; return; } w.he = b; w.cw = .5; G.snd(420, .4, 'triangle', .02, 700); return true;
      }
    },
    look(G3, v) { forceable(v); },
    pose(v, e, o, w) { w.force = !(e.broken > 0) && (e.cw > 0 || e.rest > .15) ? 'Punch' : null; }
  });

  LTZ.kind('casthand', {
    name: 'Cast Hand', hp: 32, sp: 118, dmg: 8, r: 14, em: 6, model: 'z5hand', h: .95, walk: 1.7, near: 20,
    hint: 'Cast Hands crawl out of the metal. Kill one and it bursts, and the burst hurts everyone.',
    die(G, e, how) { if (how === 'kill') G.area({ x: e.x, y: e.y, r: 72, t: .75, dmg: 9, en: 34 + 4 * G.lv(), c: HOT }); else G.fx(e.x, e.y, '#8a8088', 10, 60); },
    /* its Wick grabs hold of an ankle and does not let go */
    wick: {
      hint: 'A Cast Hand Wick grabs hold of one enemy and will not let go. Snuff it and it bursts wider than the others.', flame: 1, blast: 1.35, blastR: 1.25,
      start(G, w) { w.ho = null; w.hc = 0; w.no = null; },
      step(G, w, dt, e) {
        w.hc = (w.hc || 0) - dt; const h = w.ho;
        if (h) {
          w.ht -= dt; if (w.ht <= 0 || h.gone || h.broken > 0) { w.ho = null; w.no = h; w.hc = 1.1; return; }
          const a = w.ha, r = h.r + 6; w.x = h.x + Math.cos(a) * r; w.y = h.y + Math.sin(a) * r; w.fa = a + Math.PI; w.jab = .1; if (h.k !== 'boss') h.stun = Math.max(h.stun || 0, G.S.t + .12);
          w.hk = (w.hk || 0) - dt; if (w.hk <= 0) { w.hk = .5; G.fx(h.x, h.y, HOT, 5, 90); strikeBy(G, w, h, 7); } return true;
        }
        if (w.hc > 0 || !e || e === w.no && w.hc > -2 || !foeOk(G, e) || G.D(w, e) > w.r + e.r + 14 || G.S.lamps.some(q => q !== w && q.ho === e)) return;
        w.ho = e; w.ha = ang(e, w); w.ht = e.k === 'boss' ? 4 : e.r > 22 ? 1.4 : 2.8; w.hk = .2; G.ring(e.x, e.y, 34, G.GODS[w.g].c); G.word(e.x, e.y - 34, 'held', G.GODS[w.g].c); G.snd(210, .2, 'square', .035, 90); return true;
      }
    },
    look(G3, v) { v.u.bpose = (v, e, o, w) => { if (e.broken > 0) return; const m = w.R.mat, q = 2 + .7 * Math.sin(o.t * 5 + e.ph) + (w.fl || 0) * 5; m.color.setRGB(.34, .29, .3); m.emissive.setRGB(q, q, q); }; } // black iron, breathing cracks
  });

  /* walk, then: warm (nails heat, .9 s), pray (3 s, blows hurt you too), spent (sags, takes more) */
  LTZ.kind('penitent', {
    hp: 250, sp: 50, dmg: 16, r: 25, em: 18, elite: 'Penitent', sz: 1.1, model: 'z5penitent', h: 2.75, walk: 1, near: 30,
    hint: 'A Penitent. While it prays and its nails burn gold, every blow you land hurts you too. Wait, then strike when it sags. A Wick can strike it for you.',
    ai(G, e, dt) {
      if (e.roam && !e.agro) return; const p = G.S.p; e.pt = (e.pt ?? 2) - dt; e.ps = e.ps || 'walk';
      if (e.ps === 'walk') { if (e.pt <= 0 && G.D(e, p) < 330) { e.ps = 'warm'; e.pt = .9; G.snd(180, .9, 'sine', .06, 360); } return; }
      if (e.pt <= 0) {
        if (e.ps === 'warm') { e.ps = 'pray'; e.pt = 3; }
        else if (e.ps === 'pray') { e.ps = 'spent'; e.pt = 2.6; G.ring(e.x, e.y, 90, GOLD); G.snd(320, .4, 'square', .04, 120); const o = Math.random(); for (let i = 0; i < 12; i++) G.bolt(e.x, e.y, (i + o) / 12 * TAU, 165, 8, '255,170,60', 2.4); }
        else { e.ps = 'walk'; e.pt = 5.5; }
      }
      return true;
    },
    hurt(G, e, d, by) {
      if (e.broken > 0) return;
      if (e.ps === 'pray') { if (by === 'you' && G.S.p.cd > pcd + .05 && G.D(e, G.S.p) < e.r + 40) sting(G); return d * .55; }
      if (e.ps === 'spent') return d * 1.6;
    },
    /* its Wick prays for you: the blow lands on it instead, and then it gives it back */
    wick: {
      hint: 'A Penitent Wick kneels and chains your pain to itself. While it prays, most of each blow lands on it. Then it gives the pain back.', flame: 2.75, style: 'guard', dmg: 20,
      start(G, w) { w.ps = 'walk'; w.pt = .8; w.pain = 0; w.owe = 0; },
      step(G, w, dt, e) {
        w.ps = w.ps || 'walk'; w.pt = (w.pt ?? 1) - dt; if (w.owe > 0) { const o = w.owe; w.owe = 0; G.hurtWick(w, o); if (w.gone || G.mode !== 'play') return true; }
        if (w.ps === 'walk') { if (w.pt > 0 || !e || G.D(w, G.S.p) > 200) return; w.ps = 'warm'; w.pt = .5; w.pain = 0; G.snd(180, .5, 'sine', .05, 360); return true; }
        if (w.pt > 0) return true;
        if (w.ps === 'warm') { w.ps = 'pray'; w.pt = 3.2; G.ring(w.x, w.y, 90, GOLD); return true; }
        w.ps = 'walk'; w.pt = 3.6; const n = Math.min(60, w.pain || 0); w.pain = 0; G.ring(w.x, w.y, 170, G.GODS[w.g].c); G.ring(w.x, w.y, 110, GOLD); G.fx(w.x, w.y, '#ffd87a', 26, 300); G.snd(320, .4, 'square', .05, 120); G.shake(.15); if (n > 0) G.word(w.x, w.y - 50, 'given back', '#ffd87a');
        for (const q of [...G.S.en]) { if (!foeOk(G, q) || G.D(q, w) > 170 + q.r) continue; if (w.g === 2 && q.k !== 'boss') q.stun = G.S.t + .9; strikeBy(G, w, q, 16 + n * 1.1); if (G.mode !== 'play') return true; } return true;
      }
    },
    look(G3, v) {
      forceable(v); aura(G3, v, 1.5, 2.1); const c = v.u.R?.clips.Kneel, tr = c?.tracks.find(x => x.name === 'Hips.position');
      if (tr) { let lo = 1e9; for (let i = 0; i < tr.times.length; i++) if (tr.values[i * 3 + 1] < lo) { lo = tr.values[i * 3 + 1]; v.u.kAt = tr.times[i]; } }
    },
    pose(v, e, o, w) {
      const on = !(e.broken > 0) && !!e.ps && e.ps !== 'walk', k = w.R.act.Kneel; w.force = on && k ? 'Kneel' : null; w.once = true;
      if (k) { k.timeScale = 1.6; if (on && w.cur === 'Kneel' && k.time >= (w.kAt || 1)) { k.time = w.kAt || 1; k.paused = true; } else if (!on) k.paused = false; }
      auraSet(w, e.broken > 0 ? 0 : e.ps === 'pray' ? 1 : e.ps === 'warm' ? 1 - Math.max(0, e.pt) / .9 : 0, o.t);
    }
  });
  LTZ.mod('taken', (G, v, quiet) => { if (quiet || !(v > 0)) return v; const p = G.S.p, w = G.S.lamps.find(q => q.k === 'penitent' && q.ps === 'pray' && G.D(q, p) < 260); if (!w) return v; w.pain = (w.pain || 0) + v * .65; w.owe = (w.owe || 0) + v * .4; G.word(w.x, w.y - 60, 'it takes the blow', GOLD); return v * .35; });
  let pcd = 0; LTZ.on('step', G => { pcd = G.S.p.cd; });
  function sting(G) { G.hurt(6); if (!G.S.zs.stung) { G.S.zs.stung = 1; G.say('Its pain is yours while it prays.', 3); } }
  /* shots from your own staff hurt you when they hit something that is praying (wisps and Wicks do not) */
  LTZ.on('hit', (G, s, e) => { if (s.by !== 'you' || s.c !== '255,240,200' || e.broken > 0) return; if (e.k === 'penitent' && e.ps === 'pray' || e.k === 'boss' && e.pray > 0) sting(G); });
  /* a gold burning circle under it and a glow around it */
  function aura(G3, v, h, s) {
    const T = G3.T, M = (K, o) => new T[K]({ transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, ...o });
    const q = new T.Sprite(M('SpriteMaterial', { map: G3.halo, color: '#ffb02e' })), f = G3.flat(M('MeshBasicMaterial', { map: G3.halo, color: '#ffa51e' }), .05), r = new T.Mesh(new T.RingGeometry(s * .56, s * .6, 40), M('MeshBasicMaterial', { color: '#ffcf5a' }));
    q.scale.set(s * 1.7, s * 1.7, 1); q.position.y = h; f.scale.set(s, s, 1); r.rotation.x = -Math.PI / 2; r.position.y = .06; v.add(q, f, r); v.u.au = [q.material, f.material, r.material];
  }
  function auraSet(w, g, t) { if (!w.au) return; const k = g * (.85 + .15 * Math.sin(t * 9)); w.au[0].opacity = k * .75; w.au[1].opacity = k; w.au[2].opacity = k; }

  /* ---------- bosses ---------- */
  const cone = (e, a, L, h) => ({ cone: [e.x, e.y, a, L, h] });
  /* pushes (v>0) or pulls (v<0) everything in the cone */
  function blowWind(G, e, A, L, h, v, dt) {
    const sh = cone(e, A.a, L, h), p = G.S.p;
    if (!(p.dash > 0) && G.inShape(sh, p, 0) && (v > 0 || G.D(e, p) > e.r + p.r + 8)) shove(G, p, ang(e, p) + (v < 0 ? Math.PI : 0), Math.abs(v) * dt);
    for (const q of G.S.en) if (q !== e && !q.gone && G.inShape(sh, q, 0)) { shove(G, q, ang(e, q) + (v < 0 ? Math.PI : 0), Math.abs(v) * .8 * dt); q.z5k = .8; }
    /* Wicks are light, all but Korr's */
    for (const w of G.S.lamps) if (w.g !== 2 && G.inShape(sh, w, 0) && (v > 0 || G.D(e, w) > e.r + w.r + 10)) shove(G, w, ang(e, w) + (v < 0 ? Math.PI : 0), Math.abs(v) * .5 * dt);
    for (let i = 0; i < 2; i++) { const a = A.a + G.rnd(-h, h), d = v > 0 ? G.rnd(40, L * .5) : G.rnd(L * .5, L); streaks.push({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d, a, v: v * 1.7, t: .5, T: .5, h: G.rnd(.4, 2) }); }
  }
  /* The Bellows drinks flame with its breath. A Wick that ends inside that breath goes down the wrong way */
  const inhaling = e => e.k === 'boss' && !e.gone && !(e.broken > 0) && e.b?.n === 'The Bellows' && e.chn?.m.id === 'inhale';
  function choke(G, e, w) {
    e.chn = null; e.atk = null; e.br = 0; const t = w.g === 0 ? 4 : 2.8; e.stun = G.S.t + t; e.chk = t; e.acd = .8; G.ring(e.x, e.y, 150, G.GODS[w.g].c); G.fx(e.x, e.y, '#ff8a2a', 40, 260); G.shake(.4); G.snd(90, .8, 'square', .08, 40); G.word(e.x, e.y - 90, 'choking', '#ffd87a');
    G.say('The flame goes down the wrong way. The Bellows chokes on it. Now.', 4);
  }
  LTZ.on('wickEnd', (G, w) => { for (const e of G.S.en) if (inhaling(e) && G.inShape(cone(e, e.chn.A.a, 600, .5), w, 14)) return choke(G, e, w); });
  LTZ.on('step', (G, dt) => { for (const e of G.S.en) if (e.chk > 0) { e.chk -= dt; if (Math.random() < dt * 14) G.fx(e.x + G.rnd(-40, 40), e.y - 20, '#8a8088', 2, 90); } });
  const bellows = {
    n: 'The Bellows', model: 'z5bellows', h: 5.3, sz: 1.05, hp: 12000, walk: 1.1, sum: 'casthand', n2: 2, every: 12, ring: 0, c: '255,160,60', at: [0, 0], col: '#ff9a3c', drop: 'z5hide',
    found: 'Something breathes in, and the fires lean toward it.', falls: 'One long breath out. All over the forge, the wind stops.', kneel: 'The Bellows kneels, and for once it does not breathe. Strike, or let it rest.',
    base: ['slam'],
    moves: [
      { id: 'inhale', min: 190, max: 1000, wind: 1.1, cd: [.5, 1], w: 3, anim: 'Roar', aim: true, tele: (e, A) => [cone(e, A.a, 600, .5)], run(G) { G.snd(90, 1.8, 'sawtooth', .05, 240); }, dur: 1.9, chan(G, e, dt, A) { e.br = -1; blowWind(G, e, A, 600, .5, -265, dt);
          for (const w of [...G.S.lamps]) { if (!G.inShape(cone(e, A.a, 600, .5), w, 0)) continue; if (Math.random() < dt * 26) { const a = ang(w, e); streaks.push({ x: w.x, y: w.y, a, v: 640, t: .5, T: .5, h: 1.3 }); G.fx(w.x, w.y, G.GODS[w.g].c, 2, 130); } if (!A.said && !G.S.seen.z5breath) { G.S.seen.z5breath = 1; A.said = 1; G.say('It drinks the flame from your Wicks. Snuff one inside its breath, and it will choke.', 5); } G.hurtWick(w, 15 * dt); if (e.chn == null || G.mode !== 'play') return; } } },
      { id: 'exhale', min: 0, max: 480, wind: 1, cd: [1.6, 2.6], w: 3, anim: 'Cast', aim: true, tele: (e, A) => [cone(e, A.a, 460, .52)], run(G, e) { e.bt = .15; G.snd(240, 1.3, 'sawtooth', .07, 70); G.shake(.3); }, dur: 1.3,
        chan(G, e, dt, A) { e.br = 1; blowWind(G, e, A, 460, .52, 380, dt); e.bt -= dt; if (e.bt > 0) return; e.bt = .5; blow(G, cone(e, A.a, 460, .52), 13); const a = A.a + G.rnd(-.4, .4), d = Math.min(G.rnd(220, 430), G.reach(e.x, e.y, a, 440) - 20); if (d > 60) G.fire(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 4); } },
      { id: 'coals', min: 0, max: 1000, wind: .8, cd: [2, 3], w: 2, anim: 'Cast', run(G, e) { const p = G.S.p; G.snd(160, .5, 'square', .05, 60); for (let i = 0; i < (e.p2 ? 9 : 6); i++) { const a = G.rnd(0, TAU), d = i ? G.rnd(50, 230) : 0; const [x, y] = G.snap(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 20); G.area({ x, y, r: 62, t: 1 + i * .14, dmg: 13, sky: true, c: HOT }); } } }],
    hurt(G, e, d) { if (e.chk > 0) return d * 1.3; },
    tick(G, e) {
      /* four chains hold it: it can't go far from its lair */
      if (e.home && !e.ret) { const d = hyp(e.x - e.home.x, e.y - e.home.y); if (d > 330) { const k = 330 / d; e.x = e.home.x + (e.x - e.home.x) * k; e.y = e.home.y + (e.y - e.home.y) * k; G.push(e); } }
      if (!e.chn) e.br = e.atk?.m ? (e.atk.m.id === 'exhale' ? -.6 : e.atk.m.id === 'inhale' ? .8 : 0) : 0;
    },
    phase2(G) { G.say('The Bellows draws the fire in with the air.', 4); },
    pose(v, e, o, w) { const b = w.R.bone.Bag; if (!b) return; const s = e.br < 0 ? 1.25 : e.br > 0 ? .72 : 1 + .07 * Math.sin(o.t * 1.8); w.bs = (w.bs || 1) + (s - (w.bs || 1)) * Math.min(1, o.dt * 4); b.scale.set(w.bs, .85 + .15 * w.bs, w.bs); },
    end(G) { G.S.flags.forgeStill = 1; }
  };

  /* the Chain-Warden locks up whichever Wick burns best. Korr's break the lock, and the lock was part of him */
  const pickWick = (G, e, r) => G.S.lamps.filter(w => w !== lock?.w && G.D(w, e) < r && !(w.g === 2 && e.kb > 0)).sort((a, b) => (b.zeal || 0) + b.fav - (a.zeal || 0) - a.fav)[0];
  const lockAt = (e, A) => { if (!A.w && A.w0 === undefined) { A.w0 = 1; A.w = pickWick(LTZ.api, e, 620); if (A.w) { A.x4 = A.w.x; A.y4 = A.w.y; } } if (A.w && !A.w.gone && A.t > .45) { A.x4 = A.w.x; A.y4 = A.w.y; } return A; };
  function unlock(G, how) {
    const w = lock.w, e = lock.e; lock = null; if (w.gone) return; w.cd = .2; G.ring(w.x, w.y, 90, '#ffd87a'); G.fx(w.x, w.y, '#ffd87a', 26, 220); G.snd(500, .4, 'square', .06, 1200);
    if (how === 'you') { temper(G, w, 8); G.favor(w, 14, 'loose'); } if (how === 'korr') { temper(G, w, 8); G.word(w.x, w.y - 40, 'the lock breaks', '#ffd87a'); if (e && !e.gone && !(e.broken > 0)) { e.stun = G.S.t + 2.4; e.kb = 22; e.atk = null; e.chn = null; G.fx(e.x, e.y, '#ffd87a', 30, 240); G.shake(.3); } }
  }
  const warden = {
    n: 'The Chain-Warden', model: 'z5warden', h: 5, sz: .92, hp: 10500, walk: 1.5, sum: 'chained', n2: 1, every: 13, ring: 8, c: '255,205,110', at: [0, 0], col: '#5fd0c0', drop: 'z5fists',
    found: 'Keys, somewhere close. Many of them, all turning at once.', falls: 'The lock falls open. There is nothing inside, and there never was.', kneel: 'The Chain-Warden kneels and holds out his keys. None of them fit. Strike, or let him go.',
    base: ['charge'],
    moves: [
      { id: 'lash', min: 130, max: 520, wind: .9, cd: [.9, 1.5], w: 3, anim: 'Slam', aim: true, tele: (e, A) => [{ line: [e.x, e.y, A.a, reach(LTZ.api, e.x, e.y, A.a, 520), 22] }],
        run(G, e, A) { const L = reach(G, e.x, e.y, A.a, 520); chainFx(e.x, e.y, A.a, L, 2); G.snd(300, .3, 'square', .06, 900); if (blow(G, { line: [e.x, e.y, A.a, L, 22] }, 13)) grab(G, e, .9); } },
      { id: 'lock', min: 0, max: 560, wind: 1, cd: [1.4, 2.2], w: 2, anim: 'Cast', aim: true, tele: (e, A) => [{ circle: [A.x, A.y, 92] }],
        run(G, e, A) { G.ring(A.x, A.y, 92, '#ffd87a'); G.snd(1100, .2, 'square', .05, 300); cageFx = { x: A.x, y: A.y, t: .9 }; if (blow(G, { circle: [A.x, A.y, 92] }, 12)) { G.S.p.dcd = 3.2; G.word(G.S.p.x, G.S.p.y - 34, 'your dash is locked', '#ffd87a'); } } },
      { id: 'shackle', min: 0, max: 700, wind: 1.2, cd: [1.4, 2.2], w: 2.2, anim: 'Cast', if: (G, e) => !lock && !(e.skc > 0) && !!pickWick(G, e, 620), tele: (e, A) => { lockAt(e, A); return A.x4 == null ? [] : [{ circle: [A.x4, A.y4, 58] }]; },
        run(G, e, A) {
          e.skc = 10; lockAt(e, A); const w = A.w; if (A.x4 == null) return; G.ring(A.x4, A.y4, 58, '#ffd87a'); G.snd(1100, .2, 'square', .05, 300); if (!w || w.gone || hyp(w.x - A.x4, w.y - A.y4) > 74) return;
          lock = { w, e, x: w.x, y: w.y, t: 9, f: 0, a: 0 }; if (w.ho) w.ho = null; w.cw = 0; if (w.g === 2) lock.t = .6; else if (!G.S.seen.z5lock) { G.S.seen.z5lock = 1; G.say('He locked up your Wick. Go and stand by it to break it loose. Korr\'s Wicks do not stay locked.', 5); }
        } },
      { id: 'keys', min: 0, max: 650, wind: .75, cd: [1.6, 2.4], w: 2, anim: 'Cast', aim: true, tele: (e, A) => [cone(e, A.a, 240, .62)], run(G, e, A) { A.v = 0; }, dur: .7,
        chan(G, e, dt, A) { A.v -= dt; if (A.v > 0) return; A.v = .34; A.n = (A.n || 0) + 1; G.snd(1300, .12, 'triangle', .04, 700); const n = 6 + A.n % 2; for (let i = 0; i < n; i++) G.bolt(e.x, e.y, A.a + (i / (n - 1) - .5) * 1.25, 235, 9, '255,215,120', 2.6); } },
      { id: 'sweep', min: 0, max: 330, wind: 1.05, cd: [1.6, 2.6], w: 2.5, anim: 'Roar', tele: e => [{ ring: [e.x, e.y, 105, 300] }],
        run(G, e) { for (let i = 0; i < 6; i++) chainFx(e.x, e.y, i / 6 * TAU, 300, 1.6); G.ring(e.x, e.y, 300, '#ffd87a'); G.shake(.3); G.snd(200, .5, 'sawtooth', .06, 600); if (blow(G, { ring: [e.x, e.y, 105, 300] }, 18)) shove(G, G.S.p, ang(e, G.S.p), 80); } }],
    tick(G, e, dt) { e.kb = (e.kb || 0) - dt; e.skc = (e.skc || 0) - dt; },
    phase2(G) { G.say('Every key on the ring begins to turn.', 4); }
  };

  const fan = (e, a) => (e.p2 ? [-.8, -.4, 0, .4, .8] : [-.45, 0, .45]).map(q => ({ line: [e.x, e.y, a + q, 470, 26] }));
  function cross(A) { if (!A.x4) { const o = Math.random() * TAU; A.x4 = [0, 1, 2].map(k => { const a = o + k * TAU / 6; return { line: [A.x - Math.cos(a) * 420, A.y - Math.sin(a) * 420, a, 840, 17] }; }); } return A.x4; }
  /* the King takes pain, your Wicks' too. A dash through a chain breaks it */
  const near5 = (G, e) => G.S.lamps.filter(w => G.D(w, e) < 460);
  const cutBy = (p, e, w) => { const dx = w.x - e.x, dy = w.y - e.y, L = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((p.x - e.x) * dx + (p.y - e.y) * dy) / L)); return hyp(e.x + dx * k - p.x, e.y + dy * k - p.y) < 34; };
  const king = {
    n: 'The Penitent King', model: 'z5king', h: 5.8, sz: 1, hp: 18500, walk: 1.2, sum: 'chained', n2: 2, every: 13, ring: 12, c: '255,180,70',
    arrive: 'The hammering stops. The Penitent King has come to give you his gift.', kneel: 'The King kneels and offers you the hammer, handle first. Take his pain, or leave it with him.',
    spared: 'He waits for the blow a long time. When it does not come, he puts the hammer down. It is the first thing he has ever put down.', killed: 'He thanks you. Korr is pleased. The wheel keeps turning a while with nobody on it.',
    base: ['slam', 'charge'],
    moves: [
      { id: 'gift', min: 0, max: 800, wind: .7, cd: [1.2, 2], w: 2.4, anim: 'Cast', run(G, e, A) { A.v = 0; }, dur: 1.5, chan(G, e, dt, A) { A.v -= dt; if (A.v > 0) return; A.v = .36; const p = G.S.p; G.area({ x: p.x, y: p.y, r: 74, t: .8, dmg: 14, c: GOLD, sky: true }); } },
      { id: 'crack', min: 0, max: 480, wind: 1, cd: [1.6, 2.6], w: 2.6, anim: 'Slam', aim: true, tele: (e, A) => fan(e, A.a),
        run(G, e, A) { G.shake(.6); G.snd(70, .6, 'square', .09, 35); let got = false; for (const s of fan(e, A.a)) { const [x, y, a] = s.line; for (let d = 90, m = G.reach(x, y, a, 470); d < m; d += 74) G.fire(x + Math.cos(a) * d, y + Math.sin(a) * d, 2.6); if (!got) got = blow(G, s, 19); } } },
      { id: 'wheel', min: 0, max: 700, wind: 1, cd: [2, 3], w: 1.8, anim: 'Roar', tele: e => [{ ring: [e.x, e.y, 60, 110] }], run(G, e, A) { A.v = 0; A.r = Math.random() * TAU; A.s = Math.random() < .5 ? 1 : -1; }, dur: 2.7,
        chan(G, e, dt, A) { A.v -= dt; if (A.v > 0) return; A.v = .16; A.r += .3 * A.s; const n = e.p2 ? 4 : 3; for (let i = 0; i < n; i++) G.bolt(e.x, e.y, A.r + i * TAU / n, 175, 9, '255,170,60', 3.4); G.snd(500, .05, 'triangle', .02, 300); } },
      { id: 'chains', min: 0, max: 800, wind: 1.15, cd: [1.4, 2.2], w: 2, anim: 'Cast', tele: (e, A) => cross(A),
        run(G, e, A) { G.snd(300, .4, 'square', .06, 900); G.shake(.25); let got = false; for (const s of cross(A)) { const [x, y, a, L] = s.line; chainFx(x, y, a, L, 1); if (!got) got = blow(G, s, 15); } } },
      { id: 'take', min: 0, max: 700, wind: 1.1, cd: [1.4, 2.2], w: 2.2, anim: 'Cast', if: (G, e) => near5(G, e).length > 0, tele: e => near5(LTZ.api, e).map(w => ({ line: [e.x, e.y, ang(e, w), LTZ.api.D(e, w), 9] })),
        run(G, e, A) { A.L = near5(G, e); A.n = A.L.length; for (const w of A.L) { chainFx(e.x, e.y, ang(e, w), G.D(e, w), 2); G.word(w.x, w.y - 40, 'taken from', GOLD); } if (A.n) { G.snd(260, .5, 'sawtooth', .05, 700); if (!G.S.seen.z5take) { G.S.seen.z5take = 1; G.say('He takes the fire out of your Wicks, and calls it mercy. Dash through his chains to break them.', 5); } } }, dur: 3.2,
        chan(G, e, dt, A) {
          const p = G.S.p; if (!A.L?.length) { e.chn = null; return; }
          for (const w of [...A.L]) {
            if (w.gone || G.D(w, e) > 540) { A.L.splice(A.L.indexOf(w), 1); continue; }
            if (p.dash > 0 && cutBy(p, e, w)) { A.L.splice(A.L.indexOf(w), 1); A.cut = (A.cut || 0) + 1; G.word(w.x, w.y - 40, 'broke free', '#ffe0a0'); G.snd(900, .2, 'square', .05, 300); G.fx((w.x + e.x) / 2, (w.y + e.y) / 2, '#cdb5ac', 16, 200); G.favor(w, 10, 'loose'); G.hurtEnemy(e, e.max * .008); if (e.broken > 0 || G.mode !== 'play') { e.chn = null; return; } continue; }
            e.hp = Math.min(Math.max(e.hp, e.max * (e.p2 ? .6 : 1)), e.hp + e.max * .0022 * dt); if (Math.random() < dt * 14) G.fx(w.x, w.y, G.GODS[w.g].c, 2, 110); G.hurtWick(w, 11 * dt); if (G.mode !== 'play' || e.broken > 0) { e.chn = null; return; }
          }
          if (!A.L.length && A.cut) { e.chn = null; e.stun = G.S.t + 1.8; G.word(e.x, e.y - 100, 'empty hands', '#ffd87a'); }
        } },
      { id: 'pray', p2: true, min: 0, max: 700, wind: .9, cd: [1, 1.6], w: 1.6, anim: 'Kneel', tele: e => [{ circle: [e.x, e.y, 100] }], run(G, e, A) { A.el = 0; G.say('He prays. Hold your hand.', 2.5); }, dur: 3,
        chan(G, e, dt, A) {
          /* someone of Ysme's, close by, and he can't finish it */
          const y = A.el > .7 && G.S.lamps.find(w => w.g === 1 && G.D(w, e) < 280); if (y) { e.chn = null; e.pray = 0; e.stun = G.S.t + 3; G.ring(e.x, e.y, 130, G.GODS[1].c); G.ring(y.x, y.y, 90, G.GODS[1].c); G.snd(660, .8, 'sine', .05, 440); G.say('He sees one of Ysme\'s beside him, and loses his place in the prayer.', 4); return; }
          A.el += dt; e.pray = .15; e.hp = Math.min(Math.max(e.hp, e.max * .6), e.hp + e.max * .008 * dt); if (A.el > 2.2 && !A.b) { A.b = 1; G.area({ x: e.x, y: e.y, r: 235, t: .85, dmg: 20, c: GOLD }); } } }],
    hurt(G, e, d, by) { if (e.pray > 0) { if (by === 'you' && G.S.p.cd > pcd + .05 && G.D(e, G.S.p) < e.r + 45) sting(G); return d * .5; } },
    tick(G, e, dt) { e.pray = Math.max(0, (e.pray || 0) - dt); },
    /* whoever you let out of the cages holds him still for a moment */
    phase2(G, e) {
      const n = G.S.flags.freed || 0; if (!n) return; e.stun = G.S.t + 2 + n * 1.5; e.held = e.stun; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; chainFx(e.x + Math.cos(a) * 330, e.y + Math.sin(a) * 330, a + Math.PI, 330, .8); }
      setTimeout(() => G.say('The ones you freed have hold of his chains. Now.', 5), 900);
    },
    look(G3, v) { aura(G3, v, 2.6, 3.4); }, pose(v, e, o, w) { auraSet(w, e.pray > 0 && !(e.broken > 0) ? 1 : 0, o.t); }
  };

  /* ---------- gear ---------- */
  LTZ.set('penit', ["Penitent's", 'Korr\'s Wicks gain 15% more from him per piece', 'All three: they gain double. Each blow you take leaves you daring, and tempers all your Wicks: for 5 seconds they hit a third harder.']);
  LTZ.set('forgeh', ['Forgehand', 'your shots push enemies back, farther with each piece', 'All three: enemies driven into stone, iron or molten metal are hurt.']);
  LTZ.item('z5cagehood', { n: 'Counting Cage', slot: 'hood', set: 'penit', z: Z, col: '#6f6a70', d: 'You can see out of it well enough. That is not what it is for.' });
  LTZ.item('z5shroud', { n: "Penitent's Shroud", slot: 'cloak', set: 'penit', z: Z, col: '#7a3a22', d: 'Sackcloth, stiff with old wax and older apologies.' });
  LTZ.item('z5fists', { n: "Warden's Fists", slot: 'gloves', set: 'penit', z: Z, col: '#3f7f7c', d: 'Closed around a key so long that they forgot how to open.' });
  LTZ.item('z5visor', { n: "Smith's Visor", slot: 'hood', set: 'forgeh', z: Z, col: '#caa044', d: 'Smoked glass and brass. Through it, only bright things exist.' });
  LTZ.item('z5hide', { n: 'Bellows Hide', slot: 'cloak', set: 'forgeh', z: Z, col: '#a0522a', d: 'It still swells a little when you breathe in.' });
  LTZ.item('z5mitts', { n: 'Forgehand Mitts', slot: 'gloves', set: 'forgeh', z: Z, col: '#4a3a34', d: 'Burned through at the palm, where a hand would want to let go.' });
  LTZ.mod('favor', (G, v, l) => { const n = v > 0 && l && l.g === 2 ? G.setN('penit') : 0; return n ? v * (n > 2 ? 2 : 1 + .15 * n) : v; });
  LTZ.on('hurt', G => { if (G.setN('penit') > 2) { G.drop(G.S.p.x, G.S.p.y, 2, 1); for (const w of G.S.lamps) temper(G, w, 5); } });
  LTZ.mod('knock', (G, v) => { const n = G.setN('forgeh'); return v + n * 4 + (n > 2 ? 6 : 0) + (tempered(G) ? 8 : 0); });
  LTZ.on('hit', (G, s, e) => {
    if (s.by !== 'you' || e.k === 'boss' || e.gone || G.setN('forgeh') < 3) return;
    const a = Math.atan2(s.vy, s.vx), x = e.x + Math.cos(a) * 20, y = e.y + Math.sin(a) * 20; if (e.driven > 0 && Math.abs(G.S.t - e.driven) < .5) return;
    if (G.clear(x, y) > e.r + 4 && !G.M.cols(x, y).some(c => hyp(c.x - x, c.y - y) < c.r + e.r)) return;
    e.driven = G.S.t; G.fx(x, y, '#ffd87a', 8, 150); G.word(e.x, e.y - 30, 'driven in', '#ffd87a'); G.snd(900, .08, 'square', .03, 300); G.hurtEnemy(e, s.d * 1.2);
  });

  /* ---------- the forge at work ---------- */
  const here = G => G.S.zone === Z, tempered = G => here(G) && G.S.zs.temper > (G.S.zs.t || 0);
  LTZ.mod('dealt', (G, v, e, by) => by === 'you' && tempered(G) ? v * 1.35 : v);
  /* the count: every blow you take here is said aloud. Someone keeps it */
  const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], say = n => n < 20 ? ONES[n] : n < 30 ? 'twenty' + (n > 20 ? '-' + ONES[n - 20] : '') : 'thirty';
  LTZ.on('hurt', G => { if (here(G)) count(G); });
  function count(G) {
    const F = G.S.flags, n = F.count5 = (F.count5 || 0) + 1, p = G.S.p; if (n > 30) return; G.word(p.x, p.y - 46, say(n), '#e8b54a');
    if (n === 7) setTimeout(() => G.say('Somebody, somewhere in the dark, is counting with you.', 4), 700);
    if (n < 30) return; if (!G.has('iron')) G.S.boons.push('iron'); else G.S.boons.push('r_max'); G.S.gp[2] += 30; G.drop(p.x, p.y, 2, 10); G.ring(p.x, p.y, 220, GOLD);
    setTimeout(() => G.say('Thirty. The count is kept. Something in you has hardened.', 7), 300);
  }

  /* a blow you gave yourself: Korr's Wicks near you feel it as they feel the others */
  const asBlow = G => { for (const w of [...G.S.lamps]) if (w.g === 2 && G.D(w, G.S.p) < G.glow(w)) G.favor(w, 16, 'pain'); count(G); };
  const PEOPLE = [
    { t: 'She watches your lantern the way people used to watch the sky.', go: 'She walks out without a word. After a while you hear her break another lock.' },
    { t: 'The lock is on the inside. The man in the cage shakes his head at you.', stay: 1 },
    { t: 'A boy, or something that was put away as one. He holds up both wrists.', go: 'He runs. Then he comes back, and takes the chain with him.' },
    { t: 'It sits very still, facing the wall. Its eyes are two coals.', trap: 1 }];
  const opened = (F, i) => (F?.cages || 0) >> i & 1;
  function cage(G, i) {
    const P = PEOPLE[i], [x, y] = CAGE[i], done = G => { G.S.flags.cages = (G.S.flags.cages || 0) | 1 << i; G.unspot('cage' + i); };
    G.ask('A cage', P.t, [
      { b: 'Break the lock', t: 'It costs 10 light.', off: G.S.p.light < 16, fn(G) {
        const F = G.S.flags; G.S.p.light -= 10; done(G); G.fx(x, y, '#ffd87a', 26, 200); G.snd(500, .4, 'square', .06, 1200); G.shake(.2);
        if (P.trap) { G.say('It was waiting for somebody to pull.', 5); for (let k = 0; k < 3; k++) { const [a, b] = G.snap(x + (k - 1) * 90, y + (k === 1 ? 110 : 70), 20), e = G.spawn('chained', { x: a, y: b }); if (e) { e.agro = 1; e.cd = 1.5 + k * .8; } } G.drop(x, y + 60, 2, 10); return; }
        if (P.stay) { G.say('He looks at the broken lock, and sits down again where he was.', 5); G.drop(x, y + 60, 1, 2); return; }
        F.freed = (F.freed || 0) + 1; G.drop(x, y + 60, 1, 8); G.say(P.go, 6);
      } },
      P.stay ? { b: 'Leave him his lock', t: 'He would rather keep it.', fn(G) { done(G); G.S.flags.keptLock = 1; G.drop(x, y + 60, 1, 12); G.say('He nods, and passes something through the bars. It is wet with tears, and they are not all his.', 6); } }
        : { b: 'Walk on', t: 'Every chain here was put on willingly. So they say.' }]);
  }
  function forged(G, t) { G.fx(SMITH[0], SMITH[1] + 44, '#ffd87a', 40, 240); G.ring(G.S.p.x, G.S.p.y, 120, GOLD); G.snd(1500, .4, 'triangle', .07, 900); G.shake(.25); G.say(t, 5); }
  /* ---------- the smaller places ---------- */
  const has5 = (F, k, i) => (F[k] || 0) >> i & 1, set5 = (F, k, i) => { F[k] = (F[k] || 0) | 1 << i; };
  function places(G) {
    const F = G.S.flags;
    TROUGH.forEach(([x, y], i) => G.spot({ id: 'trough' + i, x, y, r: 82, h: 1.5, label: 'step into the trough', mark: false, use: G => quench(G, i) }));
    TALLY.forEach(([x, y], i) => G.spot({ id: 'tally' + i, x, y: y + 20, r: 80, h: 3, label: 'read the strokes', use: G => tallies(G, i) }));
    CIRC.forEach(([x, y], i) => { if (!has5(F, 'ring5', i)) G.spot({ id: 'circle' + i, x, y, r: 74, h: 1.7, label: 'stand in the gap', use: G => circle(G, i) }); });
    HEAP.forEach(([x, y], i) => { if (!has5(F, 'heap5', i)) G.spot({ id: 'heap' + i, x, y, r: 84, h: 1.6, label: 'search the heap', mark: false, use: G => heap(G, i) }); });
    VAULT.forEach((v, i) => { if (has5(F, 'vault5', i)) return; if (v.wh) G.spot({ id: 'wheel' + i, x: v.wh[0], y: v.wh[1], r: 76, h: 2.3, label: 'turn the wheel', use: G => wheel(G, i) }); G.spot({ id: 'vault' + i, x: v.x, y: v.y, r: 62, h: 1.7, label: 'take what was kept', use: G => vault(G, i) }); });
    if (WEI[0] && !F.weigh5) G.spot({ id: 'weigh', x: WEI[0].x, y: WEI[0].y, r: 78, h: 1.5, label: 'read the plate', use: plate });
  }
  /* cold water: for a while the metal does not burn you */
  function quench(G, i) {
    const zs = G.S.zs, [x, y] = TROUGH[i], p = G.S.p; if (zs.wat[i] > zs.t) return G.say('The water is still boiling. Give it a moment.', 2);
    zs.wat[i] = zs.t + 40; zs.quench = zs.t + 14; G.fx(x, y, '#cfe4ea', 40, 170); G.ring(p.x, p.y, 90, '#b9d3dc'); G.snd(2400, 1.1, 'sawtooth', .02, 500); G.say('The water bites. For a little while, the metal cannot.', 4);
  }
  /* the wheel lets a vault's moat go cold for a few seconds, and what lived in it has to come out */
  function wheel(G, i) {
    const zs = G.S.zs, v = VAULT[i]; if (zs.cool[i] > zs.t) return G.say('It is as far shut as it goes.', 2); zs.cool[i] = zs.t + 13; G.snd(140, 1, 'square', .05, 60); G.shake(.25); G.fx(v.x, v.y + 100, '#8a8088', 26, 150); G.say('A gate drops, somewhere below. The metal goes dull. It will not stay that way.', 4);
    if (zs['vh' + i]) return; zs['vh' + i] = 1; for (const s of [-1, 1]) { const [x, y] = G.snap(v.x + s * 150, v.y + 40, 20), e = G.spawn('casthand', { x, y }); if (e) e.agro = 1; }
  }
  function vault(G, i) {
    const F = G.S.flags, v = VAULT[i]; if (has5(F, 'vault5', i)) return; set5(F, 'vault5', i); G.unspot('vault' + i); G.unspot('wheel' + i); G.fx(v.x, v.y, '#ffd87a', 34, 220); G.ring(v.x, v.y, 80, GOLD); G.snd(900, .5, 'triangle', .07, 1500);
    if (i === 0) { G.shard(); G.say('A shard of a lantern, kept where nobody would ever have to look at it.', 6); } else { G.drop(v.x, v.y, 2, 10); G.drop(v.x, v.y, 1, 8); G.say('Wages. Nobody here ever came to collect them.', 5); }
  }
  /* The weighing plate. The cage hangs from the same chain: it takes two weights to bring it down. Every Wick weighs one, but Korr's and
     the great ones weigh two. You weigh nothing here. If nobody is about, the chain can be pulled, and someone comes */
  const weight = (G, v) => G.S.lamps.reduce((s, w) => s + (hyp(w.x - v.x, w.y - v.y) < 96 ? w.g === 2 || w.el ? 2 : 1 : 0), 0);
  const hang = S => S.flags.weigh5 ? 0 : 2.1 * (1 - (S.zs.wei || 0)); // how high the cage hangs
  function weighing(G, dt) {
    const zs = G.S.zs, v = WEI[0], p = G.S.p; if (!v || G.S.flags.weigh5) return; const on = hyp(p.x - v.x, p.y - v.y) < 900 ? weight(G, v) : 0, goal = on > 1 ? 1 : on * .45;
    zs.wei = zs.wei || 0; if (on !== zs.won) { if (on > (zs.won || 0)) { G.snd(120, .4, 'square', .05, 70); G.fx(v.x, v.y, '#ffd87a', 10, 90); G.word(v.x, v.y - 44, on > 1 ? 'it sinks' : 'not enough', '#ffd87a'); } zs.won = on; }
    zs.wei = zs.wei < goal ? Math.min(goal, zs.wei + dt * .34) : Math.max(goal, zs.wei - dt * .25); if (zs.wei < 1) return;
    const F = G.S.flags; F.weigh5 = 1; F.freed = (F.freed || 0) + 1; G.unspot('weigh'); G.shake(.35); G.snd(500, .4, 'square', .06, 1200); G.fx(v.cx, v.cy, '#ffd87a', 34, 220); G.ring(v.x, v.y, 130, GOLD);
    G.drop(v.cx - 30, v.cy + 60, 2, 10); G.drop(v.cx - 30, v.cy + 60, 1, 8); for (const w of [...G.S.lamps]) if (hyp(w.x - v.x, w.y - v.y) < 130) { temper(G, w, 20); G.favor(w, 40, 'weighed'); }
    G.say('The cage comes down as gently as a hand. A woman steps out, and bows to the ones who burn. Not to you.', 7);
  }
  function plate(G) {
    const S = G.S, called = S.zs.rung === S.night;
    G.ask('A weighing plate', 'A cage hangs over the hall, and its chain runs down to an iron plate worn smooth by feet. You stand on it. Nothing moves. "Not you," says the one in the cage. "You weigh nothing. Bring somebody who burns."', [
      { b: 'Bring your Wicks', t: 'Two Wicks are heavy enough. One is, if it is Korr\'s, or was something great. They must stand on the plate until the cage is down.' },
      { b: 'Pull the chain', t: called ? 'Nobody else will come tonight.' : 'It is loud. Two of the Chained will come to see who it is.', off: called, fn(G) { S.zs.rung = S.night; G.snd(420, .9, 'triangle', .07, 200); G.shake(.2); for (const s of [-1, 1]) { const [x, y] = G.snap(WEI[0].x + s * 170, WEI[0].y + 90, 20), e = G.spawn('chained', { x, y }); if (e) { e.agro = 1; e.cd = 2; } } } },
      { b: 'Step off', t: '' }]);
  }
  function tallies(G, i) {
    const S = G.S, F = S.flags, n = F.count5 || 0, cut = F.tally5b === S.night;
    G.ask('A wall of strokes', n ? 'Thousands of them, cut in fives. One row is fresh, and you know the hand. It has ' + say(n) + (n > 30 ? ' strokes, and more beside it.' : n === 1 ? ' stroke. The other rows all stop at thirty.' : ' strokes. The other rows all stop at thirty.') : 'Thousands of them, cut in fives. Every row stops at thirty. One row has not been started.', [
      { b: 'Cut one more', t: cut ? 'Not twice in one night.' : 'It costs 8 light and counts as a blow. Korr leaves daring.', off: cut || S.p.light < 14, fn(G) { F.tally5b = S.night; S.p.light -= 8; G.snd(1900, .15, 'square', .04, 900); G.fx(TALLY[i][0], TALLY[i][1] + 30, '#ffd87a', 14, 140); G.drop(S.p.x, S.p.y, 2, 5); asBlow(G); } },
      { b: 'Leave it', t: '' }]);
  }
  function circle(G, i) {
    const S = G.S, F = S.flags, [x, y] = CIRC[i], over = G => { set5(F, 'ring5', i); G.unspot('circle' + i); };
    G.ask('Six of them, in a circle', '"Four," says one. "Five," says the next. "Six." Then nobody speaks. They are waiting for the place where you stand.', [
      { b: 'Say "seven"', t: 'Take the place. It costs 12 light and counts as a blow.', off: S.p.light < 18, fn(G) { over(G); S.p.light -= 12; asBlow(G); G.drop(x, y, 2, 12); G.ring(x, y, 130, GOLD); G.snd(200, .6, 'triangle', .07, 400); G.say('"Seven," and you feel it land. All six of them breathe out.', 6); } },
      { b: 'Say "enough"', t: 'Nobody has said that here before.', fn(G) { over(G); G.drop(x, y, 1, 12); G.snd(500, 1.2, 'sine', .05, 250); G.say('One of them tries to laugh. After that the counting does not start again.', 6); } },
      { b: 'Step back out', t: '' }]);
  }
  function heap(G, i) {
    const F = G.S.flags, [x, y] = HEAP[i]; if (has5(F, 'heap5', i)) return; set5(F, 'heap5', i); G.unspot('heap' + i); G.fx(x, y, '#c8a063', 18, 150); G.snd(700, .25, 'square', .04, 300);
    if (i % 4 === 3) { G.say('Something in the heap was only resting.', 4); for (const s of [-1, 1]) { const [a, b] = G.snap(x + s * 70, y + 60, 20), e = G.spawn('casthand', { x: a, y: b }); if (e) e.agro = 1; } G.drop(x, y + 50, 2, 8); return; }
    if (i % 4 === 1) { G.ember(x, y + 56, 14); G.say('A coal, wrapped in cloth. Somebody meant to come back for it.', 4); return; }
    G.drop(x, y + 50, i % 4 ? 1 : 2, 7); G.say(i % 4 ? 'A child\'s cup, hammered flat, and something still wet inside the fold.' : 'Nails, all of them bent, and a fistful of what they were bent for.', 4);
  }
  function smith(G) {
    const S = G.S, F = S.flags, a = 12 + 8 * (F.sm0 || 0), b = 12 + 8 * (F.sm1 || 0), hand = F.smHand !== S.night;
    G.ask('The Smith', '"I cannot see what you carry," he says. "I can hear that it rattles. What will you give the fire?"', [
      { b: 'Harder: ' + a + ' daring', t: 'Your attacks and abilities deal 6% more damage.', off: S.cur[2] < a, fn(G) { G.pay(2, a); F.sm0 = (F.sm0 || 0) + 1; S.boons.push('r_dmg'); forged(G, 'He strikes the lantern once. It holds.'); } },
      { b: 'Deeper: ' + b + ' tears', t: 'Your maximum light rises by 5.', off: S.cur[1] < b, fn(G) { G.pay(1, b); F.sm1 = (F.sm1 || 0) + 1; S.boons.push('r_max'); forged(G, 'He quenches it in what you gave him. It drinks.'); } },
      { b: 'Your hand on the anvil', t: hand ? 'Lose half your light. Gain 10 daring. Korr hears it: his Wicks burn bright, and all your Wicks are tempered. Once a night.' : 'Not twice in one night.', off: !hand || S.p.light < 20, fn(G) { F.smHand = S.night; S.p.light *= .5; S.gp[2] += 25; G.drop(S.p.x, S.p.y, 2, 10); for (const l of [...S.lamps]) { temper(G, l, 30); if (l.g === 2) G.favor(l, 40, 'pain'); } forged(G, 'There is already a print worn in the iron. Your hand fits it.'); } },
      { b: 'Nothing today', t: '' }]);
  }
  function strike(G, i) {
    const zs = G.S.zs, [x, y] = ANV[i]; if (zs.anv[i] > zs.t) return G.say('The iron is still ringing. Give it a moment.', 2);
    zs.anv[i] = zs.t + 45; zs.temper = zs.t + 12; G.fx(x, y, '#ffd87a', 34, 260); G.ring(x, y, 130, GOLD); G.shake(.3); G.buzz(200, .8, .3); G.snd(1700, .6, 'triangle', .09, 1100);
    const W = G.S.lamps.filter(w => G.D(w, G.S.p) < 220); for (const w of W) temper(G, w, 12);
    G.say(W.length ? 'Tempered, you and the ones who burn beside you. For a little while your blows land a third harder.' : 'Tempered. For a little while your blows land a third harder and push them back.', 4); for (const e of G.near(170)) if (e.k !== 'boss') { shove(G, e, ang(G.S.p, e), 60); e.z5k = .8; }
  }

  LTZ.zone(Z, {
    n: 'The Penitent Forge', short: 'Penitent Forge', sub: 'Where the faithful are hammered until they cannot break.',
    models: ['z5chained', 'z5penitent', 'z5hand', 'z5bellows', 'z5warden', 'z5king', 'z5pillar', 'z5crucible', 'z5anvil', 'z5cage', 'z5captive', 'z5smith', 'z5chains', 'z5ingots', 'z5nails', 'z5wall', 'z5grate'].map(m => 'z5/' + m),
    bg: '#0b0605', tint: '#e9dedb', moon: ['#ffc07a', .28], hemi: ['#8f8fb0', '#5a2a14', .36],
    music: { root: 82.4, scale: [0, 1, 5, 7, 8], beat: 1.15, wave: 'triangle' },
    roster: { chained: [1, 3], shade: [1, 1.6], casthand: [1, 1.8], husk: [2, 1.3], spit: [3, 1.2], moth: [4, .8] },
    elites: { 1: ['penitent'], 2: ['penitent'], 3: ['knight', 'penitent'], 4: ['penitent', 'thief'], 5: ['penitent', 'penitent'], 6: ['knight', 'penitent', 'wick'], 7: ['penitent'] },
    boss: king, lairs: [bellows, warden], chests: [[0, 0, 'z5shroud'], [0, 0, 'z5visor'], [0, 0, 'z5mitts'], [0, 0, 'z5cagehood']], land: LAND, void: '#070403',
    altNames: ['Altar of the First Blow', 'Altar of the Cold Anvil', 'Altar of the Long Chain', 'Altar of the Tally', 'Altar of the Open Hand', 'Altar of the Turned Key', 'Altar of Ash and Nails', 'Altar of the Held Breath'],
    lore: ['Every chain here was put on willingly.',
      "Ledger: Korr's tithe was always paid in full and always paid early.",
      'An anvil with a handprint worn into it, deep as a bowl.',
      'Korr\'s creed, branded into the wall: "What survives is true."',
      'Your ember grows hard and bright here, like metal at the edge of melting.',
      'The Penitents do not scream. They count.',
      'Scratched into iron: "Korr asked me what I was willing to lose. I told it." - W.',
      'The Husks are made here, not born.',
      "The King's first prisoner was himself.",
      'Ledger, in a hand that shakes: "The forge burns tithe, not coal. It always has."'],
    cols: { n: 0 }, tiles: false, wall: 'z5wall', wallLen: 2.6, wallH: 2.1,
    ground: paintGround,
    enter(G) {
      clearAll(); const zs = G.S.zs; zs.t = 0; zs.anv = ANV.map(() => 0); zs.wt = 18; zs.temper = 0; zs.quench = 0; zs.cool = []; zs.wei = 0; zs.wat = TROUGH.map(() => 0); tether = SOL.filter(s => s.post && s.li === 0);
      ANV.forEach(([x, y], i) => G.spot({ id: 'anvil' + i, x, y, r: 74, h: 1.9, label: 'strike the anvil', mark: false, use: G => strike(G, i) }));
      CAGE.forEach(([x, y], i) => { if (!opened(G.S.flags, i)) G.spot({ id: 'cage' + i, x, y, r: 84, h: 2.9, label: 'look into the cage', use: G => cage(G, i) }); });
      G.spot({ id: 'smith', x: SMITH[0], y: SMITH[1] + 40, r: 96, h: 3.4, label: 'talk to the smith', name: 'The Smith', use: smith });
      places(G);
      G.spot({ id: 'wren5', x: WREN[0], y: WREN[1], r: 70, h: 1.5, label: 'read the scratched iron', use(G) {
        const F = G.S.flags; if (!F.note5) { F.note5 = 1; F.wrenNotes = (F.wrenNotes || 0) + 1; }
        G.ask('Scratched into the iron', '"The smith says the King was kind once. He could not bear to see anyone hurt, so he took it all himself, and then he could not give it back. I understand him better than I would like. I do not need a lamp to walk any more. I just follow the hammering. - W."', [{ b: 'Go on', t: '' }]);
      } });
    },
    night(G, n) { G.S.zs.wt = 14; if (n === 1) setTimeout(() => { if (G.S.zone === Z && G.S.phase === 'night' && G.S.msgT <= 0) G.say('The metal burns anyone who steps in it. Cross on the iron grates, or dash over.', 6); }, 9000); },
    step: work, inMetal,
    build: buildForge, draw: drawForge,
    map(c, k, ox, oy, known) {
      c.strokeStyle = 'rgba(255,150,40,.8)'; c.lineWidth = 1.4; c.beginPath();
      for (const P of DOTS) for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i]; if (!known(ax, ay) || !known(bx, by)) continue; c.moveTo(ox + ax * k, oy + ay * k); c.lineTo(ox + bx * k, oy + by * k); } c.stroke();
      for (const v of VAULT) if (known(v.x, v.y)) { c.beginPath(); c.arc(ox + v.x * k, oy + v.y * k, 108 * k, 0, TAU); c.stroke(); }
    }
  });

  /* someone about to wade into the metal walks to the nearest grate instead, and over it. After a while they give up and wade */
  function toGrate(e, mv, dt) {
    if (e.z5w > 0) { e.z5w -= dt; return; } if (cellAt(e.x, e.y) === 1) return; const ux = (e.x - e.z5x) / mv, uy = (e.y - e.z5y) / mv; let g = e.z5g; if (!g) { if (cellAt(e.x + ux * 30, e.y + uy * 30) !== 1) return; let bd = 260; for (const q of GR) { const d = hyp(q.x - e.x, q.y - e.y); if (d < bd) { bd = d; g = q; } } if (!g) return; e.z5g = g; e.z5t = 1 + (bd + 160) / Math.max(40, mv / dt) * 1.4; const s = Math.sin(g.a) * (e.x - g.x) - Math.cos(g.a) * (e.y - g.y); e.z5s = s > 0 ? 1 : -1; e.z5p = 0; }
    /* to the near end of the grate, then to the far end */
    const s = e.z5p ? -e.z5s : e.z5s, x = g.x + Math.sin(g.a) * 72 * s, y = g.y - Math.cos(g.a) * 72 * s, d = hyp(x - e.x, y - e.y); e.z5t -= dt;
    if (e.z5t <= 0 || d < 9 && e.z5p) { if (e.z5t <= 0) e.z5w = 3; e.z5g = null; return; } if (d < 9) { e.z5p = 1; return; }
    e.x = e.z5x + (x - e.z5x) / (hyp(x - e.z5x, y - e.z5y) || 1) * mv; e.y = e.z5y + (y - e.z5y) / (hyp(x - e.z5x, y - e.z5y) || 1) * mv; LTZ.api.push(e);
  }
  function work(G, dt) {
    const S = G.S, zs = S.zs, p = S.p; zs.t = (zs.t || 0) + dt;
    weighing(G, dt);
    /* a Wick the Warden has locked up stays where it is until you stand by it */
    if (lock) {
      const L = lock, w = L.w; L.t -= dt; L.a += dt; if (w.gone || !S.lamps.includes(w)) lock = null; else if (hyp(p.x - L.x, p.y - L.y) > 740) lock = null;
      else { w.x = L.x; w.y = L.y; w.tg = null; w.tt = .2; w.cd = .5; w.cw = 0; w.ho = null; if (G.D(p, L) < p.r + w.r + 42) L.f += dt; if (L.f > .45) unlock(G, 'you'); else if (L.t <= 0) unlock(G, w.g === 2 ? 'korr' : ''); else if (L.e?.gone || L.e?.broken > 0) unlock(G, ''); }
    }
    /* molten metal: everyone who stands in it burns. Enemies that are thrown in burn much worse than those who wade */
    zs.mt = (zs.mt || 0) - dt;
    if (inMetal(p.x, p.y) && !(p.dash > 0) && !(zs.quench > zs.t)) {
      zs.in = (zs.in || 0) + dt;
      if (zs.in > .09 && zs.mt <= 0) { zs.mt = .6; G.fx(p.x, p.y, '#ffb03a', 16, 170); G.snd(120, .3, 'sawtooth', .05, 60); G.hurt(7 * scale(G)); if (G.mode !== 'play') return; if (!S.seen.metal) { S.seen.metal = 1; G.say('Molten metal. Cross on the iron grates, or dash over it. It burns them too, but not your Wicks.', 5); } }
    } else zs.in = 0;
    for (const e of S.en) {
      if (e.gone || e.k === 'boss') continue; const mv = e.z5x == null ? 0 : hyp(e.x - e.z5x, e.y - e.z5y); if (mv > .2 && mv < 9 && !(e.z5k > 0) && e.k !== 'casthand') toGrate(e, mv, dt); e.z5x = e.x; e.z5y = e.y; if (mv > 9) e.z5k = .9; e.z5k = (e.z5k || 0) - dt;
      if (e.k === 'casthand' || e.broken > 0 || e.born < 1 || !inMetal(e.x, e.y)) continue; e.mt = (e.mt || 0) - dt; if (e.mt > 0) continue; e.mt = .45;
      const thrown = e.z5k > 0, d = thrown ? 20 + 5 * G.lv() : 4 + G.lv() * .6; G.fx(e.x, e.y, '#ffb03a', thrown ? 12 : 4, 120); if (thrown || e.hp - d > e.max * .4) G.hurtEnemy(e, d); if (G.mode !== 'play') return;
    }
    /* the forge breathes: a gust that carries everyone the same way. Beating The Bellows ends it */
    if (S.phase === 'night' && !S.done['L' + Z + '-0'] && !wind && !S.en.some(e => e.k === 'boss')) {
      zs.wt -= dt; if (zs.wt <= 0) { wind = { a: [0, Math.PI, Math.PI / 2, -Math.PI / 2][Math.random() * 4 | 0] + G.rnd(-.3, .3), t: 5.2 }; zs.wt = G.rnd(24, 34); G.snd(60, 2, 'sawtooth', .04, 130); G.say(S.seen.gust ? 'The forge breathes in.' : 'The forge breathes in. When it breathes out, the wind will carry you, and them.', S.seen.gust ? 2 : 5); S.seen.gust = 1; }
    }
    if (wind) {
      wind.t -= dt; const on = wind.t < 3.2;
      if (on) { const v = 105 * Math.min(1, (3.2 - wind.t) * 2, wind.t * 2 + .1); if (!wind.b) { wind.b = 1; G.snd(200, 2.6, 'sawtooth', .045, 80); G.shake(.15); } if (!(p.dash > 0)) shove(G, p, wind.a, v * dt); for (const e of S.en) if (e.k !== 'boss' && !e.gone) { shove(G, e, wind.a, v * 1.15 * dt); e.z5k = Math.max(e.z5k || 0, .3); } for (const w of S.lamps) if (w.g !== 2 && w !== lock?.w) shove(G, w, wind.a, v * .8 * dt); }
      for (let i = 0; i < (on ? 2 : 1); i++) streaks.push({ x: p.x + G.rnd(-620, 620), y: p.y + G.rnd(-420, 420), a: wind.a, v: on ? 620 : -160, t: .6, T: .6, h: G.rnd(.2, 2.6) });
      if (wind.t <= 0) wind = null;
    }
    if (streaks.length) { for (const s of streaks) { s.t -= dt; s.x += Math.cos(s.a) * s.v * dt; s.y += Math.sin(s.a) * s.v * dt; } streaks = streaks.filter(s => s.t > 0).slice(-70); }
    if (zs.quench > zs.t && Math.random() < .5) G.fx(p.x + G.rnd(-10, 10), p.y + G.rnd(-6, 6), '#b9d3dc', 1, 40);
    if (cageFx && (cageFx.t -= dt) <= 0) cageFx = null;
    if (zs.temper > zs.t && Math.random() < .3) G.fx(p.x + G.rnd(-12, 12), p.y + G.rnd(-8, 8), '#ffd87a', 1, 50);
    zs.ham = (zs.ham ?? 3) - dt; if (zs.ham <= 0) { zs.ham = Math.random() < .5 ? .9 : G.rnd(3, 8); G.snd(1250, .3, 'triangle', .011, 820); } /* far hammers */
    if (Math.random() < .05 && G.D(p, POT) < 700) G.fx(POT.x + G.rnd(-40, 40), POT.y + G.rnd(-30, 30), '#ffc860', 2, 90);
  }

  /* ---------- drawing ---------- */
  function paintGround(f, W, H, r, M) {
    f.fillStyle = '#17110f'; f.fillRect(0, 0, W, H);
    const stone = ['#3b383f', '#444047', '#343238', '#494349', '#3a3539'], iron = ['#5e5c62', '#525158', '#69646a'];
    // big worn slabs, in rows of uneven height
    for (let y = 0; y < H;) {
      const h = 40 + r() * 34;
      for (let x = -r() * 60; x < W;) {
        const w = 46 + r() * 74; if (M.clear(x + w / 2, y + h / 2) < -75) { x += w; continue; } f.fillStyle = stone[r() * 5 | 0]; f.beginPath(); f.roundRect(x + 2, y + 2, w - 4, h - 4, 6); f.fill(); f.fillStyle = 'rgba(255,214,160,.10)'; f.fillRect(x + 6, y + 3, w - 12, 3); f.fillStyle = 'rgba(0,0,0,.28)'; f.fillRect(x + 5, y + h - 8, w - 10, 4);
        for (let k = 0; k < 5; k++) { f.fillStyle = r() < .5 ? 'rgba(0,0,0,.13)' : 'rgba(255,220,180,.05)'; f.beginPath(); f.ellipse(x + r() * w, y + r() * h, 4 + r() * 14, 3 + r() * 8, r() * 3, 0, TAU); f.fill(); }
        if (r() < .3) { f.strokeStyle = 'rgba(12,6,5,.75)'; f.lineWidth = 2.4; f.beginPath(); let a = x + r() * w, b = y + 4; f.moveTo(a, b); for (let i = 0; i < 5; i++) { a += (r() - .5) * 26; b += h / 5.4; f.lineTo(a, b); } f.stroke(); }
        x += w;
      }
      y += h;
    }
    // riveted iron walkways between the altars
    const plate = (x, y, w, h, a) => {
      f.save(); f.translate(x, y); f.rotate(a); f.fillStyle = '#120d0c'; f.fillRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6); f.fillStyle = iron[r() * 3 | 0]; f.fillRect(-w / 2, -h / 2, w, h); f.fillStyle = 'rgba(255,220,170,.14)'; f.fillRect(-w / 2, -h / 2, w, 4);
      f.fillStyle = 'rgba(150,66,20,.15)'; for (let k = 0; k < 4; k++) { f.beginPath(); f.ellipse((r() - .5) * w * .8, (r() - .5) * h * .8, 5 + r() * 12, 4 + r() * 8, r() * 3, 0, TAU); f.fill(); }
      f.strokeStyle = 'rgba(0,0,0,.22)'; f.lineWidth = 3; for (let q = -w / 2 + 12; q < w / 2 - 10; q += 15) { f.beginPath(); f.moveTo(q, -h / 2 + 12); f.lineTo(q + 9, h / 2 - 12); f.stroke(); }
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) { f.fillStyle = '#c8a063'; f.beginPath(); f.arc(sx * (w / 2 - 8), sy * (h / 2 - 8), 3.2, 0, TAU); f.fill(); }
      f.restore();
    };
    const road = (x0, y0, x1, y1) => { const L = hyp(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), n = Math.round(L / 74); if (n < 1) return; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { if (r() < .12) continue; const t = (i + .5) / n; plate(x0 + (x1 - x0) * t - Math.sin(a) * 36 * s, y0 + (y1 - y0) * t + Math.cos(a) * 36 * s, L / n - 5, 66, a + (r() - .5) * .03); } };
    for (const L of M.links) for (let i = 1; i < L.pts.length; i++) road(...L.pts[i - 1], ...L.pts[i]);
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; plate(POT.x + Math.cos(a) * 180, POT.y + Math.sin(a) * 180, 84, 46, a); }
    // Korr's mark under the first altar: a hammer's ring, broken once
    { const [x, y] = ALT[0]; f.strokeStyle = 'rgba(255,196,96,.5)'; f.lineWidth = 9; f.beginPath(); f.arc(x, y, 190, .25, TAU - .25); f.stroke(); f.lineWidth = 4; f.beginPath(); f.arc(x, y, 168, .4, TAU - .4); f.stroke(); f.lineWidth = 8; f.beginPath(); for (const [a, b] of [[-30, -150], [25, -20], [-20, -10], [35, 150]]) f.lineTo(x + a, y + b); f.stroke(); }
    // soot, scorched rings in the lairs, tally marks
    const soot = (x, y, R, o) => { const g = f.createRadialGradient(x, y, R * .1, x, y, R); g.addColorStop(0, `rgba(8,4,3,${o})`); g.addColorStop(1, 'rgba(8,4,3,0)'); f.fillStyle = g; f.fillRect(x - R, y - R, R * 2, R * 2); };
    for (let i = 0; i < 330; i++) soot(r() * W, r() * H, 60 + r() * 150, .25 + r() * .3);
    for (const [x, y] of LAIR) { soot(x, y, 330, .6); f.strokeStyle = 'rgba(210,120,40,.35)'; f.lineWidth = 12; f.beginPath(); f.arc(x, y, 235, 0, TAU); f.stroke(); }
    // where the counters kneel, where people were quenched, and what stands behind the ring of metal
    for (const [x, y] of CIRC) { soot(x, y, 190, .5); f.strokeStyle = 'rgba(255,205,130,.5)'; f.lineWidth = 5; f.beginPath(); f.ellipse(x, y, 70, 60, 0, 0, TAU); f.stroke(); f.lineWidth = 3; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU - .22; f.beginPath(); f.moveTo(x + Math.cos(a) * 70, y + Math.sin(a) * 60); f.lineTo(x + Math.cos(a) * 92, y + Math.sin(a) * 80); f.stroke(); } }
    for (const [x, y] of TROUGH) { f.fillStyle = 'rgba(14,20,28,.55)'; for (let k = 0; k < 9; k++) { f.beginPath(); f.ellipse(x + (r() - .5) * 170, y + (r() - .5) * 110, 20 + r() * 40, 14 + r() * 24, r() * 3, 0, TAU); f.fill(); } }
    for (const v of VAULT) { soot(v.x, v.y, 260, .6); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; plate(v.x + Math.cos(a) * 52, v.y + Math.sin(a) * 52, 38, 44, a); } }
    for (const v of WEI) { soot(v.x, v.y, 210, .55); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; plate(v.x + Math.cos(a) * 88, v.y + Math.sin(a) * 88, 42, 30, a + Math.PI / 2); } }
    for (const [x, y] of TALLY) { f.strokeStyle = 'rgba(255,200,120,.45)'; f.lineWidth = 3; for (let k = 0; k < 9; k++) for (let j = 0; j < 5; j++) { const a = x - 118 + k * 27, b = y + 34 + (k * 7 % 3) * 6; f.beginPath(); if (j < 4) { f.moveTo(a + j * 5, b); f.lineTo(a + j * 5 + 1, b + 17); } else { f.moveTo(a - 3, b + 14); f.lineTo(a + 19, b + 3); } f.stroke(); } }
    for (let i = 0; i < 150; i++) { f.save(); f.translate(r() * W, r() * H); f.rotate(r() * 3); f.strokeStyle = 'rgba(255,190,100,.38)'; f.lineWidth = 3; for (let k = 0; k < 4; k++) { f.beginPath(); f.moveTo(k * 9, 0); f.lineTo(k * 9 + 2, 26); f.stroke(); } f.beginPath(); f.moveTo(-6, 20); f.lineTo(36, 6); f.stroke(); f.restore(); }
    // the bed of each channel: burnt black, then a hot lip
    f.lineCap = 'round'; f.lineJoin = 'round';
    for (const [w, c] of [[150, 'rgba(10,5,4,.35)'], [104, 'rgba(10,5,4,.55)'], [76, '#0f0908'], [54, '#6a2408'], [46, '#ff9a2e']]) for (const P of [...CH, ...RING]) { f.strokeStyle = c; f.lineWidth = w; f.beginPath(); P.forEach(([x, y], i) => f[i ? 'lineTo' : 'moveTo'](x, y)); f.stroke(); }
  }

  let V = null, TX = null;
  function pictures(T) {
    if (TX) return TX; let sd = 99; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapT = t.wrapS = T.RepeatWrapping; t.anisotropy = 4; return t; };
    const across = (x, w, L) => { const q = x.createLinearGradient(0, 0, w, 0); for (const [a, c] of L) q.addColorStop(a, c); return q; };
    const metal = mk(128, 512, (x, w, h) => {
      x.fillStyle = across(x, w, [[0, '#c23c06'], [.2, '#ff8a1e'], [.5, '#ffd25e'], [.8, '#ff8a1e'], [1, '#c23c06']]); x.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { const a = r() * w, b = r() * h, L = 20 + r() * 60, k = (r() - .5) * 20; x.strokeStyle = `rgba(255,244,190,${.12 + r() * .3})`; x.lineWidth = 1.5 + r() * 3; for (const o of [0, -h, h]) { x.beginPath(); x.moveTo(a, b + o); x.quadraticCurveTo(a + k, b + o + L / 2, a + 3, b + o + L); x.stroke(); } }
      for (let i = 0; i < 46; i++) { const a = r() < .7 ? (r() < .5 ? r() * 30 : w - r() * 30) : r() * w, b = r() * h, s = 5 + r() * 14, k = r() * 3; for (const o of [0, -h, h]) { x.fillStyle = 'rgba(60,18,8,.82)'; x.beginPath(); for (let j = 0; j < 7; j++) { const u = j / 7 * TAU, R = s * (.7 + .3 * Math.sin(j * 2.3 + k)); x.lineTo(a + Math.cos(u) * R * .8, b + o + Math.sin(u) * R * 1.5); } x.fill(); } }
    });
    const spill = mk(128, 4, (x, w, h) => { x.fillStyle = across(x, w, [[0, '#000'], [.25, '#1c0a02'], [.42, '#7a3208'], [.5, '#a04a10'], [.58, '#7a3208'], [.75, '#1c0a02'], [1, '#000']]); x.fillRect(0, 0, w, h); });
    return TX = { metal, spill };
  }
  const geo = (T, pos, idx, uv) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const side = (P, i) => { const n = P.length - 1, loop = P[0][0] === P[n][0] && P[0][1] === P[n][1], a = P[i ? i - 1 : loop ? n - 1 : 0], b = P[i < n ? i + 1 : loop ? 1 : n], l = hyp(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  function ribbon(T, P, hw, y, vk) {
    const pos = [], uv = [], idx = []; let L = 0;
    for (let i = 0; i < P.length; i++) { const [nx, ny] = side(P, i); if (i) L += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); for (const s of [-1, 1]) { pos.push((P[i][0] + nx * hw * s) / U, y, (P[i][1] + ny * hw * s) / U); uv.push(s < 0 ? 0 : 1, L * vk); } if (i) { const q = i * 2; idx.push(q - 2, q - 1, q, q - 1, q + 1, q); } }
    return geo(T, pos, idx, uv);
  }
  /* the light the metal throws on the floor beside it. It stops at the walls */
  function spill(T, P, M) {
    const pos = [], uv = [], idx = [], n = P.length, most = P[0][0] === P[n - 1][0] && P[0][1] === P[n - 1][1] ? 80 : 190, W = [-1, 1].map(s => P.map(([x, y], i) => {
      const [nx, ny] = side(P, i), [ax, ay] = side(P, Math.max(0, i - 1)), [bx, by] = side(P, Math.min(n - 1, i + 1)), turn = (ax * by - ay * bx) * s / 52; // on the inside of a bend it must not fold over itself
      const lim = turn > .0004 ? Math.min(most, .85 / turn) : most; for (let d = 60; d < lim; d += 26) if (M.clear(x + nx * d * s, y + ny * d * s) < 4) return d; return Math.max(30, lim); }));
    for (const w of W) { for (let i = 1; i < n; i++) w[i] = Math.min(w[i], w[i - 1] + 22); for (let i = n - 2; i >= 0; i--) w[i] = Math.min(w[i], w[i + 1] + 22); }
    P.forEach(([x, y], i) => { const [nx, ny] = side(P, i), a = W[0][i], b = W[1][i]; pos.push((x - nx * a) / U, .025, (y - ny * a) / U, x / U, .025, y / U, (x + nx * b) / U, .025, (y + ny * b) / U); uv.push(0, 0, .5, 0, 1, 0); if (i) { const q = i * 3; for (const k of [0, 1]) idx.push(q - 3 + k, q - 2 + k, q + k, q - 2 + k, q + 1 + k, q + k); } });
    return geo(T, pos, idx, uv);
  }
  /* a low lip of black stone on each side of the metal */
  function curb(T, P) {
    const pos = [], idx = []; let n = 0;
    for (const s of [-1, 1]) for (let i = 0; i < P.length; i++) {
      const [ax, ay] = side(P, i), nx = ax * s, ny = ay * s, j = Math.sin(i * 12.9 + s * 4) * 3, h = .13 + .05 * Math.sin(i * 7.7 + s);
      for (const [d, y] of [[HW - 1, 0], [HW + 3 + j * .5, h], [HW + 13 + j, h * .9], [HW + 19 + j, 0]]) pos.push((P[i][0] + nx * d) / U, y, (P[i][1] + ny * d) / U);
      if (i && !cellAt(P[i][0] + nx * (HW + 14), P[i][1] + ny * (HW + 14)) && !cellAt(P[i - 1][0] + nx * (HW + 14), P[i - 1][1] + ny * (HW + 14))) for (let k = 0; k < 3; k++) { const q = n + k, w = q - 4; if (s > 0) idx.push(w, w + 1, q, w + 1, q + 1, q); else idx.push(w, q, w + 1, w + 1, q, q + 1); } n += 4;
    }
    return geo(T, pos, idx);
  }
  function buildForge(G3, g) {
    const T = G3.T, X = pictures(T), F = G3.S?.flags, add = { transparent: true, blending: T.AdditiveBlending, depthWrite: false }; V = { cap: [], anv: [] };
    const mm = new T.MeshBasicMaterial({ map: X.metal, color: '#ffe0b0' }), cm = new T.MeshStandardMaterial({ color: '#3a2f30', roughness: .85, emissive: '#1a0902', side: T.DoubleSide }); V.sm = new T.MeshBasicMaterial({ map: X.spill, ...add, side: T.DoubleSide }); mm.side = T.DoubleSide;
    V.ring = [];
    [...CH, ...RING].forEach((P, i) => { const ri = i - CH.length, my = ri < 0 ? mm : mm.clone(); const sm = ri < 0 ? V.sm : V.sm.clone(); if (ri >= 0) { my.sm = sm; V.ring.push(my); } const a = new T.Mesh(ribbon(T, P, HW + 2, .035 + (i % 10) * .002, 1 / 260), my), b = new T.Mesh(spill(T, P, G3.M), sm), c = new T.Mesh(curb(T, P), cm); c.receiveShadow = true; g.add(a, b, c); });
    for (const m in DEC) if (window.MODELS?.[m]) g.add(G3.many(m, DEC[m].filter((q, i) => !G3.coarse || i % 2), false));
    if (CAPT.length && window.MODELS?.z5captive) g.add(G3.many('z5captive', CAPT, true));
    dress(G3, g);
    const gr = window.MODELS?.z5grate && G3.many('z5grate', GR.map(q => ({ x: q.x, y: q.y, h: .3, ry: -(q.a + Math.PI / 2) })), false); if (gr) g.add(gr);
    const glow = (c, s, o, x, y, h) => { const q = G3.sprite(c, s, o); q.position.set(x / U, h, y / U); g.add(q); return q; };
    const top = new T.Mesh(new T.CircleGeometry(1.3, 28), mm); top.rotation.x = -Math.PI / 2; top.position.set(POT.x / U, 2.74, POT.y / U); g.add(top); V.big = glow('#ffa030', 7, .5, POT.x, POT.y, 3); glow('#ffa030', 2.2, .5, SMITH[0], SMITH[1] + 28, 1.4);
    CAGE.forEach(([x, y], i) => { const c = G3.prop('z5captive', 1.15); if (!c) return; c.position.set(x / U, .12, y / U); c.rotation.y = i === 3 ? Math.PI : 0; g.add(c); c.gl = glow('#ffc46a', 1.6, .35, x, y, 1.1); c.i = i; c.visible = c.gl.visible = !opened(F, i); V.cap.push(c); });
    V.anv = ANV.map(([x, y]) => glow('#ffb040', 1.7, .7, x, y, 1.3));
    const w = G3.prop('z5nails', 1.1); if (w) { w.position.set(WREN[0] / U, 0, WREN[1] / U - .8); g.add(w); } glow('#a9e2ff', 1.3, .5, WREN[0], WREN[1] - 8, .7);
    /* sparks that hang in the air, one draw for all of them */
    const n = 90; V.sd = Array.from({ length: n }, () => [Math.random(), Math.random(), Math.random(), .3 + Math.random()]); const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
    V.pts = new T.Points(pg, new T.PointsMaterial({ map: G3.halo, color: '#ffa640', size: .16, opacity: .9, ...add })); V.pts.frustumCulled = false; g.add(V.pts);
    /* streaks of wind */
    const sg = new T.PlaneGeometry(1, 1); sg.rotateX(-Math.PI / 2); V.im = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ color: '#ffcf8a', opacity: .4, side: T.DoubleSide, ...add }), 70); V.im.frustumCulled = false; V.im.count = 0; V.o = new T.Object3D(); g.add(V.im);
    /* the cage the Warden drops on you */
    const bm = new T.MeshBasicMaterial({ color: '#ffd87a', opacity: .8, ...add }); V.bars = new T.Group(); for (let i = 0; i < 12; i++) { const b = new T.Mesh(new T.CylinderGeometry(.035, .035, 2.4, 5), bm); b.position.set(Math.cos(i / 12 * TAU) * 2.2, 1.2, Math.sin(i / 12 * TAU) * 2.2); V.bars.add(b); } V.bars.visible = false; g.add(V.bars); V.bars2 = V.bars.clone(); V.bars2.scale.set(.42, .95, .42); g.add(V.bars2);
  }
  /* troughs, wheels, and small lights over the places that still have something to give */
  function dress(G3, g) {
    const T = G3.T, I = '#4a4650', I2 = '#6b6470', B = '#6a4c34', box = G3.box, cyl = G3.cyl; V.wheel = []; V.loot = []; V.mk = [];
    const glow = (c, s, o, x, y, h) => { const q = G3.sprite(c, s, o); q.position.set(x / U, h, y / U); g.add(q); return q; }, at = (m, x, y) => { m.position.set(x / U, 0, y / U); g.add(m); return m; };
    if (TROUGH.length) {
      const P = [[box(2.9, .16, 1.3), I, [0, .1, 0]]]; for (const s of [-1, 1]) { P.push([box(2.9, .75, .14), I, [0, .45, .6 * s], [.12 * s, 0, 0]], [box(.14, .75, 1.3), I, [1.4 * s, .45, 0], [0, 0, -.12 * s]], [box(3.1, .1, .22), B, [0, .84, .65 * s]], [box(.22, .1, 1.5), B, [1.46 * s, .84, 0]]); for (const u of [-.9, 0, .9]) P.push([box(.12, .8, .1), I2, [u, .44, .7 * s], [.12 * s, 0, 0]]); }
      const WA = window.WATER, M0 = G3.mesh(G3.merge(P)), wm = WA ? WA.sheet(T, { deep: '#06131a', shore: '#1b3a45', sky: '#1c3a46', mirror: .95, net: .3, rim: .5, wave: 1.1 }) : new T.MeshStandardMaterial({ color: '#20333d', roughness: .12, metalness: .4, emissive: '#0d2029' }), wg = WA && WA.basin(T, 2.75, 1.15);
      /* all troughs stand at one height, so one mirror serves them all */ WA?.pool({ group: g, y: () => .72, wet: (X, Y) => TROUGH.some(q => Math.abs(X - q[0]) < 55 && Math.abs(Y - q[1]) < 23), near: (x, z) => TROUGH.some(q => Math.abs(q[0] / U - x) < 15 && Math.abs(q[1] / U - z) < 11), rings: false, thrown: .8 });
      for (const [x, y] of TROUGH) { const m = at(new T.Mesh(M0.geometry, M0.material), x, y); m.castShadow = m.receiveShadow = true; const w = new T.Mesh(wg || new T.PlaneGeometry(2.75, 1.15), wm); if (!wg) w.rotation.x = -Math.PI / 2; else w.renderOrder = -1; w.position.y = .72; m.add(w); glow('#8fc4d8', 2, .28, x, y, 1); }
    }
    VAULT.forEach((v, i) => {
      if (v.wh) {
        const [x, y] = v.wh, base = at(G3.mesh(G3.merge([[box(1.1, .18, .8), I, [0, .09, 0]], [box(.22, 1.5, .26), I2, [-.42, .8, -.12]], [box(.22, 1.5, .26), I2, [.42, .8, -.12]], [box(1.1, .16, .3), B, [0, 1.5, -.12]], [cyl(.09, .09, .6, 8), I, [0, 1.2, .1], [Math.PI / 2, 0, 0]]])), x, y);
        const W = [[new T.TorusGeometry(.62, .075, 7, 22), '#b07a30']]; for (let k = 0; k < 3; k++) W.push([box(1.2, .08, .08), '#8a5a2a', [0, 0, 0], [0, 0, k * Math.PI / 3]]); W.push([cyl(.14, .14, .16, 10), '#d9a441', [0, 0, 0], [Math.PI / 2, 0, 0]]); for (let k = 0; k < 6; k++) W.push([box(.09, .26, .09), '#d9a441', [Math.cos(k * TAU / 6) * .74, Math.sin(k * TAU / 6) * .74, 0], [0, 0, k * TAU / 6 - Math.PI / 2]]);
        const w = G3.mesh(G3.merge(W)); w.position.set(0, 1.2, .36); base.add(w); V.wheel.push(w);
      } else V.wheel.push(new T.Object3D());
      const L = new T.Group(), p = G3.prop('z5ingots', .75); if (p) L.add(p); const s = G3.sprite(i ? '#ffd87a' : '#fff0c9', 2.4, .7); s.position.y = 1; L.add(s); L.i = i; at(L, v.x, v.y); V.loot.push(L);
    });
    V.wei = null; if (WEI[0]) {
      const v = WEI[0], P = [[cyl(1.75, 1.9, .16, 28), I, [0, .08, 0]], [cyl(1.5, 1.5, .06, 28), I2, [0, .19, 0]], [cyl(.5, .5, .08, 20), B, [0, .21, 0]]]; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; P.push([cyl(.09, .09, .1, 7), '#d9a441', [Math.cos(a) * 1.62, .19, Math.sin(a) * 1.62]]); }
      const pl = at(G3.mesh(G3.merge(P)), v.x, v.y), c = new T.Group(), k = G3.prop('z5cage', 2.3), q = G3.prop('z5captive', 1.05); pl.receiveShadow = true; if (k) c.add(k); if (q) { q.position.y = .12; c.add(q); } at(c, v.cx, v.cy); const s = glow('#ffc46a', 2.2, .45, v.cx, v.cy, 1.2), r = G3.flat(new T.MeshBasicMaterial({ map: G3.halo, color: '#ffc46a', transparent: true, opacity: .4, blending: T.AdditiveBlending, depthWrite: false }), .24); r.scale.set(4.4, 4.4, 1); r.position.x = v.x / U; r.position.z = v.y / U; g.add(r);
      V.wei = { pl, c, q, s, r };
    }
    for (const [x, y] of TALLY) glow('#ffb860', 2.6, .4, x, y + 26, 1.1);
    CIRC.forEach(([x, y], i) => { const q = glow('#ffcf80', 2.2, .4, x, y, .5); q.f = 'ring5'; q.i = i; V.mk.push(q); });
    V.heap = HEAP.map(([x, y]) => glow('#ffb860', 1.6, .22, x, y, 1));
  }
  function drawForge(G3, t) {
    if (!V) return; const S = G3.S, zs = S.zs, p = S.p, still = S.done['L' + Z + '-0'];
    TX.metal.offset.y = -t * (still ? .02 : .055); V.sm.opacity = (still ? .7 : .9) + .1 * Math.sin(t * 1.3); V.big.scale.setScalar(7 + .5 * Math.sin(t * 2.1));
    for (const c of V.cap) c.visible = c.gl.visible = !opened(S.flags, c.i);
    V.anv.forEach((s, i) => { s.visible = !(zs.anv && zs.anv[i] > zs.t); s.scale.setScalar(1.6 + .25 * Math.sin(t * 3 + i)); });
    const a = V.pts.geometry.attributes.position, cx = p.x / U, cz = p.y / U, wr = (v, m) => (v % m + m) % m;
    V.sd.forEach(([x, y, z, v], i) => a.setXYZ(i, wr(x * 30 + Math.sin(t * .5 + i) * .4 - cx, 30) - 15 + cx, (y * 6 + t * v * .5) % 6, wr(z * 24 - t * .1 - cz, 24) - 12 + cz)); a.needsUpdate = true;
    let n = 0; const o = V.o; for (const s of streaks) { if (n >= 70) break; const k = Math.sin(s.t / s.T * Math.PI); o.position.set(s.x / U, s.h, s.y / U); o.rotation.set(0, -s.a, 0); o.scale.set((.6 + Math.abs(s.v) / 260) * k + .01, 1, .05); o.updateMatrix(); V.im.setMatrixAt(n++, o.matrix); } V.im.count = n; if (n) V.im.instanceMatrix.needsUpdate = true;
    V.ring.forEach((m, i) => { const left = (zs.cool?.[i] || 0) - (zs.t || 0), k = left > 0 ? left < 2 ? .35 + .3 * Math.sin(t * 16) : .05 : 1; m.k = (m.k ?? 1) + (k - (m.k ?? 1)) * .12; m.color.setRGB(m.k, .745 * m.k * (.45 + .55 * m.k), .43 * m.k); m.sm.opacity = Math.max(0, m.k - .15); });
    V.wheel.forEach((w, i) => { w.a = (w.a || 0) + ((zs.cool?.[i] > zs.t ? 5 : 0) - (w.a || 0)) * .04; w.rotation.z = w.a; });
    for (const q of V.loot) q.visible = !opened({ cages: S.flags.vault5 }, q.i); V.heap.forEach((q, i) => q.visible = !(S.flags.heap5 >> i & 1)); V.mk.forEach(q => q.visible = !(S.flags[q.f] >> q.i & 1));
    if (V.wei) { const k = V.wei, h = hang(S), on = zs.won || 0; k.c.position.y = h; k.c.rotation.y = h > .02 ? Math.sin(t * .7) * .12 * Math.min(1, h) : 0; k.s.position.y = h + 1.1; k.pl.position.y = -.09 * (S.flags.weigh5 ? 1 : zs.wei || 0); if (k.q) k.q.visible = !S.flags.weigh5; k.s.visible = !S.flags.weigh5; k.r.material.opacity = S.flags.weigh5 ? 0 : on ? .75 + .2 * Math.sin(t * 7) : .28 + .08 * Math.sin(t * 2); }
    if (V.bars2) { V.bars2.visible = !!lock; if (lock) { V.bars2.position.set(lock.x / U, -2.4 * (1 - Math.min(1, lock.a * 8)), lock.y / U); V.bars2.rotation.y = lock.f > 0 ? Math.sin(t * 40) * .15 : 0; } }
    V.bars.visible = !!cageFx; if (cageFx) { V.bars.position.set(cageFx.x / U, -2.4 * (1 - Math.min(1, (.9 - cageFx.t) * 8)) - Math.max(0, .25 - cageFx.t) * 9, cageFx.y / U); V.bars.rotation.y = t * .6; }
  }
})();
