/* zone 4: THE MOTH ORCHARD. Ysme's garden: pale trees in rows, cocoons, fruit made of light, a stillness that is kind until it is not.
   Own things: cocoons (open them in time, or they hatch), freed moths that take a blow for you, fruit eaten at a price, soft hollows that mend you and then hold you,
   Sister Wren's snuffed lamp, a contented Shade, a Gardener who turns when you leave, a Saint who can be robbed if you walk softly.
   Models are made in tools/blender/z4. Story flags set here: wrenLamp, wrenNotes (+1, note4), z4freed (moths let out), z4shade ('stay'|'rose'), z4saint ('slept'). */
(() => {
const TAU = Math.PI * 2, U = 40, WW = 4400, WH = 3000, hyp = Math.hypot, sin = Math.sin, cos = Math.cos;
const here = G => G.S.zone === 3, zs = G => G.S.zs, dm = (G, d) => d * (1 + G.lv() * .03);
let seed = 4177; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, RR = (a, b) => a + R() * (b - a);

/* ---------------------------------------------------------------- the map: an orchard planted in rows, with clearings */
const ALT = [[2200, 1560], [940, 2520], [3060, 2590], [470, 1560], [3900, 1180], [1560, 400], [3240, 440], [2250, 2790]];
const CHEST = [[250, 2730, 'z4gcloak'], [4150, 320, 'z4mwcloak'], [2360, 230, 'z4ghat'], [4160, 2740, 'z4mwgloves']];
const GARD = [720, 760], SAINT = [3740, 2080], WREN = [2990, 1300], NOTE = [1330, 2130], POND = [1500, 1230], WALLR = 430;
const HOLLOW = [[2620, 830], [1980, 2210], [3380, 1660], [640, 2080], [2860, 2130], [1080, 1640]], HR = 105;
const keep = [[ALT[0][0], ALT[0][1], 270], ...ALT.slice(1).map(a => [a[0], a[1], 175]), ...CHEST.map(c => [c[0], c[1], 110]), [...GARD, WALLR + 45], [...SAINT, 320], [...WREN, 150], [...NOTE, 100], [...POND, 215], ...HOLLOW.map(h => [h[0], h[1], HR + 45])];
const free = (x, y, pad = 0) => keep.every(k => hyp(x - k[0], y - k[1]) > k[2] + pad);
const TREES = [];
for (let row = 0, y = 250; y < WH - 170; row++, y += 292) for (let x = 210 + (row % 2) * 165; x < WW - 150; x += 330) {
  const a = x + RR(-42, 42), b = y + RR(-38, 38);
  if (free(a, b) && R() > .06) TREES.push({ x: a, y: b, r: 23, m: 'z4tree' + (1 + (R() * 3 | 0)), h: RR(2.15, 2.7), ry: R() * TAU });
}
/* the oldest tree leans over Wren's lamp; the Saint's stone cradle stands behind him */
const SOLIDS = [...TREES, { x: WREN[0] + 105, y: WREN[1] - 95, r: 32, m: 'z4old', h: 3.7, ry: .6 }, { x: SAINT[0], y: SAINT[1] - 190, r: 52, m: 'z4cradle', h: 1.5, ry: 0 }, { x: NOTE[0], y: NOTE[1] - 40, r: 24, m: 'z4note', h: 1.7, ry: 0 }];
const clear = (x, y, pad) => TREES.every(t => hyp(x - t.x, y - t.y) > pad) && x > 170 && y > 170 && x < WW - 170 && y < WH - 170;
const scatter = (n, gap, pad, extra = []) => { const L = []; for (let i = 0; i < 6000 && L.length < n; i++) { const x = RR(180, WW - 180), y = RR(180, WH - 180); if (free(x, y, 40) && clear(x, y, pad) && [...L, ...extra].every(q => hyp(x - q.x, y - q.y) > gap)) L.push({ x, y }); } return L; };
const FRUIT = scatter(7, 620, 75), COC = scatter(17, 400, 78, FRUIT);

/* distance from a point to the line between two enemies, and how far along it */
const SEGD = (px, py, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, n = dx * dx + dy * dy || 1, q = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / n)); return [hyp(a.x + dx * q - px, a.y + dy * q - py), q]; };
const once = (G, k, t, d = 6) => { if (G.S.seen['z4' + k]) return; G.S.seen['z4' + k] = 1; G.say(t, d); };
/* a line of light between two enemies, drawn as a child of the first one's body: world place -> the body's own space */
const line3 = (G3, v, color, glow) => {
  const T = G3.T, g = new T.Group(), add = (c, opacity) => { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: c, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending })); m.frustumCulled = false; g.add(m); return m; };
  g.m = add(color, .85); g.w = add(glow, .28); g.b = [0, 1, 2].map(() => { const s = G3.sprite(glow, .55, .9); g.add(s); return s; }); g.visible = false; v.add(g); return g;
};
const aim3 = (g, v, x0, y0, x1, y1, h0, h1, t, wide = 1) => {
  const k = v.scale.x || 1, c = cos(v.rotation.y), s = sin(v.rotation.y), L = (x, y, h) => { const dx = x / U - v.position.x, dz = y / U - v.position.z; return [(dx * c - dz * s) / k, h / k, (dx * s + dz * c) / k]; };
  const a = L(x0, y0, h0), b = L(x1, y1, h1), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = hyp(dx, dy, dz) || .01;
  for (const [m, w] of [[g.m, .045], [g.w, .2]]) { m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.rotation.set(0, -Math.atan2(dz, dx), Math.asin(dy / len), 'YZX'); m.scale.set(len, w * wide / k * (1 + .25 * sin(t * 17)), w * wide / k); }
  g.b.forEach((q, i) => { const u = (t * .7 + i / 3) % 1, z = .55 * wide / k * (.7 + .3 * sin(u * Math.PI)); q.position.set(a[0] + dx * u, a[1] + dy * u, a[2] + dz * u); q.scale.set(z, z, 1); });
};

/* ---------------------------------------------------------------- enemies */
LTZ.kind('gardener', { name: 'Gardener', hp: 58, sp: 74, dmg: 8, r: 14, em: 9, model: 'z4gardener', h: 2.05, walk: 1.15, near: 20, base: 'shade',
  hint: 'A Gardener. Its thread of light mends other enemies. Stand in the thread and it mends you instead.',
  ai(G, e, dt, o) {
    const p = G.S.p; if (e.sap == null) { e.sap = 55; e.tg = null; e.lk = 0; }
    e.lk -= dt; if (e.lk <= 0) { e.lk = .4; let b = null, bs = .97, pd = 420; e.pal = null;
      for (const q of G.S.en) { if (q === e || q.gone || q.broken || q.k === 'gardener' || q.hid) continue; const d = G.D(q, e); if (d < pd) { pd = d; e.pal = q; } if (d < 330 && q.hp / q.max < bs) { bs = q.hp / q.max; b = q; } } e.tg = b; }
    if (e.dry) { e.sap += dt * 9; if (e.sap > 30) e.dry = 0; }
    const t = e.tg; e.pour = 0; if (t && (t.gone || t.broken)) e.tg = null;
    else if (t && t.hp < t.max && !e.dry && G.D(t, e) < 350) {
      e.sap -= dt * 11; if (e.sap <= 0) e.dry = 1; e.pour = 1; const q = SEGD(p.x, p.y, e, t);
      if (q[0] < 17 && q[1] > .06 && q[1] < .94) { e.steal = 1; p.light = Math.min(G.maxL(), p.light + 6 * dt); e.st = (e.st || 0) + dt; if (e.st > .7) { e.st = 0; G.word(p.x, p.y - 34, '+4', '#a9e2ff'); G.snd(720, .1, 'sine', .025, 900); } }
      else { e.steal = 0; t.hp = Math.min(t.max, t.hp + Math.min(t.max * .09, 15 + G.lv() * 1.2) * (t.k === 'boss' ? .6 : 1) * dt); }
    }
    /* it keeps its friends between you and it; alone, it comes for you with the hook */
    const d = G.D(p, e), mate = e.tg || e.pal; if (e.roam && !e.agro) return;
    if (mate) { if (d < 210) { o.tx = e.x * 2 - p.x; o.ty = e.y * 2 - p.y; } else if (G.D(mate, e) > 170) { o.tx = mate.x; o.ty = mate.y; } else o.sp = 0; if (e.pour) o.sp *= .5; }
  },
  look(G3, v) { const w = v.u; w.th = line3(G3, v, '#c9efff', '#6fc4ff'); const s = G3.sprite('#8fd4ff', 1.3, .5); s.position.set(0, 1.85, 0); v.add(s); w.gs = s; if (w.play) { const p0 = w.play; w.play = (n, f, one) => p0(w.pour && n === 'Walking' && w.R.act.Pour ? 'Pour' : n, f, one); } },
  pose(v, e, o, w) { if (!w.th) return; w.pour = !!e.pour && !o.br; const on = w.pour && e.tg && !e.tg.gone; w.th.visible = !!on; w.gs.visible = !o.br; if (on) { if (e.steal) aim3(w.th, v, e.x, e.y, o.p.x, o.p.y, 1.05, 1.1, o.t, 1.5); else aim3(w.th, v, e.x, e.y, e.tg.x, e.tg.y, 1.05, .9, o.t, 1.2); } } });

