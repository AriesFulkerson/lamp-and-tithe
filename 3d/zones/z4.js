/* zone 4: THE MOTH ORCHARD. Ysme's garden: pale trees in rows, cocoons, fruit made of light, a stillness that is kind until it is not.
   Own things: cocoons (open them in time, or they hatch), freed moths that take a blow for you, fruit eaten at a price, soft hollows that mend you and then hold you,
   Sister Wren's snuffed lamp, a contented Shade, a seedling in a walled garden, a nursery that wakes all at once, roosts to rob softly, two hollow trees that are one, a prayer cut into five trunks, a Gardener who turns when you leave, a Saint who can be robbed if you walk softly,
   a trunk under a sheet of sleeping moths that only leave it for a Wick. Wicks here: moths circle them, a bright one calls a moth to your light, and their warmth opens a stirring cocoon.
   Models are made in tools/blender/z4. Story flags set here: wrenLamp, wrenNotes (+1, note4), z4freed (moths let out), z4shade ('stay'|'rose'), z4saint ('slept'),
   z4seed (0..3, how far the seedling has grown), z4seedN (the night it was last fed), z4bark (which trunks have been read), z4veil (1 + the god whose Wick lifted the moths off the trunk). */
(() => {
const TAU = Math.PI * 2, U = 40, hyp = Math.hypot, sin = Math.sin, cos = Math.cos;
const here = G => G.S.zone === 3, zs = G => G.S.zs, dm = (G, d) => d * (1 + G.lv() * .03), crowd = G => G.S.en.length > 120;
/* a point far from the player is not worth drawing */
const nigh = (q, p, a = 950, b = 800) => Math.abs(q.x - p.x) < a && Math.abs(q.y - p.y) < b;

/* ---------------------------------------------------------------- the map: an overgrown orchard. Every place below is worked out in arrange() for each new map */
const CHEST = [[0, 0, 'z4gcloak'], [0, 0, 'z4mwcloak'], [0, 0, 'z4ghat'], [0, 0, 'z4mwgloves']];
const LAIRR = 470, WALLR = 400, HR = 105, GARDR = 235, GATE = .4, ROOSTR = 235;
let GARD, SAINT, WREN, NOTE, POND, PLOT, NURS, CRADLE, ROOST = [], TWIN = [], BARK = [], HOLLOW = [], FRUIT = [], COC = [], FALL = [], SLEEP = [], TREES = [], STILL = [], HEDGE = [], VEIL = [0, 0];
const LAND = { room: 'blob', path: 'wind', half: [125, 190], loops: .75, rooms: 14, roomR: [210, 330], walk: .55, rough: 34, startR: 310, altarR: 225, lairR: LAIRR, chestR: 130,
  sites: [{ id: 'garden', r: 350, shape: 'round', far: 1300 }, { id: 'pond', r: 310 }, { id: 'nursery', r: 290, far: 1000 }, { id: 'wren', r: 240, far: 1500 }, { id: 'roost', n: 2, r: 265, far: 900 }, { id: 'twin', n: 2, r: 190 }, { id: 'note', r: 170 }, { id: 'veil', r: 230, far: 1100 }], arrange };
function arrange(M) {
  const rr = M.rr, at = q => [Math.round(q.x), Math.round(q.y)], one = id => at(M.sites[id][0]), hold = (x, y, r) => M.keep.push([x, y, r]), mark = (x, y, n) => M.marks.push([x, y, n]);
  BARK = []; HOLLOW = []; FRUIT = []; COC = []; FALL = []; SLEEP = []; TREES = []; STILL = []; HEDGE = [];
  GARD = M.lairs[0]; SAINT = M.lairs[1]; WREN = one('wren'); NOTE = one('note'); POND = one('pond'); NURS = one('nursery'); ROOST = M.sites.roost.map(at); TWIN = M.sites.twin.map(at);
  const tree = (x, y, h) => { const t = M.solid({ x, y, r: 23, m: 'z4tree' + (1 + (M.r() * 3 | 0)), h: h || rr(2.15, 2.75), ry: M.r() * TAU }); TREES.push(t); return t; };
  const lie = (m, x, y, h) => { if (M.clear(x, y) > 16) STILL.push({ m, x, y, h, ry: M.r() * TAU }); };
  hold(...GARD, LAIRR - 25); hold(...SAINT, 385);
  /* the Saint's stone cradle stands at the back, never across the way in */
  { const a = M.nodes.find(q => q.kind === 'lair' && q.i === 1).a, d = Math.atan2(sin(a + Math.PI / 2), cos(a + Math.PI / 2)), b = -Math.PI / 2 + (Math.abs(d) < 1.05 ? (d > 0 ? -1.15 : 1.15) : 0); CRADLE = M.solid({ x: SAINT[0] + cos(b) * 250, y: SAINT[1] + sin(b) * 250, r: 74, m: 'z4cradle', h: 1.5, ry: 0 }); }
  /* Wren's lamp under the oldest tree; her stone */
  M.solid({ x: WREN[0] + 105, y: WREN[1] - 95, r: 32, m: 'z4old', h: 3.7, ry: .6 }); hold(...WREN, 135); mark(...WREN, 'lamp');
  M.solid({ x: NOTE[0], y: NOTE[1] - 40, r: 30, m: 'z4note', h: 1.7, ry: 0 }); hold(...NOTE, 105); mark(NOTE[0], NOTE[1] + 25, 'stone');
  hold(...POND, 235); mark(POND[0] + 20, POND[1] + 130, 'pond');
  /* the walled garden: a ring of hedge with one gate, a seedling in the middle */
  { const [x, y] = one('garden'), a0 = Math.PI / 2 + rr(-.55, .55); PLOT = { x, y, a: a0 }; const off = a => Math.abs(Math.atan2(sin(a - a0), cos(a - a0)));
    for (let i = 0; i < 38; i++) { const a = a0 + (i + .5) * TAU / 38; if (off(a) > GATE) M.solid({ x: x + cos(a) * GARDR, y: y + sin(a) * GARDR, r: 24, hide: true }); }
    const n = 13, span = TAU - GATE * 2; for (let i = 0; i < n; i++) { const a = a0 + GATE + (i + .5) * span / n; HEDGE.push({ x: x + cos(a) * GARDR, y: y + sin(a) * GARDR, h: sin(a) > .25 ? .95 : 1.6, L: GARDR * span / n / U * 1.16, ry: Math.atan2(-cos(a), -sin(a)) }); }
    for (const s of [-1, 1]) tree(x + cos(a0 + s * (GATE + .1)) * (GARDR + 42), y + sin(a0 + s * (GATE + .1)) * (GARDR + 42), 2.3);
    M.solid({ x, y, r: 16, hide: true }); hold(x, y, GARDR + 70); mark(x, y + 60, 'seedling'); }
  /* the nursery: a cradle with six cocoons around it */
  M.solid({ x: NURS[0], y: NURS[1], r: 62, m: 'z4cradle', h: 1.2, ry: 0 }); hold(...NURS, 265); mark(NURS[0], NURS[1] + 90, 'cradle');
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .52; COC.push({ x: NURS[0] + cos(a) * 190, y: NURS[1] + sin(a) * 180, nur: 1 }); }
  /* roosts: trees where moths sleep around one fruit */
  for (const [x, y] of ROOST) { const a = M.r() * TAU; for (let i = 0; i < 5; i++) { const b = a + i * TAU / 5; tree(x + cos(b) * 205, y + sin(b) * 200, 2.7); } hold(x, y, 225); mark(x, y + 50, 'roost'); }
  /* the trunk the moths sleep on: open all round, so a Wick can stand by it */
  VEIL = one('veil'); M.solid({ x: VEIL[0], y: VEIL[1], r: 34, m: 'z4old', h: 3.6, ry: 1.1 }); hold(...VEIL, 175); mark(VEIL[0], VEIL[1] + 70, 'moth trunk');
  /* two hollow trees that are the same tree */
  for (const [x, y] of TWIN) { M.solid({ x, y: y - 35, r: 36, m: 'z4old', h: 3.9, ry: .2 }); hold(x, y, 130); mark(x, y + 40, 'hollow tree'); }
  /* the plain clearings: pilgrims asleep in a ring, windfall under an old tree, empty cradles */
  M.nodes.filter(q => q.kind === 'room').forEach((q, k) => {
    const x = Math.round(q.x), y = Math.round(q.y);
    if (k % 3 === 0) { const n = 6, a = M.r() * TAU, live = M.r() * n | 0; M.solid({ x, y, r: 28, m: 'z4old', h: 2.9, ry: a });
      for (let i = 0; i < n; i++) { const b = a + i * TAU / n, X = x + cos(b) * 112, Y = y + sin(b) * 108; if (i === live) SLEEP.push({ x: X, y: Y, a: b + Math.PI }); else M.solid({ x: X, y: Y, r: 17, m: 'z4bundle', h: rr(1.55, 1.75), ry: Math.atan2(-cos(b), -sin(b)) }); }
      for (let i = 0; i < 4; i++) { const b = M.r() * TAU; lie('z4drift', x + cos(b) * 165, y + sin(b) * 165, .09); } hold(x, y, 165); }
    else if (k % 3 === 1) { M.solid({ x, y, r: 30, m: 'z4old', h: rr(3.2, 3.6), ry: M.r() * TAU }); for (let i = 0; i < 4; i++) { const b = i * TAU / 4 + rr(.3, 1); FALL.push({ x: x + cos(b) * rr(80, 125), y: y + sin(b) * rr(80, 120) }); lie('z4limb', x + cos(b + .8) * 150, y + sin(b + .8) * 145, rr(.25, .4)); } hold(x, y, 165); }
    else { const a = M.r() * TAU; for (let i = 0; i < 3; i++) { const b = a + i * TAU / 3; M.solid({ x: x + cos(b) * 98, y: y + sin(b) * 92, r: 41, m: 'z4cradle', h: .74, ry: M.r() * TAU }); lie('z4shell', x + cos(b + 1.05) * 135, y + sin(b + 1.05) * 130, rr(.7, .95)); } COC.push({ x, y }); hold(x, y, 160); } });
  /* n more of something, spread out: `own` px from its own kind, `any` px from every other find */
  const finds = [...COC, ...FALL, ...SLEEP], spread = (L, n, own, any, r, gap, ok, o = {}) => { for (let t = 0, k = 0; t < n * 30 && k < n; t++) { const q = M.pick(r, { gap, wall: 22, tries: 40, ...o }); if (!q || L.some(p => hyp(p.x - q[0], p.y - q[1]) < own) || finds.some(p => hyp(p.x - q[0], p.y - q[1]) < any) || ok && !ok(q)) continue; const p = { x: Math.round(q[0]), y: Math.round(q[1]) }; L.push(p); finds.push(p); k++; } return L; };
  /* Ysme's prayer, one line to a trunk */
  spread(BARK, 5, 1500, 300, 34, 90, q => M.clear(q[0], q[1] + 60) > 40, { away: 700 }); for (const b of BARK) { M.solid({ x: b.x, y: b.y, r: 28, m: 'z4old', h: 3.1, ry: 2.2 }); hold(b.x, b.y, 95); mark(b.x, b.y + 60, 'trunk'); }
  for (const h of spread([], 11, 950, 260, HR * .8, 30)) { HOLLOW.push([h.x, h.y]); hold(h.x, h.y, HR + 15); }
  /* the rows: beside every lane first, then across the open ground, each clearing in its own direction */
  const fits = (x, y) => M.free(x, y, 23, 125, 34);
  for (const q of M.along(262)) for (const s of [-1, 1]) { const o = Math.max(98, q.w * .74), x = q.x - sin(q.a) * o * s + rr(-12, 12), y = q.y + cos(q.a) * o * s + rr(-12, 12); if (M.r() > .1 && fits(x, y)) tree(x, y); }
  for (const n of M.nodes) { const L = M.links.find(l => l.a === n || l.b === n), a = L ? Math.atan2(L.b.y - L.a.y, L.b.x - L.a.x) : 0, c = cos(a), s = sin(a), e = Math.ceil((n.r + 800) / 280);
    for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) { const u = (i + (j & 1) * .5) * 300, v = j * 275, x = n.x + u * c - v * s + rr(-20, 20), y = n.y + u * s + v * c + rr(-20, 20), d = hyp(x - n.x, y - n.y) - n.r; if (d > 800 || M.r() < .05 || !fits(x, y) || M.nodes.some(q => q !== n && hyp(x - q.x, y - q.y) - q.r < d)) continue; tree(x, y); } }
  spread(FRUIT, 12, 1000, 330, 26, 46); spread(COC, 26, 480, 330, 22, 46); spread(FALL, 16, 560, 300, 16, 26);
}

/* distance from a point to the line between two enemies, and how far along it */
const SEGD = (px, py, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, n = dx * dx + dy * dy || 1, q = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / n)); return [hyp(a.x + dx * q - px, a.y + dy * q - py), q]; };
const once = (G, k, t, d = 6) => { if (G.S.seen['z4' + k]) return; G.S.seen['z4' + k] = 1; G.say(t, d); };
/* a line of light between two enemies, drawn as a child of the first one's body: world place -> the body's own space */
const line3 = (G3, v, color, glow, top) => {   // top: seen through bodies (your own threads must always be readable)
  const T = G3.T, g = new T.Group(), add = (c, opacity) => { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: c, transparent: true, opacity, depthWrite: false, depthTest: !top, blending: T.AdditiveBlending })); m.frustumCulled = false; if (top) m.renderOrder = 5; g.add(m); return m; };
  g.m = add(color, .85); g.w = add(glow, .28); g.b = [0, 1, 2].map(() => { const s = G3.sprite(glow, .55, .9); g.add(s); return s; }); g.visible = false; v.add(g); return g;
};
const aim3 = (g, v, x0, y0, x1, y1, h0, h1, t, wide = 1) => {
  const k = v.scale.x || 1, ky = v.scale.y || k, o = v.parent?.u?.body === v ? v.parent.position : v.position, c = cos(v.rotation.y), s = sin(v.rotation.y), L = (x, y, h) => { const dx = x / U - o.x, dz = y / U - o.z; return [(dx * c - dz * s) / k, h / ky, (dx * s + dz * c) / k]; };   // a Wick's body stands inside its own group
  const a = L(x0, y0, h0), b = L(x1, y1, h1), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = hyp(dx, dy, dz) || .01;
  for (const [m, w] of [[g.m, .045], [g.w, .2]]) { m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.rotation.set(0, -Math.atan2(dz, dx), Math.asin(dy / len), 'YZX'); m.scale.set(len, w * wide / k * (1 + .25 * sin(t * 17)), w * wide / k); }
  g.a0 = a; g.b.forEach((q, i) => { const u = (t * .7 + i / 3) % 1, z = .55 * wide / k * (.7 + .3 * sin(u * Math.PI)); q.position.set(a[0] + dx * u, a[1] + dy * u, a[2] + dz * u); q.scale.set(z, z, 1); });
};

