/* Zone 2, the Sunken Choir: what the first version in index.html did not have.
   A drowned cathedral built from the run's seed, a tide that rises and falls, five bells that sing one hymn, the Drowned Choristers and the Font-Bearer.
   Everything is measured in map pixels; h01(x,y) is how high the floor stands (0 a deep hole, 1 always dry) and water covers it below zs.lv.
   All places are worked out in arrange(M), so the lists below always belong to the map that is being played. */
(() => {
  const Zi = 1, W = 9200, H = 6300, U = 40, TAU = Math.PI * 2, CELL = 50, NX = W / CELL + 1, NY = H / CELL + 1;
  const hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); };
  /* the bells, smallest voice first: height of the frame, note. x and y come from the map */
  const BELLS = [[0, 0, 2.1, 784], [0, 0, 2.35, 659], [0, 0, 2.6, 523], [0, 0, 2.85, 440], [0, 0, 3.3, 294]];
  const REACH = 350, NCAND = 9;
  let MM = null, ALT = [], CHEST = [], LAIR = [], LANTERN = [0, 0], STONE = [0, 0], WALL = [0, 0], WHEEL = [0, 0], FONT = [0, 0], LECT = [0, 0], HB = [], TOLL = [0, 0];
  let ROOMS = [], SEATS = [], POOLS = [], TOMBS = [], CANDLES = [], SLABS = [], RACKS = [], ROSES = [], TRIO = null;

  /* ---------------------------------------------------------------- the plan: naves, side chapels, crypts, drowned cloisters */
  const THEMES = ['nave', 'pit', 'tombs', 'stalls', 'cloister', 'pipes'];
  function arrange(M) {
    MM = M; hf = null; mm = null; ALT = M.altars; CHEST = M.chests; LAIR = M.lairs; HB = []; ROOMS = []; SEATS = []; POOLS = []; TOMBS = []; CANDLES = []; SLABS = []; RACKS = []; ROSES = []; TRIO = null;
    const R = M.rr, s = M.sites, at = q => [Math.round(q.x), Math.round(q.y)];
    /* the hymn walks from bell to bell: each voice is the nearest one to the voice before it */
    const left = s.bell.slice(); let c = ALT[0]; for (const B of BELLS) { left.sort((a, b) => hyp(a.x - c[0], a.y - c[1]) - hyp(b.x - c[0], b.y - c[1])); const q = left.shift(); [B[0], B[1]] = c = at(q); }
    LANTERN = at(s.lantern[0]); WALL = at(s.hymn[0]); WHEEL = at(s.wheel[0]); FONT = at(s.font[0]); { const q = s.school[0]; LECT = [Math.round(q.x), Math.round(q.y - 100)]; HB = [-1, 0, 1].map(i => [Math.round(q.x + i * 125), Math.round(q.y + 15)]); }
    M.keep.push(...BELLS.map(b => [b[0], b[1], 150]), [...LANTERN, 150], [...WALL, 110], [...WHEEL, 105], [...FONT, 130], [...LECT, 60], ...HB.map(b => [...b, 55]));

    /* solid things. ok: like M.free, but also allowed close to altars and in lairs, for their own furniture */
    const ok = (x, y, r, gap) => M.clear(x, y) > r && !M.solids.some(q => hyp(x - q.x, y - q.y) < q.r + r + gap);
    const put = (m, x, y, r, h, ry = R(0, TAU), gap = 24, own) => (own ? ok(x, y, r, gap) : M.free(x, y, r, gap)) && !!M.solid({ x, y, r, m, h, ry });
    const long = (m, x, y, ry, h, r, offs, gap, own) => {
      if (!own) return M.long(m, x, y, ry, h, r, offs, gap); const c = Math.cos(ry), sn = -Math.sin(ry), P = offs.map(o => [x + c * o, y + sn * o]); if (!P.every(p => ok(p[0], p[1], r, gap))) return false;
      for (const p of P) M.solid({ x: p[0], y: p[1], r, hide: true }); M.solid({ x, y, r, m, h, ry }); return true;
    };
    const pew = (x, y, own, turn) => long('z2pew', x + R(-5, 5), y + R(-6, 6), R(-.09, .09) + (turn && M.r() < .16 ? R(-.7, .7) : 0) + (turn && M.r() < .2 ? Math.PI : 0), R(1.05, 1.2), 15, [-34, -11, 11, 34], 22, own);
    const stall = (x, y, ry, own) => long('z2stall', x, y, ry, R(2.3, 2.6), 22, [-40, 0, 40], 16, own);
    const rack = (x, y, ry, own) => { const g = put('z2rack', x, y, 17, 1.15, ry, 12, own); if (g) RACKS.push([x, y]); return g; };
    /* is there really a wall on that side of the room, or does a way come in there? */
    const back = (q, dx) => M.clear(q.x + dx, q.y - q.h - 34) < -4 && M.clear(q.x + dx, q.y - q.h + 45) > 30, side = (q, sg, dy) => M.clear(q.x + sg * (q.w + 34), q.y + dy) < -4 && M.clear(q.x + sg * (q.w - 45), q.y + dy) > 30;
    for (const q of M.nodes) if (!q.w) q.w = q.h = q.r * .8;

    /* the three stones: a plain room, roomy, a fair walk from the start. A stone for each god in an arc, and someone kneeling before them */
    const rooms = M.nodes.filter(q => q.kind === 'room'), tq = rooms.filter(q => Math.min(q.w, q.h) >= 185).sort((a, b) => Math.abs(hyp(a.x - ALT[0][0], a.y - ALT[0][1]) - 1700) - Math.abs(hyp(b.x - ALT[0][0], b.y - ALT[0][1]) - 1700))[0] || rooms.sort((a, b) => Math.min(b.w, b.h) - Math.min(a.w, a.h))[0];
    if (tq) { const x = Math.round(tq.x), y = Math.round(tq.y); TRIO = { q: tq, x, y, s: [[x - 105, y - 25], [x, y - 70], [x + 105, y - 25]], k: [x, y + 85] }; M.keep.push([x, y, 165]); }

    /* bells and hand bells stand on real posts */
    for (const b of BELLS) { const w = b[2] * .43 * U; for (const o of [-w, w]) M.solid({ x: b[0] + o, y: b[1], r: 13, hide: true }); M.solid({ x: b[0], y: b[1], r: b[2] * 9.5, hide: true }); }
    for (const b of HB) M.solid({ x: b[0], y: b[1], r: 24, hide: true });
    M.solid({ x: LECT[0], y: LECT[1], r: 18, hide: true }); M.solid({ x: WHEEL[0], y: WHEEL[1], r: 34, hide: true }); M.solid({ x: FONT[0], y: FONT[1], r: 50, hide: true }); M.solid({ x: WALL[0], y: WALL[1], r: 24, m: 'z2stone', h: 2, ry: 0 });
    for (const o of [-1, 1]) rack(WALL[0] + o * 72, WALL[1] - 12, -o * .4, 1);
    /* the bell towers: a broken ring of pillars */
    for (const b of BELLS) for (let i = 0, a0 = R(0, 1); i < 7; i++) { const a = a0 + i / 7 * TAU; if (M.r() < .8) put('z2pillar', b[0] + Math.cos(a) * 192, b[1] + Math.sin(a) * 192, 27, Math.sin(a) > .4 ? R(1, 1.5) : R(2.6, 3.7), undefined, 60); }
    /* the font house: eight pillars; the way in is always between two of them */
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; put('z2pillar', FONT[0] + Math.cos(a) * 195, FONT[1] + Math.sin(a) * 195, 25, Math.sin(a) > .4 ? 1.3 : 3.2, undefined, 40); }
    /* the practice room: small rows of pews before the songbook */
    for (const i of [-1, 1]) for (const y of [215, 330]) pew(LECT[0] + i * 95, LECT[1] + y, 1);
    for (const i of [-1, 1]) stall(LECT[0] + i * 130, LECT[1] - 55, 0, 1);
    for (const i of [-1, 1]) for (const y of [-95, 20]) put('z2pipes', WHEEL[0] + i * 125, WHEEL[1] + y, 28, R(1.8, 2.8), undefined, 30, 1);

    /* altars: two candle racks each, and something of their own */
    ALT.forEach((a, n) => {
      const q = M.nodes.filter(q => q.kind === 'altar')[n], e = n ? 150 : 190; for (const g of [-1, 1]) rack(a[0] + g * Math.min(e, q.w - 24), a[1] - (n ? 70 : 120), -g * .5, 1);
      if (n === 2) for (const g of [-1, 1]) pew(a[0] + g * 95, a[1] + 150, 1);
      if (n === 3) for (let x = -q.w + 40; x < q.w - 30; x += 76) if (back(q, x)) put('z2pipes', q.x + x, q.y - q.h + 38, 30, 4 - Math.abs(x) / q.w * 1.4, R(-.2, .2), 4, 1);
      if (n === 4) for (const g of [-1, 1]) for (const y of [-60, 95]) SLABS.push([a[0] + g * 140, a[1] + y, 0]);
      if (n === 5) for (const g of [-1, 1]) if (side(q, g, 60)) stall(q.x + g * (q.w - 34), q.y + 60, -g * Math.PI / 2, 1);
      if (n === 6 || !n) for (const g of [-1, 1]) for (const f of [-1, 1]) put('z2pillar', q.x + g * (q.w - 42), q.y + f * (q.h - 42), 28, f > 0 ? 1.3 : R(3, 3.7), undefined, 14, 1);
      if (n === 7) for (const g of [-1, 1]) { rack(a[0] + g * 95, a[1] - 135, -g * .3, 1); rack(a[0] + g * 150, a[1] + 30, -g * 1.1, 1); }
    });
    /* the Bellringer's bell hangs at the back of his hall; the Organist sits among his pipes */
    const [L0, L1] = [0, 1].map(i => M.nodes.find(q => q.kind === 'lair' && q.i === i));
    { const dx = back(L0, 0) ? 0 : back(L0, -190) ? -190 : 190; TOLL = [L0.x + dx, L0.y - L0.h + 62]; for (const o of [-80, 80]) M.solid({ x: TOLL[0] + o, y: TOLL[1], r: 16, hide: true }); M.solid({ x: TOLL[0], y: TOLL[1], r: 40, hide: true }); }
    for (let x = -L1.w + 44; x < L1.w - 30; x += 76) if (back(L1, x)) put('z2pipes', L1.x + x, L1.y - L1.h + 40, 31, 4.5 - Math.abs(x) / L1.w * 1.7, R(-.15, .15), 4, 1);
    for (const g of [-1, 1]) for (const y of [-190, -90, 20]) if (side(L1, g, y)) put('z2pipes', L1.x + g * (L1.w - 38), L1.y + y, 30, R(2.2, 3), undefined, 6, 1);

    /* plain rooms: each gets a theme */
    let k = M.r() * THEMES.length | 0; for (const q of M.nodes) if (q.kind === 'room') {
      if (TRIO && q === TRIO.q) {
        ROOMS.push({ x: q.x, y: q.y, w: q.w, h: q.h, t: 'trio' }); for (let i = -152; i <= 152; i += 76) if (back(q, i)) put('z2pipes', q.x + i, q.y - q.h + 38, 30, 4.4 - Math.abs(i) / 152 * 1.5, 0, 4, 1);
        for (const g of [-1, 1]) put('z2pillar', q.x + g * (q.w - 44), q.y + q.h - 44, 27, 1.3, undefined, 20, 1); continue;
      }
      const t = THEMES[k++ % THEMES.length], { x, y, w, h } = q; ROOMS.push({ x, y, w, h, t });
      if (t === 'nave') {
        const X = w > 285 ? [-222, -92, 92, 222] : [-92, 92]; let first = null; for (let j = -h + 125; j < h - 50; j += 128) for (const i of X) if (M.r() > .13 && pew(x + i, y + j, 0, first) && !first) first = [x + i, y + j];
        if (first) SEATS.push([first[0], first[1] + 40]); for (const i of [-60, 60]) if (back(q, i)) rack(x + i, y - h + 32, 0);
      } else if (t === 'pit' || t === 'cloister') {
        if (t === 'pit') { POOLS.push([x, y]); M.keep.push([x, y, 100]); }
        for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [-.42, -1], [.42, -1], [-.42, 1], [.42, 1], [-1, -.42], [1, -.42], [-1, .42], [1, .42]]) if (t === 'cloister' || M.r() < .45) put('z2pillar', x + i * w * .66, y + j * h * .66, 27, j > .5 ? R(1, 1.4) : t === 'pit' ? R(1.2, 3) : R(2.8, 3.6), undefined, 44);
      } else if (t === 'tombs') {
        const X = w > 270 ? [-200, -100, 100, 200] : [-100, 100]; for (const i of X) for (let j = -h + 95; j < h - 80; j += 165) SLABS.push([x + i, y + j, 0]);
        if (put('z2stone', x + 45, y - h + 60, 20, 1.2, 0, 20)) TOMBS.push([x + 45, y - h + 60]); for (const i of [-w + 45, w - 45]) rack(x + i, y - h + 50, i < 0 ? .5 : -.5);
      } else if (t === 'stalls') { for (const g of [-1, 1]) for (let j = -h + 75; j < h - 60; j += 128) stall(x + g * Math.min(w - 36, 210), y + j, -g * Math.PI / 2); if (back(q, 0)) rack(x, y - h + 32, 0); }
      else for (let i = -w + 42; i < w - 30; i += 76) if (back(q, i)) put('z2pipes', x + i, y - h + 38, 30, 4.2 - Math.abs(i) / w * 1.6, R(-.2, .2), 4);
    }
    /* Wren's stone stands by the fourth bell: the hymn on it stops there too */
    STONE = M.pick(22, { at: BELLS[3], within: 300, gap: 40, wall: 20 }) || [BELLS[3][0] + 105, BELLS[3][1] + 105]; M.solid({ x: STONE[0], y: STONE[1], r: 14, hide: true });

    /* votive racks nobody has lit, spread along the back walls */
    const wl = M.walls(190, 32); for (let i = wl.length - 1; i > 0; i--) { const j = M.r() * (i + 1) | 0;[wl[i], wl[j]] = [wl[j], wl[i]]; }
    for (const p of wl) { if (CANDLES.length >= NCAND) break; if (Math.sin(p.a) < .6 || hyp(p.x - ALT[0][0], p.y - ALT[0][1]) < 600 || CANDLES.some(c => hyp(c[0] - p.x, c[1] - p.y) < 1150) || !M.free(p.x, p.y, 17, 40)) continue; M.solid({ x: p.x, y: p.y, r: 17, m: 'z2rack', h: 1.25, ry: Math.PI / 2 - p.a }); CANDLES.push([p.x, p.y]); M.keep.push([p.x, p.y, 70]); }
    /* half columns, choir stalls and organ pipes along the walls. Nothing tall on the near side, where it would hide you */
    for (const p of M.walls(205, 30)) { const f = Math.sin(p.a), k = M.r(); if (f < -.3) { if (k < .2) put('z2pillar', p.x, p.y, 25, R(.7, 1.2), undefined, 60); continue; } if (k < .46) put('z2pillar', p.x, p.y, 26, R(2.5, 3.7), undefined, 50); else if (k < .6) stall(p.x, p.y, Math.PI / 2 - p.a); else if (k < .68) put('z2pipes', p.x, p.y, 28, R(2.3, 3.4), Math.PI / 2 - p.a, 50); }
    /* and a few that still stand alone in the wide halls */
    for (let i = 0; i < 46; i++) { const p = M.pick(28, { gap: 190, wall: 66, tries: 40 }); if (p) put('z2pillar', p[0], p[1], 28, R(2.1, 3.6)); }

    ROSES = [...POOLS, ...ROOMS.filter(q => q.t === 'cloister').map(q => [q.x, q.y]), LANTERN, ...ALT.slice(1)].slice(0, 6).map(a => [a[0], a[1], 230]);
    BELLS.forEach((b, i) => M.marks.push([b[0], b[1] + 85, 'bell ' + i])); HB.forEach((b, i) => M.marks.push([b[0], b[1] + 45, 'hand bell ' + i]));
    M.marks.push([LANTERN[0], LANTERN[1], 'lantern'], [WALL[0], WALL[1] + 60, 'hymn wall'], [WHEEL[0], WHEEL[1] + 70, 'wheel'], [FONT[0], FONT[1] + 85, 'font'], [LECT[0], LECT[1] + 50, 'songbook'], [STONE[0], STONE[1] + 45, 'stone']);
    if (TRIO) M.marks.push([...TRIO.k, 'kneeler'], ...TRIO.s.map((p, i) => [p[0], p[1], 'god stone ' + i]));
    for (const [n, L] of [['seat', SEATS], ['pool', POOLS]]) for (const p of L) M.marks.push([p[0], p[1], n]); for (const p of [...TOMBS, ...CANDLES]) M.marks.push([p[0], p[1] + 45, 'wall spot']);
  }

  /* ---------------------------------------------------------------- the floor's height */
  let hf = null, mm = null;
  function heights() {
    if (hf) return hf; const M = MM;
    const g = new Map(), rr = (x, y, s) => { const k = x + ',' + y + ',' + s; if (!g.has(k)) { const q = Math.sin(x * 127.1 + y * 311.7 + s * 74.7 + M.seed % 977) * 43758.5453; g.set(k, q - Math.floor(q)); } return g.get(k); };
    const vn = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), a = sm(x - i), b = sm(y - j); return (rr(i, j, s) * (1 - a) + rr(i + 1, j, s) * a) * (1 - b) + (rr(i, j + 1, s) * (1 - a) + rr(i + 1, j + 1, s) * a) * b; };
    const F = new Float32Array(NX * NY); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = i * CELL, y = j * CELL; F[j * NX + i] = .38 + (vn(x / 520, y / 520, 1) - .5) * .95 + (vn(x / 190, y / 190, 2) - .5) * .3; }
    const each = (x0, y0, x1, y1, e, f) => { for (let j = Math.max(0, Math.floor((y0 - e) / CELL)); j <= Math.min(NY - 1, Math.ceil((y1 + e) / CELL)); j++) for (let i = Math.max(0, Math.floor((x0 - e) / CELL)); i <= Math.min(NX - 1, Math.ceil((x1 + e) / CELL)); i++) { const k = j * NX + i; F[k] = f(i * CELL, j * CELL, F[k]); } };
    const up = (x, y, r, f, v) => each(x, y, x, y, r + f, (X, Y, h) => Math.max(h, v * (1 - sm((hyp(X - x, Y - y) - r) / f)))), dig = (x, y, r, f, v) => each(x, y, x, y, r + f, (X, Y, h) => { const k = 1 - sm((hyp(X - x, Y - y) - r) / f); return h * (1 - k) + v * k; });
    /* a dry way down the middle of every path; the sides are left to the water */
    for (const L of M.links) for (let n = 1; n < L.pts.length; n++) { const [ax, ay] = L.pts[n - 1], [bx, by] = L.pts[n], dx = bx - ax, dy = by - ay, q = dx * dx + dy * dy || 1, r = L.w * .42, f = L.w * .8; each(Math.min(ax, bx), Math.min(ay, by), Math.max(ax, bx), Math.max(ay, by), r + f, (X, Y, h) => { const t = clamp(((X - ax) * dx + (Y - ay) * dy) / q, 0, 1); return Math.max(h, .9 * (1 - sm((hyp(ax + dx * t - X, ay + dy * t - Y) - r) / f))); }); }
    for (const q of ROOMS) if (q.t === 'pit' || q.t === 'cloister') { const r = Math.min(q.w, q.h); up(q.x, q.y, r * .8, 120, .78); dig(q.x, q.y, r * (q.t === 'pit' ? .3 : .26), r * .34, q.t === 'pit' ? .17 : .3); }
    ALT.forEach((a, n) => up(a[0], a[1], n ? 150 : 270, 140, 1));
    for (const c of CHEST) up(c[0], c[1], 60, 90, .8);
    for (const b of BELLS) up(b[0], b[1], 90, 100, .74);
    for (const l of LAIR) up(l[0], l[1], 130, 170, .66);
    for (const a of [STONE, WALL, WHEEL, FONT, [HB[1][0], HB[1][1]]]) up(a[0], a[1], 90, 100, .86);
    if (TRIO) up(TRIO.x, TRIO.y, 150, 110, .9);
    dig(LANTERN[0], LANTERN[1], 90, 170, .2);
    /* inside the walls there is no water, but it laps right up to them */
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; F[k] = M.clear(i * CELL, j * CELL) < -20 ? 1 : clamp(F[k], .03, 1); }
    return hf = F;
  }
  function h01(x, y) {
    const f = heights(), a = clamp(x / CELL, 0, NX - 1.001), b = clamp(y / CELL, 0, NY - 1.001), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * NX + i;
    return (f[k] * (1 - u) + f[k + 1] * u) * (1 - v) + (f[k + NX] * (1 - u) + f[k + NX + 1] * u) * v;
  }
  const CANDR = 150, LOW = .12, HIGH = .62;
  /* a Wick pushes the water back; the less wax it has left, the closer the water comes */
  const dryR = l => 60 + .75 * clamp(l.fav || 0, 0, 100), under = (S, x, y) => S.zs.lv !== undefined && S.zs.lv > h01(x, y);
  function wet(S, x, y) {
    const z = S.zs; if (z.lv === undefined) return false;
    for (const p of z.pud) if (hyp(x - p.x, y - p.y) < p.r) return p.g === undefined;                 // spilled water, or a Wick's warm wax
    if (z.lv <= h01(x, y)) return false;
    for (const l of S.lamps) if (hyp(x - l.x, y - l.y) < dryR(l)) return false;
    for (const c of z.lit) if (hyp(x - c[0], y - c[1]) < CANDR) return false;
    return true;
  }

  /* ---------------------------------------------------------------- bells */
  const VOICE = ['first voice', 'second voice', 'third voice', 'fourth voice', 'last voice'];
  /* the hymn shows its own way: a line of small lights along the floor to the bell that comes next */
  function lead(G, x, y) {
    const z = G.S.zs, F0 = G.S.flags, B = BELLS[F0.hymnN || 0]; z.trail = []; if (F0.hymn2 || !B) return;
    const M = G.M, tx = B[0], ty = B[1] + 85, F = M.flow(tx, ty, 900); [x, y] = M.snap(x, y, 18);
    for (let i = 0; i < 500 && hyp(x - tx, y - ty) > 60 && z.trail.length < 260; i++) { const n = M.next(F, x, y, 14); if (!n) break; const d = hyp(n[0] - x, n[1] - y); if (d < 4) break; for (let q = 0; q < d; q += 62) z.trail.push([x + (n[0] - x) * q / d, y + (n[1] - y) * q / d, z.trail.length]);[x, y] = n; }
  }
  function ringBell(G, i, hand) {
    const S = G.S, z = S.zs, b = z.bells[i], B = BELLS[i], F = S.flags;
    if (b.cd > 0) { if (hand) G.say('It is still humming. Give it a moment.', 2); return; }
    b.cd = 15; b.hits = 0; b.swing = 1;
    G.snd(B[3], 2.4, 'sine', .1, B[3] * .985); G.snd(B[3] * 2.76, 1.2, 'sine', .035, B[3] * 2.7); G.snd(B[3] / 2, 2.8, 'triangle', .06, B[3] * .49); G.shake(.25); G.buzz(260, .6, .4);
    z.waves.push({ x: B[0], y: B[1], r: 20, R: REACH, v: 620, kind: 'bell', done: new Set() }); G.fx(B[0], B[1], '#e0c070', 14, 200);
    if (F.hymn2) return;
    /* the hymn: all five, smallest voice first. A bell out of turn breaks nothing, it only points the way */
    const n = F.hymnN || 0; if (i < n) { lead(G, B[0], B[1] + 85); return; }
    if (i > n) { G.word(B[0], B[1] - 60, 'not yet', '#a9b8b0'); G.say(n ? 'The hymn is waiting for a smaller bell than this one. Lights on the floor show the way.' : 'A deep voice, out of turn. The hymn begins with the smallest bell. Lights on the floor show the way.', 5); lead(G, B[0], B[1] + 85); return; }
    F.hymnN = n + 1; G.word(B[0], B[1] - 60, VOICE[i], '#ffe2a0'); if (n === 4) return hymn(G);
    const C = BELLS[n + 1]; G.snd(C[3], 3.4, 'sine', .035, C[3]); lead(G, B[0], B[1] + 85);
    G.say(n ? 'Far off, a larger bell answers. ' + ['', 'Three', 'Two', 'One'][n] + ' left to ring.' : 'The smallest bell. Somewhere under the water, someone breathes in. Far off, a larger bell answers. Follow the lights.', 5);
  }
  function hymn(G) {
    const S = G.S, z = S.zs, p = S.p; S.flags.hymn2 = 1; z.trail = []; G.shake(.6);
    G.say('All five, in order. The drowned choir remembers the tune, and who it was for. They will sing for you now.', 8);
    BELLS.forEach((b, i) => { z.bells[i].swing = 1.4; z.waves.push({ x: b[0], y: b[1], r: 20, R: REACH * 1.6, v: 420, kind: 'bell', done: new Set() }); });
    for (const f of [294, 440, 523, 659, 784]) G.snd(f, 4, 'sine', .05, f);
    for (let g = 0; g < 3; g++) G.drop(p.x, p.y, g, 12); G.heal(40); S.flare = 100;
  }


  /* ---------------------------------------------------------------- the choir breathes together */
  const singer = (S, e) => e.k === 'chorister' && !e.gone && !(e.broken > 0) && !(e.stun > S.t) && !(e.roam && !e.agro);
  function breathe(G) {
    const S = G.S, z = S.zs, p = S.p, good = !!S.flags.hymn2, left = S.en.filter(e => singer(S, e) && (good || e.born > .9)); let any = false;
    while (left.length) {
      const c = [left.shift()];
      for (let k = 0; k < c.length; k++) for (let i = left.length - 1; i >= 0; i--) if (hyp(left[i].x - c[k].x, left[i].y - c[k].y) < 190) c.push(left.splice(i, 1)[0]);
      const x = c.reduce((a, e) => a + e.x, 0) / c.length, y = c.reduce((a, e) => a + e.y, 0) / c.length, n = Math.min(c.length, 7), R = 95 + 32 * n;
      if (hyp(x - p.x, y - p.y) > R + 220) continue; any = true;
      for (const e of c) e.sing = 1.15;
      [392, 466, 587, 698, 784].slice(0, Math.min(5, n)).forEach((f, i) => G.snd(f / (good ? 1 : 2), 1.5, 'sine', .022, f / (good ? 1 : 2) * (1 + .01 * i)));
      G.area({ x, y, r: R, t: 1.1, dmg: 0, quiet: 1, c: good ? '#ffd890' : '#ff6a4a', ...(good ? { mine: 1 } : {}), then: () => {
        const m = c.filter(e => singer(S, e)).length; if (!m) { G.word(x, y, 'silenced', '#a9e2ff'); return; }
        const q = Math.min(m, 7); z.waves.push({ x, y, r: 8, R: 95 + 32 * q, v: 250, kind: good ? 'good' : 'song', dmg: (5.5 + 1.6 * q) * (1 + G.lv() * .03), n: q, done: new Set() });
        G.snd(good ? 587 : 196, .9, 'sine', .06, good ? 784 : 147); if (q >= 4 && !good) G.word(x, y - 20, q + ' in unison', '#7fe8dc');
      } });
    }
    return any;
  }
  /* a chorister Wick: it draws breath, and its ring strikes everyone it passes. Every other Wick close by joins in */
  const mayHit = (S, w, e) => !e.gone && !(e.safe > 0) && !(e.broken > 0 && (w.g !== 0 || e.k === 'boss' || e.broken > 2.4)) && !(e.roam && !e.agro && hyp(e.x - S.p.x, e.y - S.p.y) > 230);
  const ringHit = (G, w, e, d) => { const q = G.wickHit(w, e, d); if (e.k !== 'boss') e.slow = G.S.t + 1.4; if (e.k === 'chorister') { e.sing = 0; e.stun = Math.max(e.stun || 0, G.S.t + .7); } if (w.g === 0) e.burnT = Math.max(e.burnT || 0, G.S.t + 1.5); if (q > 0) G.hurtEnemy(e, q, 'lamp'); };
  function wickSong(G, w) {
    const S = G.S, z = S.zs, n = Math.min(4, S.lamps.filter(l => hyp(l.x - w.x, l.y - w.y) < 200).length), d = (w.sd || 12) * (1 + .15 * (n - 1)), R0 = 120 + 26 * n, f = [392, 466, 587][w.g];
    G.snd(f, 1.1, 'sine', .05, f * 1.01); if (n > 1) G.snd(f * 1.5, 1, 'sine', .03, f * 1.5); if (n > 2 && !(z.unT > S.t && z.unT < S.t + 9)) { z.unT = S.t + 9; G.word(w.x, w.y - 40, n + ' in unison', G.GODS[w.g].c); }
    if (z.waves) z.waves.push({ x: w.x, y: w.y, r: 8, R: R0, v: 330, kind: 'wick', g: w.g, w, d, done: new Set() });
    else { G.ring(w.x, w.y, R0, G.GODS[w.g].c); for (const e of [...S.en]) if (mayHit(S, w, e) && hyp(e.x - w.x, e.y - w.y) < R0 + e.r) { ringHit(G, w, e, d); if (G.mode !== 'play') return; } }
  }
  LTZ.kind('chorister', {
    wick: { hint: 'Its song is yours now. Each Wick that stands close to it makes the ring wider and stronger.', flame: 1.75, dmg: 14, cd: 2.5, range: 62,
      start(G, w) { w.sing = 0; w.sd = 0; },
      atk(G, w, e, d) { w.sing = .7; w.sd = d; G.fx(w.x, w.y, G.GODS[w.g].c, 6, 60); },
      step(G, w, dt) { if (!(w.sing > 0)) return; w.sing -= dt; if (w.sing <= 0) { w.sing = 0; wickSong(G, w); } return true; } },
    name: 'Drowned Chorister', hp: 40, sp: 66, dmg: 7, r: 15, em: 6, model: 'z2chorister', h: 1.75, walk: 1.5, near: 22,
    ai(G, e, dt, o) {
      const S = G.S, p = S.p, d = hyp(p.x - e.x, p.y - e.y); e.sing = Math.max(0, (e.sing || 0) - dt);
      if (wet(S, e.x, e.y)) o.sp *= 1.45;                                                    // the water is theirs
      if (S.flags.hymn2) {                                                                    // friends: they walk with you, bite no one, and nothing can hurt them
        e.born = Math.min(e.born, .46); e.safe = .3; e.agro = 1; e.burnT = 0; e.pn = e.pn ?? Math.random() * TAU;
        if (e.way) { o.sp *= 2; return; }                                                     // walls between you: they come around
        o.tx = p.x + Math.cos(e.pn) * 150; o.ty = p.y + Math.sin(e.pn) * 120; if (G.clear(o.tx, o.ty) < 24) { o.tx = p.x; o.ty = p.y; }
        if (d < 62) { o.tx = e.x + (e.x - p.x) * 3; o.ty = e.y + (e.y - p.y) * 3; o.sp = Math.max(o.sp, 230); } else if (hyp(o.tx - e.x, o.ty - e.y) < 26) o.sp = 0; else o.sp *= 1.6;
        return;
      }
      if (e.roam && !e.agro) return;
      if (e.sing > 0) { o.sp *= .15; return; }
      if (e.way) return;
      let b = null, bd = 430; for (const q of S.en) if (q !== e && q.k === 'chorister' && !q.gone && !(q.broken > 0)) { const f = hyp(q.x - e.x, q.y - e.y); if (f < bd) { bd = f; b = q; } }
      if (d < 120) o.sp *= d < 80 ? .55 : .12;
      else if (b && bd > 70) { o.tx = p.x * .62 + b.x * .38; o.ty = p.y * .62 + b.y * .38; }
      else if (d < 150) o.sp *= .3;
    },
    pose(v, e, o, w) {
      w.q = (w.q || 0) + ((e.sing > 0 ? 1 : 0) - (w.q || 0)) * Math.min(1, o.dt * 6); const B = w.R.bone;
      if (B.Head) { B.Head.rotation.x = .12 - w.q * .5; B.Head.rotation.z = Math.sin(o.t * 1.7 + e.ph) * .07 * (1 - w.q); }
      w.R.root.rotation.x = -w.q * .12; const s = w.sc || (w.sc = w.R.root.scale.x); w.R.root.scale.y = s * (1 + w.q * .07);
      if (w.gl) { if (e.wk && !w.gw) { w.gw = 1; w.gl.material = LTZ.api && w.G3 ? w.G3.haloMat(LTZ.api.GODS[e.g].c, .8) : w.gl.material; } w.gl.visible = w.q > .05; w.gl.scale.setScalar((.5 + w.q * (1.2 + .15 * Math.sin(o.t * 23 + e.ph))) / s); }
    },
    look(G3, v) { const w = v.u, B = w.R && w.R.bone.Head; if (!B) return; const g = G3.sprite('#58e8d8', 1, .8); g.position.set(0, .2, .16); g.visible = false; B.add(g); w.gl = g; w.G3 = G3; }
  });

  /* ---------------------------------------------------------------- the Font-Bearer */
  function spill(G, e, word) {
    if (!e.full) return; e.full = 0; e.fill = 0; e.pr = 0; G.S.zs.pud?.push({ x: e.x, y: e.y, r: 62, t: 7, T: 7 });
    G.fx(e.x, e.y, '#6fd8d8', 26, 240); G.snd(260, .5, 'triangle', .06, 70); if (word) G.word(e.x, e.y - 60, word, '#8ff0e4');
  }
  function pour(G, e) {
    const S = G.S; if (e.gone || e.broken > 0) return; e.full = 0; e.fill = 0; e.rest = 1.3; e.cd = 2.2; G.snd(320, .8, 'sawtooth', .05, 60); G.shake(.2);
    S.zs.floods?.push({ x: e.x, y: e.y, a: e.pa, s: 20, L: e.pl || 430, w: 46, v: 520, n: 0, dmg: 15 * (1 + G.lv() * .03) });
  }
  /* a Font-Bearer Wick: its font is full of melted wax. It pours a wave that carries enemies off, and the warm pools mend your other Wicks */
  function pourWax(G, w) {
    const S = G.S, z = S.zs; w.full = 0; w.fill = 0; w.rest = .9; G.snd(300, .7, 'sawtooth', .04, 80); G.shake(.12);
    const f = { x: w.x, y: w.y, a: w.pa || 0, s: 20, L: w.pl || 330, w: 50, v: 520, n: 0, g: w.g, by: w, d: w.sd || 30, hit: new Set() };
    if (z.floods) z.floods.push(f); else for (const e of [...S.en]) if (mayHit(S, w, e) && G.inShape({ line: [f.x, f.y, f.a, f.L, f.w] }, e, e.r)) { const q = G.wickHit(w, e, f.d); if (q > 0) G.hurtEnemy(e, q, 'lamp'); if (G.mode !== 'play') return; }
  }
  LTZ.kind('fontbearer', {
    wick: { hint: 'It pours hot wax now. The wave carries enemies off, and the pools it leaves mend your other Wicks. Black water fills it sooner.', flame: 2.75, style: 'guard', dmg: 34, cd: .4, range: 185,
      start(G, w) { w.full = 1; w.fill = 0; w.pr = 0; w.rest = 0; },
      atk(G, w, e, d) {
        if (w.full === 0 || w.pr > 0) return; w.pr = .8; w.sd = d; w.pa = Math.atan2(e.y - w.y, e.x - w.x); w.pl = Math.max(80, G.reach(w.x, w.y, w.pa, 340)); G.snd(150, .8, 'sine', .04, 100);
        G.area({ shape: { line: [w.x, w.y, w.pa, w.pl, 50] }, t: .8, dmg: 0, quiet: 1, mine: 1, c: '#ffe2a0' });
      },
      step(G, w, dt) {
        if (w.pr > 0) { w.pr -= dt; w.fa = w.pa; if (w.pr <= 0) pourWax(G, w); return true; }
        if (w.rest > 0) { w.rest -= dt; return true; }
        if (w.full === 0) { w.fill = (w.fill || 0) + dt * (under(G.S, w.x, w.y) ? 1.8 : 1); if (w.fill > 2.4) { w.full = 1; G.word(w.x, w.y - 60, 'full', G.GODS[w.g].c); } }
      } },
    name: 'Font-Bearer', hp: 250, sp: 44, dmg: 17, r: 27, em: 16, model: 'z2font', h: 2.75, walk: .95, near: 14, elite: 'Font-Bearer', sz: 1,
    hint: 'A Font-Bearer. While its font is full it shrugs off most blows. Let it pour, or ring a bell, and strike while the font is dry. Standing water fills it again.',
    ai(G, e, dt) {
      const S = G.S, p = S.p, o = arguments[3]; if (e.full === undefined) e.full = 1;
      if (e.pr > 0) { e.pr -= dt; if (e.pr <= 0) pour(G, e); return true; }
      e.rest = Math.max(0, (e.rest || 0) - dt); if (e.rest > 0) return true;
      if (!e.full) { e.fill = (e.fill || 0) + dt * (wet(S, e.x, e.y) ? 1 : .32); o.sp *= .8; if (e.fill > 2.6) { e.full = 1; e.cd = Math.max(e.cd, 1.2); G.word(e.x, e.y - 60, 'full', '#8ff0e4'); G.snd(180, .5, 'sine', .05, 320); } }
      if (e.full && e.cd <= 0 && e.born > 1.2 && hyp(p.x - e.x, p.y - e.y) < 350 && G.sees(e, p, 8)) {
        e.cd = 3; e.pr = 1.05; e.pa = Math.atan2(p.y - e.y, p.x - e.x); e.pl = Math.max(80, G.reach(e.x, e.y, e.pa, 430)); G.snd(140, 1, 'sine', .05, 90);
        G.area({ shape: { line: [e.x, e.y, e.pa, e.pl, 46] }, t: 1.05, dmg: 0, quiet: 1 }); return true;
      }
    },
    hurt(G, e, d) { return e.full && !(e.broken > 0) ? d * .35 : d * 1.2; },
    die(G, e) { spill(G, e); },
    pose(v, e, o, w) {
      const B = w.R.bone, wind = e.pr > 0 ? 1 - e.pr / 1.05 : 0, tgt = e.pr > 0 ? -.28 * Math.sin(Math.min(1, wind * 1.25) * Math.PI / 2) : e.rest > .5 ? .85 : 0;
      w.b = (w.b || 0) + (tgt - (w.b || 0)) * Math.min(1, o.dt * (tgt > .5 ? 16 : 5)); if (B.Bow) B.Bow.rotation.x = w.b;
      w.f = (w.f ?? 1) + ((e.full === 0 ? 0 : 1) - (w.f ?? 1)) * Math.min(1, o.dt * 5); if (w.dry) w.dry.visible = w.f < .6;
      if (w.gl) { w.gl.visible = w.f > .1; w.gl.scale.setScalar(w.f * 2.4 / w.R.root.scale.x); }
    },
    look(G3, v) {
      const w = v.u, B = w.R && w.R.bone.Font; if (!B) return; const T = G3.T, m = new T.Mesh(new T.CircleGeometry(.66, 24), G3.basic('#1c2a2b'));
      m.rotation.x = -Math.PI / 2; m.position.set(0, .478, -.02); m.visible = false; B.add(m); w.dry = m;
      const q = new T.Mesh(new T.CircleGeometry(.4, 20), G3.basic('#0e1819')), q2 = new T.Mesh(new T.CircleGeometry(.13, 12), G3.basic('#2f8f8c')); q.position.set(.03, -.05, .004); q2.position.set(.06, -.1, .008); m.add(q, q2);                 // the empty bowl, a last puddle in it
      const g = G3.sprite('#3fc8c4', 1, .3); g.position.set(0, .55, -.02); B.add(g); w.gl = g;
    }
  });

  /* ---------------------------------------------------------------- small places */
  /* the practice room: the songbook plays four notes on three hand bells, and wants them back */
  const HNOTE = [330, 440, 587], HNAME = ['low', 'middle', 'high'];
  function hand(G, i) { const z = G.S.zs; z.hb[i] = 1; G.snd(HNOTE[i], 1.4, 'sine', .09, HNOTE[i]); G.snd(HNOTE[i] * 2.76, .7, 'sine', .025, HNOTE[i] * 2.7); G.word(HB[i][0], HB[i][1] - 50, HNAME[i], '#ffe2a0'); }
  function songbook(G) {
    const S = G.S, z = S.zs; if (S.flags.school2) return G.say('The page is blank now. They have it by heart.', 3); if (z.sim?.show >= 0) return;
    if (!z.sim) { const q = [G.rnd(0, 3) | 0]; while (q.length < 4) { const n = G.rnd(0, 3) | 0; if (n !== q[q.length - 1] || q.length === 2) q.push(n); } z.sim = { q, k: 0, show: 0, t: .9 }; } else Object.assign(z.sim, { k: 0, show: 0, t: .7 });
    G.say('Four notes, in a small round hand. Listen, then ring them back.', 4);
  }
  function handBell(G, i) {
    const S = G.S, m = S.zs.sim; if (m?.show >= 0) return; hand(G, i); if (S.flags.school2 || !m) { if (!S.flags.school2) G.say('It rings clean. The songbook on the stand is open.', 3); return; }
    if (m.q[m.k] !== i) { m.k = 0; m.show = 0; m.t = 1.5; G.say('Not that one. The book turns back a page.', 3); return; }
    if (++m.k < 4) return; S.flags.school2 = 1; S.zs.sim = null; G.say('Under the floor, a class of small voices sings it back to you, a little too fast.', 6);
    G.heal(40); for (let g = 0; g < 3; g++) G.drop(LECT[0], LECT[1] + 60, g, 6); G.ring(LECT[0], LECT[1], 220, '#ffd890'); for (const f of HNOTE) G.snd(f * 2, 2.4, 'sine', .04, f * 2);
  }
  /* the font house: what was offered here is watched */
  function offering(G) {
    const S = G.S; if (S.zs.guard) return G.say('Not while they are still singing.', 2);
    G.ask('A font, dry for once', 'Coins and lamp glass are heaped in the bowl. The water around the pillars has gone very still.', [
      { b: 'Take the offering', t: 'Whoever keeps this font will come for it.', fn(G) {
        const S = G.S, L = []; G.snd(110, 1.6, 'sine', .08, 70); G.shake(.35); const kinds = ['fontbearer', ...Array(S.flags.hymn2 ? 0 : 3).fill('chorister'), ...Array(S.flags.hymn2 ? 3 : 0).fill('shade')];
        kinds.forEach((k, i) => { const a = -Math.PI / 2 + i * TAU / kinds.length, [x, y] = G.snap(FONT[0] + Math.cos(a) * 150, FONT[1] + Math.sin(a) * 150, 30), e = G.spawn(k, { x, y }); if (e) { L.push(e); G.fx(e.x, e.y, '#6fd8d8', 14, 160); } });
        S.zs.guard = L; G.say('The keepers of the font rise out of the floor.', 4);
      } },
      { b: 'Leave it', t: 'It was not left for you.' }]);
  }
  function guard(G) {
    const S = G.S, z = S.zs; if (z.guard.some(e => !e.gone && !S.en.includes(e))) { z.guard = null; return; }       // the night turned over: the offering waits again
    if (z.guard.some(e => !e.gone)) return; z.guard = null; S.flags.font2 = 1; G.unspot('font2');
    for (let g = 0; g < 3; g++) G.drop(FONT[0], FONT[1] + 85, g, 11); G.heal(50); G.ring(FONT[0], FONT[1], 200, '#ffd28a'); G.snd(523, 1.2, 'sine', .07, 784); G.say('Nobody is left to mind. The offering is yours.', 5);
  }
  function wheel(G) {
    const z = G.S.zs; if (z.wcd > 0) return G.say('The chain is still winding itself back. Give it a little while.', 3);
    z.drain = 40; z.wcd = 75; G.snd(60, 2.6, 'sawtooth', .05, 38); G.snd(180, 1.8, 'triangle', .05, 60); G.shake(.4); G.fx(WHEEL[0], WHEEL[1], '#6fd8d8', 24, 200); G.say('Deep in the wall a gate grinds open. The water runs out of the whole cathedral, for a while.', 6);
  }
  const PEW = ['A folded coat is on the pew beside you, saving a place. You sit until your ember stops shaking.', 'Someone cut a mark in the wood for every service. The last row was never finished.', 'A name is scratched under the seat, where only a child would ever look.', 'A hymn book, swollen shut. It is still warm from somebody\'s hands.'];
  const TOMB = ['"Buried under the floor, so the hymn would come up through them." There are more names than stones.', '"Here lies the second voice. Leave room for the first." The slab beside it is blank.', '"We did not drown. We held the note." The letters are cut from below.', 'One slab has no name, only a small lamp, carved with great care.'];
  const dryAt = (S, a) => S.zs.lv < .22 || !wet(S, a[0], a[1]);

  /* the three stones: a Wick of each god has to stand on its own stone for a moment. Whoever kneels there can always be kindled */
  const HEARD = ['Vael\'s stone hums. Something under the floor sings one hard, high note back.', 'Ysme\'s stone hums. The water in the walls goes quiet to listen.', 'Korr\'s stone hums, so low that you feel it in your teeth.'];
  function kneeler(G) {
    const S = G.S, z = S.zs; if (z.kn > 0) return G.say('Only wet stone. It will come back to kneel here in a little while.', 3);
    const e = G.spawn('chorister', { x: TRIO.k[0], y: TRIO.k[1] }); if (!e) return;
    Object.assign(e, { x: TRIO.k[0], y: TRIO.k[1], bx: TRIO.k[0], by: TRIO.k[1], roam: 1, home: { x: TRIO.k[0], y: TRIO.k[1] }, broken: 12, born: 1, safe: 11, hp: Math.max(1, e.max * .2) }); z.kn = 26;
    G.snd(294, 1.4, 'sine', .05, 330); G.fx(e.x, e.y, '#6fd8d8', 12, 90); G.say('It lifts its head, and waits. Put a flame in it.', 5);
  }
  function trio(G, dt) {
    const S = G.S, z = S.zs, F = S.flags, p = S.p; z.kn = Math.max(0, (z.kn || 0) - dt); if (!TRIO || F.trio2 === 7) return; const d = hyp(p.x - TRIO.x, p.y - TRIO.y); if (d > 420) return;
    if (d < 260 && !S.seen.trio2) { S.seen.trio2 = 1; G.say('Three stones in the floor, worn hollow by feet: red, blue and gold. Bring each one a Wick of its own god.', 7); }
    for (let g = 0; g < 3; g++) {
      if ((F.trio2 || 0) >> g & 1) continue; const s = TRIO.s[g]; let b = null, bd = 185; for (const l of S.lamps) if (l.g === g && !l.tg && !(l.zz > 0)) { const q = hyp(l.x - s[0], l.y - s[1]); if (q < bd) { bd = q; b = l; } }
      if (!b) { z.st[g] = 0; continue; }
      const k = Math.min(1, 170 * dt / (hyp(b.qx - s[0], b.qy - s[1]) || 1)); b.x = b.qx + (s[0] - b.qx) * k; b.y = b.qy + (s[1] - b.qy) * k; b.fa = Math.PI / 2;
      if (hyp(b.x - s[0], b.y - s[1]) > 10) continue; z.st[g] += dt; if (z.st[g] < 1.5) continue;
      F.trio2 = (F.trio2 || 0) | 1 << g; const c = G.GODS[g].c, f = [587, 440, 294][g]; G.favor(b, 25, 'heard'); G.ring(s[0], s[1], 150, c); G.fx(s[0], s[1], c, 26, 170); G.snd(f, 2.6, 'sine', .08, f); G.drop(s[0], s[1] + 40, g, 8);
      if (F.trio2 !== 7) { G.say(HEARD[g] + (F.trio2 & F.trio2 - 1 ? ' One stone left.' : ' Two stones left.'), 6); continue; }
      G.unspot('kneel2'); for (const q of [294, 440, 587]) G.snd(q, 4, 'sine', .05, q); G.shake(.3); G.heal(40); G.shard({ x: TRIO.x, y: TRIO.y }); G.say('Three voices. Then a fourth, thin and far down, that nobody asked for. It leaves you a piece of a lantern.', 8);
    }
  }

  /* ---------------------------------------------------------------- what the bosses do to your Wicks */
  const dist = (a, b) => hyp(a.x - b.x, a.y - b.y), HUSH = 330, KEYR = 250;
  const his = S => S.en.find(e => e.k === 'boss' && !e.gone && /Bellringer/.test(e.b?.n || ''));
  function hisBell(G) {
    const S = G.S, z = S.zs, e = his(S); if (S.done['L' + Zi + '-0']) { if (!(z.tcd > 0)) { z.tcd = 6; z.tsw = 1; G.snd(147, 3, 'sine', .08, 145); G.say('It rings once, for nobody. The rope hangs loose.', 4); } return; }
    if (!e || e.broken > 0) return G.say('The rope is pulled tight from the other end. It will not move for you.', 3); if (z.tcd > 0) return G.say('His bell is still humming.', 2);
    z.tcd = 13; z.tsw = 1; G.snd(147, 3, 'sine', .1, 145); G.snd(406, 1.4, 'sine', .04, 400); G.shake(.3); z.waves.push({ x: TOLL[0], y: TOLL[1], r: 20, R: 620, v: 700, kind: 'wake', done: new Set() });
    for (const l of S.lamps) if (l.zz > 0) { l.zz = 0; G.word(l.x, l.y - 30, 'awake', G.GODS[l.g].c); } e.atk = null; e.ch = 0; e.stun = S.t + 1.6; G.word(e.x, e.y - 90, 'he lost count', '#e0c070');
  }
  const BOSS = {
    /* the Bellringer: his toll puts Wicks to sleep. What their god loves wakes them, and so does his own bell */
    ringer: { hush: 0, moves: [{ id: 'toll', min: 0, max: 620, wind: 1.5, cd: [3.5, 5], w: 2, anim: 'Slam', if: (G, e) => e.hushT === undefined || G.S.t > e.hushT ? G.S.lamps.some(l => !(l.zz > 0) && dist(l, e) < HUSH) : false, tele: e => [{ circle: [e.x, e.y, HUSH] }],
      run(G, e) {
        const S = G.S; e.hushT = S.t + 8; S.zs.waves?.push({ x: e.x, y: e.y, r: 20, R: HUSH, v: 640, kind: 'wake', done: new Set() }); G.snd(147, 3, 'sine', .11, 144); G.snd(405, 1.4, 'sine', .04, 396); G.shake(.4); let n = 0;
        for (const l of [...S.lamps]) if (dist(l, e) < HUSH) { n++; l.zz = 5; G.favor(l, -10, 'asleep'); } if (n && !S.seen.toll2) { S.seen.toll2 = 1; G.say('His bell puts your Wicks to sleep. Give one light, or please its god, and it wakes. His own bell hangs behind him: ring it, and he loses count.', 8); }
      } }] },
    /* the Hollow Organist: his pipes are tuned to one god at a time */
    organ: { moves: [{ id: 'chord', min: 0, max: 330, wind: 1.2, cd: [3.5, 5], w: 1.3, anim: 'Cast', tele: e => [{ circle: [e.x, e.y, 215] }],
      run(G, e) {
        const S = G.S; G.ring(e.x, e.y, 215, G.GODS[e.key || 0].c); for (const f of [98, 147, 196]) G.snd(f, 1.6, 'sawtooth', .025, f * .98); G.shake(.3);
        for (const l of [...S.lamps]) if (l.g !== e.key && dist(l, e) < 215) G.favor(l, -14, 'out of tune'); if (dist(S.p, e) < 215 + S.p.r * .5) G.hurt(15 * (1 + G.lv() * .05));
      } }],
      tick(G, e, dt) {
        const S = G.S; if (e.key === undefined) { e.key = G.rnd(0, 3) | 0; e.kt = 15; } e.kt -= dt; if (e.kt <= 0) { e.kt = 15; e.key = (e.key + 1 + (Math.random() * 2 | 0)) % 3; e.kw = 0; }
        const on = S.lamps.some(l => l.g === e.key && !(l.zz > 0) && dist(l, e) < KEYR); if (!e.kw) { e.kw = 1; const c = G.GODS[e.key]; G.word(e.x, e.y - 100, 'tuned to ' + c.n, c.c); G.snd([392, 294, 196][e.key], 1.6, 'triangle', .05); if (!S.seen.key2) { S.seen.key2 = 1; G.say('The pipes are tuned to ' + c.n + '. Keep a Wick of that god close to him: he plays no more bolts, and every blow goes deeper. The tuning changes.', 8); } }
        if (on && !e.on) { G.word(e.x, e.y - 80, 'in tune', G.GODS[e.key].c); G.snd(587, 1, 'sine', .05, 587); } e.on = on; e.b.ring = on ? 0 : 6;
      },
      hurt: (G, e, d) => e.on && !(e.broken > 0) ? d * 1.35 : d },
    /* the Drowned Cantor calls the light home. A Wick snuffed at his mouth chokes him */
    cantor: { moves: [{ id: 'call', min: 0, max: 700, wind: 1.1, cd: [4, 6], w: 2.4, anim: 'Cast', dur: 2.6, if: (G, e) => G.S.lamps.some(l => dist(l, e) < 620) && !(G.S.t < e.callT), tele: e => [{ circle: [e.x, e.y, e.r + 95] }],
      run(G, e) { const S = G.S; e.callT = S.t + 9; G.snd(294, 2.6, 'sine', .08, 392); G.snd(441, 2.6, 'sine', .04, 588); G.word(e.x, e.y - 100, 'come home', '#7fe8dc'); if (!S.seen.call2) { S.seen.call2 = 1; G.say('The Cantor calls the light home, and your Wicks go to him. Snuff one while it stands at his mouth, and he chokes on it.', 8); } },
      chan(G, e, dt) {
        const S = G.S; e.bite = (e.bite ?? .5) - dt; const b = e.bite <= 0; if (b) e.bite = .45;
        for (const l of [...S.lamps]) { const d = dist(l, e); if (d > 620) continue; l.pull = S.t + .08; l.to = e; if (b && d < e.r + 60) G.hurtWick(l, 8, l.sung === e.callT ? '' : 'sung out'), l.sung = e.callT; }
      } }] }
  };
  LTZ.on('wickEnd', (G, l, how, quiet) => {
    if (G.S.zone !== Zi || how === 'eaten' || how === 'gift' || quiet) return; const S = G.S, e = S.en.find(e => e.k === 'boss' && !e.gone && !(e.broken > 0) && e.chn?.m.id === 'call'); if (!e || dist(l, e) > e.r + 125) return;
    e.chn = null; e.stun = S.t + 2.6; G.word(e.x, e.y - 100, 'it chokes on the light', '#ffe2a0'); G.fx(e.x, e.y, G.GODS[l.g].c, 40, 260); G.shake(.5); G.hurtEnemy(e, G.wickHit(l, e, 55 * (1 + G.lv() * .1)), 'lamp');
  });
  /* a sleeping Wick wakes when its god is pleased */
  LTZ.mod('favor', (G, v, l) => { if (v > 0 && l.zz > 0) { l.zz = 0; G.word(l.x, l.y - 30, 'awake', G.GODS[l.g].c); } return v; });
  /* black water cools them (not Ysme's, and not those who drowned in it), lit racks keep them warm, sleep saves wax */
  LTZ.mod('burn', (G, v, l) => { const S = G.S, z = S.zs; if (S.zone !== Zi || z.lv === undefined) return v; if (l.zz > 0) v *= .5; for (const c of z.lit) if (hyp(l.x - c[0], l.y - c[1]) < CANDR) return v * .6; return l.g !== 1 && l.k !== 'chorister' && under(S, l.x, l.y) ? v * 1.2 : v; });
  /* Wicks that something else is moving: asleep, called, or standing on a stone. Runs after they have moved themselves */
  function held(G, dt) {
    const S = G.S, p = S.p; for (const l of S.lamps) {
      if (l.qx === undefined || hyp(l.x - l.qx, l.y - l.qy) > 200) { l.qx = l.x; l.qy = l.y; }
      if (l.zz > 0) { l.zz -= dt; if (hyp(l.x - p.x, l.y - p.y) > 700) l.zz = 0; l.x = l.qx; l.y = l.qy; l.cd = Math.max(l.cd, .4); l.tg = null; l.sing = 0; l.pr = 0; }
      else if (l.pull > S.t && l.to?.chn && !l.to.gone && S.en.includes(l.to)) { const e = l.to, a = Math.atan2(e.y - l.qy, e.x - l.qx), d = hyp(e.x - l.qx, e.y - l.qy), m = Math.min(210 * dt, Math.max(0, d - e.r - l.r - 6)); l.x = l.qx + Math.cos(a) * m; l.y = l.qy + Math.sin(a) * m; l.fa = a; G.push(l); }
    }
  }

  /* ---------------------------------------------------------------- every frame */
  const FLOAT = { moth: 1, chorister: 1, fontbearer: 1, wick: 1, boss: 1 };
  function step(G, dt) {
    const S = G.S, z = S.zs, p = S.p; if (z.lv === undefined) return; z.f++;
    /* the tide: 80 seconds, low and high both hold a while. While the Cantor sings it runs twice as fast */
    const cantor = S.en.some(e => e.k === 'boss' && e.lair == null && !(e.broken > 0)); z.tt += dt * (cantor ? 2 : 1);
    z.drain = Math.max(0, z.drain - dt); z.wcd = Math.max(0, z.wcd - dt);
    const was = z.lv, to = z.drain > 0 ? LOW : LOW + (HIGH - LOW) * sm((.5 - .5 * Math.cos(z.tt / 80 * TAU) - .22) / .56); z.lv += clamp(to - z.lv, -.24 * dt, .24 * dt); const up = z.lv > was + 1e-6;
    if (up && !z.up) { G.snd(70, 2.5, 'sine', .05, 110); if (!S.seen.tide) { S.seen.tide = 1; G.say('The tide is coming in. Black water slows whoever wades in it. Your Wicks push it back, but it cools them, and they burn down faster there. Only Ysme likes it.', 8); } } z.up = up;
    p.wet = wet(S, p.x, p.y);
    if (z.f % 14 === 0) { if (p.wet && Math.abs(p.x - z.px) + Math.abs(p.y - z.py) > 6) z.rip.push({ x: p.x, y: p.y, t: 1 }); z.px = p.x; z.py = p.y; }
    for (const L of [z.rip, z.pud]) { for (const r of L) r.t -= dt; for (let i = L.length - 1; i >= 0; i--) if (L[i].t <= 0) L.splice(i, 1); }
    /* wading: whoever walks on the floor loses a quarter of each step. Also a nudge for anyone caught behind a pew */
    for (const e of S.en) {
      if (e.gone || Math.abs(e.x - p.x) > 1300 || Math.abs(e.y - p.y) > 1100) { e._x = undefined; continue; }
      if (e._x !== undefined && e.k !== 'boss') {
        const dx = e.x - e._x, dy = e.y - e._y, m = hyp(dx, dy);
        if (m < 22 && m > 0 && !FLOAT[e.k] && wet(S, e.x, e.y)) { e.x -= dx * .27; e.y -= dy * .27; if ((z.f + (e.ph * 9 | 0)) % 24 === 0) z.rip.push({ x: e.x, y: e.y, t: .8 }); }
        const still = e.sing > 0 || e.pr > 0 || e.rest > 0 || e.stun > S.t || e.broken > 0 || e.k === 'spit' || (e.roam && !e.agro) || e.way || (e.k === 'chorister' && (S.flags.hymn2 || hyp(p.x - e.x, p.y - e.y) < 200)) || hyp(p.x - e.x, p.y - e.y) < 60;
        e._m = (e._m || 0) * (1 - dt * 3) + m;                                               // settles at a third of its speed in px a second
        if (!still && e._m < 4 && e.born > 1) e._s = (e._s || 0) + dt; else e._s = 0;
        if (e._s > .4) { e._s = 0; e._g = .75; e._d = Math.random() < .5 ? 1 : -1; }
        if (e._g > 0) { e._g -= dt; const a = Math.atan2(p.y - e.y, p.x - e.x) + e._d * 1.75, v = Math.max(80, G.KINDS[e.k].sp * 1.3); e.x += Math.cos(a) * v * dt; e.y += Math.sin(a) * v * dt; G.push(e); }
      }
      e._x = e.x; e._y = e.y;
    }
    if (!S.seen.chorister && S.en.some(e => e.k === 'chorister' && hyp(e.x - p.x, e.y - p.y) < 420)) { S.seen.chorister = 1; G.say('Drowned Choristers. They draw breath together, and the more that stand close, the wider the ring. Thin them out, or dash through it.', 7); }
    z.bt -= dt; if (z.bt <= 0) z.bt = breathe(G) ? 4.6 : .6;
    /* friends with nobody left to sing over: they go */
    if (S.flags.hymn2 && S.phase === 'night' && !S.queue.length && !S.en.some(e => !e.roam && !e.gone && e.k !== 'chorister')) for (const e of S.en) if (e.k === 'chorister' && !(e.broken > 0)) { e.broken = .05; e.bx = e.x; e.by = e.y; }
    if (z.guard) guard(G);
    z.tcd = Math.max(0, (z.tcd || 0) - dt); held(G, dt); trio(G, dt); for (const l of S.lamps) { l.qx = l.x; l.qy = l.y; }
    if (z.sim?.show >= 0) { const m = z.sim; m.t -= dt; if (m.t <= 0) { if (m.show < 4) { hand(G, m.q[m.show++]); m.t = .75; } else { m.show = -1; if (hyp(p.x - LECT[0], p.y - LECT[1]) < 500) G.word(LECT[0], LECT[1] - 60, 'your turn', '#ffe2a0'); } } }
    BELLS.forEach((B, i) => {
      const b = z.bells[i]; b.cd -= dt; b.hold = Math.max(0, b.hold - dt); if (b.hold <= 0) b.hits = 0;
      if (!S.seen.bell2 && hyp(p.x - B[0], p.y - B[1]) < 250) { S.seen.bell2 = 1; G.say('A drowned bell. Strike it three times, or ring it by hand. Its voice stops whatever hunts you, and five of them share one hymn.', 6); }
      for (const s of S.shots) if (s.by === 'you' && s.t > 0 && hyp(s.x - B[0], s.y - B[1]) < B[2] * 9.5 + 14) {
        s.t = 0; b.swing = Math.max(b.swing, .25); G.fx(s.x, s.y, '#e0c070', 4, 90); if (b.cd > 0) continue;
        b.hits++; b.hold = 2.5; G.snd(B[3], .25, 'sine', .04, B[3]); if (b.hits >= 3) ringBell(G, i);
      }
    });
    /* rings that travel */
    for (const w of z.waves) {
      const r0 = w.r, pd = hyp(p.x - w.x, p.y - w.y); w.r += w.v * dt;
      if (w.kind === 'song') { if (!w.hitP && pd <= w.r + 8 && pd > r0 - 8 && w.r < w.R + 8 && G.sees(w, p, 2)) { w.hitP = 1; G.hurt(w.dmg); if (G.mode !== 'play') return; } continue; }
      if (w.kind === 'wake') continue;
      if (w.kind === 'wick') { for (const e of [...S.en]) { const d = hyp(e.x - w.x, e.y - w.y); if (w.done.has(e) || d > w.r + e.r || !mayHit(S, w, e)) continue; w.done.add(e); ringHit(G, w, e, w.d); if (G.mode !== 'play') return; } continue; }
      if (w.kind === 'good') for (const l of S.lamps) if (!w.done.has(l) && hyp(l.x - w.x, l.y - w.y) < w.r) { w.done.add(l); l.fav = Math.min(100, l.fav + 6); G.fx(l.x, l.y, G.GODS[l.g].c, 4, 60); }
      if (w.kind === 'good' && !w.hitP && pd < w.r) { w.hitP = 1; G.heal(Math.min(6, 1 + w.n)); }
      if (w.kind === 'bell') S.bolts = S.bolts.filter(b => { const d = hyp(b.x - w.x, b.y - w.y); if (d > w.r || d < r0 - 30) return true; G.fx(b.x, b.y, '#e0c070', 3, 60); return false; });
      for (const e of [...S.en]) {
        const d = hyp(e.x - w.x, e.y - w.y); if (e.gone || w.done.has(e) || d > w.r + e.r) continue; w.done.add(e); if (e.broken > 0) continue;
        if (w.kind === 'good') { if (e.k !== 'chorister' && e.k !== 'boss') { G.hurtEnemy(e, 9 + 3 * w.n); e.slow = S.t + 1.5; } continue; }
        if (e.k === 'chorister' && S.flags.hymn2) continue;
        if (e.k === 'boss') { if (/Bellringer/.test(e.b?.n || '')) { G.word(e.x, e.y - 90, 'he knows this one', '#e0c070'); continue; } e.stun = S.t + 1.4; e.atk = null; e.ch = 0; G.word(e.x, e.y - 90, 'the bell holds it', '#e0c070'); continue; }
        if (e.k === 'fontbearer') spill(G, e, 'spilled');
        e.sing = 0; e.stun = S.t + (e.el ? 2.2 : 1.9); const a = Math.atan2(e.y - w.y, e.x - w.x), k = Math.min(95 * (1 - .5 * d / w.R), Math.max(0, G.reach(e.x, e.y, a, 95 + e.r) - e.r)); e.x += Math.cos(a) * k; e.y += Math.sin(a) * k; G.push(e); e._x = e.x; e._y = e.y; e.hit = .12;
      }
      if (G.mode !== 'play') return;
    }
    z.waves = z.waves.filter(w => w.r < w.R);
    /* poured water rolls down its line, carries you along and leaves pools */
    for (const f of z.floods) {
      f.s += f.v * dt; const c = Math.cos(f.a), s = Math.sin(f.a), dx = p.x - f.x, dy = p.y - f.y, al = dx * c + dy * s, ac = Math.abs(-dx * s + dy * c);
      const inIt = o => { const x = o.x - f.x, y = o.y - f.y, q = x * c + y * s; return q > f.s - 75 && q < f.s + 14 + o.r && Math.abs(-x * s + y * c) < f.w + o.r * .7; };
      if (f.by) {                                                                              // your Font-Bearer's wax: only enemies feel it
        for (const e of [...S.en]) if (mayHit(S, f.by, e) && inIt(e)) { if (e.k !== 'boss') { e.x += c * 330 * dt; e.y += s * 330 * dt; G.push(e); e._x = undefined; e.slow = S.t + 1.5; } if (!f.hit.has(e)) { f.hit.add(e); if (f.g === 0) e.burnT = S.t + 2; const q = G.wickHit(f.by, e, f.d); if (q > 0) G.hurtEnemy(e, q, 'lamp'); if (G.mode !== 'play') return; } }
        const n = Math.floor(f.s / 82); if (n > f.n && f.s < f.L) { f.n = n; z.pud.push({ x: f.x + c * f.s, y: f.y + s * f.s, r: 50, t: 6, T: 6, g: f.g }); G.fx(f.x + c * f.s, f.y + s * f.s, G.GODS[f.g].c, 5, 110); } continue;
      }
      for (const l of [...S.lamps]) if (inIt(l)) { l.x += c * 260 * dt; l.y += s * 260 * dt; G.push(l); if (!(f.lw = f.lw || new Set()).has(l)) { f.lw.add(l); G.hurtWick(l, 9, 'doused'); } }
      if (al > f.s - 75 && al < f.s + 14 && ac < f.w + 8 && !(p.dash > 0)) { if (!f.hit) { f.hit = 1; G.hurt(f.dmg); if (G.mode !== 'play') return; } p.x += c * 330 * dt; p.y += s * 330 * dt; G.push(p); }
      const n = Math.floor(f.s / 82); if (n > f.n && f.s < f.L) { f.n = n; z.pud.push({ x: f.x + c * f.s, y: f.y + s * f.s, r: 44, t: 6, T: 6 }); G.fx(f.x + c * f.s, f.y + s * f.s, '#6fd8d8', 5, 130); }
    }
    z.floods = z.floods.filter(f => f.s < f.L);
    for (const q of z.pud) if (q.g !== undefined) for (const l of S.lamps) if (l.k !== 'fontbearer' && hyp(l.x - q.x, l.y - q.y) < q.r + 10 && l.mt !== z.f) { l.mt = z.f; l.fav = Math.min(100, l.fav + 6 * dt); if (Math.random() < dt * 4) G.fx(l.x, l.y, G.GODS[q.g].c, 1, 40); }
    /* the light under the water */
    if (!S.flags.lantern2 && !S.seen.lan2 && hyp(p.x - LANTERN[0], p.y - LANTERN[1]) < 230) { S.seen.lan2 = 1; G.say(z.lv > .2 ? 'A light is burning under the water. Perhaps when the tide goes out.' : 'A lantern lies in the empty pool, still lit.', 5); }
    /* what swims under the floor: once each high tide */
    if (z.lv > HIGH - .02 && !z.fishOn && !z.fish) { z.fishOn = 1; let a = 0, bs = -1e9;                       // it takes the longest open stretch past you
      for (let i = 0; i < 16; i++) { const m = i / 16 * TAU; let n = Math.random() * 80 + Math.abs(Math.cos(m)) * 150; for (let d = -900; d <= 900; d += 100) n += clamp(G.clear(p.x + Math.cos(m) * d - Math.sin(m) * 110, p.y + Math.sin(m) * d + Math.cos(m) * 110), -40, 90); if (n > bs) { bs = n; a = m; } }
      z.fish = { a, t: 0, x: p.x - Math.cos(a) * 1050 - Math.sin(a) * 110, y: p.y - Math.sin(a) * 1050 + Math.cos(a) * 110 };
    }
    if (z.lv < .3) z.fishOn = 0;
    if (z.fish) {
      const f = z.fish; f.t += dt; f.x += Math.cos(f.a) * 135 * dt; f.y += Math.sin(f.a) * 135 * dt;
      if (!S.seen.fish2 && f.t > 3 && hyp(f.x - p.x, f.y - p.y) < 330) { S.seen.fish2 = 1; G.snd(48, 3.5, 'sine', .1, 62); G.say('Something passes under the floor. It is longer than the nave. It does not look up.', 6); }
      if (f.t > 16) z.fish = null;
    }
  }
  LTZ.mod('speed', (G, v) => G.S.zone === Zi && G.S.p.wet && G.S.flags.lantern2 !== 'left' && G.S.zs.lv !== undefined ? v * .74 : v);
  LTZ.mod('maxLight', (G, v) => G.S.flags.lantern2 === 'taken' ? v + 8 : v);
  LTZ.on('enter', (G, zone) => { if (zone !== Zi) G.S.p.wet = false; });

  function enter(G) {
    const S = G.S, F = S.flags; S.p.wet = false;
    S.zs = { lv: LOW, tt: 14, f: 0, px: 0, py: 0, bt: 3, pud: [], rip: [], waves: [], floods: [], fish: null, trail: [], drain: 0, wcd: 0, hb: [0, 0, 0], sim: null, guard: null, st: [0, 0, 0], kn: 0, tcd: 0, tsw: 0, lit: CANDLES.filter((c, i) => (F.vot2 || 0) >> i & 1), bells: BELLS.map(() => ({ cd: 0, hits: 0, hold: 0, swing: 0 })) };
    BELLS.forEach((b, i) => G.spot({ id: 'bell' + i, x: b[0], y: b[1], r: 105, h: b[2] + .3, label: 'ring the bell', mark: false, use: G => ringBell(G, i, true) }));
    if (F.hymnN > 0 && !F.hymn2) { const b = BELLS[F.hymnN - 1]; lead(G, b[0], b[1] + 85); } else if (F.wall2 && !F.hymn2) lead(G, WALL[0], WALL[1] + 70);
    G.spot({ id: 'hymn2', x: WALL[0], y: WALL[1], r: 85, h: 2.4, label: 'read the hymn', use(G) {
      const F = G.S.flags, n = F.hymnN || 0; F.wall2 = 1;
      G.ask('The hymn, scratched in the sexton\'s hand', F.hymn2 ? 'Five bells in a row, small to large. Under them, in wet new letters: "Heard."' : 'Five bells in a row, small to large, with a line of dots from each to the next. Under them: "The smallest voice first, then each one larger. The great one last. They will wait for you."' + (n ? ' ' + ['', 'One of them has', 'Two of them have', 'Three of them have', 'Four of them have'][n] + ' begun to shine.' : ''), [{ b: 'Go on', t: F.hymn2 ? 'The stone hums under your hand.' : 'Small lights settle on the floor, one after another, leading away.', fn(G) { lead(G, WALL[0], WALL[1] + 70); } }]);
    } });
    G.spot({ id: 'wren2', x: STONE[0], y: STONE[1], r: 75, h: 1.7, label: 'read the stone', use(G) {
      const F = G.S.flags; if (!F.note2) { F.note2 = 1; F.wrenNotes = (F.wrenNotes || 0) + 1; }
      G.ask('Scratched in a stone, in small neat letters', '"Five bells, and I have rung four! The sexton left the hymn on his wall: the smallest voice first, then each one larger, the great one last. I had to stop before the end. The water was coming in, and I am a poor swimmer. If you read this, ring it through for me. I would love to know what they do. W."', [{ b: 'Go on', t: 'The letters are cut deep and even. Whoever wrote this was not in a hurry yet.' }]);
    } });
    G.spot({ id: 'wheel2', x: WHEEL[0], y: WHEEL[1], r: 90, h: 2.2, label: 'turn the wheel', use: wheel });
    if (!F.font2) G.spot({ id: 'font2', x: FONT[0], y: FONT[1], r: 100, h: 2, label: 'look in the font', use: offering });
    G.spot({ id: 'book2', x: LECT[0], y: LECT[1], r: 75, h: 1.9, label: 'open the songbook', use: songbook });
    HB.forEach((b, i) => G.spot({ id: 'hand' + i, x: b[0], y: b[1], r: 60, h: 1.7, label: 'ring the ' + HNAME[i] + ' bell', mark: false, use: G => handBell(G, i) }));
    CANDLES.forEach((c, i) => { if (!((F.vot2 || 0) >> i & 1)) G.spot({ id: 'vot' + i, x: c[0], y: c[1], r: 65, h: 1.8, label: 'light the candles', mark: false, use(G) {
      const S = G.S, F = S.flags; if (S.p.light < 10) return G.say('Your ember is too low to share.', 2); S.p.light -= 3; F.vot2 = (F.vot2 || 0) | 1 << i; S.zs.lit.push(c); G.unspot('vot' + i);
      G.fx(c[0], c[1], '#ffb45a', 18, 120); G.ring(c[0], c[1], CANDR, '#ffb45a'); G.snd(392, 1, 'sine', .07, 588); G.drop(c[0], c[1] + 40, 1, 4); let n = 0; for (let b = F.vot2; b; b >>= 1) n += b & 1;
      if (n === CANDLES.length) { G.heal(60); for (let g = 0; g < 3; g++) G.drop(c[0], c[1] + 40, g, 8); G.say('Every rack in the cathedral is burning. For the first time since it sank, it looks like a place people came to.', 7); }
      else G.say(n === 1 ? 'Candles for nobody in particular. The black water draws back from them, and stays back. Near them, your Wicks burn slower.' : n + ' of ' + CANDLES.length + ' racks lit.', n === 1 ? 5 : 3);
    } }); });
    SEATS.forEach((c, i) => { if (!((F.seat2 || 0) >> i & 1)) G.spot({ id: 'seat' + i, x: c[0], y: c[1], r: 60, h: 1.5, label: 'sit a while', mark: false, use(G) { const F = G.S.flags; F.seat2 = (F.seat2 || 0) | 1 << i; G.unspot('seat' + i); G.heal(30); G.snd(294, 1.4, 'sine', .05, 392); G.say(PEW[i % PEW.length], 6); } }); });
    TOMBS.forEach((c, i) => G.spot({ id: 'tomb' + i, x: c[0], y: c[1], r: 70, h: 1.6, label: 'read the slab', mark: false, use(G) { const F = G.S.flags; if (!((F.tomb2 || 0) >> i & 1)) { F.tomb2 = (F.tomb2 || 0) | 1 << i; G.drop(c[0], c[1] + 40, 1, 3); } G.say(TOMB[i % TOMB.length], 6); } }));
    POOLS.forEach((c, i) => { if (!((F.pool2 || 0) >> i & 1)) G.spot({ id: 'pool' + i, x: c[0], y: c[1], r: 80, h: 1, label: 'reach into the pool', mark: false, use(G) {
      const S = G.S, F = S.flags; if (!dryAt(S, c)) return G.say('Something glints at the bottom, out of reach. Low water would do it, or a Wick standing close to it.', 5);
      F.pool2 = (F.pool2 || 0) | 1 << i; G.unspot('pool' + i); G.drop(c[0], c[1], 0, 6); G.drop(c[0], c[1], 1, 6); G.drop(c[0], c[1], 2, 6); G.fx(c[0], c[1], '#ffe2a0', 16, 140); G.snd(660, .7, 'sine', .06, 990); G.say('Wishing coins. None of them were ever spent.', 4);
    } }); });
    { const Z = G.ZONES[Zi]; Object.assign(Z.lairs[0], BOSS.ringer); Object.assign(Z.lairs[1], BOSS.organ); Object.assign(Z.boss, BOSS.cantor); }
    G.spot({ id: 'toll2', x: TOLL[0], y: TOLL[1], r: 125, h: 3.2, label: 'ring his bell', mark: false, use: hisBell });
    if (TRIO && F.trio2 !== 7) G.spot({ id: 'kneel2', x: TRIO.k[0], y: TRIO.k[1], r: 65, h: 1.5, label: 'wake the one who kneels', mark: false, use: kneeler });
    if (!F.lantern2) G.spot({ id: 'lan2', x: LANTERN[0], y: LANTERN[1], r: 80, h: 1.2, label: 'reach for the lantern', mark: false, use(G) {
      const S = G.S; if (!dryAt(S, LANTERN)) return G.say('Three feet of black water. Your hand does not come near it. The tide has to be out, or a Wick has to stand beside it.', 4);
      G.ask("A Lamplighter's lantern, still lit", 'The one who carried it is not here. The flame leans toward yours.', [
        { b: 'Take the flame', t: 'Your maximum light rises by 8, for good. The pool goes dark.', fn(G) { G.S.flags.lantern2 = 'taken'; G.unspot('lan2'); G.heal(60); G.fx(LANTERN[0], LANTERN[1], '#ffb04d', 40, 200); G.ring(LANTERN[0], LANTERN[1], 160, '#ffb04d'); G.snd(392, 1.2, 'sine', .08, 784); G.say('It is very light. It weighs about as much as a name.', 5); } },
        { b: 'Leave it burning', t: 'The water here will no longer slow you. Ysme leaves you 20 tears.', fn(G) { G.S.flags.lantern2 = 'left'; G.unspot('lan2'); G.drop(LANTERN[0], LANTERN[1], 1, 20); G.ring(LANTERN[0], LANTERN[1], 160, '#8fd0ff'); G.snd(330, 1.4, 'sine', .07, 495); G.say('The black water parts around your feet, as if it had been told about you.', 5); } },
        { b: 'Step back', t: '' }]);
    } });
  }

  /* ---------------------------------------------------------------- the painted floor */
  function ground(f, w, h, r, M) {
    f.fillStyle = '#2c3a3c'; f.fillRect(0, 0, w, h); const tone = ['#7b8a84', '#84928a', '#6f7f7c', '#8d9a8f', '#77857d'], cool = ['#5f7376', '#68797a', '#566a6e'];
    /* big flagstones, colder where the floor lies low */
    for (let y = 0, n = 0; y < h; y += 58, n++) for (let x = -(n % 2) * 46; x < w;) {
      const L = 62 + r() * 62; if (M.clear(x + L / 2, y + 29) < -70) { x += L; continue; } const low = h01(x + L / 2, y + 29) < .45; f.fillStyle = low ? cool[r() * 3 | 0] : tone[r() * 5 | 0]; f.globalAlpha = .82 + r() * .18; f.beginPath(); f.roundRect(x + 2, y + 2, L - 4, 54, 5); f.fill(); f.globalAlpha = 1;
      f.fillStyle = 'rgba(225,240,225,.13)'; f.fillRect(x + 5, y + 3, L - 10, 3); f.fillStyle = 'rgba(8,20,26,.28)'; f.fillRect(x + 5, y + 51, L - 10, 4);
      if (r() < .3) { f.strokeStyle = 'rgba(12,26,32,.55)'; f.lineWidth = 2.5; f.beginPath(); let a = x + r() * L, b = y + 3; f.moveTo(a, b); for (let i = 0; i < 4; i++) { a += (r() - .5) * 24; b += 13; f.lineTo(a, b); } f.stroke(); }
      for (let i = 0; i < 3; i++) { f.fillStyle = r() < .5 ? 'rgba(200,215,195,.10)' : 'rgba(15,35,38,.14)'; f.beginPath(); f.ellipse(x + r() * L, y + r() * 58, 4 + r() * 16, 3 + r() * 8, r() * 3, 0, TAU); f.fill(); }
      x += L;
    }
    /* the nave and the transept: a worn mosaic runner */
    const runner = (x0, y0, x1, y1) => {
      const hz = x1 - x0 > y1 - y0, L = hz ? x1 - x0 : y1 - y0, B = hz ? y1 - y0 : x1 - x0, s = B / 5, c = ['#a9a78e', '#8e9683', '#b8b39a']; f.save(); f.translate(x0, y0); if (!hz) f.transform(0, 1, 1, 0, 0, 0);
      f.fillStyle = '#33484c'; f.fillRect(0, 0, L, B);
      for (let i = 0; i * s < L; i++) for (let j = 0; j < 5; j++) {
        if (r() < .12) continue; const mid = j > 0 && j < 4, q = mid ? s * .33 : s * .4; f.fillStyle = !mid ? (i % 6 === 0 ? '#7c5a44' : ['#5d7672', '#546c6b', '#667f78'][r() * 3 | 0]) : (i + j) % 2 ? c[r() * 3 | 0] : ['#3f6066', '#4a6c70', '#375559'][r() * 3 | 0];
        f.globalAlpha = .35 + r() * .5; f.save(); f.translate((i + .5) * s, (j + .5) * s); if (mid) f.rotate(Math.PI / 4); f.fillRect(-q, -q, q * 2, q * 2); f.restore();
      }
      f.globalAlpha = 1; f.strokeStyle = 'rgba(170,160,110,.4)'; f.lineWidth = 4; f.strokeRect(0, 3, L, B - 6); f.restore();
    };
    for (const L of M.links) if (L.w > 138) for (let i = 1; i < L.pts.length; i++) { const [ax, ay] = L.pts[i - 1], [bx, by] = L.pts[i], b = Math.min(84, L.w * .5); if (hyp(bx - ax, by - ay) > 60) runner(Math.min(ax, bx) - b, Math.min(ay, by) - b, Math.max(ax, bx) + b, Math.max(ay, by) + b); }
    /* the rose window, laid in the floor where you arrive, and a smaller one under every altar and in the drowned cloisters */
    const rose = (cx, cy, R) => {
      const T0 = '#a9ab94', g = ['#3d6a70', '#6b8f88', '#2f525c', '#8a6a4a'], petal = (m, a, b, wd, col) => { f.save(); f.rotate(m); f.fillStyle = col; f.globalAlpha = .6 + r() * .35; f.beginPath(); f.moveTo(R * a, 0); f.quadraticCurveTo(R * (a + (b - a) * .55), -R * wd, R * b, 0); f.quadraticCurveTo(R * (a + (b - a) * .55), R * wd, R * a, 0); f.fill(); f.restore(); };
      f.save(); f.translate(cx, cy); f.fillStyle = '#22343a'; f.beginPath(); f.arc(0, 0, R + 14, 0, TAU); f.fill();
      for (let i = 0; i < 24; i++) petal((i + .5) / 24 * TAU, .7, .99, .055, g[2 + (i % 4 === 0 ? 1 : 0)]);
      for (let i = 0; i < 12; i++) { petal(i / 12 * TAU, .34, .97, .17, T0); petal(i / 12 * TAU, .42, .9, .115, g[i % 2]); petal(i / 12 * TAU, .55, .78, .05, i % 3 ? '#c2b98e' : g[3]); }
      for (let i = 0; i < 6; i++) petal((i + .5) / 6 * TAU, .06, .36, .16, i % 2 ? g[0] : T0);
      f.globalAlpha = .75; f.strokeStyle = '#8f8a66'; f.lineWidth = R * .022; for (const q of [1.02, .33]) { f.beginPath(); f.arc(0, 0, R * q, 0, TAU); f.stroke(); }
      f.globalAlpha = .5; for (let i = 0; i < R * .5; i++) { const m = r() * TAU, q = R * Math.sqrt(r()); f.fillStyle = r() < .5 ? '#22343a' : '#7f8f88'; f.fillRect(Math.cos(m) * q, Math.sin(m) * q, 3 + r() * 7, 3 + r() * 6); }
      f.restore();
    };
    rose(ALT[0][0], ALT[0][1], 235); ALT.slice(1).forEach((a, i) => rose(a[0], a[1], i ? 112 : 165)); for (const q of ROOMS) if (q.t === 'cloister') rose(q.x, q.y, Math.min(q.w, q.h) * .52); rose(FONT[0], FONT[1], 150); for (const b of BELLS) rose(b[0], b[1], 105); for (const l of LAIR) rose(l[0], l[1], 190);
    /* graves of singers under the floor: pale slabs with a brass line of music */
    for (let i = 0; i < 70 + SLABS.length; i++) {
      const q = SLABS[i], x = q ? q[0] : 160 + r() * (w - 320), y = q ? q[1] : 160 + r() * (h - 320); if (!q && (M.clear(x, y) < 85 || [...ALT, FONT, ...BELLS, ...LAIR].some(a => hyp(a[0] - x, a[1] - y) < 260))) continue;
      f.save(); f.translate(x, y); f.rotate((r() - .5) * .12 + (!q && r() < .4 ? Math.PI / 2 : 0)); f.fillStyle = 'rgba(12,24,28,.5)'; f.fillRect(-39, -73, 78, 146); f.fillStyle = '#98a294'; f.fillRect(-35, -69, 70, 138); f.fillStyle = 'rgba(30,50,52,.25)'; f.fillRect(-27, -60, 54, 120);
      f.strokeStyle = 'rgba(190,150,70,.8)'; f.lineWidth = 2; for (let k = 0; k < 4; k++) { f.beginPath(); f.moveTo(-23, -46 + k * 8); f.lineTo(23, -46 + k * 8); f.stroke(); }
      f.fillStyle = 'rgba(200,160,80,.9)'; for (let k = 0; k < 5; k++) { f.beginPath(); f.arc(-18 + k * 9, -46 + r() * 24, 3, 0, TAU); f.fill(); } f.beginPath(); f.arc(0, 22, 14, 0, TAU); f.stroke(); f.restore();
    }
    /* silt and weed gather in the low places */
    const F = heights(), c = document.createElement('canvas'); c.width = NX; c.height = NY; const q = c.getContext('2d'), im = q.createImageData(NX, NY);
    for (let i = 0; i < NX * NY; i++) { const d = clamp((.62 - F[i]) / .5, 0, 1); im.data.set([16 + 20 * (1 - d), 40 + 14 * (1 - d), 44, 215 * d ** .8], i * 4); } q.putImageData(im, 0, 0); f.imageSmoothingEnabled = true; f.drawImage(c, -CELL / 2, -CELL / 2, w + CELL, h + CELL);
    for (let i = 0; i < 3600; i++) { const x = r() * w, y = r() * h, k = h01(x, y); if (k > .6 || k < .08) continue; const s = 18 + r() * 55; f.fillStyle = r() < .6 ? 'rgba(150,146,110,.13)' : 'rgba(50,80,50,.17)'; f.beginPath(); f.ellipse(x, y, s, s * (.25 + r() * .2), (r() - .5) * .9, 0, TAU); f.fill(); }
    /* lines of salt the tide has left: they show how far it comes */
    for (const [lv, col, lw] of [[HIGH - .01, 'rgba(214,226,205,.5)', 5], [HIGH - .05, 'rgba(200,215,195,.22)', 3], [.4, 'rgba(190,210,195,.16)', 3], [.23, 'rgba(180,205,195,.2)', 3]]) {
      f.strokeStyle = col; f.lineWidth = lw; f.lineCap = 'round'; f.beginPath(); const P = [[0, 0], [1, 0], [1, 1], [0, 1]];
      for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
        const k = j * NX + i, v = [F[k], F[k + 1], F[k + NX + 1], F[k + NX]], X = [];
        for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if ((a < lv) !== (b < lv)) { const t = (lv - a) / (b - a), A = P[e], B = P[(e + 1) % 4]; X.push([(i + A[0] + (B[0] - A[0]) * t) * CELL, (j + A[1] + (B[1] - A[1]) * t) * CELL]); } }
        for (let e = 0; e + 1 < X.length; e += 2) { f.moveTo(...X[e]); f.lineTo(...X[e + 1]); }
      } f.stroke();
    }
  }

  /* ---------------------------------------------------------------- pictures: water, bells, rings */
  let V = null, tx = null;
  function textures(T) {
    if (tx) return tx; const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return new T.CanvasTexture(c); };
    tx = {};
    tx.rose = cv(256, 256, x => { x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256); x.translate(128, 128); const g = ['#ff5a48', '#ffc45a', '#4fd0e8', '#e8f0d8', '#a070ff']; for (const [n, a, b, k] of [[12, 70, 120, 0], [12, 38, 66, 2], [6, 8, 34, 1]]) for (let i = 0; i < n; i++) { const m = i / n * TAU + (k === 2 ? TAU / 24 : 0), hw = Math.PI / n * .8; x.fillStyle = g[(k + (i % 2) * 2) % 5]; x.beginPath(); x.arc(0, 0, b, m - hw, m + hw); x.arc(0, 0, a, m + hw * .75, m - hw * .75, true); x.fill(); } });
    tx.ring = cv(512, 512, x => { for (let r = 150; r < 255; r++) { const q = (r - 150) / 105, a = r > 247 ? (255 - r) / 8 : q ** 5 + .42 * Math.max(0, Math.sin(q * 19)) * q * q; x.strokeStyle = `rgba(255,255,255,${Math.min(1, a)})`; x.lineWidth = 1.6; x.beginPath(); x.arc(256, 256, r, 0, TAU); x.stroke(); } });
    tx.rip = cv(128, 128, x => { for (const [r, a] of [[58, .5], [54, .9], [40, .35], [27, .2]]) { x.strokeStyle = `rgba(255,255,255,${a})`; x.lineWidth = 3; x.beginPath(); x.arc(64, 64, r, 0, TAU); x.stroke(); } });
    /* a pool of melted wax: thick, with a paler skin */
    tx.wax = cv(128, 128, x => { const blob = (k, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = k * (50 + 5 * Math.sin(a * 3 + 1) + 4 * Math.sin(a * 5) + 2 * Math.sin(a * 9)); x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.fill(); }; blob(1.08, 'rgba(120,100,80,.55)'); blob(1, '#c9bda8'); blob(.86, '#fff'); blob(.6, '#e6dccb'); });
    tx.flood = cv(256, 128, x => { const g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(120,220,220,0)'); g.addColorStop(.75, 'rgba(120,225,225,.55)'); g.addColorStop(.93, 'rgba(240,255,250,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 30); x.lineTo(200, 4); x.quadraticCurveTo(268, 64, 200, 124); x.lineTo(0, 98); x.fill(); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(Math.random() * 190, Math.random() * 128, 26, 2.5, 0, 0, TAU); x.fill(); } });
    /* the thing under the floor: only its lights show */
    tx.fish = cv(1024, 256, x => {
      const y0 = u => 128 + Math.sin(u * 5) * 16, gl = (X, Y, r, a, c = '90,230,220') => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); };
      for (let i = 0; i < 40; i++) {
        const u = i / 39, X = 60 + u * 830, w = 78 * Math.sin(Math.min(1, u * 1.25 + .05) * Math.PI * .62) * (u > .85 ? 1 - (u - .85) * 3 : 1); gl(X, y0(u), 34, .16); x.strokeStyle = `rgba(110,235,225,${.22 + .2 * u})`; x.lineWidth = 3;
        for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X, y0(u)); x.quadraticCurveTo(X - 14, y0(u) + s * w * .6, X - 40, y0(u) + s * w); x.stroke(); gl(X - 40, y0(u) + s * w, 9, .6); } gl(X, y0(u), 10, .7, '190,255,240');
      }
      gl(905, y0(1) - 26, 26, .95, '255,226,150'); gl(905, y0(1) + 26, 26, .95, '255,226,150');
    });
    for (const k of ['rose', 'fish', 'flood', 'wax', 'ring', 'rip']) tx[k].encoding = T.sRGBEncoding; return tx;
  }
  /* the floor's height as a picture, for the water. A new one for every map */
  function floorPic(T) { const c = document.createElement('canvas'); c.width = NX; c.height = NY; const x = c.getContext('2d'), im = x.createImageData(NX, NY), F = heights(); for (let i = 0; i < NX * NY; i++) im.data.set([F[i] * 255, 0, 0, 255], i * 4); x.putImageData(im, 0, 0); const h = new T.CanvasTexture(c); h.generateMipmaps = false; h.minFilter = T.LinearFilter; h.flipY = false; return h; }
  /* the mirror, the rings and the net of light come from water.js; without that file the water is as it was */
  const WA = window.WATER, wa = (a, b = '') => WA ? a : b;
  const VS = 'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  const FS = `varying vec3 vP;uniform sampler2D uH,uR;uniform float uT,uL;uniform vec4 uA[11];uniform vec3 uC[11];uniform vec3 uW[6];