LTZ.kind('swaddled', { name: 'Swaddled', hp: 62, sp: 96, dmg: 9, r: 15, em: 7, model: 'z4bundle', h: 1.75, sway: 'robe', base: 'shade',
  hint: 'A pilgrim the Orchard wrapped up. If it catches you, it holds on. Dash to get loose.',
  ai(G, e, dt, o) { e.hop = (e.hop ?? Math.random()) + dt * 1.35; const q = e.hop % 1; e.air = q < .55 ? sin(q / .55 * Math.PI) : 0; o.sp *= q < .55 ? 1.75 : .05; },
  touch(G) { G.S.z4hold = G.S.t + 1.1; G.word(G.S.p.x, G.S.p.y - 34, 'held', '#f0e6cc'); G.snd(180, .3, 'triangle', .05, 90); },
  die(G, e, how) { if (how !== 'kill') return; G.fx(e.x, e.y, '#f0e6cc', 14, 120); if (G.S.en.length < 60 && Math.random() < .4) { const m = G.spawn('moth', { x: e.x, y: e.y }); if (m) { m.roam = 1; m.agro = 1; m.home = { x: e.x, y: e.y }; once(G, 'inside', 'Something else was wrapped up in there with it.'); } } },
  pose(v, e, o, w) { const a = o.br ? Math.abs(sin(o.t * 9)) : e.air || 0, q = 1 - a; w.body.position.y = a * .55; w.body.scale.set(1 + q * .05 - a * .04, 1 - q * .06 + a * .08, 1 + q * .05 - a * .04); w.body.rotation.x = a * .16; w.body.rotation.z = sin((e.hop || 0) * 3.1) * .10; } });

/* the Ash Choir: a leader and two singers turn around a point that drifts toward you; a thread of fire runs between those still singing */
const singing = q => q && !q.gone && !(q.broken > 0);
function choir(G, e, dt, o) {
  const p = G.S.p;
  if (e.k === 'ashchoir' && !e.tr) { const tr = e.tr = { m: [e], a: Math.random() * TAU, x: e.x, y: e.y, u: 0 }; for (let i = 0; i < 2; i++) { const q = G.spawn('z4singer', { x: e.x, y: e.y }); if (q) { q.tr = tr; q.roam = e.roam; q.agro = e.agro; q.home = e.home; tr.m.push(q); } } }
  const tr = e.tr; if (!tr) return; const L = tr.m.filter(singing), i = L.indexOf(e);
  if (e.agro) for (const q of L) q.agro = 1;
  if (L.length < 2) { e.nx = null; return; }
  if (i === 0) { const d = hyp(p.x - tr.x, p.y - tr.y) || 1; tr.a += dt * .85; tr.u += dt; if (d > 24 && (!e.roam || e.agro)) { const s = Math.min(82 * o.sp / 70, d); tr.x += (p.x - tr.x) / d * s * dt; tr.y += (p.y - tr.y) / d * s * dt; } }
  const rr = 118 + 55 * sin(tr.u * .7), a = tr.a + i * TAU / L.length, tx = tr.x + cos(a) * rr, ty = tr.y + sin(a) * rr * .92, d = hyp(tx - e.x, ty - e.y) || 1, v = Math.min(d * 5, 215 * o.sp / 70);
  e.x += (tx - e.x) / d * v * dt; e.y += (ty - e.y) / d * v * dt;
  const nx = L.length === 2 && i === 1 ? null : L[(i + 1) % L.length]; e.nx = nx;
  if (nx && e.born > 1.7 && nx.born > 1.7 && !(e.roam && !e.agro)) { const q = SEGD(p.x, p.y, e, nx); if (q[0] < 11 && q[1] > .08 && q[1] < .92 && !(p.dash > 0)) G.hurt(12 * (1 + G.lv() * .04)); }
  return true;
}
const choirLook = (G3, v) => { const w = v.u; w.th = line3(G3, v, '#ffd9a0', '#ff6a26'); const s = G3.sprite('#ff8a3c', 1.5, .5); s.position.y = 1.5; v.add(s); w.gs = s; };
const choirPose = (v, e, o, w) => { if (!w.th) return; const n = e.nx, on = n && !o.br && singing(n); w.th.visible = !!on; w.gs.visible = !o.br; if (on) { const q = Math.min(e.born, n.born) / 1.7; aim3(w.th, v, e.x, e.y, n.x, n.y, 1.25, 1.25, o.t * 1.6, q < 1 ? .35 : 1.5); } w.body.rotation.x = .12 + .1 * sin(o.t * 2 + (e.ph || 0)); };
LTZ.kind('ashchoir', { elite: 'Ash Choir', sz: 1.12, hp: 190, sp: 70, dmg: 12, r: 17, em: 15, model: 'z4ashchoir', h: 2.0, hover: .35, sway: 'flap', base: 'moth',
  hint: 'An Ash Choir. The thread between them burns: dash through it. The leader shares its pain while the others still sing.', ai: choir, look: choirLook, pose: choirPose,
  hurt(G, e, d) { const n = e.tr ? e.tr.m.filter(q => q !== e && singing(q)).length : 0; if (n && !(e.sw > G.S.t)) { e.sw = G.S.t + 1.4; G.word(e.x, e.y - 40, 'shared', '#ffb27a'); } return d * (n ? .45 : 1); } });
LTZ.kind('z4singer', { name: 'Ash Singer', hp: 78, sp: 70, dmg: 9, r: 14, em: 6, model: 'z4ashchoir', h: 1.75, hover: .35, sway: 'flap', base: 'moth', ai: choir, look: choirLook, pose: choirPose });

/* ---------------------------------------------------------------- moths, cocoons, holds */
const addMoth = (G, n) => { const Z = zs(G), a = Z.moths || 0; Z.moths = Math.min(3, a + n); return Z.moths - a; };
const arm = (G, c) => G.spot({ id: c.id, x: c.x, y: c.y, r: 66, h: 1.9, mark: false, label: 'open the cocoon', use: () => openCoc(G, c) });
function addCoc(G, x, y, tmp) { const Z = zs(G); if (tmp && Z.coc.length >= 24) return; const c = { x, y, st: tmp ? 1 : 0, t: tmp ? 7 : 9, tmp, id: 'coc' + (Z.cid = (Z.cid || 0) + 1), a: 0 }; Z.coc.push(c); arm(G, c); return c; }
function openCoc(G, c) {
  if (c.st > 1) return; c.st = 2; c.t = 0; G.unspot(c.id); G.fx(c.x, c.y, '#ffdca0', 22, 170); G.ring(c.x, c.y, 80, '#ffdca0'); G.snd(520, .5, 'sine', .07, 1040);
  for (let i = 0; i < 2; i++) G.ember(c.x + (i ? 16 : -16), c.y + 14, 5); G.drop(c.x, c.y, 1, 1); G.S.flags.z4freed = (G.S.flags.z4freed || 0) + 1;
  if (addMoth(G, 1)) once(G, 'free', 'A moth crawls out and settles on your light. It will take one blow for you.');
}
const angryMoths = (G, x, y, n) => { for (let i = 0; i < n && G.S.en.length < 60; i++) { const m = G.spawn('moth', { x, y }); if (m) { m.roam = 1; m.agro = 1; m.home = { x, y }; } } };
function hatch(G, c) { c.st = 2; c.t = 0; G.unspot(c.id); G.fx(c.x, c.y, '#b8c4e0', 18, 160); G.snd(260, .5, 'sawtooth', .04, 120); angryMoths(G, c.x, c.y, 2); }
LTZ.mod('speed', (G, v) => { const S = G.S; if (S.z4hold > S.t) v *= .3; if (S.z4drowse > S.t) v *= .6; if (here(G)) { v *= 1 - .07 * (S.zs.heavy || 0); if (S.zs.held > 0) v = 0; } return v; });
LTZ.mod('taken', (G, v, quiet) => { if (quiet || !here(G) || !(zs(G).moths > 0) || v < 2) return v; const p = G.S.p; zs(G).moths--; G.fx(p.x, p.y, '#cfe4ff', 14, 150); G.word(p.x, p.y - 52, 'a moth took it', '#cfe4ff'); return v * .3; });
LTZ.on('dash', G => { G.S.z4hold = 0; if (!here(G)) return; const Z = zs(G); if (Z.held > 0) { Z.held = 0; Z.hol = 0; G.fx(G.S.p.x, G.S.p.y, '#9fb4a8', 16, 150); } stir(G, 40); });
LTZ.on('shot', G => { if (here(G)) stir(G, 16); });
LTZ.on('plant', G => { if (here(G)) stir(G, 45); });
LTZ.on('dawn', G => { if (here(G)) zs(G).heavy = 0; });
LTZ.on('night', G => { G.S.z4hold = G.S.z4drowse = 0; });        // the clock starts again each night
const manual = G => G.S.p.cd > .04;                              // the player just struck by hand (orbiting embers, wisps and novas do not wake or anger anyone)