/* ---------------------------------------------------------------- Wicks: what the people of the Orchard do for you once your flame is in them */
const isEl = e => !!e.el || e.k === 'wick' || e.k === 'knight' || e.k === 'thief', dreams = e => e.k === 'boss' && !!(e.sleep || e.kind), till = (v, t, m = 5) => v > t && v < t + m;   // S.t starts again each night
const napping = (G, w) => zs(G).nap?.w === w || till(w.z4bk, G.S.t, 1);
const fair = (w, e) => !(e.gone || e.hid || e.safe > 0 || e.born < .4 || dreams(e) || e.roam && !e.agro && e !== w.tg || e.broken > 0 && (w.g !== 0 || e.k === 'boss' || e.broken > 2.4));
/* one blow of a Wick, counted like the shared ones */
function strike(G, w, e, base) {
  const q = G.wickHit(w, e, G.wickDmg(w, e, base));
  if (w.g === 0) e.burnT = Math.max(e.burnT || 0, G.S.t + 1.5); if (w.g === 2) e.slow = Math.max(e.slow || 0, G.S.t + .9);
  if (q > 0) { G.fx(e.x, e.y, G.GODS[w.g].c, 6, 120); G.hurtEnemy(e, q, 'lamp'); }
}
/* a thread of light from a to b burns every enemy that touches it, a few times a second */
function cut(G, w, a, b, base, gap) {
  const t = G.S.t; for (const e of [...G.S.en]) { if (!fair(w, e) || till(e.z4c, t, 1)) continue; const q = SEGD(e.x, e.y, a, b); if (q[0] > e.r + 7) continue; e.z4c = t + gap; strike(G, w, e, base); if (G.mode !== 'play') return; }
}
const go = (w, x, y, v, dt, stop = 4) => { const d = hyp(x - w.x, y - w.y); if (d > stop) { const s = Math.min(v * dt, d); w.x += (x - w.x) / d * s; w.y += (y - w.y) / d * s; w.fa = Math.atan2(y - w.y, x - w.x); } return d; };
const clean = (G, w) => { w.tr = w.nx = w.pal = w.wto = w.lp = w.cg = null; w.still = w.steal = w.pour = w.air = 0; w.hop = 0; };
/* the Gardener's thread: to your most melted Wick, or to you. It stands behind the enemy, so the thread runs through */
function gardenerWick(G, w, dt, e) {
  const S = G.S, p = S.p; w.pour = 0; w.wto = null; if (napping(G, w)) return true;
  let t = null, low = 85; for (const l of S.lamps) if (l !== w && l.k !== 'gardener' && l.fav < low && G.D(l, w) < 400 && G.sees(w, l)) { low = l.fav; t = l; }
  if (!t && G.D(p, w) < 400 && G.sees(w, p)) t = p;
  if (t && (e || t !== p || p.light < G.maxL() - 1)) {
    w.pour = 1; w.wto = t; if (t === p) p.light = Math.min(G.maxL(), p.light + (w.g === 1 ? 1.4 : .8) * dt); else t.fav = Math.min(100, t.fav + (w.g === 1 ? 7 : 5) * dt);
    if (e) { cut(G, w, w, t, 7.5, .42); if (G.mode !== 'play') return true; }
  }
  if (!e || !t) return;
  const d = G.D(e, t) || 1, k = Math.min(330, d + 78) / d, v = Math.max(150, 74 * 2.3); go(w, t.x + (e.x - t.x) * k, t.y + (e.y - t.y) * k, v, dt); w.fa = Math.atan2(t.y - w.y, t.x - w.x); return true;
}
/* a pilgrim in silk: leaps on an enemy and holds it still */
const wrapped = (G, e) => till(e.z4wrap, G.S.t);
function swaddledWick(G, w, dt, e) {
  const S = G.S; if (napping(G, w)) { w.lp = null; w.air = 0; return true; }
  const L = w.lp; if (L) {
    L.t += dt; const q = Math.min(1, L.t / .42), f = L.e; if (!f.gone) { L.x = f.x; L.y = f.y; } const k = Math.max(0, 1 - (f.r + w.r + 2) / (hyp(L.x - L.x0, L.y - L.y0) || 1)); w.x = L.x0 + (L.x - L.x0) * q * k; w.y = L.y0 + (L.y - L.y0) * q * k; w.air = sin(q * Math.PI) * 1.8; w.fa = Math.atan2(L.y - w.y, L.x - w.x);
    if (q >= 1) { w.lp = null; w.air = 0; w.cd = G.tier(w) > 0 ? 1.7 : 2.2; if (f.gone || !fair(w, f)) return true; G.snd(190, .25, 'triangle', .05, 90); G.fx(f.x, f.y, '#f0e6cc', 14, 130); strike(G, w, f, f.k === 'boss' ? 30 : 20);
      if (G.mode === 'play' && !f.gone && !(f.broken > 0) && f.k !== 'boss') { const h = (isEl(f) ? 1.1 : 2.2) + (w.g === 1 ? .6 : 0); f.stun = Math.max(f.stun || 0, S.t + h); f.z4wrap = S.t + h; G.word(f.x, f.y - 36, 'held', '#f0e6cc'); } }
    return true;
  }
  w.hop = (w.hop || 0) + dt * 1.9; const h = w.hop % 1; w.air = h < .55 ? sin(h / .55 * Math.PI) * .7 : 0;
  if (!e) return;
  if (w.cd <= 0) { let b = null, bd = 270; for (const q of S.en) { if (!fair(w, q) || wrapped(G, q)) continue; const d = G.D(q, w); if (d < bd && G.sees(w, q)) { bd = d; b = q; } } if (b) { w.lp = { x0: w.x, y0: w.y, x: b.x, y: b.y, t: 0, e: b }; return true; } }
  go(w, e.x, e.y, h < .55 ? 250 : 20, dt, w.r + e.r + 6); return true;
}
/* an Ash Singer: a clock hand of fire that turns around you */
function singerWick(G, w, dt, e) {
  const S = G.S, p = S.p; w.wto = null; if (napping(G, w)) return true; if (!e) return;
  let n = 0, i = 0; for (const l of S.lamps) if (l.k === 'z4singer') { if (l === w) i = n; n++; }
  const a = S.t * (G.tier(w) > 0 ? 2.7 : 2.2) + i * TAU / n, R = Math.max(36, Math.min(155, G.reach(p.x, p.y, a, 200) - w.r - 6)); go(w, p.x + cos(a) * R, p.y + sin(a) * R, 560, dt, 0); w.fa = a + Math.PI / 2;
  if (G.D(w, p) < 230 && G.sees(w, p)) { w.wto = p; cut(G, w, w, p, 9, .45); } return true;
}
/* the leader: three voices in a ring that closes on an enemy and opens again */
function choirWick(G, w, dt, e) {
  if (napping(G, w)) { w.cg = null; return true; } if (!e) { w.cg = null; return; }
  const c = w.cg || (w.cg = { x: w.x, y: w.y, u: 0, on: 0, c: [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }] }), d = hyp(e.x - c.x, e.y - c.y) || 1; if (!G.sees(c, e)) { c.x = w.x; c.y = w.y; }
  c.u += dt; const s = Math.min(d, 210 * dt), R = 84 + 54 * cos(c.u * 2.3); c.x += (e.x - c.x) / d * s; c.y += (e.y - c.y) / d * s;
  for (let i = 0; i < 3; i++) { const a = c.u * 1.4 + i * TAU / 3, r = Math.max(16, Math.min(R, G.reach(c.x, c.y, a, 190) - 12)); c.c[i].x = c.x + cos(a) * r; c.c[i].y = c.y + sin(a) * r; }
  c.on = go(w, c.c[0].x, c.c[0].y, 560, dt, 0) < 50; w.fa = Math.atan2(c.y - w.y, c.x - w.x);
  if (c.on) for (let i = 0; i < 3; i++) { cut(G, w, c.c[i], c.c[(i + 1) % 3], 6, .45); if (G.mode !== 'play') return true; } return true;
}
/* ---------------------------------------------------------------- enemies */
LTZ.kind('gardener', { name: 'Gardener', hp: 58, sp: 74, dmg: 8, r: 14, em: 9, model: 'z4gardener', h: 2.05, walk: 1.15, near: 20, base: 'shade',
  hint: 'A Gardener. Its thread of light mends other enemies. Stand in the thread and it mends you instead.',
  wick: { flame: 2.05, start: clean, step: gardenerWick, hint: 'Its thread mends your most melted Wick, or you. Enemies in the thread burn.' },
  ai(G, e, dt, o) {
    const p = G.S.p; if (e.sap == null) { e.sap = 55; e.tg = null; e.lk = 0; }
    e.lk -= dt; if (e.lk <= 0) { e.lk = .4; let b = null, bs = .97, pd = 420; e.pal = null;
      for (const q of G.S.en) { if (q === e || q.gone || q.broken || q.k === 'gardener' || q.hid) continue; const d = G.D(q, e); if (d > 420 || !G.sees(e, q)) continue; if (d < pd) { pd = d; e.pal = q; } if (d < 330 && q.hp / q.max < bs) { bs = q.hp / q.max; b = q; } } e.tg = b; }
    if (e.dry) { e.sap += dt * 9; if (e.sap > 30) e.dry = 0; }
    const t = e.tg; e.pour = 0; if (t && (t.gone || t.broken)) e.tg = null;
    else if (t && t.hp < t.max && !e.dry && G.D(t, e) < 350 && G.sees(e, t)) {
      e.sap -= dt * 11; if (e.sap <= 0) e.dry = 1; e.pour = 1; const q = SEGD(p.x, p.y, e, t);
      if (q[0] < 17 && q[1] > .06 && q[1] < .94) { e.steal = 1; p.light = Math.min(G.maxL(), p.light + 6 * dt); e.st = (e.st || 0) + dt; if (e.st > .7) { e.st = 0; G.word(p.x, p.y - 34, '+4', '#a9e2ff'); G.snd(720, .1, 'sine', .025, 900); } }
      else { e.steal = 0; t.hp = Math.min(t.max, t.hp + Math.min(t.max * .09, 15 + G.lv() * 1.2) * (t.k === 'boss' ? .6 : 1) * dt); }
    }
    /* it keeps its friends between you and it; alone, it comes for you with the hook */
    const d = G.D(p, e), mate = e.tg || e.pal; if (e.roam && !e.agro) return;
    if (mate) { if (d < 210) { o.tx = e.x * 2 - p.x; o.ty = e.y * 2 - p.y; } else if (G.D(mate, e) > 170) { o.tx = mate.x; o.ty = mate.y; } else o.sp = 0; if (e.pour) o.sp *= .5; }
  },
  look(G3, v, e) { const w = v.u, gc = e?.wk && LTZ.api.GODS[e.g].c; w.th = line3(G3, v, gc || '#c9efff', gc || '#6fc4ff', !!gc); const s = G3.sprite('#8fd4ff', 1.3, .5); s.position.set(0, 1.85, 0); v.add(s); w.gs = s; if (w.play) { const p0 = w.play; w.play = (n, f, one) => p0(w.pour && n === 'Walking' && w.R.act.Pour ? 'Pour' : n, f, one); } },
  pose(v, e, o, w) { if (!w.th) return; w.pour = !!e.pour && !o.br; if (e.wk) { const q = e.pour && e.wto; w.th.visible = !!q; w.gs.visible = false; if (q) aim3(w.th, v, e.x, e.y, q.x, q.y, 1.05, 1, o.t, 1.6); return; } const on = w.pour && e.tg && !e.tg.gone; w.th.visible = !!on; w.gs.visible = !o.br; if (on) { if (e.steal) aim3(w.th, v, e.x, e.y, o.p.x, o.p.y, 1.05, 1.1, o.t, 1.5); else aim3(w.th, v, e.x, e.y, e.tg.x, e.tg.y, 1.05, .9, o.t, 1.2); } } });

LTZ.kind('swaddled', { name: 'Swaddled', hp: 62, sp: 96, dmg: 9, r: 15, em: 7, model: 'z4bundle', h: 1.75, sway: 'robe', base: 'shade',
  hint: 'A pilgrim the Orchard wrapped up. If it catches you, it holds on. Dash to get loose.',
  wick: { flame: 1.8, start: clean, step: swaddledWick, hint: 'It leaps on an enemy, wraps it in silk and holds it still for you.' },
  ai(G, e, dt, o) { if (e.still) { if (G.D(e, G.S.p) > 135 && !(e.hit > 0)) { e.agro = 0; e.air = 0; return true; } e.still = 0; e.agro = 1; e.wt = 0; G.fx(e.x, e.y, '#f0e6cc', 12, 110); G.snd(210, .4, 'triangle', .06, 90); once(G, 'sham', 'That one was not asleep.', 4); } e.hop = (e.hop ?? Math.random()) + dt * 1.35; const q = e.hop % 1; e.air = q < .55 ? sin(q / .55 * Math.PI) : 0; o.sp *= q < .55 ? 1.75 : .05; },
  hurt(G, e, d, by) { if (e.still && by === 'lamp') { e.still = 0; e.agro = 1; e.wt = 0; once(G, 'sham', 'That one was not asleep.', 4); } return e.still && !manual(G) ? 0 : d; },   // embers and wisps do not give away the one that is pretending. Your Wicks can tell
  touch(G) { G.S.z4hold = G.S.t + 1.1; G.word(G.S.p.x, G.S.p.y - 34, 'held', '#f0e6cc'); G.snd(180, .3, 'triangle', .05, 90); },
  die(G, e, how) { if (how !== 'kill') return; G.fx(e.x, e.y, '#f0e6cc', 14, 120); if (!crowd(G) && Math.random() < .4) { const m = G.spawn('moth', { x: e.x, y: e.y }); if (m) { m.roam = 1; m.agro = 1; m.home = { x: e.x, y: e.y }; once(G, 'inside', 'Something else was wrapped up in there with it.'); } } },
  pose(v, e, o, w) { const a = o.br ? Math.abs(sin(o.t * 9)) : e.air || 0, q = 1 - a; w.body.position.y = a * .55; w.body.scale.set(1 + q * .05 - a * .04, 1 - q * .06 + a * .08, 1 + q * .05 - a * .04); w.body.rotation.x = a * .16; w.body.rotation.z = sin((e.hop || 0) * 3.1) * .10; } });

/* the Ash Choir: a leader and two singers turn around a point that drifts toward you; a thread of fire runs between those still singing */
const singing = q => q && !q.gone && !(q.broken > 0);
function choir(G, e, dt, o) {
  const p = G.S.p;
  if (e.k === 'ashchoir' && !e.tr) { const tr = e.tr = { m: [e], a: Math.random() * TAU, x: e.x, y: e.y, u: 0 }; for (let i = 0; i < 2; i++) { const q = G.spawn('z4singer', { x: e.x, y: e.y }); if (q) { q.tr = tr; q.roam = e.roam; q.agro = e.agro; q.home = e.home; tr.m.push(q); } } }
  const tr = e.tr; if (!tr) return; const L = tr.m.filter(singing), i = L.indexOf(e);
  if (e.agro) for (const q of L) q.agro = 1;
  if (L.length < 2) { e.nx = null; return; }
  if (i > 0 && hyp(tr.x - e.x, tr.y - e.y) > 230 && !G.sees(e, tr, 6)) { e.nx = null; return; }   // cut off by a wall: walk around it like anyone else
  if (i === 0) { const gx = e.way ? e.way[0] : p.x, gy = e.way ? e.way[1] : p.y, d = hyp(gx - tr.x, gy - tr.y) || 1; tr.a += dt * .85; tr.u += dt; if (d > 24 && (!e.roam || e.agro)) { const s = Math.min(82 * o.sp / 70, d); tr.x += (gx - tr.x) / d * s * dt; tr.y += (gy - tr.y) / d * s * dt; } G.M.pushOut(tr, 34); if (hyp(tr.x - e.x, tr.y - e.y) > 230 && !G.sees(e, tr, 6)) { tr.x = e.x; tr.y = e.y; } }
  const a = tr.a + i * TAU / L.length, rr = Math.max(26, Math.min(118 + 55 * sin(tr.u * .7), G.reach(tr.x, tr.y, a, 200) - e.r - 6)), tx = tr.x + cos(a) * rr, ty = tr.y + sin(a) * rr * .92, d = hyp(tx - e.x, ty - e.y) || 1, v = Math.min(d * 5, 215 * o.sp / 70);
  e.x += (tx - e.x) / d * v * dt; e.y += (ty - e.y) / d * v * dt;
  const nx = L.length === 2 && i === 1 ? null : L[(i + 1) % L.length]; e.nx = nx;
  if (nx && e.born > 1.7 && nx.born > 1.7 && !(e.roam && !e.agro)) { const q = SEGD(p.x, p.y, e, nx); if (q[0] < 11 && q[1] > .08 && q[1] < .92 && !(p.dash > 0) && G.sees(e, nx)) G.hurt(12 * (1 + G.lv() * .04)); }
  return true;
}
const choirLook = (G3, v, e) => { const w = v.u, gc = e?.wk && LTZ.api.GODS[e.g].c; w.th = line3(G3, v, gc || '#ffd9a0', gc || '#ff6a26', !!gc);
  if (gc && e.k === 'ashchoir') { w.cl = [w.th, line3(G3, v, gc, gc, true), line3(G3, v, gc, gc, true)]; for (const l of w.cl) { l.k = G3.sprite(gc, 2.2, .9); l.q = G3.sprite('#fff4dc', .9, .9); l.add(l.k, l.q); } } const s = G3.sprite('#ff8a3c', 1.5, .5); s.position.y = 1.5; v.add(s); w.gs = s; };