${wa(WA?.glsl)}
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float sw(vec2 p){return ns(p*1.5+vec2(uT*.22,uT*.1))*.55+ns(p*3.1-vec2(uT*.3,-uT*.24))*.3+ns(p*6.5+vec2(-uT*.35,uT*.5))*.15;}
void main(){vec2 p=vP.xz;vec2 hw=vec2(${NX.toFixed(1)},${NY.toFixed(1)}),hp=p*${(U / CELL).toFixed(4)}+.5;float h=texture2D(uH,hp/hw).r;float n0=ns(p*2.2)*.6+ns(p*6.)*.4;
 float d=uL-h+(n0-.5)*.045;for(int i=1;i<11;i++)if(uA[i].w>0.){float q=distance(p,uA[i].xz)-uA[i].w;d=min(d,q*.09+(n0-.5)*.03);}
 if(d<-.05)discard;
 float wet=smoothstep(-.05,-.005,d);if(d<0.){gl_FragColor=vec4(0.,.012,.016,.38*wet);return;}
 float e=.09,a=sw(p),bx=sw(p+vec2(e,0.))-a,bz=sw(p+vec2(0.,e))-a;float dep=smoothstep(0.,.3,d);${wa('vec2 rg=wa_rings(p);bx+=rg.x*.4;bz+=rg.y*.4;')}vec3 n=normalize(vec3(-bx*1.5,1.,-bz*1.5));
 vec3 v=normalize(cameraPosition-vP);vec3 c=mix(vec3(.012,.05,.055),vec3(.002,.014,.022),dep);
 /* a cold sky that is not there, broken up by the ripples */
 float fr=pow(1.-max(dot(n,v),0.),3.);c+=vec3(.05,.15,.17)*fr*1.6+vec3(.02,.062,.066)*pow(1.-abs(2.*sw(p*.8+3.)-1.),9.)+vec3(.008,.024,.028)*smoothstep(.45,.8,a);
 ${wa('vec4 mir=wa_mirror(vP,wa_sway(p)+vec2(bx,bz)*.012+rg*.018);c*=1.-mir.a*.95;vec3 lit=vec3(.012,.024,.027);')}
 /* your flame and your Wicks, mirrored in the water */
 for(int i=0;i<11;i++){if(uA[i].y<=0.)continue;vec3 L=uA[i].xyz-vP;float ld=length(L);L/=ld;vec3 hv=normalize(L+v);float s=max(dot(n,hv),0.);float at=1./(1.+ld*ld*.035);c+=uC[i]*(pow(s,190.)*2.2${wa('*(1.-.95*wa_k.x)')}+pow(s,26.)*${wa('mix(.12,.03,wa_k.x)', '.17')}+.018)*at;${wa('lit+=uC[i]*(i==0?1.:.75)/(1.+ld*ld*.3);')}}
 /* the rose window hangs in the water, though the wall it was in is gone */
 for(int i=0;i<6;i++){vec2 q=(p-uW[i].xy)/uW[i].z+vec2(bx,bz)*.32;if(abs(q.x)<1.&&abs(q.y)<1.)c+=pow(texture2D(uR,q*.5+.5).rgb,vec3(1.4))*(.02+.1*a*a)*smoothstep(1.,.75,length(q))*dep${wa('*(1.-mir.a*.7)')};}
 float sl=length(vec2(texture2D(uH,(hp+vec2(1.,0.))/hw).r-h,texture2D(uH,(hp+vec2(0.,1.))/hw).r-h));float ds=min(d/max(sl,.05),d/.07);
 float edge=smoothstep(.16,.03,abs(ds-.1-(a-.5)*.12));c+=vec3(.2,.36,.34)*edge*.42;c+=vec3(.05,.1,.1)*smoothstep(.09,0.,abs(ds-.55-(a-.5)*.5))*.5;
 float al=mix(.5,.86,dep);${wa('c*=1.-.28*wa_lin;al=wa_al(al);al=mix(al,.93,mir.a*.85);c+=mir.rgb*(1.45+fr)/al+wa_net(p,rg)*lit*vec3(.8,1.05,1.)*smoothstep(.0,.05,d)*mix(.55,.07,smoothstep(.05,.34,d))*(1.-mir.a*.65);')}
 gl_FragColor=vec4(c,al);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`;
  function build(G3, group) {
    const T = G3.T, X = textures(T), col = c => new T.Color(c), add = (map, c, o) => new T.MeshBasicMaterial({ map, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending });
    if (!V) {
      const many = f => ({ value: Array.from({ length: 11 }, f) });
      V = { m: new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, uniforms: { ...(WA ? (WA.ready(T), WA.u) : {}), uH: { value: null }, uR: { value: X.rose }, uT: { value: 0 }, uL: { value: LOW }, uA: many(() => new T.Vector4()), uC: many(() => new T.Vector3()), uW: { value: Array.from({ length: 6 }, () => new T.Vector3(-99, -99, 1)) } } }) };
      if (WA) V.m.lkRaw = true; V.g = new T.PlaneGeometry(W / U, H / U); V.fishM = add(X.fish, '#9fe8e0', 0); V.C = { song: col('#57e0d2'), good: col('#ffd890'), bell: col('#ffcf70'), wake: col('#ffe2a0') }; V.G = LTZ.api.GODS.map(g => col(g.c)); V.P = LTZ.api.GODS.map(g => col(g.c).lerp(col('#fff0dc'), .5)); V.FC = col('#bff4ee');
      const decal = (m, y, o) => () => { const q = G3.flat(m(), y); q.renderOrder = o; return q; };
      V.wave = G3.pool(decal(() => add(X.ring, '#fff', 1), .2, 3)); V.rip = G3.pool(decal(() => add(X.rip, '#7fc8c8', .3), .19, 2));
      V.pud = G3.pool(decal(() => new T.MeshBasicMaterial({ map: G3.halo, color: '#0c4a52', transparent: true, depthWrite: false }), .05, 1));
      V.fl = G3.pool(() => { const o = new T.Mesh(new T.PlaneGeometry(1, 1), add(X.flood, '#bff4ee', .95)); o.rotation.order = 'YXZ'; o.rotation.x = -Math.PI / 2; o.renderOrder = 3; return o; });
      V.sl = G3.pool(decal(() => add(X.ring, '#fff', .5), .22, 3)); V.key = G3.pool(decal(() => add(X.ring, '#fff', .6), .23, 3));
      V.wp = G3.pool(decal(() => new T.MeshBasicMaterial({ map: X.wax, transparent: true, depthWrite: false }), .21, 1)); V.call = G3.pool(decal(() => add(X.ring, '#57e0d2', .5), .23, 3));
      V.tr = G3.pool(() => G3.sprite('#ffae3a', .5, 1)); V.near = []; V.drops = Array.from({ length: 40 }, () => ({}));
    }
    /* a new map has a new floor */
    if (V.mapK !== MM) { V.mapK = MM; tx.h?.dispose(); tx.h = floorPic(T); V.m.uniforms.uH.value = tx.h; for (let i = 0; i < 6; i++) { const r = ROSES[i]; V.m.uniforms.uW.value[i].set(...(r ? [r[0] / U, r[1] / U, r[2] / U] : [-99, -99, 1])); } }
    const w = V.w = new T.Mesh(V.g, V.m); w.rotation.x = -Math.PI / 2; w.position.set(W / 2 / U, .1, H / 2 / U); w.renderOrder = -1; group.add(w);
    WA?.pool({ group, y: () => w.position.y, wet: (x, y) => { const S = LTZ.api.S; return !!S.zs && wet(S, x, y); } });
    V.fish = new T.Mesh(new T.PlaneGeometry(21, 5.2), V.fishM); V.fish.rotation.order = 'YXZ'; V.fish.rotation.x = -Math.PI / 2; V.fish.position.y = .17; V.fish.renderOrder = 1; V.fish.visible = false; group.add(V.fish);
    const bell = (x, y, h, glow = .3) => { const g = new T.Group(), fr = G3.prop('z2frame', h), bl = G3.prop('z2bell', h * .63), pv = new T.Group(); if (fr) g.add(fr); if (bl) { bl.position.y = -h * .63; pv.add(bl); } pv.position.y = h * .91; g.add(pv); const gl = G3.sprite('#ffc860', h * 1.5, glow); gl.position.y = h * .5; g.add(gl); g.position.set(x / U, 0, y / U); group.add(g); return { pv, gl, a: 0, v: 0 }; };
    V.b = BELLS.map(b => bell(b[0], b[1], b[2])); V.hb = HB.map((b, i) => bell(b[0], b[1], 1.45 - i * .17)); V.toll = bell(TOLL[0], TOLL[1], 4.7, .12);
    const put = (o, a, y = 0, ry = 0) => { if (o) { o.position.set(a[0] / U, y, a[1] / U); o.rotation.y = ry; group.add(o); } return o; }, glow = (a, y, s, c = '#ffc070', o = .3, dz = .2) => { const q = G3.sprite(c, s, o); q.position.set(a[0] / U, y, a[1] / U + dz); group.add(q); return q; };
    put(G3.prop('z2stone', 1.25), STONE, 0, -.25); glow(STONE, .8, 1.6); glow(WALL, 1.3, 2.6);
    for (const r of RACKS) glow(r, 1.25, 2.1, '#ffb45a', .5, .1);
    V.can = CANDLES.map(c => { const g = glow(c, 1.3, 2.6, '#ffb45a', .6, .1), d = put(G3.flat(add(G3.halo, '#ff9a3c', .35), .2), c, .2); d.scale.set(3.4, 3.4, 1); d.renderOrder = 1; return [g, d]; });
    V.pool = POOLS.map(p => glow(p, .25, 1.1, '#ffe2a0', .6, 0));
    /* the songbook on its stand */
    { const g = new T.Group(); g.add(G3.mesh(G3.merge([[G3.cyl(.3, .36, .12, 8), '#4d5a58', [0, .06, 0]], [G3.cyl(.07, .1, 1.05, 6), '#5d4a35', [0, .6, 0]], [G3.box(.86, .06, .56), '#6b543a', [0, 1.14, 0], [.45, 0, 0]], [G3.box(.36, .05, .44), '#d8cda6', [-.19, 1.2, .02], [.45, 0, .1]], [G3.box(.36, .05, .44), '#e2d8b4', [.19, 1.2, .02], [.45, 0, -.1]], [G3.box(.25, .012, .03), '#5a4636', [-.19, 1.28, -.08], [.45, 0, .1]], [G3.box(.25, .012, .03), '#5a4636', [-.19, 1.24, .02], [.45, 0, .1]], [G3.box(.25, .012, .03), '#5a4636', [.19, 1.28, -.08], [.45, 0, -.1]], [G3.box(.25, .012, .03), '#5a4636', [.19, 1.24, .02], [.45, 0, -.1]]]))); put(g, LECT); V.book = glow(LECT, 1.35, 1.7, '#ffe0a0', .4); }
    /* the sluice wheel: a stone curb, two posts and a bronze wheel between them */
    { const g = new T.Group(), P = [[G3.cyl(.82, .95, .3, 10), '#56666a', [0, .15, 0]], [G3.cyl(.6, .82, .12, 10), '#6d7d7c', [0, .36, 0]]]; for (const s of [-1, 1]) P.push([G3.box(.2, 1.5, .26), '#5b6b6c', [s * .62, 1.05, 0]], [G3.box(.3, .14, .36), '#7d8a83', [s * .62, 1.84, 0]]); P.push([G3.cyl(.05, .05, 1.3, 8), '#8a6a3c', [0, 1.3, 0], [0, 0, Math.PI / 2]]); g.add(G3.mesh(G3.merge(P)));
      const wh = new T.Group(), Q = [[new T.TorusGeometry(.52, .065, 8, 22), '#a8803f', [0, 0, 0]], [G3.cyl(.13, .13, .2, 10), '#c09a55', [0, 0, 0], [Math.PI / 2, 0, 0]]]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; Q.push([G3.box(.5, .06, .06), '#8f6c36', [Math.cos(a) * .27, Math.sin(a) * .27, 0], [0, 0, a]], [G3.ball(.075, 6), '#d2ad62', [Math.cos(a) * .6, Math.sin(a) * .6, 0]]); } wh.add(G3.mesh(G3.merge(Q))); wh.position.set(0, 1.3, .2); g.add(wh); put(g, WHEEL); V.wheel = wh; V.wv = 0; glow(WHEEL, 1.3, 2.2, '#7fd8d0', .3); }
    /* the font: eight sides, a foot and a heap of offerings */
    { const g = new T.Group(), P = [[G3.cyl(1.25, 1.35, .18, 8), '#55666a', [0, .09, 0]], [G3.cyl(1, 1.1, .16, 8), '#6b7b7a', [0, .26, 0]], [G3.cyl(.42, .62, .62, 8), '#5f6f70', [0, .64, 0]], [G3.cyl(1.02, .5, .42, 8), '#76867f', [0, 1.12, 0]], [G3.cyl(1.08, 1.08, .1, 8), '#93a095', [0, 1.36, 0]], [G3.cyl(.9, .9, .02, 8), '#1c2a2c', [0, 1.415, 0]]]; g.add(G3.mesh(G3.merge(P))); put(g, FONT, 0, Math.PI / 8);
      const c = new T.Group(), Q = [], h = i => { const v = Math.sin(i * 91.7) * 9973; return v - Math.floor(v); }; for (let i = 0; i < 46; i++) { const a = h(i) * TAU, d = Math.sqrt(h(i + 99)) * .72, y = 1.44 + (1 - d / .72) * .2 * h(i + 7); Q.push(i % 6 ? [G3.cyl(.085, .085, .025, 8), ['#d2a24a', '#b98a3a', '#e6c878'][i % 3], [Math.cos(a) * d, y, Math.sin(a) * d], [h(i + 3) * .8, 0, h(i + 5) * .8]] : [G3.box(.1, .16, .1), '#7fc8c0', [Math.cos(a) * d, y + .05, Math.sin(a) * d], [h(i) * 2, h(i + 1) * 3, 0]]); } c.add(G3.mesh(G3.merge(Q))); const s = G3.sprite('#ffd28a', 2.2, .5); s.position.y = 1.7; c.add(s); put(c, FONT); V.heap = c; }
    /* the three stones: worn footstones with a god's color in the hollow, a flame once they have been heard, and the mound where someone kneels */
    V.trio = null; if (TRIO) {
      V.trio = TRIO.s.map((p, g) => { const c = LTZ.api.GODS[g].c, q = new T.Group(); q.add(G3.mesh(G3.merge([[G3.cyl(.95, 1.05, .16, 10), '#56666a', [0, .08, 0]], [G3.cyl(.8, .8, .04, 10), '#8d9a8f', [0, .17, 0]], [G3.box(.2, .03, .44), '#3a4a4c', [-.18, .2, .02], [0, .12, 0]], [G3.box(.2, .03, .44), '#3a4a4c', [.18, .2, .02], [0, -.12, 0]]])));
        const d = G3.flat(add(G3.halo, c, .4), .24), r = new T.Mesh(new T.TorusGeometry(.74, .035, 6, 32), G3.basic(c)); d.scale.set(3.6, 3.6, 1); d.renderOrder = 2; r.rotation.x = Math.PI / 2; r.position.y = .2; const f = new T.Group(); for (const x of [-.72, .72]) { const o = G3.flame3(c, .5); o.position.set(x, .22, -.3); f.add(o); } f.visible = false; q.add(d, r, f); put(q, p); return { d, f }; });
      const k = new T.Group(), a = G3.prop('z2silt', .55), b = G3.prop('z2weed', .8), g = G3.sprite('#58e8d8', 1.5, .6); if (a) k.add(a); if (b) { b.position.set(.25, .1, -.15); k.add(b); } g.position.y = .55; k.add(g); put(k, TRIO.k); V.kn = k;
    }
    V.lan = new T.Group(); const la = G3.prop('z2lantern', .95); if (la) { la.rotation.set(0, .4, .5); V.lan.add(la); } V.lg = G3.sprite('#ff9a3c', 4.2, .8); V.lg.position.y = .45; V.ld = G3.flat(add(G3.halo, '#ff8a2c', .5), .16); V.ld.scale.set(3, 3, 1); V.ld.renderOrder = 1; V.lan.add(V.lg, V.ld); V.lan.position.set(LANTERN[0] / U, 0, LANTERN[1] / U); group.add(V.lan);
  }
  const CALL = [0, 1, 2], NONE = [];
  const GC = [[1, .32, .16], [.3, .65, 1], [1, .78, .15]];
  function draw(G3, t, dt) {
    const S = G3.S, z = S.zs, u = V && V.m.uniforms, p = S.p, F = S.flags; if (!u || !z || z.lv === undefined) return; u.uT.value = t % 1000; u.uL.value = z.lv; const wy = V.w.position.y = .03 + z.lv * .26;
    u.uA.value[0].set(p.x / U, 2.2, p.y / U, 0); u.uC.value[0].set(1.1, .78, .42).multiplyScalar(.5 + .5 * clamp(p.light / 100, 0, 1));
    for (let i = 1; i < 9; i++) { const l = S.lamps[i - 1], A = u.uA.value[i]; if (l) { A.set(l.x / U, 1.8, l.y / U, dryR(l) / U); u.uC.value[i].set(...GC[l.g]); } else A.set(0, 0, 0, 0); }
    /* places left over: pools of warm wax hold the water off too */
    { let i = Math.min(8, S.lamps.length) + 1; for (let n = z.pud.length - 1; n >= 0 && i < 9; n--) { const q = z.pud[n]; if (q.g === undefined) continue; u.uA.value[i].set(q.x / U, .3, q.y / U, q.r / U); u.uC.value[i++].set(...GC[q.g]).multiplyScalar(.35 * Math.min(1, q.t)); } }
    /* the two lit racks nearest to you. They stand far apart, so more are never in view */
    { let a = null, b = null, da = 1.7e6, db = 1.7e6; for (const c of z.lit) { const d = (c[0] - p.x) ** 2 + (c[1] - p.y) ** 2; if (d < da) { b = a; db = da; a = c; da = d; } else if (d < db) { b = c; db = d; } } for (const [i, c] of [[9, a], [10, b]]) { const A = u.uA.value[i]; if (c) { A.set(c[0] / U, 1.3, c[1] / U, CANDR / U); u.uC.value[i].set(1, .62, .25); } else A.set(0, 0, 0, 0); } }
    V.wave(z.waves, (m, w) => { const s = w.r / U; m.position.x = w.x / U; m.position.z = w.y / U; m.scale.set(s, s, 1); m.material.color.copy(w.kind === 'wick' ? V.G[w.g] : V.C[w.kind]); m.material.opacity = clamp((w.R - w.r) / (w.R * .3), 0, 1) * (w.kind === 'song' ? 1 : .8); });
    V.rip(z.rip, (m, r) => { const s = .25 + (1 - r.t) * 1.1; m.position.set(r.x / U, wy + .015, r.y / U); m.scale.set(s, s, 1); m.material.opacity = r.t * (WA ? .16 : .4); });
    V.wp(z.pud.filter(q => q.g !== undefined), (m, q) => { const s = q.r / U * 2.2 * Math.min(1, (q.T - q.t) * 5 + .3); m.position.x = q.x / U; m.position.z = q.y / U; m.scale.set(s, s, 1); m.material.color.copy(V.P[q.g]); m.rotation.z = q.x; m.material.opacity = Math.min(.45, q.t * .3); });
    /* the Cantor's call: rings that close in on him */
    V.call(S.en.some(e => e.chn?.m.id === 'call') ? CALL : NONE, (m, i) => { const e = S.en.find(e => e.chn?.m.id === 'call'), q = (t * .8 + i / 3) % 1, s = (90 + 530 * (1 - q)) / U; m.position.x = e.x / U; m.position.z = e.y / U; m.scale.set(s, s, 1); m.material.opacity = .55 * Math.sin(q * Math.PI); });
    V.pud(z.pud.filter(q => q.g === undefined), (m, q) => { const s = q.r / U * 1.5 * Math.min(1, (q.T - q.t) * 5 + .3); m.position.set(q.x / U, .05, q.y / U); m.scale.set(s, s, 1); m.material.opacity = Math.min(.95, q.t * .7); });
    V.fl(z.floods, (m, f) => { const L = 105; m.position.set((f.x + Math.cos(f.a) * (f.s - L / 2)) / U, .32, (f.y + Math.sin(f.a) * (f.s - L / 2)) / U); m.rotation.y = -f.a; m.scale.set(L / U, f.w * 2.3 / U, 1); m.material.color.copy(f.g === undefined ? V.FC : V.G[f.g]); });
    /* a slow ring round a Wick that sleeps, and the color the organ is tuned to */
    V.sl(S.lamps.filter(l => l.zz > 0), (m, l) => { const q = (t * .6) % 1, s = .5 + q * 1.1; m.position.x = l.x / U; m.position.z = l.y / U; m.scale.set(s, s, 1); m.material.color.copy(V.C.wake); m.material.opacity = .8 * (1 - q); });
    V.key(S.en.filter(e => e.k === 'boss' && e.key !== undefined && !e.gone && !(e.broken > 0)), (m, e) => { const s = KEYR / U * 1.02; m.position.x = e.x / U; m.position.z = e.y / U; m.scale.set(s, s, 1); m.material.color.copy(V.G[e.key]); m.material.opacity = (e.on ? .75 : .32) * (e.kt < 2 ? .5 + .5 * Math.sin(t * 12) : 1); });
    if (V.trio) { V.trio.forEach((o, g) => { const on = (F.trio2 || 0) >> g & 1, k = on ? 1 : Math.min(1, z.st[g] / 1.5); o.f.visible = !!on; o.d.material.opacity = .3 + .5 * k + .06 * Math.sin(t * 2 + g * 2); }); V.kn.visible = F.trio2 !== 7 && !(z.kn > 0); }
    { const N = V.near; N.length = 0; for (const q of z.trail) if (Math.abs(q[0] - p.x) < 900 && Math.abs(q[1] - p.y) < 800) N.push(q); V.tr(N, (m, q) => { const k = Math.max(0, Math.sin(q[2] * .55 - t * 4)), s = .5 + .85 * k * k; m.position.set(q[0] / U + Math.sin(q[2] * 2.4) * .16, .4 + .12 * Math.sin(t * 1.6 + q[2]), q[1] / U); m.scale.set(s, s, 1); }); }
    const f = z.fish; V.fish.visible = !!f; if (f) { V.fish.position.set(f.x / U, wy + .01, f.y / U); V.fish.rotation.y = -f.a + Math.sin(f.t * .7) * .05; V.fishM.opacity = clamp(Math.min(f.t / 2, (16 - f.t) / 2), 0, 1) * .8 * clamp((z.lv - .35) * 5, 0, 1) * clamp((z.lv - h01(f.x, f.y)) * 6 + .35, .1, 1); }
    const swing = b => { b.v += (-b.a * 22 - b.v * .55) * dt; b.a = clamp(b.a + b.v * dt, -.42, .42); b.pv.rotation.z = b.a; b.pv.rotation.x = b.a * .25; }, lum = q => Math.round(clamp(q, 0, .9) * 20) / 20, next = !F.hymn2 && (F.hymnN || F.wall2) ? F.hymnN || 0 : -1;
    V.b.forEach((b, i) => { const q = z.bells[i]; if (q.swing > 0) { b.v += q.swing * 2.3; q.swing = 0; } swing(b); b.gl.material = G3.haloMat('#ffc860', lum(q.cd > 0 ? .06 : (i === next ? .55 : .3) + .07 * Math.sin(t * 2 + i) + q.hits * .15)); });
    V.hb.forEach((b, i) => { if (z.hb[i] === 1) { b.v = 2.4; z.hb[i] = .99; } z.hb[i] = Math.max(0, z.hb[i] - dt * 1.4); swing(b); b.gl.material = G3.haloMat('#ffc860', lum(.12 + z.hb[i] * .75)); });
    if (z.tsw > 0) { V.toll.v += 2.4; z.tsw = 0; } V.toll.gl.material = G3.haloMat('#ffc860', lum(his(S) && !(z.tcd > 0) ? .4 + .1 * Math.sin(t * 3) : .12)); V.toll.v += Math.sin(t * .9) * .25 * dt; swing(V.toll); V.book.visible = !F.school2; V.heap.visible = !F.font2 && !z.guard;
    V.wv += ((z.drain > 36 ? 5 : z.drain > 0 ? 0 : z.wcd > 0 ? -.35 : 0) - V.wv) * Math.min(1, dt * 3); V.wheel.rotation.z += V.wv * dt;
    V.can.forEach((c, i) => { c[0].visible = c[1].visible = !!((F.vot2 || 0) >> i & 1); }); V.pool.forEach((m, i) => { m.visible = !((F.pool2 || 0) >> i & 1); m.scale.setScalar(.7 + .5 * Math.max(0, Math.sin(t * 1.9 + i))); });
    const left = F.lantern2; V.lan.visible = left !== 'taken'; V.lg.material = G3.haloMat(left === 'left' ? '#8fc8ff' : '#ff9a3c', z.lv > .2 ? .6 : .9); V.lg.scale.setScalar(3.6 + .4 * Math.sin(t * 2.3) + .2 * Math.sin(t * 7.1)); V.ld.position.y = wy + .02;
  }
  /* the minimap: where the water stands now (only where you have been), and the bells. The bell the hymn waits for calls from anywhere */
  let scr = null;
  function map(c, k, ox, oy, known) {
    const S = LTZ.api.S, z = S.zs, F = S.flags; if (z.lv === undefined || !MM) return;
    const pic = () => { const cv = document.createElement('canvas'); cv.width = NX; cv.height = NY; return cv; }, Q = 200 / CELL;
    if (!mm) { const f = heights(); mm = Array.from({ length: 9 }, (_, n) => { const cv = pic(), x = cv.getContext('2d'), im = x.createImageData(NX, NY), lv = LOW + (HIGH - LOW) * n / 8; for (let i = 0; i < NX * NY; i++) if (f[i] < lv) im.data.set([60, 150, 165, 90], i * 4); x.putImageData(im, 0, 0); return cv; }); }
    scr = scr || pic(); const x = scr.getContext('2d'), i0 = Math.max(0, Math.floor(-ox / k / 200)), j0 = Math.max(0, Math.floor(-oy / k / 200)), i1 = Math.min(Math.ceil(W / 200), Math.ceil((c.canvas.width - ox) / k / 200)), j1 = Math.min(Math.ceil(H / 200), Math.ceil((c.canvas.height - oy) / k / 200));
    x.clearRect(0, 0, NX, NY); x.drawImage(mm[clamp(Math.round((z.lv - LOW) / (HIGH - LOW) * 8), 0, 8)], 0, 0); for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) if (!known(i * 200 + 100, j * 200 + 100)) x.clearRect(i * Q, j * Q, Q, Q);
    c.drawImage(scr, ox - CELL / 2 * k, oy - CELL / 2 * k, NX * CELL * k, NY * CELL * k);
    const next = !F.hymn2 && (F.hymnN || F.wall2) ? F.hymnN || 0 : -1, cw = c.canvas.width, ch = c.canvas.height;
    BELLS.forEach((b, i) => {
      if (i !== next && !known(b[0], b[1])) return; const s = 1.8 + i * .5; let X = ox + b[0] * k, Y = oy + b[1] * k; if (i === next) { X = clamp(X, 8, cw - 8); Y = clamp(Y, 8, ch - 8); }
      c.fillStyle = z.bells[i].cd > 0 ? 'rgba(224,192,112,.4)' : '#e0c070'; c.beginPath(); c.moveTo(X, Y - s - 1); c.lineTo(X + s, Y + s); c.lineTo(X - s, Y + s); c.fill(); if (i === next) { c.strokeStyle = '#ffe2a0'; c.lineWidth = 1.2; c.beginPath(); c.arc(X, Y, s + 3 + 1.5 * Math.sin(S.t * 3), 0, TAU); c.stroke(); }
    });
    if (TRIO && known(TRIO.x, TRIO.y)) TRIO.s.forEach((p, g) => { c.globalAlpha = (F.trio2 || 0) >> g & 1 ? 1 : .55; c.fillStyle = LTZ.api.GODS[g].c; c.beginPath(); c.arc(ox + TRIO.x * k + (g - 1) * 4, oy + p[1] * k, 1.6, 0, TAU); c.fill(); }); c.globalAlpha = 1;
    c.fillStyle = '#ffb45a'; for (const q of z.lit) if (known(q[0], q[1])) c.fillRect(ox + q[0] * k - 1.2, oy + q[1] * k - 1.2, 2.4, 2.4);
  }

  const N = ['the Sunken Door', 'the Fallen Rose', 'the Front Pew', 'the Silent Pipes', 'the Buried Singers', 'the Empty Stalls', 'the Four Pillars', 'the Last Candles'];
  LTZ.extend(Zi, {
    models: ['chorister', 'font', 'bell', 'frame', 'pew', 'stall', 'pipes', 'pillar', 'rack', 'weed', 'silt', 'wall', 'lantern', 'stone'].map(m => 'z2/z2' + m),
    roster: { shade: [1, 38], moth: [1, 20], spit: [1, 18], husk: [1, 12], chorister: [1, 30] },
    elites: { 1: ['wick'], 2: ['knight'], 3: ['thief', 'fontbearer'], 4: ['wick', 'thief'], 5: ['knight', 'wick', 'fontbearer'], 6: ['thief', 'knight', 'fontbearer'], 7: ['wick'] },
    altNames: N.map(n => 'Altar of ' + n),
    land: { room: 'rect', path: 'bend', half: [118, 190], loops: .42, rooms: 16, roomR: [225, 330], walk: .5, startR: 300, altarR: 215, lairR: 350, chestR: 125, arrange,
      sites: [{ id: 'bell', n: 5, r: 235, shape: 'round' }, { id: 'hymn', r: 185, near: 2300 }, { id: 'lantern', r: 265, shape: 'blob', far: 1300 }, { id: 'wheel', r: 205, far: 1000 }, { id: 'font', r: 255, shape: 'round', far: 1500 }, { id: 'school', r: 285, shape: 'blob', far: 900 }] },
    cols: { n: 0 }, decor: [{ m: 'z2weed', n: 170, h: [.45, 1], keep: 90 }, { m: 'z2silt', n: 90, h: [.22, .42], keep: 210 }], wall: 'z2wall', wallLen: 4, wallH: 2.6, tiles: false,
    hemi: ['#7fb0c0', '#1c3038', .3], ground, enter, step, build, draw, map
  });
})();