/* ---------------------------------------------------------------- THE GARDENER: mends everything near her, you too, until you try to leave */
const kindTurn = (G, e, t) => { e.kind = 0; e.acd = 1.3; e.sum = 6; const Z = zs(G); Z.wall = 1; Z.wr = WALLR; Z.kr = 0; G.say(t, 5); G.shake(.5); G.buzz(400, .8, .6); G.snd(90, 1.1, 'sawtooth', .08, 45); G.ring(e.home.x, e.home.y, WALLR, '#a9e2ff'); };
const ROW = (e, a, i) => ({ line: [e.x, e.y, a + i * .42, 560, 26] });
const GARDENER = { n: 'The Gardener', model: 'z4keeper', h: 5.0, sz: .95, hp: 11500, walk: 1.25, at: GARD, col: '#8fd4ff', drop: 'z4pgloves', sum: null, ring: 9, every: 7.5, c: '170,215,255',
  found: 'Someone is singing to the roots. She does not look up.', falls: 'She sets the shears down in the grass. The roots let go of everything they were holding.', kneel: 'The Gardener kneels in her own roots. Strike her down, or wait and let her leave.',
  base: [],
  moves: [
    { id: 'snip', min: 0, max: 240, wind: .85, w: 3, cd: [1.4, 2.3], anim: 'Slam', aim: true, tele: (e, A) => [{ cone: [e.x, e.y, A.a, 250, .5] }],
      run(G, e, A) { const p = G.S.p; G.snd(1500, .12, 'square', .04, 700); G.shake(.3); G.fx(e.x + cos(A.a) * 130, e.y + sin(A.a) * 130, '#dfeeff', 18, 220); if (G.inShape({ cone: [e.x, e.y, A.a, 250, .5] }, p, 6)) G.hurt(dm(G, 26)); G.area({ shape: { cone: [e.x, e.y, Math.atan2(p.y - e.y, p.x - e.x), 290, .34] }, t: .7, dmg: 22, c: '#ff6a4a', r: 80 }); } },
    { id: 'roots', min: 120, max: 520, wind: .7, w: 3, cd: [1.8, 2.8], anim: 'Cast', dur: 1.9, tele: e => [{ circle: [e.x, e.y, 80] }], run(G, e, A) { A.u = 0; },
      chan(G, e, dt, A) { A.u -= dt; if (A.u <= 0) { A.u = .34; const { x, y } = G.S.p; G.area({ x, y, r: 62, t: .72, dmg: 17, c: '#9fd6a8', then: g => g.fx(x, y, '#d8d4cc', 8, 200) }); } } },
    { id: 'rows', min: 0, max: 520, wind: .9, w: 2, cd: [2, 3], anim: 'Cast', tele: (e, A) => [-1, 0, 1].map(i => ROW(e, A.a, i)),
      run(G, e, A) { let hit = 0; for (const i of [-1, 0, 1]) { const s = ROW(e, A.a, i), a = s.line[2]; for (let k = 1; k < 9; k++) G.fx(e.x + cos(a) * k * 64, e.y + sin(a) * k * 64, '#cfd6e4', 3, 160); if (!hit && G.inShape(s, G.S.p, 5)) { hit = 1; G.hurt(dm(G, 24)); } } if (e.p2) for (const i of [-.5, .5]) G.area({ shape: ROW(e, A.a, i), t: .75, dmg: 20, c: '#ff6a4a' }); G.snd(130, .4, 'square', .05, 60); } },
    { id: 'rain', min: 0, max: 900, wind: .8, w: 1.4, cd: [1.5, 2.2], anim: 'Cast', if: (G, e) => e.hp < e.max * .92 && !(zs(G).rain || []).length,
      run(G, e) { const Z = zs(G), h = e.home, a = Math.random() * TAU; Z.rain = [{ x: e.x, y: e.y, r: 105, t: 6.5 }, { x: h.x + cos(a) * 230, y: h.y + sin(a) * 230, r: 105, t: 6.5 }]; once(G, 'rain', 'Her rain mends whoever stands in it. That means you as well.'); G.snd(660, .8, 'sine', .05, 990); } }],
  tick(G, e, dt) {
    const S = G.S, p = S.p, Z = zs(G), h = e.home, dx = p.x - h.x, dy = p.y - h.y, d = hyp(dx, dy) || 1; if (e.kind === undefined) { e.kind = 1; e.near = 0; e.kt = 0; }
    if (e.kind) {
      e.x = h.x; e.y = h.y; e.acd = 2; e.sum = 8; Z.kr = 340; if (d < 290) e.near = 1;
      if (e.near && d < 340) { e.kt += dt; p.light = Math.min(G.maxL(), p.light + 9 * dt); if (e.kt > 1.2) once(G, 'kind', 'Light falls from her hands. It is warm. She would like you to stay.', 6); for (const q of S.en) if (q !== e && !q.gone && !q.broken && G.D(q, e) < 340) q.hp = Math.min(q.max, q.hp + q.max * .08 * dt); }
      if (e.near && d > 352) kindTurn(G, e, '"Where are you going?"'); return;
    }
    Z.wr += ((e.p2 ? 350 : WALLR) - Z.wr) * Math.min(1, dt * .8);
    /* the wall of roots: walking into it hurts and pushes you back. A dash goes through */
    if (Math.abs(d - Z.wr) < 24 && !(p.dash > 0)) { const k = d < Z.wr ? -1 : 1; p.x += dx / d * k * 260 * dt; p.y += dy / d * k * 260 * dt; if (!(p.inv > 0)) { G.hurt(dm(G, 9)); if (G.mode !== 'play') return; } }
    const ex = e.x - h.x, ey = e.y - h.y, ed = hyp(ex, ey), m = Z.wr - 70; if (ed > m) { e.x = h.x + ex / ed * m; e.y = h.y + ey / ed * m; }
    for (const r of Z.rain) if (hyp(e.x - r.x, e.y - r.y) < r.r) e.hp = Math.min(e.max, e.hp + e.max * .005 * dt);
  },
  phase2(G) { G.say('The garden closes in. "Stay. Stay. Stay."', 4); },
  hurt(G, e, d, by) { if (!e.kind && e.kind !== undefined) return d; if (by === 'you' && manual(G) && e.born > 1) { kindTurn(G, e, 'She looks at the wound, then at you. The roots begin to move.'); return d; } return 0; },
  end(G) { const Z = zs(G); Z.wall = 0; Z.rain = []; Z.kr = 0; },
  look(G3, v) { const s = G3.sprite('#8fd4ff', 4.2, .35); s.position.y = 4.4; v.add(s); } };