const choirPose = (v, e, o, w) => { if (!w.th) return;
  if (e.wk) { w.gs.visible = false; w.body.rotation.x = .12 + .1 * sin(o.t * 2 + (e.ph || 0)); if (w.cl) { const c = e.cg, on = !!(c && c.on); w.cl.forEach((l, i) => { l.visible = on; if (!on) return; const a = c.c[i], b = c.c[(i + 1) % 3]; aim3(l, v, a.x, a.y, b.x, b.y, 1.1, 1.1, o.t * 1.6, 1.7); l.k.visible = l.q.visible = i > 0; const k = v.scale.x || 1, z = 2.2 / k * (1 + .12 * sin(o.t * 9 + i)); l.k.position.fromArray(l.a0); l.q.position.copy(l.k.position); l.k.scale.set(z, z, 1); l.q.scale.set(.9 / k, .9 / k, 1); }); } else { w.th.visible = !!e.wto; if (e.wto) aim3(w.th, v, e.x, e.y, e.wto.x, e.wto.y, 1.25, 1.05, o.t * 1.6, 1.9); } return; } const n = e.nx, on = n && !o.br && singing(n); w.th.visible = !!on; w.gs.visible = !o.br; if (on) { const q = Math.min(e.born, n.born) / 1.7; aim3(w.th, v, e.x, e.y, n.x, n.y, 1.25, 1.25, o.t * 1.6, q < 1 ? .35 : 1.5); } w.body.rotation.x = .12 + .1 * sin(o.t * 2 + (e.ph || 0)); };
LTZ.kind('ashchoir', { elite: 'Ash Choir', sz: 1.12, hp: 190, sp: 70, dmg: 12, r: 17, em: 15, model: 'z4ashchoir', h: 2.0, hover: .35, sway: 'flap', base: 'moth',
  hint: 'An Ash Choir. The thread between them burns: dash through it. The leader shares its pain while the others still sing.', wick: { flame: 2.35, start: clean, step: choirWick, hint: 'Three voices ring an enemy. The fire between them closes in, and opens again.' }, ai: choir, look: choirLook, pose: choirPose,
  hurt(G, e, d) { const n = e.tr ? e.tr.m.filter(q => q !== e && singing(q)).length : 0; if (n && !(e.sw > G.S.t)) { e.sw = G.S.t + 1.4; G.word(e.x, e.y - 40, 'shared', '#ffb27a'); } return d * (n ? .45 : 1); } });
LTZ.kind('z4singer', { name: 'Ash Singer', hp: 78, sp: 70, dmg: 9, r: 14, em: 6, model: 'z4ashchoir', h: 1.75, hover: .35, sway: 'flap', base: 'moth', wick: { flame: 2.1, start: clean, step: singerWick, hint: 'It circles you. The thread of fire between you sweeps like the hand of a clock.' }, ai: choir, look: choirLook, pose: choirPose });

/* ---------------------------------------------------------------- moths, cocoons, holds */
const addMoth = (G, n) => { const Z = zs(G), a = Z.moths || 0; Z.moths = Math.min(3, a + n); return Z.moths - a; };
const arm = (G, c) => G.spot({ id: c.id, x: c.x, y: c.y, r: 66, h: 1.9, mark: false, label: 'open the cocoon', use: () => openCoc(G, c) });
function addCoc(G, x, y, tmp, nur) { const Z = zs(G); if (tmp && Z.coc.filter(c => c.tmp).length >= 12) return; const c = { x, y, nur, st: tmp ? 1 : 0, t: tmp ? 7 : 9, tmp, id: 'coc' + (Z.cid = (Z.cid || 0) + 1), a: 0 }; Z.coc.push(c); arm(G, c); return c; }
function openCoc(G, c) {
  if (c.st > 1) return; c.st = 2; c.t = 0; G.unspot(c.id); G.fx(c.x, c.y, '#ffdca0', 22, 170); G.ring(c.x, c.y, 80, '#ffdca0'); G.snd(520, .5, 'sine', .07, 1040);
  for (let i = 0; i < 2; i++) G.ember(c.x + (i ? 16 : -16), c.y + 14, 5); G.drop(c.x, c.y, 1, 1); G.S.flags.z4freed = (G.S.flags.z4freed || 0) + 1;
  if (addMoth(G, 1)) once(G, 'free', 'A moth crawls out and settles on your light. It will take one blow for you.');
}
const angryMoths = (G, x, y, n) => { for (let i = 0; i < n && !crowd(G); i++) { const m = G.spawn('moth', { x, y }); if (m) { m.roam = 1; m.agro = 1; m.home = { x, y }; } } };
function hatch(G, c) { c.st = 2; c.t = 0; G.unspot(c.id); G.fx(c.x, c.y, '#b8c4e0', 18, 160); G.snd(260, .5, 'sawtooth', .04, 120); angryMoths(G, c.x, c.y, 2); }
LTZ.mod('speed', (G, v) => { const S = G.S; if (S.z4hold > S.t) v *= .3; if (S.z4drowse > S.t) v *= .6; if (here(G)) { v *= 1 - .07 * (S.zs.heavy || 0); if (S.zs.held > 0) v = 0; } return v; });
LTZ.mod('taken', (G, v, quiet) => { if (quiet || !here(G) || !(zs(G).moths > 0) || v < 2) return v; const p = G.S.p; zs(G).moths--; G.fx(p.x, p.y, '#cfe4ff', 14, 150); G.word(p.x, p.y - 52, 'a moth took it', '#cfe4ff'); return v * .3; });
LTZ.on('dash', G => { G.S.z4hold = 0; if (!here(G)) return; const Z = zs(G); if (Z.held > 0) { Z.held = 0; Z.hol = 0; G.fx(G.S.p.x, G.S.p.y, '#9fb4a8', 16, 150); } stir(G, 40); });
LTZ.on('shot', G => { if (here(G)) stir(G, 16); });
/* putting a flame in someone is quiet work. Snuffing one is not */
LTZ.on('kindle', G => { if (here(G)) stir(G, 14); });
LTZ.on('wickEnd', (G, w, how, quiet) => { if (!here(G) || quiet) return; const Z = zs(G); if (Z.nap?.w === w) Z.nap = null; if (Z.graft?.w === w) Z.graft = null; if (how === 'snuff') { stir(G, 45); breathed(G, w); } });
LTZ.mod('burn', (G, v, w) => { if (here(G) && zs(G).nap?.w === w) return 0; return w.k === 'gardener' && w.pour ? v * 1.35 : v; });
/* moths and light: a Wick that burns bright calls one moth to you, and the warmth of any Wick opens a stirring cocoon */
function wicksStep(G, dt) {
  const S = G.S, Z = zs(G); for (const w of S.lamps) {
    if (G.tier(w) > 0 && !w.z4m) { w.z4m = 1; if (addMoth(G, 1)) { G.word(w.x, w.y - 50, 'a moth comes', '#cfe4ff'); once(G, 'bright', 'A moth comes down to your bright Wick, and settles on your light. It will take one blow for you.'); } }
    /* nobody of yours beats on someone who is asleep: look for another enemy */
    if (w.tg && dreams(w.tg)) { let b = null, bd = 340; for (const e of S.en) if (e !== w.tg && fair(w, e) && G.D(e, S.p) < 340 && G.D(e, w) < bd && G.sees(w, e)) { bd = G.D(e, w); b = e; } w.tg = b; w.cd = Math.max(w.cd, .1); }
  }
  /* a big one is solid for your Wicks too, so you can always reach them */
  if (S.lamps.length) for (const e of S.en) if (e.k === 'boss' && !e.gone) for (const w of S.lamps) { const m = e.r + w.r, d = G.D(w, e); if (d < m && !w.lp) { const a = d > 1 ? Math.atan2(w.y - e.y, w.x - e.x) : Math.atan2(S.p.y - e.y, S.p.x - e.x); w.x = e.x + cos(a) * m; w.y = e.y + sin(a) * m; G.push(w); } }
  if (S.lamps.length) for (const c of Z.coc) { if (c.st !== 1) continue; let on = false; for (const w of S.lamps) if (Math.abs(w.x - c.x) < 95 && G.D(w, c) < 95) on = true; if (on && (c.warm = (c.warm || 0) + dt) > .9) { openCoc(G, c); once(G, 'warm', 'The cocoon opens toward the warmth of your Wick.', 4); } }
  napStep(G, dt);
}
const pickW = (e, A) => { const L = LTZ.api.S.lamps; if (!A.w || !L.includes(A.w)) A.w = L.slice().sort((a, b) => hyp(a.x - e.x, a.y - e.y) - hyp(b.x - e.x, b.y - e.y))[0]; return A.w; };
const onWick = (e, A) => { const w = pickW(e, A); return w ? [{ circle: [w.x, w.y, 44] }] : []; };
/* what a boss does to your Wicks comes up by chance, but never later than every 13 seconds or so while you have one */
function soon(G, e, B, id, busy, dt) {
  if (busy) { e.lt = 13; return; } e.lt = (e.lt ?? 6) - dt; if (e.lt > 0 || e.atk || e.chn || e.ch > 0 || e.broken > 0 || e.acd > .3) return; const m = B.moves.find(q => q.id === id), p = G.S.p; if (G.D(e, p) > 690 || !m.if(G, e)) { e.lt = 1; return; }
  const t = m.wind * (e.p2 ? .82 : 1); e.lt = 13; e.atk = { m, k: 'cast', t, T: t, x: p.x, y: p.y, a: Math.atan2(p.y - e.y, p.x - e.x) }; G.snd(210, .7, 'sine', .05, 90);
}
/* a boss with nobody around it calls one up from a warned patch of ground, so there is always someone to kindle */
function bring(G, e, k, every, max, dt) {
  e.brt = (e.brt ?? 3) - dt; if (e.brt > 0) return; const S = G.S; let n = 0; for (const q of S.en) if (q.k !== 'boss' && !q.gone && G.D(q, e) < 800) n++; if (n >= max) { e.brt = 1.5; return; }
  e.brt = every; const a = Math.random() * TAU, [x, y] = G.snap(e.x + cos(a) * 200, e.y + sin(a) * 200, 34); G.area({ x, y, r: 46, t: 1, dmg: 10, c: '#ff9a6a', then: g => { const q = g.spawn(k, { x, y }); if (q) { q.x = x; q.y = y; } } });
}
LTZ.on('dawn', G => { if (here(G)) zs(G).heavy = 0; });
LTZ.on('night', G => { G.S.z4hold = G.S.z4drowse = 0; });        // the clock starts again each night
const manual = G => G.S.p.cd > .04;                              // the player just struck by hand (orbiting embers, wisps and novas do not wake or anger anyone)

/* ---------------------------------------------------------------- THE GARDENER: mends everything near her, you and your Wicks too, until you try to leave. Later she grafts a thread onto a Wick and drinks from it */
const kindTurn = (G, e, t) => { e.kind = 0; e.acd = 1.3; e.sum = 6; const Z = zs(G); Z.wall = 1; Z.wr = WALLR; Z.kr = 0; G.say(t, 5); G.shake(.5); G.buzz(400, .8, .6); G.snd(90, 1.1, 'sawtooth', .08, 45); G.ring(e.home.x, e.home.y, WALLR, '#a9e2ff'); };
const ROW = (e, a, i) => ({ line: [e.x, e.y, a + i * .42, 560, 26] });
const GARDENER = { n: 'The Gardener', model: 'z4keeper', h: 5.0, sz: .95, hp: 11500, walk: 1.25, at: [0, 0], col: '#8fd4ff', drop: 'z4pgloves', sum: null, ring: 9, every: 7.5, c: '170,215,255',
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
      run(G, e) { const Z = zs(G), h = e.home, a = Math.random() * TAU; const [rx, ry] = G.snap(h.x + cos(a) * 230, h.y + sin(a) * 230, 40); Z.rain = [{ x: e.x, y: e.y, r: 105, t: 6.5 }, { x: rx, y: ry, r: 105, t: 6.5 }]; once(G, 'rain', 'Her rain mends whoever stands in it. That means you and your Wicks as well.'); G.snd(660, .8, 'sine', .05, 990); } },
    { id: 'graft', min: 0, max: 700, wind: 1, w: 2.2, cd: [1.6, 2.4], anim: 'Cast', if: (G, e) => G.S.lamps.length > 0 && !zs(G).graft, tele: onWick,
      run(G, e, A) { const w = pickW(e, A); if (!w || G.D(w, e) > 720) return; zs(G).graft = { w, t: 5, s: 0 }; G.word(w.x, w.y - 40, 'grafted', '#a9e2ff'); G.snd(420, .6, 'sine', .06, 210); once(G, 'graft', 'She drinks from your Wick through the thread. Step into the thread, or touch the Wick, and it breaks.', 5); } }],
  tick(G, e, dt) {
    const S = G.S, p = S.p, Z = zs(G), h = e.home, dx = p.x - h.x, dy = p.y - h.y, d = hyp(dx, dy) || 1; if (e.kind === undefined) { e.kind = 1; e.near = 0; e.kt = 0; }
    if (e.kind) {
      e.x = h.x; e.y = h.y; e.acd = 2; e.sum = 8; Z.kr = 340; if (d < 290) e.near = 1;
      if (e.near && d < 340) { e.kt += dt; p.light = Math.min(G.maxL(), p.light + 9 * dt); if (e.kt > 1.2) once(G, 'kind', 'Light falls from her hands. It is warm. She would like you to stay.', 6); for (const q of S.en) if (q !== e && !q.gone && !q.broken && G.D(q, e) < 340) q.hp = Math.min(q.max, q.hp + q.max * .08 * dt); for (const w of S.lamps) if (G.D(w, e) < 340) w.fav = Math.min(100, w.fav + 5 * dt); }
      if (e.near && d > 352) kindTurn(G, e, '"Where are you going?"'); return;
    }
    Z.wr += ((e.p2 ? 325 : WALLR) - Z.wr) * Math.min(1, dt * .8);
    /* the wall of roots: walking into it hurts and pushes you back. A dash goes through */
    if (Math.abs(d - Z.wr) < 24 && !(p.dash > 0) && G.clear(p.x, p.y) > 0) { const k = d < Z.wr ? -1 : 1; p.x += dx / d * k * 260 * dt; p.y += dy / d * k * 260 * dt; G.push(p); if (!(p.inv > 0)) { G.hurt(dm(G, 9)); if (G.mode !== 'play') return; } }
    const ex = e.x - h.x, ey = e.y - h.y, ed = hyp(ex, ey), m = Z.wr - 70; if (ed > m) { e.x = h.x + ex / ed * m; e.y = h.y + ey / ed * m; }
    for (const r of Z.rain) if (hyp(e.x - r.x, e.y - r.y) < r.r) e.hp = Math.min(e.max, e.hp + e.max * .005 * dt);
    if (e.broken > 0) return; bring(G, e, 'swaddled', e.p2 ? 7 : 9, 2, dt); soon(G, e, GARDENER, 'graft', Z.graft, dt);
    const g = Z.graft; if (g) {
      g.t -= dt; if (g.t <= 0 || !S.lamps.includes(g.w) || G.D(g.w, e) > 760) { Z.graft = null; return; }
      e.hp = Math.min(e.max, e.hp + e.max * .004 * dt); G.hurtWick(g.w, 9 * dt); if (Z.graft !== g) return;
      const q = SEGD(p.x, p.y, e, g.w); if (q[0] < 20 && q[1] > .05 && q[1] < .95 || G.D(p, g.w) < p.r + g.w.r + 14) { g.s += dt; p.light = Math.min(G.maxL(), p.light + 10 * dt); if (g.s > .35) { Z.graft = null; G.favor(g.w, 24, 'cut loose'); G.heal(6); e.stun = S.t + 1.4; G.fx(p.x, p.y, '#a9e2ff', 24, 200); G.ring(p.x, p.y, 90, '#a9e2ff'); G.snd(900, .3, 'triangle', .06, 300); G.shake(.3); } } }
  },
  phase2(G) { G.say('The garden closes in. "Stay. Stay. Stay."', 4); },
  hurt(G, e, d, by) { if (!e.kind && e.kind !== undefined) return d; if (by === 'you' && manual(G) && e.born > 1) { kindTurn(G, e, 'She looks at the wound, then at you. The roots begin to move.'); return d; } return 0; },
  end(G) { const Z = zs(G); Z.wall = 0; Z.rain = []; Z.kr = 0; Z.graft = null; },
  look(G3, v) { const s = G3.sprite('#8fd4ff', 4.2, .35); s.position.y = 4.4; v.add(s); v.u.gt = line3(G3, v, '#e4f7ff', '#5fb8ff', true); },
  pose(v, e, o, w) { const g = LTZ.api.S.zs.graft, on = !!g && !o.br; if (!w.gt) return; w.gt.visible = on; if (on) aim3(w.gt, v, e.x, e.y, g.w.x, g.w.y, 1.6, 1.1, o.t, 3); } };

/* ---------------------------------------------------------------- THE SLEEPING SAINT: walk softly and take the hood, or wake him and earn it */
const saintOf = G => G.S.en.find(e => e.k === 'boss' && e.sleep && !e.gone);
function stir(G, n) { for (const r of zs(G).roost || []) if (!r.woke && G.D(r, G.S.p) < 420) r.stir = Math.min(100, r.stir + n); const e = saintOf(G); if (e && G.D(e, G.S.p) < 520) e.stir = Math.min(100, (e.stir || 0) + n); }
const wake = (G, e, t) => { e.sleep = 0; e.acd = 1.6; e.sum = 6; G.unspot('saint'); zs(G).lift = 0; G.say(t, 5); G.shake(.7); G.buzz(500, 1, .8); G.snd(55, 1.6, 'sawtooth', .1, 38); G.ring(e.x, e.y, 260, '#ffcf6a'); G.area({ x: e.x, y: e.y, r: 170, t: 1, dmg: 16, c: '#ff6a4a' }); };
/* a Wick he has talked to sleep: it stops fighting and burning, and slides over the grass to him. Touch it and it wakes. If he gets it, he blows it out */
function napStep(G, dt) {
  const S = G.S, p = S.p, Z = zs(G), n = Z.nap; if (!n) return; const w = n.w, e = S.en.find(q => q.k === 'boss' && !q.gone && q.b?.n === SAINTB.n);
  const up = t => { Z.nap = null; w.tt = 0; G.word(w.x, w.y - 40, t, G.GODS[w.g].c); };
  if (!S.lamps.includes(w)) { Z.nap = null; return; } if (!e || e.broken > 0 || (n.t -= dt) <= 0 || G.D(p, w) > 700) return up('awake');
  const d = hyp(e.x - n.x, e.y - n.y) || 1; if (d > e.r + w.r + 10) { n.x += (e.x - n.x) / d * 46 * dt; n.y += (e.y - n.y) / d * 46 * dt; } const [x, y] = G.clear(n.x, n.y) < w.r ? G.snap(n.x, n.y, w.r) : [n.x, n.y]; w.x = n.x = x; w.y = n.y = y; w.cd = .5; w.tg = null; w.lp = null; w.air = 0;
  if ((n.w2 = (n.w2 || 0) - dt) <= 0) { n.w2 = 1.3; G.word(w.x, w.y - 40, 'asleep', '#d9c4ff'); }
  if (hyp(p.x - w.x, p.y - w.y) < p.r + w.r + 16) { G.favor(w, 24, 'woken'); G.snd(520, .3, 'sine', .06, 780); G.fx(w.x, w.y, '#fff0c9', 16, 140); return up('awake'); }
  if (d < e.r + w.r + 14 && n.t < 4.5) { Z.nap = null; e.hp = Math.min(e.max, e.hp + e.max * .03); G.fx(w.x, w.y, '#d9c4ff', 26, 160); G.snd(240, .8, 'sine', .07, 70); G.word(e.x, e.y - 60, 'he breathes it in', '#d9c4ff'); G.hurtWick(w, 60); }
}
const RINGS = [[70, 165], [165, 265], [265, 370]];
const SAINTB = { n: 'The Sleeping Saint', model: 'z4saint', h: 4.7, sz: 1, hp: 12500, walk: 1.0, at: [0, 0], col: '#ffd47a', drop: 'z4shood', sum: 'shade', n2: 1, ring: 12, every: 8, c: '255,215,140',
  found: 'He sleeps standing up, leaning on nothing. Walk softly.', falls: 'He lies down at last, properly, like a person. The pillow is still warm.', kneel: 'The Saint kneels, and his eyes begin to close again. Strike him, or let him sleep.',
  base: ['charge'],
  moves: [
    { id: 'yawn', min: 0, max: 430, wind: .7, w: 2.4, cd: [1.8, 2.8], anim: 'Roar', dur: 1.9, tele: e => [{ circle: [e.x, e.y, 185] }],
      run(G, e) { G.area({ x: e.x, y: e.y, r: 185, t: 1.85, dmg: 34, c: '#ff6a4a', then: g => { g.shake(.6); g.snd(60, .6, 'square', .09, 32); } }); G.snd(420, 1.8, 'sine', .06, 120); once(G, 'yawn', 'He is yawning. Get away from him.', 3); },
      chan(G, e, dt) { const p = G.S.p, a = Math.atan2(e.y - p.y, e.x - p.x), d = G.D(e, p); if (d > 90 && d < 520 && !(p.dash > 0)) { p.x += cos(a) * 118 * dt; p.y += sin(a) * 118 * dt; G.push(p); } if (Math.random() < .5) { const b = Math.random() * TAU; G.fx(e.x + cos(b) * 200, e.y + sin(b) * 200, '#ffe6b0', 1, 60); } } },
    { id: 'lull', min: 0, max: 400, wind: .55, w: 2.2, cd: [2.2, 3.2], anim: 'Slam', tele: e => [{ circle: [e.x, e.y, 70] }],
      run(G, e) { G.snd(330, 1.2, 'sine', .06, 165); (e.p2 ? [2, 1, 0] : [0, 1, 2]).forEach((j, i) => { const [a, b] = RINGS[j], s = { ring: [e.x, e.y, a, b] }; G.area({ shape: s, x: e.x, y: e.y, r: b, t: (.85 + i * .45) * (e.p2 ? .9 : 1), dmg: 20, c: '#c79aff', then: g => { const q = g.S.p; if (g.inShape(s, q) && q.inv > .4) { g.S.z4drowse = g.S.t + 1.6; g.word(q.x, q.y - 34, 'drowsy', '#d9c4ff'); } } }); }); } },
    { id: 'cradles', min: 130, max: 640, wind: .7, w: 2, cd: [2, 3], anim: 'Cast',
      run(G, e) { const p = G.S.p, n = e.p2 ? 8 : 6; for (let i = 0; i < n; i++) { const a = i * TAU / (n - 1), d = i ? 128 + Math.random() * 70 : 0, x = p.x + cos(a) * d, y = p.y + sin(a) * d; if (G.clear(x, y) > 0) G.area({ x, y, r: i ? 56 : 66, t: 1 + i * .09, dmg: 20, c: '#ffcf6a', sky: 1 }); } } },
    { id: 'tuck', min: 0, max: 700, wind: 1, w: 2, cd: [1.2, 2], anim: 'Cast', if: G => G.S.lamps.length > 0 && !zs(G).nap, tele: onWick,
      run(G, e, A) { const w = pickW(e, A); if (!w || G.D(w, e) > 700) return; zs(G).nap = { w, x: w.x, y: w.y, t: 9 }; G.ring(w.x, w.y, 70, '#c79aff'); G.snd(392, 1, 'sine', .06, 196); once(G, 'tuck', 'He sings your Wick to sleep, and it drifts toward him. Touch it to wake it.', 5); } }],
  tick(G, e, dt) {
    const S = G.S, p = S.p, Z = zs(G); if (e.sleep === undefined) { e.sleep = 1; e.stir = 0; G.spot({ id: 'saint', x: e.home.x, y: e.home.y + 40, r: 112, h: 5.4, mark: false, label: 'lift his hood', use: () => saintAsk(G, e) }); }
    if (!e.sleep) { soon(G, e, SAINTB, 'tuck', Z.nap, dt); return; } e.x = e.home.x; e.y = e.home.y; e.acd = 2; e.sum = 9;
    const mv = hyp(p.x - (e.px ?? p.x), p.y - (e.py ?? p.y)) / Math.max(dt, .001), d = G.D(p, e), deep = S.lamps.some(l => l.g === 1 && G.D(l, e) < 340); e.px = p.x; e.py = p.y;
    e.stir = Math.max(0, Math.min(100, e.stir + (d < 300 && mv > 30 ? Math.min(1, mv / 170) * 58 * (deep ? .5 : 1) : -26) * dt));
    if (deep && d < 300) once(G, 'deep', 'He breathes slower in the light of Ysme. You can walk a little faster.', 5);
    if (e.stir > 45 && !(e.sw > S.t)) { e.sw = S.t + 3.2; G.word(e.x, e.y - 60, 'he stirs', '#ffcf6a'); G.snd(120, .4, 'sine', .05, 90); }
    if (Z.lift > 0) {
      if (mv > 25) { Z.lift = 0; e.stir = Math.min(100, e.stir + 35); G.say('The hood slips from your fingers.', 3); }
      else if ((Z.lift -= dt) <= 0) { S.done['L3-1'] = 1; S.lairSt[1].awake = 0; S.flags.z4saint = 'slept'; e.gone = true; G.unspot('saint'); G.fx(e.x, e.y, '#ffe6b0', 40, 180); G.ring(e.x, e.y, 200, '#ffe6b0'); G.ember(e.x, e.y + 60, 20); G.drop(e.x, e.y + 40, 1, 12); G.say('The hood comes away. He smiles, and sinks back into his dream, and is gone.', 6); G.give('z4shood'); return; }
    }
    if (e.stir >= 100) wake(G, e, 'His eyes open. Everyone he was dreaming of is gone.');
  },
  phase2(G) { G.say('He is wide awake now, and he remembers the dark.', 4); },
  hurt(G, e, d, by) { if (e.sleep === 0) return d; if (by === 'you' && manual(G) && e.born > .6) wake(G, e, 'You struck him in his sleep. His eyes open.'); return 0; },
  end(G) { G.unspot('saint'); zs(G).nap = null; },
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
const motherOf = G => G.S.en.find(e => e.k === 'boss' && !e.gone && e.b?.n === MOTHER.n);
/* she calls your Wicks as if she were the moon. Snuff one in her arms and it bursts inside her wings */
function breathed(G, w) { const e = zs(G).beck && motherOf(G); if (!e || e.broken > 0 || G.D(e, w) > e.r + 130) return; zs(G).beck = 0; if (e.chn) e.chn = null; e.beat = 1; e.stun = G.S.t + 2.6; G.ring(e.x, e.y, 200, G.GODS[w.g].c); G.shake(.6); G.say('It bursts inside her wings. She folds up around the hurt.', 4); G.hurtEnemy(e, G.wickHit(w, e, e.max * .035), 'lamp'); }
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
      run(G, e, A) { const p = G.S.p; for (let i = 0; i < 3; i++) { const a = A.a + 1 + i * TAU / 3, [x, y] = G.snap(p.x + cos(a) * 150, p.y + sin(a) * 150, 34); G.area({ x, y, r: 48, t: 1, dmg: 15, c: '#ff9a6a', then: g => { if (here(g) && zs(g).coc) addCoc(g, x, y, 1); } }); } once(G, 'lay', 'She is planting cocoons. Open them before they hatch.', 4); } },
    { id: 'beckon', min: 0, max: 700, wind: 1.1, w: 2, cd: [1.8, 2.8], anim: 'Cast', dur: 3.4, if: (G, e) => G.S.lamps.some(l => G.D(l, e) < 640), tele: e => [{ ring: [e.x, e.y, 96, 124] }],
      run(G, e) { zs(G).beck = 1; e.beat = .6; G.ring(e.x, e.y, 420, '#e8f0ff'); G.snd(300, 2.6, 'sine', .07, 520); for (const w of G.S.lamps) { w.bx = w.x; w.by = w.y; } once(G, 'beck', 'She shines like a moon, and your Wicks go to her. Snuff one in her arms, or wait and lose their wax.', 6); },
      chan(G, e, dt) { const S = G.S; for (const w of [...S.lamps]) { if (!S.lamps.includes(w) || G.D(w, e) > 660) continue; if (w.bx == null) { w.bx = w.x; w.by = w.y; } const d = hyp(e.x - w.bx, e.y - w.by) || 1, near = e.r + w.r + 10; if (d > near) { const s = Math.min(230 * dt, d - near); w.bx += (e.x - w.bx) / d * s; w.by += (e.y - w.by) / d * s; } w.x = w.bx; w.y = w.by; G.push(w); w.bx = w.x; w.by = w.y; w.fa = Math.atan2(e.y - w.y, e.x - w.x); w.cd = .5; w.lp = null; w.air = 0; w.z4bk = S.t + .1; if (d < near + 30) G.hurtWick(w, 9 * dt); } if (Math.random() < .4) { const b = Math.random() * TAU; G.fx(e.x + cos(b) * 110, e.y + sin(b) * 110, '#e8f0ff', 1, 40); } } },
    { id: 'arms', p2: 1, min: 0, max: 620, wind: 1.7, w: 2.6, cd: [2.4, 3.4], anim: 'Roar', tele: e => [{ ring: [e.x, e.y, 235, 820] }],
      run(G, e) { const d = G.D(G.S.p, e); e.beat = 1; G.ring(e.x, e.y, 700, '#cfe0ff'); G.snd(200, 1, 'sine', .08, 400); G.area({ x: e.x, y: e.y, r: 215, t: 1.25, dmg: 28, c: '#ff6a4a' }); if (d > 235 && d < 820 && G.sees(e, G.S.p)) { G.say('"Little light, little light, why would you go?"', 4); G.hurt(dm(G, 30)); } } }],
  tick(G, e, dt) {
    const S = G.S, Z = zs(G); e.beat = Math.max(0, (e.beat || 0) - dt * 1.4); if (Z.swarm > 0) Z.swarm -= dt; if (Z.beck && e.chn?.m.id !== 'beckon' && !e.atk) { Z.beck = 0; for (const w of S.lamps) w.bx = null; } soon(G, e, MOTHER, 'beckon', Z.beck, dt);
    if (!e.greet && e.born > 2.5 && G.D(e, S.p) < 460) { e.greet = 1; if ((S.flags.z4freed || 0) >= 8) { Z.swarm = 9; e.stun = S.t + 3; e.hp -= e.max * .14; G.say('The moths you let out have come back. She stops to count them.', 6); G.ring(e.x, e.y, 220, '#cfe4ff'); G.snd(880, 1.2, 'sine', .06, 1320); } }
  },
  phase2(G) { G.say('She opens every wing she has. When she calls, go to her, or get a hedge between you. Then get away.', 6); },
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
    { b: 'Break it over your Wicks', t: G.S.lamps.length ? 'Every Wick you have is made whole, and burns bright.' : 'You have no Wick with you.', off: !G.S.lamps.length, fn: g => { take(g); for (const w of [...g.S.lamps]) { w.fav = 100; g.favor(w, 60, 'light'); } g.snd(440, .7, 'sine', .07, 880); g.say('The light runs down over them like water. They stand up straighter.', 5); } },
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