/* ---------------------------------------------------------------- THE SLEEPING SAINT: walk softly and take the hood, or wake him and earn it */
const saintOf = G => G.S.en.find(e => e.k === 'boss' && e.sleep && !e.gone);
function stir(G, n) { const e = saintOf(G); if (e && G.D(e, G.S.p) < 520) e.stir = Math.min(100, (e.stir || 0) + n); }
const wake = (G, e, t) => { e.sleep = 0; e.acd = 1.6; e.sum = 6; G.unspot('saint'); zs(G).lift = 0; G.say(t, 5); G.shake(.7); G.buzz(500, 1, .8); G.snd(55, 1.6, 'sawtooth', .1, 38); G.ring(e.x, e.y, 260, '#ffcf6a'); G.area({ x: e.x, y: e.y, r: 170, t: 1, dmg: 16, c: '#ff6a4a' }); };
const RINGS = [[70, 165], [165, 265], [265, 370]];
const SAINTB = { n: 'The Sleeping Saint', model: 'z4saint', h: 4.7, sz: 1, hp: 12500, walk: 1.0, at: SAINT, col: '#ffd47a', drop: 'z4shood', sum: 'shade', n2: 1, ring: 12, every: 8, c: '255,215,140',
  found: 'He sleeps standing up, leaning on nothing. Walk softly.', falls: 'He lies down at last, properly, like a person. The pillow is still warm.', kneel: 'The Saint kneels, and his eyes begin to close again. Strike him, or let him sleep.',
  base: ['charge'],
  moves: [
    { id: 'yawn', min: 0, max: 430, wind: .7, w: 2.4, cd: [1.8, 2.8], anim: 'Roar', dur: 1.9, tele: e => [{ circle: [e.x, e.y, 185] }],
      run(G, e) { G.area({ x: e.x, y: e.y, r: 185, t: 1.85, dmg: 34, c: '#ff6a4a', then: g => { g.shake(.6); g.snd(60, .6, 'square', .09, 32); } }); G.snd(420, 1.8, 'sine', .06, 120); once(G, 'yawn', 'He is yawning. Get away from him.', 3); },
      chan(G, e, dt) { const p = G.S.p, a = Math.atan2(e.y - p.y, e.x - p.x), d = G.D(e, p); if (d > 90 && d < 520 && !(p.dash > 0)) { p.x += cos(a) * 118 * dt; p.y += sin(a) * 118 * dt; G.push(p); } if (Math.random() < .5) { const b = Math.random() * TAU; G.fx(e.x + cos(b) * 200, e.y + sin(b) * 200, '#ffe6b0', 1, 60); } } },
    { id: 'lull', min: 0, max: 400, wind: .55, w: 2.2, cd: [2.2, 3.2], anim: 'Slam', tele: e => [{ circle: [e.x, e.y, 70] }],
      run(G, e) { G.snd(330, 1.2, 'sine', .06, 165); (e.p2 ? [2, 1, 0] : [0, 1, 2]).forEach((j, i) => { const [a, b] = RINGS[j], s = { ring: [e.x, e.y, a, b] }; G.area({ shape: s, x: e.x, y: e.y, r: b, t: (.85 + i * .45) * (e.p2 ? .9 : 1), dmg: 20, c: '#c79aff', then: g => { const q = g.S.p; if (g.inShape(s, q) && q.inv > .4) { g.S.z4drowse = g.S.t + 1.6; g.word(q.x, q.y - 34, 'drowsy', '#d9c4ff'); } } }); }); } },
    { id: 'cradles', min: 130, max: 640, wind: .7, w: 2, cd: [2, 3], anim: 'Cast',
      run(G, e) { const p = G.S.p, n = e.p2 ? 8 : 6; for (let i = 0; i < n; i++) { const a = i * TAU / (n - 1), d = i ? 128 + Math.random() * 70 : 0; G.area({ x: p.x + cos(a) * d, y: p.y + sin(a) * d, r: i ? 56 : 66, t: 1 + i * .09, dmg: 20, c: '#ffcf6a', sky: 1 }); } } }],
  tick(G, e, dt) {
    const S = G.S, p = S.p, Z = zs(G); if (e.sleep === undefined) { e.sleep = 1; e.stir = 0; G.spot({ id: 'saint', x: e.home.x, y: e.home.y + 40, r: 112, h: 5.4, mark: false, label: 'lift his hood', use: () => saintAsk(G, e) }); }
    if (!e.sleep) return; e.x = e.home.x; e.y = e.home.y; e.acd = 2; e.sum = 9;
    const mv = hyp(p.x - (e.px ?? p.x), p.y - (e.py ?? p.y)) / Math.max(dt, .001), d = G.D(p, e); e.px = p.x; e.py = p.y;
    e.stir = Math.max(0, Math.min(100, e.stir + (d < 300 && mv > 30 ? Math.min(1, mv / 170) * 58 : -26) * dt));
    if (e.stir > 45 && !(e.sw > S.t)) { e.sw = S.t + 3.2; G.word(e.x, e.y - 60, 'he stirs', '#ffcf6a'); G.snd(120, .4, 'sine', .05, 90); }
    if (Z.lift > 0) {
      if (mv > 25) { Z.lift = 0; e.stir = Math.min(100, e.stir + 35); G.say('The hood slips from your fingers.', 3); }
      else if ((Z.lift -= dt) <= 0) { S.done['L3-1'] = 1; S.lairSt[1].awake = 0; S.flags.z4saint = 'slept'; e.gone = true; G.unspot('saint'); G.fx(e.x, e.y, '#ffe6b0', 40, 180); G.ring(e.x, e.y, 200, '#ffe6b0'); G.ember(e.x, e.y + 60, 20); G.drop(e.x, e.y + 40, 1, 12); G.say('The hood comes away. He smiles, and sinks back into his dream, and is gone.', 6); G.give('z4shood'); return; }
    }
    if (e.stir >= 100) wake(G, e, 'His eyes open. Everyone he was dreaming of is gone.');
  },
  phase2(G) { G.say('He is wide awake now, and he remembers the dark.', 4); },
  hurt(G, e, d, by) { if (e.sleep === 0) return d; if (by === 'you' && manual(G) && e.born > .6) wake(G, e, 'You struck him in his sleep. His eyes open.'); return 0; },
  end(G) { G.unspot('saint'); },
  pose(v, e, o, w) {
    const q = w.slp = (w.slp ?? 1) + ((e.sleep ? 1 : 0) - (w.slp ?? 1)) * Math.min(1, o.dt * 3), s = e.stir || 0, r = w.R.root;
    r.position.y = q * (.35 + .16 * sin(o.t * 1.1)); r.rotation.x = -q * .30; r.rotation.z = q * (.13 * sin(o.t * .55) + (s > 45 ? .05 * sin(o.t * 21) : 0)); if (w.R.bone.Head) w.R.bone.Head.rotateX(q * .28);
    if (w.halo) { const k = e.sleep ? 3 : 5.2 + .4 * sin(o.t * 7); w.halo.scale.set(k, k, 1); }
  },
  look(G3, v) { const s = G3.sprite('#ffc766', 3, .4); s.position.y = 4.1; v.add(s); v.u.halo = s; } };
function saintAsk(G, e) {
  if (!e.sleep || e.gone) return;
  G.ask('The Sleeping Saint', 'He breathes about once a minute. His hood has slipped to the back of his head, and hangs by a thread.', [
    { b: 'Lift it, slowly', t: 'Then stand still until it comes away.', fn: g => { zs(g).lift = 2.4; g.say('Do not move.', 2.4); } },
    { b: 'Wake him', t: 'He will not thank you.', fn: g => wake(g, e, 'You say his name. His eyes open. Everyone he was dreaming of is gone.') },
    { b: 'Let him sleep', t: '' }]);
}

/* ---------------------------------------------------------------- THE MOTHER OF MOTHS */
const RAY = (e, a, i) => ({ line: [e.x, e.y, a + i * TAU / 6, 640, 20] });
const MOTHER = { n: 'The Mother of Moths', model: 'z4mother', h: 5.7, sz: 1, hp: 14000, walk: 1.3, sum: 'moth', n2: 2, every: 9, ring: 12, c: '205,220,255',
  arrive: 'The Mother of Moths has noticed that you are still awake.', kneel: 'The Mother kneels and folds her wings around herself. Strike her down, or let her go.',
  spared: 'She opens her arms. One by one the cocoons go dark, and what was in them walks out into the trees, blinking.', killed: 'Her wings come down like snow. In the branches, the Moths wake up all at once, and do not know where to go.',
  base: ['charge'],
  moves: [
    { id: 'dust', min: 0, max: 330, wind: .95, w: 2.6, cd: [1.7, 2.6], anim: 'Roar', aim: true, tele: (e, A) => [{ cone: [e.x, e.y, A.a, 350, .62] }],
      run(G, e, A) { const p = G.S.p; for (let i = 0; i < 26; i++) { const a = A.a + (Math.random() - .5) * 1.2, d = 60 + Math.random() * 270; G.fx(e.x + cos(a) * d, e.y + sin(a) * d, i % 2 ? '#dfe8ff' : '#a99ac8', 1, 160); } e.beat = 1; G.shake(.35); G.snd(240, .5, 'sawtooth', .05, 60);
        if (G.inShape({ cone: [e.x, e.y, A.a, 350, .62] }, p, 6) && !(p.dash > 0)) { G.hurt(dm(G, 25)); p.x += cos(A.a) * 70; p.y += sin(A.a) * 70; G.push(p); G.S.z4drowse = G.S.t + 1.2; } } },
    { id: 'silk', min: 0, max: 700, wind: .85, w: 2.2, cd: [2.2, 3.2], anim: 'Cast', tele: (e, A) => [0, 1, 2, 3, 4, 5].map(i => RAY(e, A.a, i)),
      run(G, e, A) { const p = G.S.p; let hit = 0; for (let i = 0; i < 6; i++) { const s = RAY(e, A.a, i), a = s.line[2]; for (let k = 2; k < 9; k++) G.fx(e.x + cos(a) * k * 70, e.y + sin(a) * k * 70, '#f2ecd8', 1, 60); if (!hit && G.inShape(s, p, 5) && !(p.dash > 0)) { hit = 1; G.hurt(dm(G, 22)); G.S.z4hold = G.S.t + .8; } G.area({ shape: RAY(e, A.a, i + .5), t: .95, dmg: 20, c: '#ff6a4a', quiet: 1 }); } G.snd(900, .3, 'triangle', .05, 300); } },
    { id: 'spiral', min: 90, max: 700, wind: .6, w: 1.8, cd: [2, 3], anim: 'Cast', dur: 2, run(G, e, A) { A.u = 0; A.n = 0; A.s = Math.random() < .5 ? 1 : -1; },
      chan(G, e, dt, A) { A.u -= dt; while (A.u <= 0) { A.u += .115; A.n++; for (const o of e.p2 ? [0, TAU / 3, TAU * 2 / 3] : [0, Math.PI]) G.bolt(e.x, e.y, A.a + A.n * .42 * A.s + o, 155, 12, '205,220,255', 4); } } },
    { id: 'cradle', min: 0, max: 700, wind: .8, w: 1.5, cd: [1.6, 2.4], anim: 'Cast', if: G => (zs(G).coc || []).filter(c => c.tmp && c.st < 2).length < 2,
      run(G, e, A) { const p = G.S.p; for (let i = 0; i < 3; i++) { const a = A.a + 1 + i * TAU / 3, x = G.clamp(p.x + cos(a) * 150, 90, WW - 90), y = G.clamp(p.y + sin(a) * 150, 90, WH - 90); G.area({ x, y, r: 48, t: 1, dmg: 15, c: '#ff9a6a', then: g => { if (here(g) && zs(g).coc) addCoc(g, x, y, 1); } }); } once(G, 'lay', 'She is planting cocoons. Open them before they hatch.', 4); } },
    { id: 'arms', p2: 1, min: 0, max: 620, wind: 1.7, w: 2.6, cd: [2.4, 3.4], anim: 'Roar', tele: e => [{ ring: [e.x, e.y, 235, 820] }],
      run(G, e) { const d = G.D(G.S.p, e); e.beat = 1; G.ring(e.x, e.y, 700, '#cfe0ff'); G.snd(200, 1, 'sine', .08, 400); G.area({ x: e.x, y: e.y, r: 215, t: 1.25, dmg: 28, c: '#ff6a4a' }); if (d > 235 && d < 820) { G.say('"Little light, little light, why would you go?"', 4); G.hurt(dm(G, 30)); } } }],
  tick(G, e, dt) {
    const S = G.S, Z = zs(G); e.beat = Math.max(0, (e.beat || 0) - dt * 1.4); if (Z.swarm > 0) Z.swarm -= dt;
    if (!e.greet && e.born > 2.5 && G.D(e, S.p) < 460) { e.greet = 1; if ((S.flags.z4freed || 0) >= 8) { Z.swarm = 9; e.stun = S.t + 3; e.hp -= e.max * .14; G.say('The moths you let out have come back. She stops to count them.', 6); G.ring(e.x, e.y, 220, '#cfe4ff'); G.snd(880, 1.2, 'sine', .06, 1320); } }
  },
  phase2(G) { G.say('She opens every wing she has. When she calls, go to her. Then get away.', 6); },
  pose(v, e, o, w) {
    const N = w.R.bone; if (!w.q0) { w.q0 = {}; for (const n of ['WingL', 'WingR', 'LowL', 'LowR', 'AntL', 'AntR']) if (N[n]) w.q0[n] = N[n].quaternion.clone(); w.E = new v.rotation.constructor(); w.Q = new v.quaternion.constructor(); }
    const br = o.br, big = e.atk || e.chn || e.ch > 0 ? 1 : 0, bt = e.beat || 0; w.wg = (w.wg || 0) + ((br ? -.9 : big ? .55 : 0) - (w.wg || 0)) * Math.min(1, o.dt * 5);
    const f = br ? 0 : sin(o.t * (e.ch > 0 ? 13 : 3.1)) * (.16 + .1 * big) + sin(o.t * 26) * .35 * bt;
    for (const n in w.q0) { const s = n.endsWith('L') ? 1 : -1, k = n.startsWith('Low') ? .7 : 1; if (n.startsWith('Ant')) w.E.set(.1 * sin(o.t * 1.7 + s), 0, .12 * s * sin(o.t * 1.3 + s)); else w.E.set(0, s * (f * 1.5 + (br ? .9 : 0)) * k, s * (w.wg * .5 + f * .5) * k); w.Q.setFromEuler(w.E); N[n].quaternion.copy(w.q0[n]).multiply(w.Q); }
  },
  look(G3, v) { const s = G3.sprite('#a9c8ff', 6, .3); s.position.set(0, 4.2, -.5); v.add(s); } };