/* ---- the seedling in the walled garden: the one thing here that grows. It wants a little light, once a night */
function seedAsk(G) {
  const S = G.S, F = S.flags, n = F.z4seed || 0; if (n > 2) { G.say('It stands higher than the hedge. The ground around it is warm.', 4); return; }
  if (F.z4seedN === S.night) { G.say('It has had enough for one night. Come back after the next dawn.', 4); return; }
  G.ask('A seedling', ['Nothing in the Orchard has grown for a hundred years. This has. It is as tall as your hand, and it leans toward your lantern.', 'It is up to your knee now. Someone has pulled the weeds.', 'It is as tall as you are. There is one bud, shut tight.'][n], [
    { b: 'Give it some light', t: 'Costs 20 light. It can drink once a night, three times in all.', off: S.p.light < 30, fn: g => { const f = g.S.flags; g.S.p.light -= 20; f.z4seed = n + 1; f.z4seedN = g.S.night; g.ring(PLOT.x, PLOT.y, 90 + n * 50, '#ffe6a8'); g.fx(PLOT.x, PLOT.y, '#ffe6a8', 24, 150); g.snd(330 + n * 90, 1, 'sine', .08, 660 + n * 120);
      if (n > 1) { g.heal(400); g.drop(PLOT.x, PLOT.y + 40, 1, 12); g.drop(PLOT.x, PLOT.y + 40, 1, 8); g.say('The bud opens. It is not a pale flower. It is yellow, like the pictures of the sun.', 7); } else g.say(n ? 'It drinks, and puts out a branch.' : 'It drinks, and lifts one leaf.', 4); } },
    { b: 'Leave it', t: '' }]);
}
/* ---- the nursery: open the cocoons first, or take the gift and run for it */
function nurseAsk(G) {
  const Z = zs(G); if (Z.nurse) { G.say(Z.nurse === 1 ? 'The cradle is empty, and still rocking.' : 'The cradle rocks by itself. Nothing in the ring stirs.', 4); return; }
  const n = Z.coc.filter(c => c.nur && c.st < 2).length;
  G.ask('The nursery', 'A stone cradle, still rocking. Tears have been left in it, a great many, all from the same eyes.' + (n ? ' The cocoons around it are leaning in to listen.' : ' The shells around it are empty.'), [
    { b: 'Take the tears', t: n ? 'Every shut cocoon in the ring will start to hatch.' : 'Nothing is left here to mind.', fn: g => { Z.nurse = 1; g.drop(NURS[0], NURS[1] + 85, 1, 11); g.drop(NURS[0] + 20, NURS[1] + 95, 1, 5); g.ember(NURS[0] - 20, NURS[1] + 95, 12); if (!n) return; for (const c of Z.coc) if (c.nur && c.st < 2) { c.st = 1; c.t = 9; } g.shake(.3); g.snd(180, .9, 'sawtooth', .05, 360); g.say('The whole ring wakes. Open them before they hatch.', 4); } },
    { b: 'Rock it to sleep', t: '25 light. The ring stays quiet until the next night.', fn: g => { Z.nurse = 2; g.heal(25); g.snd(294, 1.6, 'sine', .06, 220); g.say('You rock it until the creaking stops. You had almost forgotten the tune.', 5); } },
    { b: 'Leave it', t: '' }]);
}
/* ---- roosts: moths asleep around one fruit. Moving wakes them, standing still settles them */
const roostSpot = (G, r) => G.spot({ id: r.id, x: r.x, y: r.y, r: 78, h: 2.6, mark: false, label: 'take the fruit, softly', use: () => { if (r.gone) return; r.gone = 1; G.unspot(r.id); if (!r.woke) r.stir = Math.min(99, r.stir + 22); G.drop(r.x, r.y + 20, 1, 8); G.ember(r.x, r.y + 30, 18); addMoth(G, 1); G.fx(r.x, r.y, '#ffe6b0', 26, 130); G.snd(500, .8, 'sine', .06, 750); if (!r.woke) G.say('It comes away without a sound. Now walk out the way you came in.', 4); } });
function roostStep(G, r, d, mv, dt) {
  if (r.woke) return; if (d < 470) once(G, 'roost', 'Moths, asleep on the ground. Stop when they stir, and they settle again.', 6);
  r.stir = Math.max(0, r.stir + (d < ROOSTR && mv > 30 ? Math.min(1, mv / 170) * 80 : -40) * dt);
  if (r.stir > 50 && !(r.sw > G.S.t)) { r.sw = G.S.t + 2.4; G.word(r.x, r.y - 60, 'they stir', '#cfe4ff'); G.snd(1400, .25, 'triangle', .02, 1700); }
  if (r.stir >= 100) { r.woke = 1; G.say('All of them wake at once.', 3); G.shake(.3); G.snd(900, .6, 'sawtooth', .04, 300); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; angryMoths(G, r.x + cos(a) * 130, r.y + sin(a) * 130, 1); } }
}
/* ---- two hollow trees, a long way apart, that are the same tree */
function hollowUse(G, i) {
  const S = G.S, p = S.p, Z = zs(G), b = TWIN[1 - i]; if (S.t < (Z.tw || 0)) return;
  if (S.en.some(e => !e.gone && (!e.roam || e.agro) && !(e.broken > 0) && G.D(e, p) < 420)) { G.say('Not while something is following you.', 3); return; }
  Z.tw = S.t + 1.5; G.fx(p.x, p.y, '#a9d4ff', 22, 160); [p.x, p.y] = G.snap(b[0], b[1] + 48, 20); G.push(p); p.inv = Math.max(p.inv, .8); G.fx(p.x, p.y, '#a9d4ff', 22, 160); G.ring(p.x, p.y, 120, '#a9d4ff'); G.snd(180, .9, 'sine', .08, 360); G.buzz(200, .3, .3);
  G.say(S.seen.z4twin ? 'You step out of the other tree.' : 'It is dark, and smells of rain. You step out of a different tree.', 4); S.seen.z4twin = 1;
}
/* ---- Ysme's prayer, one line to a trunk, in the order you find them */
const PRAYER = ['"Rest. You have walked far enough."', '"Set it down. Whatever it is, I will hold it for you."', '"You need not be brave here. No one is looking."', '"I sent word to your people that you are not coming. They understood."', '"I did not send word. I could not find the way out either."'];
function barkAsk(G, i) {
  const F = G.S.flags, L = F.z4bark = F.z4bark || [], fresh = !L.includes(i); if (fresh) L.push(i); const n = L.indexOf(i);
  G.ask('Carved on the trunk', PRAYER[n] + (n === 4 ? ' Below it, the bark is worn smooth, as if by a forehead.' : ''), [{ b: 'Go on', t: '', fn: g => { if (!fresh) return; const b = BARK[i]; g.drop(b.x, b.y + 60, 1, n === 4 ? 11 : 2); g.ember(b.x - 14, b.y + 66, n === 4 ? 30 : 6); if (n === 4) g.say('That was the last line of the prayer. The Orchard is very quiet.', 5); else g.word(b.x, b.y - 30, (n + 1) + ' of ' + PRAYER.length, '#cfe4ff'); } }]);
}
/* ---- a trunk under a sheet of sleeping moths. They will not leave it for a lantern, only for a Wick. Each god's flame does it another way */
function veilAsk(G) {
  if (G.S.flags.z4veil) return;
  G.ask('A trunk covered in moths', 'Hundreds of them, asleep, wing over wing. Something under them is shining. They lean toward your lantern, and settle again. It is not enough. They want something that walks and burns.', [{ b: 'Leave them', t: 'A Wick that stands here would draw them off.' }]);
}
function veilStep(G, dt) {
  const S = G.S, F = S.flags, Z = zs(G), V = Z.veil; if (!V) return; if (F.z4veil) { V.a += dt; return; } const p = S.p, [x, y] = VEIL; if (hyp(p.x - x, p.y - y) > 420) { V.t = 0; return; }
  let w = null, bd = 185; for (const l of S.lamps) { const d = hyp(l.x - x, l.y - y); if (d < bd) { bd = d; w = l; } } if (!w) { V.t = Math.max(0, V.t - dt); return; }
  if (!V.t) { G.snd(1300, .5, 'triangle', .025, 1700); G.word(x, y - 90, 'they stir', '#cfe4ff'); } V.t += dt; if (V.t < 1.6) return;
  F.z4veil = w.g + 1; V.a = 0; V.w = w; G.unspot('veil'); G.shake(.2); G.ring(x, y, 230, '#cfe4ff'); G.fx(x, y, '#cfe4ff', 50, 260); G.snd(523, 1.2, 'sine', .08, 1046); G.shard({ x, y: y + 60 }); G.ember(x + 20, y + 74, 20);
  if (w.g === 1) { G.drop(x, y + 70, 1, 12); G.drop(x, y + 70, 1, 4); addMoth(G, 3); G.favor(w, 60, 'moths'); G.say('They come away like a sheet from a bed, and go softly to the blue flame. Three stay with you.', 6); }
  else if (w.g === 0) { G.drop(x, y + 70, 0, 12); G.drop(x, y + 70, 0, 6); G.say('They go to the red flame, all at once. Some of them catch. The rest are angry.', 6); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .4; angryMoths(G, x + cos(a) * 170, y + sin(a) * 170, 1); } }
  else { G.drop(x, y + 70, 2, 12); G.favor(w, 40, 'held'); G.say('They cover the yellow flame until you cannot see it. It stands there and lets them. Then they are gone.', 6); }
}
/* ---- who waits where: called up when you come near, never on the screen */
const guards = () => [{ x: VEIL[0], y: VEIL[1], c: VEIL, L: ['swaddled', 'shade', 'gardener'] }, { x: PLOT.x, y: PLOT.y - 90, c: [PLOT.x, PLOT.y], L: ['gardener', 'swaddled', 'gardener', 'swaddled'] }, ...SLEEP.map(q => ({ x: q.x, y: q.y, still: 1, L: ['swaddled'] }))];
function guardStep(G) {
  const S = G.S, p = S.p; for (const g of zs(G).guard) {
    if (g.es) { if (g.es.some(e => e.gone)) g.done = 1; if (!g.es.some(e => S.en.includes(e))) g.es = null; continue; }
    const d = hyp(g.x - p.x, g.y - p.y); if (g.done || d > 1250 || d < 780 || crowd(G)) continue;
    g.es = g.L.map((k, i) => { const e = G.spawn(k, { x: g.x, y: g.y }); if (!e) return null; if (g.still) { e.x = g.x; e.y = g.y; e.still = 1; e.wt = 1e9; } else { const a = i * TAU / g.L.length; [e.x, e.y] = [g.c[0] + cos(a) * 120, g.c[1] + sin(a) * 120]; } e.roam = 1; e.born = 1; e.mark = null; e.home = { x: e.x, y: e.y }; return e; }).filter(Boolean);
  }
}
/* every frame: windfall to pick up, roosts, water, the grown tree */
function places(G, dt, mend) {
  const S = G.S, Z = zs(G), p = S.p; if (!Z.roost) return; const mv = Z.lx === undefined ? 0 : hyp(p.x - Z.lx, p.y - Z.ly) / Math.max(dt, .001); Z.lx = p.x; Z.ly = p.y;
  for (const r of Z.roost) { const d = G.D(r, p); if (d < 700) roostStep(G, r, d, mv, dt); }
  veilStep(G, dt); wicksStep(G, dt);
  Z.gt = (Z.gt || 0) - dt; if (Z.gt <= 0) { Z.gt = .4; guardStep(G); }
  if (p.light < G.maxL() - 1) for (const f of Z.fall) if (!f.gone && Math.abs(f.x - p.x) < 34 && Math.abs(f.y - p.y) < 34) { f.gone = 1; G.heal(8); G.fx(f.x, f.y, '#bfe6ff', 10, 110); G.snd(700, .18, 'sine', .04, 1050); once(G, 'fall', 'Windfall, still warm. You can eat these without any harm.', 4); }
  if (S.flags.z4seed > 2 && hyp(p.x - PLOT.x, p.y - PLOT.y) < 200) mend(3);
  if (mv > 40 && hyp(p.x - POND[0], (p.y - POND[1]) / .74) < 160) { Z.wet = (Z.wet || 0) - dt; if (Z.wet <= 0) { Z.wet = .34; G.ring(p.x, p.y, 34, '#7fa8d8'); G.snd(260 + Math.random() * 80, .12, 'sine', .015, 180); } }
}
LTZ.on('dawn', G => { if (here(G)) for (const g of zs(G).guard || []) g.done = 0; });

/* ---------------------------------------------------------------- the ground, painted once */
function paintGround(f, W, H, r, M) {
  const any = a => a[r() * a.length | 0], soft = (x, y, R0, c, a) => { const g = f.createRadialGradient(x, y, 0, x, y, R0); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); f.fillStyle = g; f.fillRect(x - R0, y - R0, R0 * 2, R0 * 2); };
  const some = (n, pad, fn) => { for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H; if (M.clear(x, y) > pad) fn(x, y); } }, pads = [...FRUIT, ...COC, ...FALL];
  f.fillStyle = '#536a78'; f.fillRect(0, 0, W, H); f.lineCap = f.lineJoin = 'round';
  some(520, -170, (x, y) => soft(x, y, 150 + r() * 320, any(['40,58,84', '122,146,160', '70,92,96', '96,104,140', '150,166,178']), .10 + r() * .22));
  /* deep moss along the foot of the hedges */
  for (const P of M.lines) for (const [w, a] of [[190, .10], [120, .14], [60, .2]]) { f.strokeStyle = `rgba(22,44,58,${a})`; f.lineWidth = w; f.beginPath(); for (let i = 0; i < P.length; i += 2) f.lineTo(P[i][0], P[i][1]); f.stroke(); }
  /* worn lanes from clearing to clearing, where someone still walks every night */
  for (const [w, a] of [[110, .10], [70, .12], [32, .12]]) { f.strokeStyle = `rgba(200,210,216,${a})`; f.lineWidth = w; for (const L of M.links) { f.beginPath(); for (const q of L.pts) f.lineTo(q[0], q[1]); f.stroke(); } }
  /* moss, then grass in tufts that lean the way the wind went */
  some(900, 0, (x, y) => { for (let k = 0; k < 4; k++) soft(x + (r() - .5) * 120, y + (r() - .5) * 90, 30 + r() * 66, any(['58,92,88', '44,74,80', '92,122,112']), .16 + r() * .16); });
  const G4 = ['rgba(38,64,74,.66)', 'rgba(66,98,102,.62)', 'rgba(112,144,144,.6)', 'rgba(160,186,190,.52)'];
  some(13000, 6, (x, y) => { const n = 4 + r() * 4 | 0, l = 11 + r() * 17, w = .35 * sin(x * .003 + y * .002); f.fillStyle = 'rgba(22,36,56,.16)'; f.beginPath(); f.ellipse(x + 3, y + 1, l * .8, l * .3, 0, 0, TAU); f.fill();
    for (let k = 0; k < n; k++) { const a = -1.57 + w + (k / (n - 1) - .5) * 1.9, q = l * (.7 + r() * .5), x0 = x + (k / (n - 1) - .5) * 8; f.strokeStyle = any(G4); f.lineWidth = 2 + r() * 1.5; f.beginPath(); f.moveTo(x0, y); f.quadraticCurveTo(x0 + cos(a) * q * .4, y + sin(a) * q * .7, x0 + cos(a) * q, y + sin(a) * q * .85); f.stroke(); } });
  /* roots and shadow under every tree */
  const roots = (t, k0 = 1) => { soft(t.x, t.y, 120 * k0, '14,22,40', .6); for (let i = 0; i < 8; i++) { let a = i * TAU / 8 + r(), x = t.x, y = t.y; for (let k = 0; k < 6; k++) { f.strokeStyle = `rgba(${156 - k * 6},${166 - k * 6},${184 - k * 6},${.85 - k * .1})`; f.lineWidth = (13 - k * 2) * k0; f.beginPath(); f.moveTo(x, y); a += (r() - .5) * .8; x += cos(a) * 19 * k0; y += sin(a) * 17 * k0; f.lineTo(x, y); f.stroke(); } } };
  for (const t of M.solids) if (t.m && t.m !== 'z4bundle') roots(t, t.m === 'z4old' ? 1.35 : 1);
  for (const q of pads) soft(q.x, q.y, 75, '20,32,54', .4);
  const bloom = (x, y, c, q = 1) => { f.fillStyle = c; for (let k = 0; k < 4; k++) { f.beginPath(); f.ellipse(x + cos(k * 1.57) * 3.6 * q, y + sin(k * 1.57) * 3.6 * q, 3.8 * q, 2.6 * q, k * 1.57, 0, TAU); f.fill(); } };
  /* the pond: black water with a moon in it that is not in the sky */
  { const [x, y] = POND; soft(x, y, 270, '16,26,46', .8); f.save(); f.translate(x, y); f.scale(1, .74);
    for (const [q, c] of [[178, '#8d99a4'], [166, '#33455c'], [156, '#0e1a30'], [120, '#0b1428']]) { f.fillStyle = c; f.beginPath(); for (let a = 0; a <= 40; a++) { const b = a * TAU / 40, z = q * (1 + .07 * sin(b * 3 + 1) + .04 * sin(b * 7)); f.lineTo(cos(b) * z, sin(b) * z); } f.fill(); }
    f.fillStyle = 'rgba(226,238,255,.9)'; f.beginPath(); f.arc(-38, -22, 34, 0, TAU); f.fill(); f.fillStyle = '#0b1428'; f.beginPath(); f.arc(-24, -30, 31, 0, TAU); f.fill(); f.strokeStyle = 'rgba(190,215,255,.25)'; f.lineWidth = 3; for (const q of [60, 92, 128]) { f.beginPath(); f.arc(0, 0, q, .3, 2.6); f.stroke(); } f.restore();
    for (let i = 0; i < 80; i++) { const a = r() * TAU, d = 195 + r() * 45; bloom(x + cos(a) * d, y + sin(a) * d * .76, any(['#8fa9c8', '#c3d2ea', '#6f8f9a']), 1.1); } }
  /* hollows: rings of small shut flowers around soft grass */
  for (const [x, y] of HOLLOW) { soft(x, y, HR * 1.25, '178,214,226', .55); soft(x, y, HR * .7, '214,236,240', .4); for (let i = 0; i < 100; i++) { const a = r() * TAU, d = HR * (.80 + r() * .26); bloom(x + cos(a) * d, y + sin(a) * d * .96, any(['#e6eef8', '#c3d2ea', '#a9b8dc', '#f3ead8']), 1.15); } }
  /* the Gardener's beds, planted in circles; the same hand planted the walled garden */
  const beds = (x, y, n, r0) => { for (let k = 0; k < n; k++) { f.strokeStyle = k % 2 ? 'rgba(30,40,54,.55)' : 'rgba(150,178,170,.32)'; f.lineWidth = 17; f.setLineDash([46, 13]); f.beginPath(); f.arc(x, y, r0 + k * 46, k, k + TAU); f.stroke(); } f.setLineDash([]);
    for (let i = 0; i < n * 38; i++) { const q = r0 + (r() * n | 0) * 46, a = r() * TAU; bloom(x + cos(a) * q, y + sin(a) * q, any(['#cfe0f4', '#8fb7dd', '#7fa596', '#e9e4d2']), .8 + r() * .5); } };
  soft(...GARD, 460, '34,52,66', .55); beds(...GARD, 7, 90);
  { const { x, y, a } = PLOT; soft(x, y, 300, '30,48,58', .6); beds(x, y, 3, 78); soft(x, y, 70, '120,96,60', .55); f.strokeStyle = 'rgba(196,206,206,.5)'; f.lineWidth = 46; f.beginPath(); f.moveTo(x + cos(a) * 60, y + sin(a) * 60); f.lineTo(x + cos(a) * 330, y + sin(a) * 330); f.stroke(); }
  /* the nursery floor: one ring, worn by pacing */
  { const [x, y] = NURS; soft(x, y, 280, '196,186,206', .34); f.strokeStyle = 'rgba(222,214,232,.4)'; f.lineWidth = 26; f.beginPath(); f.arc(x, y, 118, 0, TAU); f.stroke(); f.lineWidth = 4; for (const q of [215, 226]) { f.beginPath(); f.arc(x, y, q, 0, TAU); f.stroke(); } }
  for (const [x, y] of ROOST) { soft(x, y, ROOSTR, '206,214,232', .42); for (let i = 0; i < 110; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 200; f.fillStyle = any(['rgba(232,238,250,.8)', 'rgba(180,190,214,.7)']); f.beginPath(); f.ellipse(x + cos(a) * d, y + sin(a) * d, 5 + r() * 4, 2.5, r() * 3, 0, TAU); f.fill(); } }
  /* the Saint's worn sheet of moonlight */
  { const [x, y] = SAINT; soft(x, y, 350, '216,204,170', .38); f.strokeStyle = 'rgba(240,222,170,.45)'; f.lineWidth = 5; for (const q of [150, 172, 300]) { f.beginPath(); f.arc(x, y, q, 0, TAU); f.stroke(); } for (let i = 0; i < 12; i++) { const a = i * TAU / 12; f.beginPath(); f.moveTo(x + cos(a) * 185, y + sin(a) * 185); f.lineTo(x + cos(a) * 285, y + sin(a) * 285); f.stroke(); f.beginPath(); f.arc(x + cos(a + .26) * 236, y + sin(a + .26) * 236, 13, a, a + 4.2); f.stroke(); } }
  /* fallen petals of ash: a few everywhere, drifts of them under the trees */
  const leaf = (x, y) => { f.fillStyle = any(['rgba(226,232,240,.8)', 'rgba(168,176,196,.75)', 'rgba(120,128,150,.7)', 'rgba(242,232,214,.65)']); f.beginPath(); f.ellipse(x, y, 3 + r() * 3.8, 1.8 + r() * 1.6, r() * 3.1, 0, TAU); f.fill(); };
  some(6000, 0, leaf); for (const t of TREES) for (let i = 0; i < 50; i++) { const a = r() * TAU, d = 105 * Math.sqrt(r()) * (.5 + r() * .7); leaf(t.x + 30 + cos(a) * d * 1.25, t.y + 34 + sin(a) * d * .8); }
}

/* ---------------------------------------------------------------- the zone */
LTZ.zone(3, { n: 'The Moth Orchard', short: 'Moth Orchard', sub: "Ysme's garden. Rest. You have walked far enough.",
  models: ['z4gardener', 'z4ashchoir', 'z4bundle', 'z4keeper', 'z4saint', 'z4mother', 'z4tree1', 'z4tree2', 'z4tree3', 'z4old', 'z4coc', 'z4shell', 'z4fruit', 'z4hedge', 'z4tuft', 'z4drift', 'z4limb', 'z4note', 'z4wren', 'z4cradle'].map(m => 'z4/' + m),
  bg: '#0a1020', tint: '#ffffff', moon: ['#b9ceff', .42], hemi: ['#9db4ee', '#2c3852', .36], music: { root: 130.8, scale: [0, 2, 4, 7, 9, 11], beat: 1.45, wave: 'sine' },
  roster: { moth: [1, 2.4], shade: [1, 1.4], gardener: [1, 1.1], swaddled: [2, 2], spit: [3, 1.1], husk: [4, .8] }, kinds: ['z4singer'],
  elites: { 2: ['ashchoir'], 3: ['wick'], 4: ['ashchoir', 'thief'], 5: ['ashchoir', 'knight'], 6: ['ashchoir', 'ashchoir'], 7: ['ashchoir'] },
  boss: MOTHER, lairs: [GARDENER, SAINTB], chests: CHEST, land: LAND, cols: { n: 0 }, void: '#0a1424',
  altNames: ['Altar of the First Row', 'Altar of Shut Flowers', 'Altar of Folded Wings', 'Altar of the Long Grass', 'Altar of the Pale Bough', 'Altar of Windfall', 'Altar of the Quiet Rows', 'Altar of the Last Lantern'],
  lore: ['Nothing here dies. Nothing here leaves, either.', 'Ysme\'s first prayer, carved on a trunk: "Rest. You have walked far enough."', "You find Sister Wren's lamp under a tree, snuffed. The ground around it is undisturbed.",
    'Ledger: no tithe has come from the Orchard in a hundred years. Ysme does not need it here.', 'The Moths sleep in the branches. They dream about the sun and wake up crying.', 'Your ember is quiet here. Too quiet, as if something is holding it.',
    'Mercy is a door. Ysme forgot that a door also opens outward.', 'A Shade sits by a pond, perfectly content, slowly fading to nothing.', 'Scratched on the bark, shaky: "I could stay. It would be so easy to stay." - W.', 'The Mother\'s song, half heard: "Little light, little light, why would you go?"'],
  decor: [{ m: 'z4tuft', n: 230, h: [.35, .75], keep: 70 }, { m: 'z4tuft', n: 150, h: [.5, .95], keep: 60, hug: true }, { m: 'z4drift', n: 120, h: [.06, .1], keep: 60 }, { m: 'z4limb', n: 40, h: [.22, .4], keep: 90 }],
  wall: 'z4hedge', wallLen: 2.5, wallH: 1.9, tiles: false, ground: paintGround, build, draw,
  enter(G) {
    const Z = zs(G); Z.coc = []; Z.moths = Z.heavy = Z.held = Z.hol = Z.wall = Z.kr = 0; Z.rain = []; Z.nap = Z.graft = null; Z.beck = 0; Z.veil = { t: 0, a: 99 }; for (const c of COC) addCoc(G, c.x, c.y, 0, c.nur);
    Z.fruit = FRUIT.map((f, i) => ({ ...f, id: 'fruit' + i })); for (const f of Z.fruit) fruitSpot(G, f);
    Z.fall = FALL.map(f => ({ ...f })); Z.guard = guards(); Z.roost = ROOST.map((r, i) => ({ x: r[0], y: r[1], id: 'roost' + i, stir: 0 })); for (const r of Z.roost) roostSpot(G, r);
    G.spot({ id: 'wren', x: WREN[0], y: WREN[1], r: 90, h: 2.8, label: 'look at the lamp', use: wrenAsk });
    if (G.S.flags.z4shade !== 'rose') G.spot({ id: 'pondshade', x: POND[0] + 20, y: POND[1] + 95, r: 85, h: 1.9, label: 'speak to the Shade', use: shadeAsk });
    G.spot({ id: 'note4', x: NOTE[0], y: NOTE[1], r: 85, h: 2.1, label: 'read the stone', use: noteAsk });
    G.spot({ id: 'seed', x: PLOT.x, y: PLOT.y, r: 80, h: 1.8, label: 'look at the seedling', use: seedAsk });
    G.spot({ id: 'nurse', x: NURS[0], y: NURS[1], r: 118, h: 2, label: 'look into the cradle', use: nurseAsk });
    if (!G.S.flags.z4veil) G.spot({ id: 'veil', x: VEIL[0], y: VEIL[1] + 40, r: 92, h: 3, label: 'look under the moths', use: veilAsk });
    TWIN.forEach((q, i) => G.spot({ id: 'twin' + i, x: q[0], y: q[1] + 25, r: 72, h: 3, label: 'step into the hollow trunk', use: g => hollowUse(g, i) }));
    BARK.forEach((q, i) => G.spot({ id: 'bark' + i, x: q.x, y: q.y + 42, r: 66, h: 2.6, label: 'read the trunk', use: g => barkAsk(g, i) }));
  },
  night(G) {
    const Z = zs(G); if (!Z.coc) return; for (const c of Z.coc) if (c.tmp) G.unspot(c.id); Z.coc = Z.coc.filter(c => !c.tmp);
    for (const c of Z.coc) { if (c.st > 1 && Math.random() < .7) { c.st = 0; arm(G, c); } if (c.st < 2) { c.st = 0; c.t = 9; } }
    for (const f of Z.fruit) if (f.gone && Math.random() < .5) { f.gone = 0; fruitSpot(G, f); } Z.heavy = Z.held = Z.hol = Z.swarm = 0; Z.rain = [];
    for (const f of Z.fall) if (f.gone && Math.random() < .5) f.gone = 0; Z.nurse = 0; Z.tw = 0; Z.nap = Z.graft = null; Z.beck = 0;
    for (const r of Z.roost) { r.stir = r.sw = 0; r.woke = 0; if (r.gone && Math.random() < .5) { r.gone = 0; roostSpot(G, r); } }
  },
  step(G, dt) {
    const S = G.S, Z = zs(G), p = S.p, max = G.maxL(), mend = v => { p.light = Math.min(max, p.light + v * dt); }; if (!Z.coc) return; let old = 0;
    for (const c of Z.coc) { c.a += dt; if (c.st > 1) { c.t += dt; if (c.tmp && c.t > 5) old = c.dead = 1; continue; } if (c.nur && !c.st) continue; const d = hyp(c.x - p.x, c.y - p.y);
      if (c.st === 0) { if (d < 270) { c.st = 1; c.t = 9; once(G, 'coc', 'A cocoon, warm and stirring. Open it in time and it helps you. Leave it and it hatches.', 6); } }
      else if (d > 760 && !c.tmp) c.st = 0; else if ((c.t -= dt) <= 0) hatch(G, c); }
    if (old) Z.coc = Z.coc.filter(c => !c.dead);
    /* hollows */
    const h = HOLLOW.some(q => hyp(q[0] - p.x, q[1] - p.y) < HR);
    if (Z.held > 0) { Z.held -= dt; if (Z.held <= 0) { Z.hol = -2.5; G.say('The grass lets you go.', 2); } }
    else if (h) { once(G, 'hol', 'Soft grass. It mends you while you stand in it. Do not stay too long.', 5); Z.hol += dt; if (Z.hol > 0) mend(6); if (Z.hol > 4.5) { Z.held = 2.4; G.word(p.x, p.y - 34, 'held', '#cfe6d8'); G.snd(160, .5, 'triangle', .06, 80); G.say('The grass has closed over your boots. Dash to tear free.', 3); } }
    else Z.hol = Math.max(0, Z.hol - dt * 1.5);
    /* the Gardener's things go when she does */
    if (Z.wall || Z.kr || Z.rain.length) { const g = S.en.find(e => e.b?.n === 'The Gardener' && !e.gone); if (!g || g.broken > 0) { Z.wall = Z.kr = 0; Z.rain = []; Z.graft = null; } }
    if (Z.rain.length) { for (const r of Z.rain) { r.t -= dt; if (hyp(p.x - r.x, p.y - r.y) < r.r) mend(6); for (const w of S.lamps) if (hyp(w.x - r.x, w.y - r.y) < r.r) w.fav = Math.min(100, w.fav + 7 * dt); } Z.rain = Z.rain.filter(r => r.t > 0); }
    if (S.spots.some(s => s.id === 'saint') && !saintOf(G)) G.unspot('saint');
    if (S.flags.wrenLamp && hyp(p.x - WREN[0], p.y - WREN[1]) < 170) mend(2);
    places(G, dt, mend);
  },
  map(c, k, ox, oy, known) { const Z = LTZ.api.S.zs; if (Z.coc) for (const q of Z.coc) if (q.st < 2 && known(q.x, q.y)) { c.fillStyle = q.st ? '#ffcf8a' : 'rgba(230,220,190,.5)'; c.fillRect(ox + q.x * k - 1, oy + q.y * k - 1, 2.5, 2.5); }
    c.fillStyle = '#8fd0ff'; for (const f of Z.fruit || []) if (!f.gone && known(f.x, f.y)) c.fillRect(ox + f.x * k - 1.5, oy + f.y * k - 1.5, 3, 3);
    c.strokeStyle = 'rgba(169,216,232,.7)'; c.lineWidth = 1; for (const h of HOLLOW) if (known(h[0], h[1])) { c.beginPath(); c.arc(ox + h[0] * k, oy + h[1] * k, Math.max(2, HR * k), 0, TAU); c.stroke(); } } });