/* ---------------------------------------------------------------- places to stop at */
const fruitSpot = (G, f) => G.spot({ id: f.id, x: f.x, y: f.y, r: 78, h: 2.1, mark: false, label: 'take the fruit', use: () => fruitAsk(G, f) });
function fruitAsk(G, f) {
  if (f.gone) return; const take = g => { f.gone = 1; g.unspot(f.id); g.fx(f.x, f.y, '#bfe6ff', 24, 160); };
  G.ask('A fruit made of light', 'It hangs so low that you could take it without meaning to. No one has picked one in a hundred years.', [
    { b: 'Eat it', t: '45 light now. You walk slower until dawn, a little more for each one you eat.', fn: g => { const Z = zs(g); take(g); g.heal(45); Z.heavy = Math.min(4, (Z.heavy || 0) + 1); g.snd(300, .5, 'sine', .07, 600); g.say(Z.heavy > 2 ? 'It tastes of being carried to bed. Your feet are very heavy.' : 'It tastes like being forgiven. Your feet are a little heavier.', 5); } },
    { b: 'Split it open for the moths', t: 'Three moths follow your light. Each takes one blow for you.', fn: g => { take(g); addMoth(g, 3); g.snd(620, .5, 'sine', .06, 930); g.say('Moths come down out of the branches and settle on your light. Each will take one blow for you.', 5); } },
    { b: 'Leave it', t: '' }]);
}
function wrenAsk(G) {
  const S = G.S, n = zs(G).moths || 0; if (S.flags.wrenLamp) { G.say('Her lamp burns steadily. The moths around it do not seem lost.', 4); return; }
  G.ask("Sister Wren's lamp", 'Snuffed, and set down with care. The wick is wound in silk. The ground around it is undisturbed. A few moths keep bumping against the cold glass.', [
    { b: 'Let your moths in', t: n >= 3 ? 'The three on your light go to hers.' : 'It needs three moths. You carry ' + n + '. Cocoons and fruit have more.', off: n < 3, fn: g => { zs(g).moths = 0; g.S.flags.wrenLamp = true; g.ring(WREN[0], WREN[1], 260, '#ffdca0'); g.fx(WREN[0], WREN[1], '#ffdca0', 46, 240); g.snd(392, 1.4, 'sine', .1, 784); g.buzz(400, .5, .5); g.drop(WREN[0], WREN[1] + 30, 1, 12); g.heal(40); g.say('The silk catches, and holds. Scratched inside the glass: "If you can read this, I did not stay." - W.', 8); } },
    { b: 'Light it with your own', t: 'Costs 10 light.', off: S.p.light < 20, fn: g => { g.S.p.light -= 10; g.fx(WREN[0], WREN[1], '#ffd28a', 10, 80); g.snd(500, .5, 'sine', .05, 120); g.say('It catches, leans toward you, and goes out. It does not want to be lit. It wants to be come home to.', 6); } },
    { b: 'Leave it', t: '' }]);
}
function shadeAsk(G) {
  if (G.S.flags.z4shade) { G.say('It moves over, to make room. There is hardly any of it left.', 4); return; }
  G.ask('A Shade by the water', 'It sits with its feet in the pond. It looks happy. You can see the grass through it, and there is less of it than there was a moment ago.', [
    { b: 'Sit down beside it', t: 'Your light is filled. Your flare goes out.', fn: g => { g.S.flags.z4shade = 'stay'; g.heal(400); g.S.flare = 0; g.say('You sit a while. Nobody asks you for anything. When you stand, you have forgotten how angry you were.', 7); } },
    { b: 'Tell it to get up', t: 'It has forgotten what it was carrying.', fn: g => { g.S.flags.z4shade = 'rose'; g.unspot('pondshade'); g.drop(POND[0] + 40, POND[1] + 70, 1, 14); g.ember(POND[0], POND[1] + 90, 12); g.fx(POND[0] + 20, POND[1] + 60, '#b9a9d9', 30, 140); g.say('It stands, thin as breath, and walks off between the trees. It left its tears in the grass.', 6); } },
    { b: 'Leave it be', t: '' }]);
}
function noteAsk(G) {
  const F = G.S.flags; if (!F.note4) { F.note4 = 1; F.wrenNotes = (F.wrenNotes || 0) + 1; }
  G.ask('Scratched into the stone', '"Day four, or forty. A Shade told me it has been happy here for sixty years, and I believed it. I only put my lamp down to rest my arm. The beds are soft. If I sit, I will not" - and then nothing for a hand\'s width, and then: "got up." - W.', [{ b: 'Go on', t: '' }]);
}