/* ---------------------------------------------------------------- drawing: everything is made once here and moved after */
let B = null;
/* the pond is real black water (water.js) laid over the painted one. The same wobbly shore, and the moon hangs in it where it was painted */
const shore = (a, q = 163) => { const z = q * (1 + .07 * sin(a * 3 + 1) + .04 * sin(a * 7)) / U; return [cos(a) * z, sin(a) * z * .74]; };
function pondWater(G3, group) { const WA = window.WATER; if (!WA) return; const [x, y] = POND, m = new G3.T.Mesh(WA.disc(G3.T, [{ f: shore, n: 72 }]), WA.sheet(G3.T, { deep: '#040a18', shore: '#22344e', sky: '#0d1429', mirror: 1.1, net: .07, rim: .6, wave: .9, moon: [(x - 38) / U, (y - 16) / U, .85, .9] }));
  m.position.set(x / U, .022, y / U); m.renderOrder = -1; group.add(m); WA.pool({ group, y: () => .022, wet: (X, Y) => { const dx = X - x, dy = (Y - y) / .74; if (dx * dx + dy * dy > 34000) return false; const a = Math.atan2(dy, dx); return Math.hypot(dx, dy) < 160 * (1 + .07 * sin(a * 3 + 1) + .04 * sin(a * 7)); } }); }
function build(G3, group) {
  pondWater(G3, group);
  const { T } = G3, b = B = { m: new T.Matrix4(), zero: new T.Matrix4().makeScale(0, 0, 0), o: new T.Object3D(), wk: 0 }; b.o.rotation.order = 'YXZ';
  const many = (n, h, k) => { const m = G3.inst(n, Array.from({ length: k }, () => ({ x: 0, y: 0, h, ry: 0 })), false); m.tpl = new T.Matrix4(); m.getMatrixAt(0, m.tpl); for (let i = 0; i < k; i++) m.setMatrixAt(i, b.zero); group.add(m); return m; };
  const add = (m, vis = false) => { m.visible = vis; group.add(m); return m; };
  const decM = (color, opacity) => new T.MeshBasicMaterial({ map: G3.halo, color, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending });
  const dec = (c, o) => add(G3.flat(decM(c, o), .05)), rg = (color, w) => { const m = new T.Mesh(new T.RingGeometry(1 - w, 1, 72), new T.MeshBasicMaterial({ color, transparent: true, opacity: .6, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); m.rotation.x = -Math.PI / 2; m.position.y = .06; return add(m); };
  b.cn = 26; b.coc = many('z4coc', 1.5, b.cn); b.shell = many('z4shell', 1.0, b.cn); b.cg = Array.from({ length: b.cn }, () => add(G3.sprite('#ffb45a', 2, .6)));
  b.fruit = FRUIT.map((f, i) => { const g = G3.prop('z4fruit', 1.55), s = G3.sprite('#8fd0ff', 2.6, .75); g.position.set(f.x / U, 0, f.y / U); g.rotation.y = i * 1.3 % 1.2 - .6; s.position.set(0, .8, .5); g.add(s); g.s = s; return add(g, true); });
  b.wren = G3.prop('z4wren', 2.35); b.wren.position.set(WREN[0] / U, 0, WREN[1] / U); add(b.wren, true); b.wf = G3.live3('#ffcf8a', .75); b.wf.position.set(.42, 1.86, .30); b.wg = G3.sprite('#ffc46a', 4.5, .6); b.wg.position.set(.42, 1.8, .3); b.wd = G3.flat(decM('#ffcf8a', .35), .03); b.wd.scale.set(5, 5, 1); b.wren.add(b.wf, b.wg, b.wd);
  b.shade = G3.prop('shade', 1.05); b.shade.position.set((POND[0] + 20) / U, -.12, (POND[1] + 62) / U); b.shade.rotation.y = Math.PI * .9; { const m = b.shade.me; m.material.transparent = true; m.material.opacity = .62; m.castShadow = false; } add(b.shade, true);
  /* decals: her kind circle, her rain, the Saint's stirring, the hollow's grip */
  b.kd = dec('#7fc4ff', .5); b.kr = rg('#a9e2ff', .02); b.rain = [0, 1].map(() => { const m = dec('#7fd8ff', .8); m.q = rg('#c9f2ff', .04); return m; }); b.sd = rg('#ffcf6a', .05); b.sf = dec('#ffb04d', .5); b.hr = rg('#d6f0dc', .07);
  b.ho = HOLLOW.map(h => { const m = dec('#a9d8e8', .28); m.visible = true; m.position.set(h[0] / U, .04, h[1] / U); m.scale.set(HR / U * 1.35, HR / U * 1.35, 1); return m; });
  trees(G3, group, add, dec, rg, many, b);
  /* silk around whoever a Swaddled Wick holds; the sleep under a Wick the Saint sang to; the pull of the Mother */
  { const T = G3.T, geo = new T.TorusGeometry(1, .13, 6, 26), mat = new T.MeshBasicMaterial({ color: '#f4ead0' }); b.silk = Array.from({ length: 5 }, () => { const g = new T.Group(); [[.35, .25, .12], [.8, -.3, -.2], [1.2, .2, .3]].forEach(([y, a, c]) => { const m = new T.Mesh(geo, mat); m.position.y = y; m.rotation.set(Math.PI / 2 + a, c, 0); g.add(m); }); return add(g); }); }
  b.nd = dec('#b98aff', .8); b.nr = rg('#d9c4ff', .06); b.bm = add(G3.sprite('#eaf2ff', 7, .8)); b.bd = dec('#cfe0ff', .7);
  /* the wall of roots: hedge pieces that rise out of the ground */
  b.wn = 28; b.wall = many('z4hedge', 1.15, b.wn);
  /* moths (two wings each) and falling petals */
  const geo = a => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); return g; }, im = (g, o, n) => { const m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide, ...o }), n); m.frustumCulled = false; return add(m, true); };
  b.mn = 110; b.moth = im(geo([0, 0, -.05, .62, 0, -.52, .95, 0, -.12, 0, 0, -.05, .95, 0, -.12, .7, 0, .16, 0, 0, -.05, .7, 0, .16, .52, 0, .56, 0, 0, -.05, .52, 0, .56, .05, 0, .34]), { color: '#d4e4ff' }, b.mn * 2);
  b.fol = [0, 1, 2].map(() => add(G3.sprite('#a9d4ff', 1.1, .8)));
  b.pn = G3.coarse ? 60 : 150; b.pet = im(geo([-.5, 0, 0, 0, .1, -.24, .5, 0, 0, -.5, 0, 0, .5, 0, 0, 0, .1, .24]), { color: '#c2cbdd', transparent: true, opacity: .75 }, b.pn); b.ps = Array.from({ length: b.pn }, () => [Math.random() * 34, Math.random() * 9, Math.random() * 30, Math.random() * 9, .5 + Math.random() * .7]);
}
function draw(G3, t, dt) {
  const b = B, S = G3.S, Z = S.zs, p = S.p; if (!b || !b.pet || !Z.coc) return; const o = b.o, px = p.x / U, pz = p.y / U;
  const put = (m, i, x, y, k, tilt) => { b.m.copy(m.tpl); const e = b.m.elements; for (let q = 0; q < 12; q++) e[q] *= k; e[4] = tilt * e[5]; e[12] = x / U; e[13] *= k; e[14] = y / U; m.setMatrixAt(i, b.m); };
  let ci = 0; for (const c of Z.coc) {
    if (ci >= b.cn) break; if (!nigh(c, p)) continue; const i = ci++, g = b.cg[i], shut = c.st < 2; g.visible = shut;
    if (!shut) { b.coc.setMatrixAt(i, b.zero); put(b.shell, i, c.x, c.y, 1, 0); continue; } b.shell.setMatrixAt(i, b.zero);
    const q = c.st ? 1 - Math.max(0, c.t) / (c.tmp ? 7 : 9) : 0, f = 3 + q * 13, k = (c.tmp ? Math.min(1, c.a * 1.6) : 1) * (1 + (c.st ? .03 + q * .05 : 0) * sin(t * f)), z = (c.st ? 1.9 + q * 1.7 : 1.3) * (1 + .18 * sin(t * f));
    put(b.coc, i, c.x, c.y, k, q * .16 * sin(t * f * 1.3)); g.position.set(c.x / U, .85, c.y / U + .3); g.scale.set(z, z, 1); g.material = G3.haloMat(q > .66 ? '#ff7a3c' : '#ffb45a', c.st ? .7 : .4);
  }
  for (; ci < b.cn; ci++) { b.cg[ci].visible = false; b.coc.setMatrixAt(ci, b.zero); b.shell.setMatrixAt(ci, b.zero); }
  b.coc.instanceMatrix.needsUpdate = b.shell.instanceMatrix.needsUpdate = true;
  Z.fruit.forEach((f, i) => { const g = b.fruit[i], off = !!f.gone; if (g.off !== off) { g.off = off; g.s.visible = !off; g.me.material.emissive.setScalar(off ? .03 : 1); g.me.material.color.setScalar(off ? .45 : 1); } if (!off) { const z = 2.5 + .25 * sin(t * 1.6 + i); g.s.scale.set(z, z, 1); } });
  b.wf.visible = b.wg.visible = b.wd.visible = !!S.flags.wrenLamp; b.shade.visible = S.flags.z4shade !== 'rose'; b.shade.rotation.z = .05 * sin(t * .8); b.shade.position.y = -.12 + .03 * sin(t * 1.2);
  drawPlaces(b, Z, S, t, put);
  { let n = 0; if (S.lamps.length) for (const e of S.en) { if (n >= b.silk.length) break; if (e.gone || e.broken > 0 || !till(e.z4wrap, S.t)) continue; const g = b.silk[n++], k = e.r / U * 1.25, z = 1 + .04 * sin(t * 22 + e.ph); g.visible = true; g.position.set(e.x / U, 0, e.y / U); g.scale.set(k * z, 1, k * z); g.rotation.y = t * .6 + e.ph; } for (; n < b.silk.length; n++) b.silk[n].visible = false;
    const q = Z.nap; b.nd.visible = b.nr.visible = !!q; if (q) { const x = q.w.x / U, y = q.w.y / U; b.nd.position.set(x, .05, y); b.nd.scale.set(3.2, 3.2, 1); b.nr.position.set(x, .08, y); b.nr.scale.setScalar(.75 + .35 * ((t * .8) % 1)); }
    const m = Z.beck ? S.en.find(e => e.k === 'boss' && e.lair == null && !e.gone) : null; b.bm.visible = b.bd.visible = !!m; if (m) { const z = 7 + sin(t * 5) * .6; b.bm.position.set(m.x / U, 3.4, m.y / U + .8); b.bm.scale.set(z, z, 1); b.bd.position.set(m.x / U, .05, m.y / U); b.bd.scale.set(8, 8, 1); } }
  /* the Gardener */
  { const k = Z.kr > 0, x = GARD[0] / U, y = GARD[1] / U; b.kd.visible = b.kr.visible = k; if (k) { const r = Z.kr / U; b.kd.position.set(x, .05, y); b.kd.scale.set(r * 1.15, r * 1.15, 1); b.kd.material.opacity = .45 + .1 * sin(t * 2); b.kr.position.set(x, .07, y); b.kr.scale.setScalar(r); }
    b.rain.forEach((m, i) => { const r = Z.rain[i]; m.visible = m.q.visible = !!r; if (r) { const s = r.r / U; m.position.set(r.x / U, .06, r.y / U); m.scale.set(s * 1.2, s * 1.2, 1); m.q.position.set(r.x / U, .08, r.y / U); m.q.scale.setScalar(s * (.94 + .06 * sin(t * 5))); m.material.opacity = Math.min(1, r.t) * .8; } });
    b.wk += ((Z.wall ? 1 : 0) - b.wk) * Math.min(1, dt * 4); const show = b.wk > .01; if (show || b.ws) { b.ws = show; const R0 = (Z.wr || WALLR) / U, e = b.wall.tpl.elements; for (let i = 0; i < b.wn; i++) { const a = i * TAU / b.wn; if (!show || G3.M.clear(GARD[0] + cos(a) * R0 * U, GARD[1] + sin(a) * R0 * U) < -4) { b.wall.setMatrixAt(i, b.zero); continue; } o.position.set(x + cos(a) * R0, e[13] - (1 - b.wk) * 1.3, y + sin(a) * R0); o.rotation.set(0, -a + Math.PI / 2, 0); o.scale.set(e[0] * .92, e[5] * (.85 + .3 * sin(i * 2.7)), e[10]); o.updateMatrix(); b.wall.setMatrixAt(i, o.matrix); } b.wall.instanceMatrix.needsUpdate = true; } }
  /* the Saint: a ring under him that grows as he stirs */
  { const e = S.en.find(q => q.k === 'boss' && q.sleep); b.sd.visible = b.sf.visible = !!e; if (e) { const q = e.stir / 100, x = e.x / U, y = e.y / U; b.sd.position.set(x, .07, y); b.sd.scale.setScalar(1.7 + q * 4.6); b.sd.material.color.set(q > .6 ? '#ff7a4a' : '#ffcf6a'); b.sd.material.opacity = .25 + q * .7; b.sf.position.set(x, .05, y); b.sf.scale.set(7.5, 7.5, 1); b.sf.material.opacity = .22 + q * .3; } }
  { const h = Z.hol > 0 || Z.held > 0; b.hr.visible = h; if (h) { const q = Z.held > 0 ? 1 : Math.min(1, Z.hol / 4.5); b.hr.position.set(px, .07, pz); b.hr.scale.setScalar(2.5 - 1.95 * q); b.hr.material.opacity = .08 + q * .6; } b.ho.forEach((m, i) => m.material.opacity = .24 + .08 * sin(t * 1.3 + i * 2)); }
  /* moths */
  { let n = 0; const fly = (x, y, z, s, yaw, f) => { if (n >= b.mn) return; for (const k of [1, -1]) { o.position.set(x, y, z); o.rotation.set(0, yaw, k * (.25 + .85 * f)); o.scale.set(s * k, s, s); o.updateMatrix(); b.moth.setMatrixAt(n * 2 + (k < 0 ? 1 : 0), o.matrix); } n++; };
    const orb = (cx, cy, cz, r, i, s, v = 1) => { const a = t * v * (.9 + i * .13) + i * 2.4; fly(cx + cos(a) * r, cy + sin(t * 2.1 + i * 1.7) * .28, cz + sin(a) * r, s, -a, Math.abs(sin(t * (11 + i) + i))); };
    b.fol.forEach((g, i) => { g.visible = i < Z.moths; if (g.visible) { const j = i * 2.1, a = t * 1.5 * (.9 + j * .13) + j * 2.4; orb(px, 1.75, pz, .95, j, .23, 1.5); g.position.set(px + cos(a) * .95, 1.75, pz + sin(a) * .95); } });
    if (Z.swarm > 0) { const e = S.en.find(q => q.k === 'boss' && q.lair == null); if (e) for (let k = 0; k < 14; k++) orb(e.x / U, 1.2 + (k % 5) * .75, e.y / U, 1.8 + (k % 4) * .35, k, .3, 1.8); }
    Z.fruit.forEach((f, i) => { if (!f.gone && nigh(f, p)) for (let k = 0; k < 4; k++) orb(f.x / U, 1.3 + k * .15, f.y / U + .4, .7 + k * .22, k + i, .15); });
    if (nigh({ x: WREN[0], y: WREN[1] }, p)) for (let k = 0; k < (S.flags.wrenLamp ? 8 : 3); k++) orb(WREN[0] / U + .42, 1.8, WREN[1] / U + .3, .5 + k * .16, k, .16);
    for (let k = 0; k < 9; k++) fly(px + sin(t * .17 + k * 2.4) * 7.5 + sin(t * .9 + k) * .8, 1.5 + sin(t * .7 + k) * .7 + k % 3 * .4, pz - 1 + cos(t * .13 + k * 1.7) * 5.5 + cos(t * 1.1 + k * 2) * .7, .23, t * .5 + k * 2, Math.abs(sin(t * 12 + k * 3)));
    placeMoths(b, Z, S, t, fly, orb);
    /* moths come to anything that burns: a few circle each Wick, more when it burns bright */
    S.lamps.forEach((w, j) => { if (nigh(w, p)) for (let k = 0, m = w.zeal >= 40 ? 6 : 3; k < m; k++) orb(w.x / U, 1.7 + (k % 3) * .28, w.y / U, .55 + k * .11, k + j * 7, .15, 1.4); });
    if (Z.veil && Z.veil.a < 7) { const v = Z.veil.w, c = v && S.lamps.includes(v) ? v : { x: VEIL[0], y: VEIL[1] }, u = Math.min(1, Z.veil.a / 1.6), g = Math.max(0, Z.veil.a - 4); for (let k = 0; k < 34; k++) { const x = VEIL[0] + (c.x - VEIL[0]) * u, y = VEIL[1] + (c.y - VEIL[1]) * u; orb(x / U, 1 + (k % 6) * .36 + g * 1.6, y / U, .9 + (k * 7 % 11) * .15 + g * .8, k * 1.31, .32, 1.6); } }
    b.moth.count = n * 2; b.moth.instanceMatrix.needsUpdate = true; }
  /* petals of ash, falling slowly through a box that follows you */
  { const wrap = (a, m) => ((a % m) + m) % m, cx = px - 17, cz = pz - 17; b.ps.forEach((q, i) => { const s = .13 + .08 * q[4]; o.position.set(cx + wrap(q[0] + t * .35 + sin(t * .8 + q[3]) * .7 - cx, 34), 9 - wrap(q[1] + t * .55 * q[4], 9), cz + wrap(q[2] + t * .12 - cz, 30)); o.rotation.set(t * q[4] + q[3], q[3] * 3 + t * .4, sin(t * 1.4 + q[3]) * .9); o.scale.set(s, s, s); o.updateMatrix(); b.pet.setMatrixAt(i, o.matrix); }); b.pet.instanceMatrix.needsUpdate = true; }
}