/* ---------------------------------------------------------------- the ground, painted once */
function paintGround(f, W, H, r) {
  const any = a => a[r() * a.length | 0], soft = (x, y, R0, c, a) => { const g = f.createRadialGradient(x, y, 0, x, y, R0); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); f.fillStyle = g; f.fillRect(x - R0, y - R0, R0 * 2, R0 * 2); };
  f.fillStyle = '#536a78'; f.fillRect(0, 0, W, H); f.lineCap = 'round';
  for (let i = 0; i < 150; i++) soft(r() * W, r() * H, 140 + r() * 300, any(['40,58,84', '122,146,160', '70,92,96', '96,104,140', '150,166,178']), .10 + r() * .22);
  /* worn lanes between the rows, where someone still walks every night */
  for (let y = 106, k = 0; y < H; y += 292, k++) for (const [w, a] of [[74, .10], [46, .12], [22, .10]]) { f.strokeStyle = `rgba(196,206,214,${a})`; f.lineWidth = w; f.beginPath(); for (let x = -20; x <= W + 20; x += 60) f.lineTo(x, y + sin(x * .006 + k * 2) * 24 + sin(x * .019 + k) * 8); f.stroke(); }
  /* moss, then grass in tufts that lean the way the wind went */
  for (let i = 0; i < 420; i++) { const x = r() * W, y = r() * H; for (let k = 0; k < 5; k++) soft(x + (r() - .5) * 120, y + (r() - .5) * 90, 26 + r() * 60, any(['58,92,88', '44,74,80', '92,122,112']), .16 + r() * .16); }
  for (let i = 0; i < 5200; i++) { const x = r() * W, y = r() * H, n = 5 + r() * 5 | 0, l = 9 + r() * 15, w = .35 * sin(x * .003 + y * .002); f.fillStyle = 'rgba(22,36,56,.16)'; f.beginPath(); f.ellipse(x + 3, y + 1, l * .8, l * .3, 0, 0, TAU); f.fill();
    for (let k = 0; k < n; k++) { const a = -1.57 + w + (k / (n - 1) - .5) * 1.9, q = l * (.7 + r() * .5), x0 = x + (k / (n - 1) - .5) * 7; f.strokeStyle = any(['rgba(38,64,74,.62)', 'rgba(66,98,102,.6)', 'rgba(112,144,144,.58)', 'rgba(160,186,190,.5)']); f.lineWidth = 1.5 + r() * 1.3; f.beginPath(); f.moveTo(x0, y); f.quadraticCurveTo(x0 + cos(a) * q * .4, y + sin(a) * q * .7, x0 + cos(a) * q, y + sin(a) * q * .85); f.stroke(); } }
  /* roots and shadow under every tree */
  for (const t of SOLIDS) { soft(t.x, t.y, 120, '14,22,40', .6); for (let i = 0; i < 9; i++) { let a = i * TAU / 9 + r(), x = t.x, y = t.y; for (let k = 0; k < 6; k++) { f.strokeStyle = `rgba(${156 - k * 6},${166 - k * 6},${184 - k * 6},${.85 - k * .1})`; f.lineWidth = 13 - k * 2; f.beginPath(); f.moveTo(x, y); a += (r() - .5) * .8; x += cos(a) * 19; y += sin(a) * 17; f.lineTo(x, y); f.stroke(); } } }
  /* the pond: black water with a moon in it that is not in the sky */
  { const [x, y] = POND; soft(x, y, 260, '16,26,46', .8); f.save(); f.translate(x, y); f.scale(1, .74);
    for (const [q, c] of [[178, '#8d99a4'], [166, '#33455c'], [156, '#0e1a30'], [120, '#0b1428']]) { f.fillStyle = c; f.beginPath(); for (let a = 0; a <= 40; a++) { const b = a * TAU / 40, z = q * (1 + .07 * sin(b * 3 + 1) + .04 * sin(b * 7)); f.lineTo(cos(b) * z, sin(b) * z); } f.fill(); }
    f.fillStyle = 'rgba(226,238,255,.9)'; f.beginPath(); f.arc(-38, -22, 34, 0, TAU); f.fill(); f.fillStyle = '#0b1428'; f.beginPath(); f.arc(-24, -30, 31, 0, TAU); f.fill(); f.strokeStyle = 'rgba(190,215,255,.25)'; f.lineWidth = 3; for (const q of [60, 92, 128]) { f.beginPath(); f.arc(0, 0, q, .3, 2.6); f.stroke(); } f.restore(); }
  /* hollows: rings of small shut flowers around soft grass */
  for (const [x, y] of HOLLOW) { soft(x, y, HR * 1.25, '178,214,226', .55); soft(x, y, HR * .7, '214,236,240', .4); for (let i = 0; i < 90; i++) { const a = r() * TAU, d = HR * (.80 + r() * .26), px = x + cos(a) * d, py = y + sin(a) * d * .96; f.fillStyle = any(['#e6eef8', '#c3d2ea', '#a9b8dc', '#f3ead8']); for (let k = 0; k < 4; k++) { f.beginPath(); f.ellipse(px + cos(k * 1.57) * 3.4, py + sin(k * 1.57) * 3.4, 3.6, 2.4, k * 1.57, 0, TAU); f.fill(); } } }
  /* the Gardener's beds, planted in circles */
  { const [x, y] = GARD; soft(x, y, 430, '34,52,66', .55); for (let k = 0; k < 7; k++) { f.strokeStyle = k % 2 ? 'rgba(30,40,54,.55)' : 'rgba(150,178,170,.32)'; f.lineWidth = 17; f.setLineDash([46, 13]); f.beginPath(); f.arc(x, y, 90 + k * 46, k, k + TAU); f.stroke(); } f.setLineDash([]);
    for (let i = 0; i < 260; i++) { const q = 90 + (r() * 7 | 0) * 46, a = r() * TAU; f.fillStyle = any(['#cfe0f4', '#8fb7dd', '#7fa596', '#e9e4d2']); f.beginPath(); f.arc(x + cos(a) * q, y + sin(a) * q, 2.5 + r() * 3.5, 0, TAU); f.fill(); } }
  /* the Saint's worn sheet of moonlight */
  { const [x, y] = SAINT; soft(x, y, 330, '216,204,170', .38); f.strokeStyle = 'rgba(240,222,170,.45)'; f.lineWidth = 5; for (const q of [150, 172, 300]) { f.beginPath(); f.arc(x, y, q, 0, TAU); f.stroke(); } for (let i = 0; i < 12; i++) { const a = i * TAU / 12; f.beginPath(); f.moveTo(x + cos(a) * 185, y + sin(a) * 185); f.lineTo(x + cos(a) * 285, y + sin(a) * 285); f.stroke(); f.beginPath(); f.arc(x + cos(a + .26) * 236, y + sin(a + .26) * 236, 13, a, a + 4.2); f.stroke(); } }
  /* fallen petals of ash: a few everywhere, drifts of them under the trees */
  const leaf = (x, y, q) => { f.fillStyle = any(['rgba(226,232,240,.8)', 'rgba(168,176,196,.75)', 'rgba(120,128,150,.7)', 'rgba(242,232,214,.65)']); f.beginPath(); f.ellipse(x, y, 2.4 + r() * 3.4 * q, 1.3 + r() * 1.5 * q, r() * 3.1, 0, TAU); f.fill(); };
  for (let i = 0; i < 2600; i++) leaf(r() * W, r() * H, 1); for (const t of TREES) { const wx = t.x + 30, wy = t.y + 34; for (let i = 0; i < 95; i++) { const a = r() * TAU, d = 105 * Math.sqrt(r()) * (.5 + r() * .7); leaf(wx + cos(a) * d * 1.25, wy + sin(a) * d * .8, 1); } }
  f.strokeStyle = 'rgba(14,20,36,.75)'; f.lineWidth = 90; f.strokeRect(0, 0, W, H);
}

/* ---------------------------------------------------------------- the zone */
LTZ.zone(3, { n: 'The Moth Orchard', short: 'Moth Orchard', sub: "Ysme's garden. Rest. You have walked far enough.",
  models: ['z4gardener', 'z4ashchoir', 'z4bundle', 'z4keeper', 'z4saint', 'z4mother', 'z4tree1', 'z4tree2', 'z4tree3', 'z4old', 'z4coc', 'z4shell', 'z4fruit', 'z4hedge', 'z4tuft', 'z4drift', 'z4limb', 'z4note', 'z4wren', 'z4cradle'].map(m => 'z4/' + m),
  bg: '#0a1020', tint: '#ffffff', moon: ['#b9ceff', .42], hemi: ['#9db4ee', '#2c3852', .36], music: { root: 130.8, scale: [0, 2, 4, 7, 9, 11], beat: 1.45, wave: 'sine' },
  roster: { moth: [1, 2.4], shade: [1, 1.4], gardener: [1, 1.1], swaddled: [2, 2], spit: [3, 1.1], husk: [4, .8] }, kinds: ['z4singer'],
  elites: { 2: ['ashchoir'], 3: ['wick'], 4: ['ashchoir', 'thief'], 5: ['ashchoir', 'knight'], 6: ['ashchoir', 'ashchoir'], 7: ['ashchoir'] },
  boss: MOTHER, lairs: [GARDENER, SAINTB], chests: CHEST, altars: ALT, solids: SOLIDS, cols: { n: 0 },
  lore: ['Nothing here dies. Nothing here leaves, either.', 'Ysme\'s first prayer, carved on a trunk: "Rest. You have walked far enough."', "You find Sister Wren's lamp under a tree, snuffed. The ground around it is undisturbed.",
    'Ledger: no tithe has come from the Orchard in a hundred years. Ysme does not need it here.', 'The Moths sleep in the branches. They dream about the sun and wake up crying.', 'Your ember is quiet here. Too quiet, as if something is holding it.',
    'Mercy is a door. Ysme forgot that a door also opens outward.', 'A Shade sits by a pond, perfectly content, slowly fading to nothing.', 'Scratched on the bark, shaky: "I could stay. It would be so easy to stay." - W.', 'The Mother\'s song, half heard: "Little light, little light, why would you go?"'],
  decor: [{ m: 'z4tuft', n: 210, h: [.35, .75], keep: 70 }, { m: 'z4drift', n: 110, h: [.06, .1], keep: 60 }, { m: 'z4limb', n: 34, h: [.22, .4], keep: 90 }],
  wall: 'z4hedge', wallLen: 2.5, wallH: 1.9, tiles: false, ground: paintGround, build, draw,
  enter(G) {
    const Z = zs(G); Z.coc = []; Z.moths = Z.heavy = Z.held = Z.hol = Z.wall = Z.kr = 0; Z.rain = []; for (const c of COC) addCoc(G, c.x, c.y);
    Z.fruit = FRUIT.map((f, i) => ({ ...f, id: 'fruit' + i })); for (const f of Z.fruit) fruitSpot(G, f);
    G.spot({ id: 'wren', x: WREN[0], y: WREN[1], r: 90, h: 2.8, label: 'look at the lamp', use: wrenAsk });
    if (G.S.flags.z4shade !== 'rose') G.spot({ id: 'pondshade', x: POND[0] + 20, y: POND[1] + 95, r: 85, h: 1.9, label: 'speak to the Shade', use: shadeAsk });
    G.spot({ id: 'note4', x: NOTE[0], y: NOTE[1], r: 85, h: 2.1, label: 'read the stone', use: noteAsk });
  },
  night(G) {
    const Z = zs(G); if (!Z.coc) return; for (const c of Z.coc) if (c.tmp) G.unspot(c.id); Z.coc = Z.coc.filter(c => !c.tmp);
    for (const c of Z.coc) { if (c.st > 1 && Math.random() < .7) { c.st = 0; arm(G, c); } if (c.st < 2) { c.st = 0; c.t = 9; } }
    for (const f of Z.fruit) if (f.gone && Math.random() < .5) { f.gone = 0; fruitSpot(G, f); } Z.heavy = Z.held = Z.hol = Z.swarm = 0; Z.rain = [];
  },
  step(G, dt) {
    const S = G.S, Z = zs(G), p = S.p, max = G.maxL(), mend = v => { p.light = Math.min(max, p.light + v * dt); }; if (!Z.coc) return; let old = 0;
    for (const c of Z.coc) { c.a += dt; if (c.st > 1) { c.t += dt; if (c.tmp && c.t > 5) old = c.dead = 1; continue; } const d = hyp(c.x - p.x, c.y - p.y);
      if (c.st === 0) { if (d < 270) { c.st = 1; c.t = 9; once(G, 'coc', 'A cocoon, warm and stirring. Open it in time and it helps you. Leave it and it hatches.', 6); } }
      else if (d > 760 && !c.tmp) c.st = 0; else if ((c.t -= dt) <= 0) hatch(G, c); }
    if (old) Z.coc = Z.coc.filter(c => !c.dead);
    /* hollows */
    const h = HOLLOW.some(q => hyp(q[0] - p.x, q[1] - p.y) < HR);
    if (Z.held > 0) { Z.held -= dt; if (Z.held <= 0) { Z.hol = -2.5; G.say('The grass lets you go.', 2); } }
    else if (h) { once(G, 'hol', 'Soft grass. It mends you while you stand in it. Do not stay too long.', 5); Z.hol += dt; if (Z.hol > 0) mend(6); if (Z.hol > 4.5) { Z.held = 2.4; G.word(p.x, p.y - 34, 'held', '#cfe6d8'); G.snd(160, .5, 'triangle', .06, 80); G.say('The grass has closed over your boots. Dash to tear free.', 3); } }
    else Z.hol = Math.max(0, Z.hol - dt * 1.5);
    /* the Gardener's things go when she does */
    if (Z.wall || Z.kr || Z.rain.length) { const g = S.en.find(e => e.b?.n === 'The Gardener' && !e.gone); if (!g || g.broken > 0) { Z.wall = Z.kr = 0; Z.rain = []; } }
    if (Z.rain.length) { for (const r of Z.rain) { r.t -= dt; if (hyp(p.x - r.x, p.y - r.y) < r.r) mend(6); } Z.rain = Z.rain.filter(r => r.t > 0); }
    if (S.spots.some(s => s.id === 'saint') && !saintOf(G)) G.unspot('saint');
    if (S.flags.wrenLamp && hyp(p.x - WREN[0], p.y - WREN[1]) < 170) mend(2);
  },
  map(c, k, ox, oy) { const Z = LTZ.api.S.zs; if (Z.coc) for (const q of Z.coc) if (q.st < 2) { c.fillStyle = q.st ? '#ffcf8a' : 'rgba(230,220,190,.5)'; c.fillRect(ox + q.x * k - 1, oy + q.y * k - 1, 2.5, 2.5); } } });

/* ---------------------------------------------------------------- drawing: everything is made once here and moved after */
let B = null;
function build(G3, group) {
  const { T } = G3, b = B = { m: new T.Matrix4(), zero: new T.Matrix4().makeScale(0, 0, 0), o: new T.Object3D(), wk: 0 }; b.o.rotation.order = 'YXZ';
  const many = (n, h, k) => { const m = G3.inst(n, Array.from({ length: k }, () => ({ x: 0, y: 0, h, ry: 0 })), false); m.tpl = new T.Matrix4(); m.getMatrixAt(0, m.tpl); for (let i = 0; i < k; i++) m.setMatrixAt(i, b.zero); group.add(m); return m; };
  const add = (m, vis = false) => { m.visible = vis; group.add(m); return m; };
  const decM = (color, opacity) => new T.MeshBasicMaterial({ map: G3.halo, color, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending });
  const dec = (c, o) => add(G3.flat(decM(c, o), .05)), rg = (color, w) => { const m = new T.Mesh(new T.RingGeometry(1 - w, 1, 72), new T.MeshBasicMaterial({ color, transparent: true, opacity: .6, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); m.rotation.x = -Math.PI / 2; m.position.y = .06; return add(m); };
  b.coc = many('z4coc', 1.5, 24); b.shell = many('z4shell', 1.0, 24); b.cg = Array.from({ length: 24 }, () => add(G3.sprite('#ffb45a', 2, .6)));
  b.fruit = FRUIT.map((f, i) => { const g = G3.prop('z4fruit', 1.55), s = G3.sprite('#8fd0ff', 2.6, .75); g.position.set(f.x / U, 0, f.y / U); g.rotation.y = i * 1.3 % 1.2 - .6; s.position.set(0, .8, .5); g.add(s); g.s = s; return add(g, true); });
  b.wren = G3.prop('z4wren', 2.35); b.wren.position.set(WREN[0] / U, 0, WREN[1] / U); add(b.wren, true); b.wf = G3.live3('#ffcf8a', .75); b.wf.position.set(.42, 1.86, .30); b.wg = G3.sprite('#ffc46a', 4.5, .6); b.wg.position.set(.42, 1.8, .3); b.wd = G3.flat(decM('#ffcf8a', .35), .03); b.wd.scale.set(5, 5, 1); b.wren.add(b.wf, b.wg, b.wd);
  b.shade = G3.prop('shade', 1.05); b.shade.position.set((POND[0] + 20) / U, -.12, (POND[1] + 62) / U); b.shade.rotation.y = Math.PI * .9; { const m = b.shade.me; m.material.transparent = true; m.material.opacity = .62; m.castShadow = false; } add(b.shade, true);
  /* decals: her kind circle, her rain, the Saint's stirring, the hollow's grip */
  b.kd = dec('#7fc4ff', .5); b.kr = rg('#a9e2ff', .02); b.rain = [0, 1].map(() => { const m = dec('#7fd8ff', .8); m.q = rg('#c9f2ff', .04); return m; }); b.sd = rg('#ffcf6a', .05); b.sf = dec('#ffb04d', .5); b.hr = rg('#d6f0dc', .07);
  b.ho = HOLLOW.map(h => { const m = dec('#a9d8e8', .28); m.visible = true; m.position.set(h[0] / U, .04, h[1] / U); m.scale.set(HR / U * 1.35, HR / U * 1.35, 1); return m; });
  /* the wall of roots: hedge pieces that rise out of the ground */
  b.wn = 30; b.wall = many('z4hedge', 1.15, b.wn);
  /* moths (two wings each) and falling petals */
  const geo = a => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); return g; }, im = (g, o, n) => { const m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide, ...o }), n); m.frustumCulled = false; return add(m, true); };
  b.mn = 52; b.moth = im(geo([0, 0, -.05, .62, 0, -.52, .95, 0, -.12, 0, 0, -.05, .95, 0, -.12, .7, 0, .16, 0, 0, -.05, .7, 0, .16, .52, 0, .56, 0, 0, -.05, .52, 0, .56, .05, 0, .34]), { color: '#d4e4ff' }, b.mn * 2);
  b.fol = [0, 1, 2].map(() => add(G3.sprite('#a9d4ff', 1.1, .8)));
  b.pn = G3.coarse ? 60 : 150; b.pet = im(geo([-.5, 0, 0, 0, .1, -.24, .5, 0, 0, -.5, 0, 0, .5, 0, 0, 0, .1, .24]), { color: '#c2cbdd', transparent: true, opacity: .75 }, b.pn); b.ps = Array.from({ length: b.pn }, () => [Math.random() * 34, Math.random() * 9, Math.random() * 30, Math.random() * 9, .5 + Math.random() * .7]);
}
function draw(G3, t, dt) {
  const b = B, S = G3.S, Z = S.zs, p = S.p; if (!b || !b.pet || !Z.coc) return; const o = b.o, px = p.x / U, pz = p.y / U;
  const put = (m, i, x, y, k, tilt) => { b.m.copy(m.tpl); const e = b.m.elements; for (let q = 0; q < 12; q++) e[q] *= k; e[4] = tilt * e[5]; e[12] = x / U; e[13] *= k; e[14] = y / U; m.setMatrixAt(i, b.m); };
  for (let i = 0; i < 24; i++) {
    const c = Z.coc[i], g = b.cg[i], near = c && Math.abs(c.x - p.x) < 900 && Math.abs(c.y - p.y) < 750, shut = near && c.st < 2; g.visible = shut; if (!shut) b.coc.setMatrixAt(i, b.zero); if (!near || shut) b.shell.setMatrixAt(i, b.zero); if (!near) continue;
    if (!shut) { put(b.shell, i, c.x, c.y, 1, 0); continue; }
    const q = c.st ? 1 - Math.max(0, c.t) / (c.tmp ? 7 : 9) : 0, f = 3 + q * 13, k = (c.tmp ? Math.min(1, c.a * 1.6) : 1) * (1 + (c.st ? .03 + q * .05 : 0) * sin(t * f)), z = (c.st ? 1.9 + q * 1.7 : 1.3) * (1 + .18 * sin(t * f));
    put(b.coc, i, c.x, c.y, k, q * .16 * sin(t * f * 1.3)); g.position.set(c.x / U, .85, c.y / U + .3); g.scale.set(z, z, 1); g.material = G3.haloMat(q > .66 ? '#ff7a3c' : '#ffb45a', c.st ? .7 : .4);
  }
  b.coc.instanceMatrix.needsUpdate = b.shell.instanceMatrix.needsUpdate = true;
  Z.fruit.forEach((f, i) => { const g = b.fruit[i], off = !!f.gone; if (g.off !== off) { g.off = off; g.s.visible = !off; g.me.material.emissive.setScalar(off ? .03 : 1); g.me.material.color.setScalar(off ? .45 : 1); } if (!off) { const z = 2.5 + .25 * sin(t * 1.6 + i); g.s.scale.set(z, z, 1); } });
  b.wf.visible = b.wg.visible = b.wd.visible = !!S.flags.wrenLamp; b.shade.visible = S.flags.z4shade !== 'rose'; b.shade.rotation.z = .05 * sin(t * .8); b.shade.position.y = -.12 + .03 * sin(t * 1.2);
  /* the Gardener */
  { const k = Z.kr > 0, x = GARD[0] / U, y = GARD[1] / U; b.kd.visible = b.kr.visible = k; if (k) { const r = Z.kr / U; b.kd.position.set(x, .05, y); b.kd.scale.set(r * 1.15, r * 1.15, 1); b.kd.material.opacity = .45 + .1 * sin(t * 2); b.kr.position.set(x, .07, y); b.kr.scale.setScalar(r); }
    b.rain.forEach((m, i) => { const r = Z.rain[i]; m.visible = m.q.visible = !!r; if (r) { const s = r.r / U; m.position.set(r.x / U, .06, r.y / U); m.scale.set(s * 1.2, s * 1.2, 1); m.q.position.set(r.x / U, .08, r.y / U); m.q.scale.setScalar(s * (.94 + .06 * sin(t * 5))); m.material.opacity = Math.min(1, r.t) * .8; } });
    b.wk += ((Z.wall ? 1 : 0) - b.wk) * Math.min(1, dt * 4); const show = b.wk > .01; if (show || b.ws) { b.ws = show; const R0 = (Z.wr || WALLR) / U, e = b.wall.tpl.elements; for (let i = 0; i < b.wn; i++) { if (!show) { b.wall.setMatrixAt(i, b.zero); continue; } const a = i * TAU / b.wn; o.position.set(x + cos(a) * R0, e[13] - (1 - b.wk) * 1.3, y + sin(a) * R0); o.rotation.set(0, -a + Math.PI / 2, 0); o.scale.set(e[0] * .92, e[5] * (.85 + .3 * sin(i * 2.7)), e[10]); o.updateMatrix(); b.wall.setMatrixAt(i, o.matrix); } b.wall.instanceMatrix.needsUpdate = true; } }
  /* the Saint: a ring under him that grows as he stirs */
  { const e = S.en.find(q => q.k === 'boss' && q.sleep); b.sd.visible = b.sf.visible = !!e; if (e) { const q = e.stir / 100, x = e.x / U, y = e.y / U; b.sd.position.set(x, .07, y); b.sd.scale.setScalar(1.7 + q * 4.6); b.sd.material.color.set(q > .6 ? '#ff7a4a' : '#ffcf6a'); b.sd.material.opacity = .25 + q * .7; b.sf.position.set(x, .05, y); b.sf.scale.set(7.5, 7.5, 1); b.sf.material.opacity = .22 + q * .3; } }
  { const h = Z.hol > 0 || Z.held > 0; b.hr.visible = h; if (h) { const q = Z.held > 0 ? 1 : Math.min(1, Z.hol / 4.5); b.hr.position.set(px, .07, pz); b.hr.scale.setScalar(2.5 - 1.95 * q); b.hr.material.opacity = .08 + q * .6; } b.ho.forEach((m, i) => m.material.opacity = .24 + .08 * sin(t * 1.3 + i * 2)); }
  /* moths */
  { let n = 0; const fly = (x, y, z, s, yaw, f) => { if (n >= b.mn) return; for (const k of [1, -1]) { o.position.set(x, y, z); o.rotation.set(0, yaw, k * (.25 + .85 * f)); o.scale.set(s * k, s, s); o.updateMatrix(); b.moth.setMatrixAt(n * 2 + (k < 0 ? 1 : 0), o.matrix); } n++; };
    const orb = (cx, cy, cz, r, i, s, v = 1) => { const a = t * v * (.9 + i * .13) + i * 2.4; fly(cx + cos(a) * r, cy + sin(t * 2.1 + i * 1.7) * .28, cz + sin(a) * r, s, -a, Math.abs(sin(t * (11 + i) + i))); };
    b.fol.forEach((g, i) => { g.visible = i < Z.moths; if (g.visible) { const j = i * 2.1, a = t * 1.5 * (.9 + j * .13) + j * 2.4; orb(px, 1.75, pz, .95, j, .23, 1.5); g.position.set(px + cos(a) * .95, 1.75, pz + sin(a) * .95); } });
    if (Z.swarm > 0) { const e = S.en.find(q => q.k === 'boss' && q.lair == null); if (e) for (let k = 0; k < 14; k++) orb(e.x / U, 1.2 + (k % 5) * .75, e.y / U, 1.8 + (k % 4) * .35, k, .3, 1.8); }
    Z.fruit.forEach((f, i) => { if (!f.gone && Math.abs(f.x - p.x) < 900 && Math.abs(f.y - p.y) < 750) for (let k = 0; k < 4; k++) orb(f.x / U, 1.3 + k * .15, f.y / U + .4, .7 + k * .22, k + i, .15); });
    if (Math.abs(WREN[0] - p.x) < 900) for (let k = 0; k < (S.flags.wrenLamp ? 8 : 3); k++) orb(WREN[0] / U + .42, 1.8, WREN[1] / U + .3, .5 + k * .16, k, .16);
    for (let k = 0; k < 9; k++) fly(px + sin(t * .17 + k * 2.4) * 7.5 + sin(t * .9 + k) * .8, 1.5 + sin(t * .7 + k) * .7 + k % 3 * .4, pz - 1 + cos(t * .13 + k * 1.7) * 5.5 + cos(t * 1.1 + k * 2) * .7, .23, t * .5 + k * 2, Math.abs(sin(t * 12 + k * 3)));
    b.moth.count = n * 2; b.moth.instanceMatrix.needsUpdate = true; }
  /* petals of ash, falling slowly through a box that follows you */
  { const wrap = (a, m) => ((a % m) + m) % m, cx = px - 17, cz = pz - 17; b.ps.forEach((q, i) => { const s = .13 + .08 * q[4]; o.position.set(cx + wrap(q[0] + t * .35 + sin(t * .8 + q[3]) * .7 - cx, 34), 9 - wrap(q[1] + t * .55 * q[4], 9), cz + wrap(q[2] + t * .12 - cz, 30)); o.rotation.set(t * q[4] + q[3], q[3] * 3 + t * .4, sin(t * 1.4 + q[3]) * .9); o.scale.set(s, s, s); o.updateMatrix(); b.pet.setMatrixAt(i, o.matrix); }); b.pet.instanceMatrix.needsUpdate = true; }
}