/* the tree line in the solid ground, the hedge of the walled garden, and what the new places need */
function trees(G3, group, add, dec, rg, many, b) {
  const M = G3.M; let sd = 1 + (M.seed % 2147483000); const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, by = {}, cell = new Map(), key = (x, y) => Math.floor(x / 110) + ',' + Math.floor(y / 110);
  const roomy = (x, y) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of cell.get(key(x + i * 110, y + j * 110)) || []) if (hyp(q[0] - x, q[1] - y) < 104) return false; return true; };
  const put = (m, x, y, h) => { const k = key(x, y); (cell.get(k) || cell.set(k, []).get(k)).push([x, y]); (by[m] = by[m] || []).push({ x, y, h, ry: r() * TAU }); };
  for (const [step, off] of G3.coarse ? [[210, -66], [270, -165]] : [[135, -62], [165, -155], [210, -265]]) for (const q of M.walls(step, off)) {
    const x = q.x + (r() - .5) * 46, y = q.y + (r() - .5) * 46, c = M.clear(x, y); if (c > -44 || x < 20 || y < 20 || x > M.W - 20 || y > M.H - 20) continue;
    /* on the near side of open ground trees stand well back and low, so they never hide you */
    let near = false; for (const d of [50, 95, 140, 185]) if (M.clear(x, y - d) > 0) near = true; if (near && c > -90) continue; if (!roomy(x, y)) continue; put('z4tree' + (1 + (r() * 3 | 0)), x, y, near ? 1.7 + r() * .5 : 2.5 + r() * 1.1); }
  for (const m in by) group.add(G3.many(m, by[m], false));
  group.add(G3.many('z4hedge', HEDGE, true)); const st = {}; for (const q of STILL) (st[q.m] = st[q.m] || []).push(q); for (const m in st) group.add(G3.many(m, st[m], true));
  b.nap = many('moth', .34, 18);   // the sleepers of a roost
  b.veil = many('moth', .5, 40); b.vg = add(G3.sprite('#ffe2a4', 2.6, .8), true); b.vd = dec('#ffe2a4', .4); b.vr = rg('#cfe4ff', .025); for (const m of [b.vg, b.vd, b.vr]) { m.position.x = VEIL[0] / U; m.position.z = VEIL[1] / U; } b.vg.position.y = 1.3; b.vg.position.z += .9; b.vd.scale.set(4.6, 4.6, 1); b.vr.scale.setScalar(185 / U);
  b.fn = 12; b.fall = many('z4fruit', .7, b.fn); b.fg = Array.from({ length: b.fn }, () => add(G3.sprite('#9fd8ff', 1.3, .7)));
  /* three sizes of the seedling, and the light of the grown one */
  b.seed = [.55, 1.15, 1.9, 3.1].map((h, i) => { const g = G3.prop('z4tree' + (i > 2 ? 3 : 1), h); g.position.set(PLOT.x / U, 0, PLOT.y / U); return add(g); }); b.sg = add(G3.sprite('#ffd98a', 2, .6), true); b.sg.position.set(PLOT.x / U, .8, PLOT.y / U); b.sl = dec('#ffd98a', .5); b.sl.position.set(PLOT.x / U, .05, PLOT.y / U);
  b.rf = ROOST.map(q => { const g = G3.prop('z4fruit', 2.1), s = G3.sprite('#ffe2a4', 3, .7); g.position.set(q[0] / U, 0, q[1] / U); s.position.set(0, 1.1, .6); g.add(s); g.s = s; return add(g, true); }); b.rr = rg('#cfe4ff', .025);
  b.tw = TWIN.map(q => { const g = add(G3.sprite('#7fc0ff', 2.6, .75), true), d = dec('#7fc0ff', .5); g.position.set(q[0] / U, .8, q[1] / U + .15); d.visible = true; d.scale.set(2.6, 2.2, 1); d.position.set(q[0] / U, .05, (q[1] + 25) / U); return g; });
  b.bk = BARK.map(q => { const g = add(G3.sprite('#cfe4ff', 1, .35), true); g.position.set(q.x / U, 1.15, q.y / U + .6); return g; });
}
function drawPlaces(b, Z, S, t, put) {
  const p = S.p; if (!Z.roost) return; let n = 0;
  for (const f of Z.fall) { if (n >= b.fn) break; if (f.gone || !nigh(f, p)) continue; const s = b.fg[n], z = 1.3 + .2 * sin(t * 2 + f.x); put(b.fall, n++, f.x, f.y, 1, 0); s.visible = true; s.position.set(f.x / U, .4, f.y / U + .2); s.scale.set(z, z, 1); }
  for (; n < b.fn; n++) { b.fg[n].visible = false; b.fall.setMatrixAt(n, b.zero); } b.fall.instanceMatrix.needsUpdate = true;
  { const k = Math.min(3, S.flags.z4seed || 0), z = [1.1, 1.6, 2.3, 5.5][k] * (1 + .06 * sin(t * 1.7)); b.seed.forEach((g, i) => g.visible = i === k); b.sg.scale.set(z, z, 1); b.sg.position.y = [.35, .7, 1.2, 2][k]; b.sl.visible = k > 0; b.sl.scale.set(1.5 + k * 1.6, 1.5 + k * 1.6, 1); }
  let rn = null; Z.roost.forEach((r, i) => { const g = b.rf[i], z = 2.8 + .25 * sin(t * 1.4 + i); g.visible = !r.gone; g.s.scale.set(z, z, 1); if (!r.woke && nigh(r, p, 600, 600)) rn = r; });
  b.rr.visible = !!rn; if (rn) { const q = rn.stir / 100; b.rr.position.set(rn.x / U, .07, rn.y / U); b.rr.scale.setScalar(ROOSTR / U); b.rr.material.color.set(q > .6 ? '#ff9a6a' : '#cfe4ff'); b.rr.material.opacity = .22 + q * .7; }
  b.tw.forEach((g, i) => { const z = 2.4 + .3 * sin(t * 1.3 + i * 2); g.scale.set(z, z, 1); });
}
/* moths asleep on the ground of a roost, wings folded up; a few that drift in and out of the hollow trees */
function placeMoths(b, Z, S, t, fly, orb) {
  const p = S.p; if (!Z.roost) return;
  const e = b.nap.tpl.elements, o = b.o; let n = 0;
  /* wing over wing, all round the trunk */
  { const on = !S.flags.z4veil && nigh({ x: VEIL[0], y: VEIL[1] }, p); b.veil.visible = on; b.vg.visible = b.vd.visible = !S.flags.z4veil; const q = Math.min(1, (Z.veil?.t || 0) / 1.6); b.vr.visible = on; b.vr.material.opacity = .25 + .6 * q; if (on) { const E = b.veil.tpl.elements, z = 2.6 + q * 1.6 + .2 * sin(t * 1.5); b.vg.scale.set(z, z, 1); for (let k = 0; k < 40; k++) { const row = k / 8 | 0, a = (k % 8 + (row & 1) * .5) * TAU / 8, f = q * Math.abs(sin(t * 15 + k)), r = .82 - row * .06 + f * .25; o.position.set(VEIL[0] / U + cos(a) * r, .35 + row * .46, VEIL[1] / U + sin(a) * r); o.rotation.set(-1.15 + .08 * sin(t * 1.3 + k) - f * .3, Math.PI / 2 - a, 0); o.scale.set(E[0], E[5], E[10]); o.updateMatrix(); b.veil.setMatrixAt(k, o.matrix); } b.veil.instanceMatrix.needsUpdate = true; } }
  for (const r of Z.roost) if (!r.woke && nigh(r, p)) for (let k = 0; k < 9; k++) { const a = k * TAU / 9 + r.x, d = (105 + (k * 53) % 62) / U, q = r.stir / 100, w = q * Math.abs(sin(t * (7 + k) + k)), z = 1 + .03 * sin(t * 1.2 + k); o.position.set(r.x / U + cos(a) * d, e[13] + .04 + w * .22, r.y / U + sin(a) * d); o.rotation.set(0, a * 2.3, q * .22 * sin(t * (16 + k))); o.scale.set(e[0] * z, e[5] * (1 + w), e[10] * z); o.updateMatrix(); b.nap.setMatrixAt(n++, o.matrix); }
  for (; n < 18; n++) b.nap.setMatrixAt(n, b.zero); b.nap.instanceMatrix.needsUpdate = true;
  for (const q of TWIN) if (nigh({ x: q[0], y: q[1] }, p)) for (let k = 0; k < 3; k++) orb(q[0] / U, 1 + k * .3, q[1] / U + .3, .5 + k * .3, k, .15);
}

/* ---------------------------------------------------------------- gear */
LTZ.set('orchard', ["Gardener's", 'Ysme\'s Wicks heal you 25% more and melt 8% slower per piece', 'All three: each enemy you spare gives you 5 light and wax to your nearest Ysme Wick.']);
LTZ.set('mothwing', ['Moth-Wing', 'your dash goes 12% farther per piece', 'All three: your dash goes much farther, and ash moths strike what you pass.']);
LTZ.item('z4ghat', { n: "Gardener's Hat", slot: 'hood', set: 'orchard', z: 3, d: 'A flower that never opened, worn upside down against the moon.', col: '#aebfe0' });
LTZ.item('z4gcloak', { n: 'Root-Hem Cloak', slot: 'cloak', set: 'orchard', z: 3, d: 'The hem has put down roots twice. Someone cut them, gently.', col: '#3f6a62' });
LTZ.item('z4pgloves', { n: "Pruner's Gloves", slot: 'gloves', set: 'orchard', z: 3, d: 'She only ever cut what was trying to leave.', col: '#7fa58c' });
LTZ.item('z4shood', { n: "Saint's Hood", slot: 'hood', set: 'mothwing', z: 3, d: 'Warm on the inside. It remembers every head but yours.', col: '#6f7fc4' });
LTZ.item('z4mwcloak', { n: 'Moth-Wing Cloak', slot: 'cloak', set: 'mothwing', z: 3, d: 'Two wings, sewn shut along the middle. They still pull toward light.', col: '#c9d3ea' });
LTZ.item('z4mwgloves', { n: 'Dust-Silk Gloves', slot: 'gloves', set: 'mothwing', z: 3, d: 'Everything you touch comes away a little paler.', col: '#d8cfe6' });
LTZ.mod('lampHeal', (G, v) => v * (1 + .25 * G.setN('orchard')));
LTZ.mod('burn', (G, v, w) => w.g === 1 ? v * (1 - .08 * G.setN('orchard')) : v);
LTZ.on('spare', G => { if (G.setN('orchard') < 3) return; const p = G.S.p; p.light = Math.min(G.maxL(), p.light + 5); G.word(p.x, p.y - 44, '+5', '#a9e2ff'); const l = G.S.lamps.filter(q => q.g === 1).sort((a, c) => G.D(a, p) - G.D(c, p))[0]; if (l) G.favor(l, 16, 'gift'); });
LTZ.mod('dashT', (G, v) => { const n = G.setN('mothwing'); return v * (1 + .12 * n + (n > 2 ? .3 : 0)); });
LTZ.on('dash', G => { if (G.setN('mothwing') > 2) { G.S.z4wing = (G.S.z4wing || 0) + 1; G.fx(G.S.p.x, G.S.p.y, '#cfe4ff', 14, 160); } });
LTZ.on('step', G => { const S = G.S, p = S.p; if (!(p.dash > 0) || G.setN('mothwing') < 3) return; for (const e of [...S.en]) if (!e.gone && e.wn !== S.z4wing && G.D(e, p) < e.r + 62) { e.wn = S.z4wing; G.fx(e.x, e.y, '#cfe4ff', 10, 150); G.hurtEnemy(e, 24 + 3 * G.lv(), 'you'); if (G.mode !== 'play') return; } });
})();