/* ---------------------------------------------------------------- gear */
LTZ.set('orchard', ["Gardener's", 'Ysme lamps heal you 25% more per piece', 'All three: each enemy you spare gives you 5 light and feeds your nearest Ysme lamp.']);
LTZ.set('mothwing', ['Moth-Wing', 'your dash goes 12% farther per piece', 'All three: your dash goes much farther, and ash moths strike what you pass.']);
LTZ.item('z4ghat', { n: "Gardener's Hat", slot: 'hood', set: 'orchard', z: 3, d: 'A flower that never opened, worn upside down against the moon.', col: '#aebfe0' });
LTZ.item('z4gcloak', { n: 'Root-Hem Cloak', slot: 'cloak', set: 'orchard', z: 3, d: 'The hem has put down roots twice. Someone cut them, gently.', col: '#3f6a62' });
LTZ.item('z4pgloves', { n: "Pruner's Gloves", slot: 'gloves', set: 'orchard', z: 3, d: 'She only ever cut what was trying to leave.', col: '#7fa58c' });
LTZ.item('z4shood', { n: "Saint's Hood", slot: 'hood', set: 'mothwing', z: 3, d: 'Warm on the inside. It remembers every head but yours.', col: '#6f7fc4' });
LTZ.item('z4mwcloak', { n: 'Moth-Wing Cloak', slot: 'cloak', set: 'mothwing', z: 3, d: 'Two wings, sewn shut along the middle. They still pull toward light.', col: '#c9d3ea' });
LTZ.item('z4mwgloves', { n: 'Dust-Silk Gloves', slot: 'gloves', set: 'mothwing', z: 3, d: 'Everything you touch comes away a little paler.', col: '#d8cfe6' });
LTZ.mod('lampHeal', (G, v) => v * (1 + .25 * G.setN('orchard')));
LTZ.on('spare', G => { if (G.setN('orchard') < 3) return; const p = G.S.p; p.light = Math.min(G.maxL(), p.light + 5); G.word(p.x, p.y - 44, '+5', '#a9e2ff'); const l = G.S.lamps.filter(q => q.g === 1).sort((a, c) => G.D(a, p) - G.D(c, p))[0]; if (l) G.favor(l, 6, 'gift'); });
LTZ.mod('dashT', (G, v) => { const n = G.setN('mothwing'); return v * (1 + .12 * n + (n > 2 ? .3 : 0)); });
LTZ.on('dash', G => { if (G.setN('mothwing') > 2) { G.S.z4wing = (G.S.z4wing || 0) + 1; G.fx(G.S.p.x, G.S.p.y, '#cfe4ff', 14, 160); } });
LTZ.on('step', G => { const S = G.S, p = S.p; if (!(p.dash > 0) || G.setN('mothwing') < 3) return; for (const e of [...S.en]) if (!e.gone && e.wn !== S.z4wing && G.D(e, p) < e.r + 62) { e.wn = S.z4wing; G.fx(e.x, e.y, '#cfe4ff', 10, 150); G.hurtEnemy(e, 24 + 3 * G.lv(), 'you'); if (G.mode !== 'play') return; } });
})();
