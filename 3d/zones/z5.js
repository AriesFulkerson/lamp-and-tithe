/* Zone 5: The Penitent Forge (index 4). Korr's prison-forge: iron, chains, anvils, slow channels of molten metal, gold light on black stone.
   Its own things: metal channels that burn whoever steps in them, a wind when the forge breathes (gone once The Bellows is beaten),
   anvils to strike, cages to open, a blind smith, Wren's note, and a count of the blows you take. */
(() => {
  const Z = 4, U = 40, TAU = Math.PI * 2, WW = 4400, WH = 3000, hyp = Math.hypot, ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  const GOLD = '#ffb03a', HOT = '#ff8a2a';

  /* ---------- the place ---------- */
  const POT = { x: 2200, y: 1150 };
  const CH = [ // the channels, from the great crucible out to the walls
    [[2122, 1150], [1960, 1130], [1700, 1080], [1300, 1240], [900, 1130], [420, 990], [-30, 1010]],
    [[2278, 1150], [2450, 1175], [2700, 1235], [3100, 1080], [3500, 905], [4000, 865], [4430, 940]],
    [[1300, 1240], [1400, 1480], [1370, 1750], [1200, 2100], [1430, 2500], [1390, 3030]],
    [[3100, 1080], [2990, 1350], [2960, 1650], [3120, 2060], [2830, 2450], [2900, 3030]],
    [[2200, 1072], [2235, 900], [2260, 680], [2130, 350], [2200, -30]]].map(P => smooth(P));
  const HW = 21; // half width of the metal, in pixels
  function smooth(P) {
    const Q = [P[0], ...P, P[P.length - 1]], out = [];
    for (let i = 1; i < Q.length - 2; i++) for (let k = 0; k < 14; k++) {
      const t = k / 14, f = j => { const a = Q[i - 1][j], b = Q[i][j], c = Q[i + 1][j], d = Q[i + 2][j]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); };
      out.push([f(0), f(1)]);
    }
    out.push(P[P.length - 1]); return out;
  }
  const chDist = (x, y) => {
    let m = 1e9;
    for (const P of CH) for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))), d = hyp(ax + dx * t - x, ay + dy * t - y); if (d < m) m = d; }
    return m;
  };
  /* iron grates to walk across, every few steps along each channel */
  const GR = [];
  for (const P of CH) {
    let L = 0, next = 170;
    for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i]; L += hyp(bx - ax, by - ay); if (L > next && bx > 90 && bx < WW - 90 && by > 90 && by < WH - 90) { GR.push({ x: bx, y: by, a: Math.atan2(by - ay, bx - ax) }); next = L + 330; } }
  }
  const onGrate = (x, y) => GR.some(g => { const dx = x - g.x, dy = y - g.y, c = Math.cos(g.a), s = Math.sin(g.a); return Math.abs(dx * c + dy * s) < 44 && Math.abs(-dx * s + dy * c) < 90; });
  /* a coarse picture of where the metal is, so asking costs nothing */
  const GS = 8, GW = Math.ceil(WW / GS), GH = Math.ceil(WH / GS); let grid = null;
  function makeGrid() {
    grid = new Uint8Array(GW * GH);
    const each = (x, y, r, f) => { for (let gy = Math.max(0, (y - r) / GS | 0); gy <= Math.min(GH - 1, (y + r) / GS | 0); gy++) for (let gx = Math.max(0, (x - r) / GS | 0); gx <= Math.min(GW - 1, (x + r) / GS | 0); gx++) f(gy * GW + gx, (gx + .5) * GS, (gy + .5) * GS); };
    for (const P of CH) for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], n = Math.ceil(hyp(bx - ax, by - ay) / 5); for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n; each(x, y, HW, (i, cx, cy) => { if (hyp(cx - x, cy - y) < HW) grid[i] = 1; }); } }
    for (const g of GR) each(g.x, g.y, 100, (i, cx, cy) => { if (onGrate(cx, cy)) grid[i] = 0; });
  }
  const inMetal = (x, y) => x > 0 && y > 0 && x < WW && y < WH && !!grid && grid[(y / GS | 0) * GW + (x / GS | 0)] === 1;

  const ALT = [[2200, 1710], [760, 2480], [3620, 2480], [480, 1400], [3950, 1350], [1250, 420], [3150, 420], [2200, 2720]];
  const LAIR = [[440, 480], [3960, 480]], CHEST = [[190, 2780], [4210, 2780], [1720, 200], [2720, 210]];
  const ANV = [[1760, 1500], [2640, 1500], [760, 1720], [3640, 1720], [2270, 2330], [1000, 780], [3420, 640]];
  const CAGE = [[330, 1930], [4070, 1930], [1790, 2590], [3300, 2790]], SMITH = [2610, 2060], WREN = [3420, 1400];
  /* solid things: pillars march along the channels, a few more stand about */
  const SOL = [{ x: POT.x, y: POT.y, r: 74, m: 'z5crucible', h: 3.1, ry: 0 }, { x: SMITH[0], y: SMITH[1], r: 46, m: 'z5smith', h: 3.1, ry: 0 }];
  ANV.forEach(([x, y], i) => SOL.push({ x, y, r: 25, m: 'z5anvil', h: 1.25, ry: i * 1.3 }));
  CAGE.forEach(([x, y], i) => SOL.push({ x, y, r: 33, m: 'z5cage', h: 2.7, ry: i % 2 ? .3 : -.3 }));
  for (const [x, y] of LAIR) for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + TAU / 8; SOL.push({ x: x + Math.cos(a) * 300, y: y + Math.sin(a) * 270, r: 27, m: 'z5pillar', h: 3.3, ry: k, post: 1 }); }
  {
    let sd = 4242; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647, far = (L, x, y, d) => !L.some(a => hyp(a[0] - x, a[1] - y) < d);
    const ok = (x, y, m, gap = 150) => !(Math.abs(x - 2200) < 130 && y > 1250) && x > 130 && y > 130 && x < WW - 130 && y < WH - 130 && chDist(x, y) > m && !GR.some(g => hyp(g.x - x, g.y - y) < 130) && far(ALT, x, y, 210) && far(LAIR, x, y, 400) && far(CHEST, x, y, 130) && far([WREN], x, y, 120) && !SOL.some(s => hyp(s.x - x, s.y - y) < gap + (s.r > 40 ? 70 : 0));
    for (const P of CH) { let L = 0, nx = 90; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], l = hyp(bx - ax, by - ay) || 1; L += l; if (L < nx) continue; nx = L + 240; for (const s of [-1, 1]) { const x = bx - (by - ay) / l * 92 * s, y = by + (bx - ax) / l * 92 * s; if (ok(x, y, 70)) SOL.push({ x, y, r: 25, m: 'z5pillar', h: 2.7 + r() * .9, ry: r() * TAU }); } } }
    for (let i = 0, n = 0; i < 4000 && n < 26; i++) { const x = r() * WW, y = r() * WH; if (ok(x, y, 120, 260)) { SOL.push({ x, y, r: 25, m: 'z5pillar', h: 2.4 + r() * 1.2, ry: r() * TAU }); n++; } }
  }

  /* ---------- chains: thrown, pulling, or holding something ---------- */
  let pull = null, thr = [], tether = null, linkM = null, wind = null, streaks = [], cageFx = null;
  const clearAll = () => { pull = null; thr = []; wind = null; streaks = []; cageFx = null; };
  LTZ.on('enter', () => { clearAll(); }); LTZ.on('night', clearAll);
  const safe = G => { const p = G.S.p; return p.dash > 0 || p.inv > 0 || G.S.ward > 0; };
  const scale = G => 1 + G.lv() * .03;
  /* true when the blow landed on the player */
  const blow = (G, shape, d) => { if (!G.inShape(shape, G.S.p, 6) || safe(G)) return false; G.hurt(d * scale(G)); return G.mode === 'play'; };
  const chainFx = (x, y, a, L, h = 1.1) => thr.push({ x, y, a, L, h, t: .42, T: .42 });
  /* how far a chain flies before a solid thing stops it */
  function reach(G, x, y, a, L) {
    const c = Math.cos(a), s = Math.sin(a);
    for (const q of G.COLS) { const dx = q.x - x, dy = q.y - y, al = dx * c + dy * s; if (al < 0 || al > L + q.r) continue; if (Math.abs(-dx * s + dy * c) < q.r + 4) L = Math.min(L, Math.max(30, al - q.r)); }
    return L;
  }
  function shove(G, o, a, d) { o.x += Math.cos(a) * d; o.y += Math.sin(a) * d; G.push(o); }
  const grab = (G, e, t = .7) => { pull = { e, t }; G.snd(500, .3, 'sawtooth', .04, 160); G.buzz(200, .6, .4); };

  LTZ.on('step', (G, dt) => {
    if (thr.length) { for (const c of thr) c.t -= dt; thr = thr.filter(c => c.t > 0); }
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
    look(G3, v) { forceable(v); },
    pose(v, e, o, w) { w.force = !(e.broken > 0) && (e.cw > 0 || e.rest > .15) ? 'Punch' : null; }
  });

  LTZ.kind('casthand', {
    name: 'Cast Hand', hp: 32, sp: 118, dmg: 8, r: 14, em: 6, model: 'z5hand', h: .95, walk: 1.7, near: 20,
    hint: 'Cast Hands crawl out of the metal. Kill one and it bursts, and the burst hurts everyone.',
    die(G, e, how) { if (how === 'kill') G.area({ x: e.x, y: e.y, r: 72, t: .75, dmg: 9, en: 34 + 4 * G.lv(), c: HOT }); else G.fx(e.x, e.y, '#8a8088', 10, 60); },
    look(G3, v) { v.u.bpose = (v, e, o, w) => { if (e.broken > 0) return; const m = w.R.mat, q = 2 + .7 * Math.sin(o.t * 5 + e.ph) + (w.fl || 0) * 5; m.color.setRGB(.34, .29, .3); m.emissive.setRGB(q, q, q); }; } // black iron, breathing cracks
  });

  /* walk, then: warm (nails heat, .9 s), pray (3 s, blows hurt you too), spent (sags, takes more) */
  LTZ.kind('penitent', {
    hp: 250, sp: 50, dmg: 16, r: 25, em: 18, elite: 'Penitent', sz: 1.1, model: 'z5penitent', h: 2.75, walk: 1, near: 30,
    hint: 'A Penitent. While it prays and its nails burn gold, every blow you land hurts you too. Wait, then strike when it sags.',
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
  let pcd = 0; LTZ.on('step', G => { pcd = G.S.p.cd; });
  function sting(G) { G.hurt(6); if (!G.S.zs.stung) { G.S.zs.stung = 1; G.say('Its pain is yours while it prays.', 3); } }
  /* shots from your own staff hurt you when they hit something that is praying (wisps and lamps do not) */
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
    if (!(p.dash > 0) && G.inShape(sh, p, 0) && (v > 0 || G.D(e, p) > e.r + p.r + 8)) shove(G, p, ang(e, p), v * dt);
    for (const q of G.S.en) if (q !== e && !q.gone && G.inShape(sh, q, 0)) { shove(G, q, ang(e, q), v * .8 * dt); q.z5k = .8; }
    for (let i = 0; i < 2; i++) { const a = A.a + G.rnd(-h, h), d = v > 0 ? G.rnd(40, L * .5) : G.rnd(L * .5, L); streaks.push({ x: e.x + Math.cos(a) * d, y: e.y + Math.sin(a) * d, a, v: v * 1.7, t: .5, T: .5, h: G.rnd(.4, 2) }); }
  }
  const bellows = {
    n: 'The Bellows', model: 'z5bellows', h: 5.3, sz: 1.05, hp: 12000, walk: 1.1, sum: 'casthand', n2: 2, every: 12, ring: 0, c: '255,160,60', at: LAIR[0], col: '#ff9a3c', drop: 'z5hide',
    found: 'Something breathes in, and the fires lean toward it.', falls: 'One long breath out. All over the forge, the wind stops.', kneel: 'The Bellows kneels, and for once it does not breathe. Strike, or let it rest.',
    base: ['slam'],
    moves: [
      { id: 'inhale', min: 190, max: 1000, wind: 1.1, cd: [.5, 1], w: 3, anim: 'Roar', aim: true, tele: (e, A) => [cone(e, A.a, 600, .5)], run(G) { G.snd(90, 1.8, 'sawtooth', .05, 240); }, dur: 1.9, chan(G, e, dt, A) { e.br = -1; blowWind(G, e, A, 600, .5, -265, dt); } },
      { id: 'exhale', min: 0, max: 480, wind: 1, cd: [1.6, 2.6], w: 3, anim: 'Cast', aim: true, tele: (e, A) => [cone(e, A.a, 460, .52)], run(G, e) { e.bt = .15; G.snd(240, 1.3, 'sawtooth', .07, 70); G.shake(.3); }, dur: 1.3,
        chan(G, e, dt, A) { e.br = 1; blowWind(G, e, A, 460, .52, 380, dt); e.bt -= dt; if (e.bt > 0) return; e.bt = .5; blow(G, cone(e, A.a, 460, .52), 13); const a = A.a + G.rnd(-.4, .4), d = G.rnd(220, 430); G.fire(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 4); } },
      { id: 'coals', min: 0, max: 1000, wind: .8, cd: [2, 3], w: 2, anim: 'Cast', run(G, e) { const p = G.S.p; G.snd(160, .5, 'square', .05, 60); for (let i = 0; i < (e.p2 ? 9 : 6); i++) { const a = G.rnd(0, TAU), d = i ? G.rnd(50, 230) : 0; G.area({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, r: 62, t: 1 + i * .14, dmg: 13, sky: true, c: HOT }); } } }],
    tick(G, e) {
      /* four chains hold it: it can't go far from its lair */
      if (e.home && !e.ret) { const d = hyp(e.x - e.home.x, e.y - e.home.y); if (d > 330) { const k = 330 / d; e.x = e.home.x + (e.x - e.home.x) * k; e.y = e.home.y + (e.y - e.home.y) * k; } }
      if (!e.chn) e.br = e.atk?.m ? (e.atk.m.id === 'exhale' ? -.6 : e.atk.m.id === 'inhale' ? .8 : 0) : 0;
    },
    phase2(G) { G.say('The Bellows draws the fire in with the air.', 4); },
    pose(v, e, o, w) { const b = w.R.bone.Bag; if (!b) return; const s = e.br < 0 ? 1.25 : e.br > 0 ? .72 : 1 + .07 * Math.sin(o.t * 1.8); w.bs = (w.bs || 1) + (s - (w.bs || 1)) * Math.min(1, o.dt * 4); b.scale.set(w.bs, .85 + .15 * w.bs, w.bs); },
    end(G) { G.S.flags.forgeStill = 1; }
  };

  const warden = {
    n: 'The Chain-Warden', model: 'z5warden', h: 5, sz: .92, hp: 10500, walk: 1.5, sum: 'chained', n2: 1, every: 13, ring: 8, c: '255,205,110', at: LAIR[1], col: '#5fd0c0', drop: 'z5fists',
    found: 'Keys, somewhere close. Many of them, all turning at once.', falls: 'The lock falls open. There is nothing inside, and there never was.', kneel: 'The Chain-Warden kneels and holds out his keys. None of them fit. Strike, or let him go.',
    base: ['charge'],
    moves: [
      { id: 'lash', min: 130, max: 520, wind: .9, cd: [.9, 1.5], w: 3, anim: 'Slam', aim: true, tele: (e, A) => [{ line: [e.x, e.y, A.a, reach(LTZ.api, e.x, e.y, A.a, 520), 22] }],
        run(G, e, A) { const L = reach(G, e.x, e.y, A.a, 520); chainFx(e.x, e.y, A.a, L, 2); G.snd(300, .3, 'square', .06, 900); if (blow(G, { line: [e.x, e.y, A.a, L, 22] }, 13)) grab(G, e, .9); } },
      { id: 'lock', min: 0, max: 560, wind: 1, cd: [1.4, 2.2], w: 2, anim: 'Cast', aim: true, tele: (e, A) => [{ circle: [A.x, A.y, 92] }],
        run(G, e, A) { G.ring(A.x, A.y, 92, '#ffd87a'); G.snd(1100, .2, 'square', .05, 300); cageFx = { x: A.x, y: A.y, t: .9 }; if (blow(G, { circle: [A.x, A.y, 92] }, 12)) { G.S.p.dcd = 3.2; G.word(G.S.p.x, G.S.p.y - 34, 'your dash is locked', '#ffd87a'); } } },
      { id: 'keys', min: 0, max: 650, wind: .75, cd: [1.6, 2.4], w: 2, anim: 'Cast', aim: true, tele: (e, A) => [cone(e, A.a, 240, .62)], run(G, e, A) { A.v = 0; }, dur: .7,
        chan(G, e, dt, A) { A.v -= dt; if (A.v > 0) return; A.v = .34; A.n = (A.n || 0) + 1; G.snd(1300, .12, 'triangle', .04, 700); const n = 6 + A.n % 2; for (let i = 0; i < n; i++) G.bolt(e.x, e.y, A.a + (i / (n - 1) - .5) * 1.25, 235, 9, '255,215,120', 2.6); } },
      { id: 'sweep', min: 0, max: 330, wind: 1.05, cd: [1.6, 2.6], w: 2.5, anim: 'Roar', tele: e => [{ ring: [e.x, e.y, 105, 300] }],
        run(G, e) { for (let i = 0; i < 6; i++) chainFx(e.x, e.y, i / 6 * TAU, 300, 1.6); G.ring(e.x, e.y, 300, '#ffd87a'); G.shake(.3); G.snd(200, .5, 'sawtooth', .06, 600); if (blow(G, { ring: [e.x, e.y, 105, 300] }, 18)) shove(G, G.S.p, ang(e, G.S.p), 80); } }],
    phase2(G) { G.say('Every key on the ring begins to turn.', 4); }
  };

  const fan = (e, a) => (e.p2 ? [-.8, -.4, 0, .4, .8] : [-.45, 0, .45]).map(q => ({ line: [e.x, e.y, a + q, 470, 26] }));
  function cross(A) { if (!A.x4) { const o = Math.random() * TAU; A.x4 = [0, 1, 2].map(k => { const a = o + k * TAU / 6; return { line: [A.x - Math.cos(a) * 420, A.y - Math.sin(a) * 420, a, 840, 17] }; }); } return A.x4; }
  const king = {
    n: 'The Penitent King', model: 'z5king', h: 5.8, sz: 1, hp: 18500, walk: 1.2, sum: 'chained', n2: 2, every: 13, ring: 12, c: '255,180,70',
    arrive: 'The hammering stops. The Penitent King has come to give you his gift.', kneel: 'The King kneels and offers you the hammer, handle first. Take his pain, or leave it with him.',
    spared: 'He waits for the blow a long time. When it does not come, he puts the hammer down. It is the first thing he has ever put down.', killed: 'He thanks you. Korr is pleased. The wheel keeps turning a while with nobody on it.',
    base: ['slam', 'charge'],
    moves: [
      { id: 'gift', min: 0, max: 800, wind: .7, cd: [1.2, 2], w: 2.4, anim: 'Cast', run(G, e, A) { A.v = 0; }, dur: 1.5, chan(G, e, dt, A) { A.v -= dt; if (A.v > 0) return; A.v = .36; const p = G.S.p; G.area({ x: p.x, y: p.y, r: 74, t: .8, dmg: 14, c: GOLD, sky: true }); } },
      { id: 'crack', min: 0, max: 480, wind: 1, cd: [1.6, 2.6], w: 2.6, anim: 'Slam', aim: true, tele: (e, A) => fan(e, A.a),
        run(G, e, A) { G.shake(.6); G.snd(70, .6, 'square', .09, 35); let got = false; for (const s of fan(e, A.a)) { const [x, y, a] = s.line; for (let d = 90; d < 470; d += 74) G.fire(x + Math.cos(a) * d, y + Math.sin(a) * d, 2.6); if (!got) got = blow(G, s, 19); } } },
      { id: 'wheel', min: 0, max: 700, wind: 1, cd: [2, 3], w: 1.8, anim: 'Roar', tele: e => [{ ring: [e.x, e.y, 60, 110] }], run(G, e, A) { A.v = 0; A.r = Math.random() * TAU; A.s = Math.random() < .5 ? 1 : -1; }, dur: 2.7,
        chan(G, e, dt, A) { A.v -= dt; if (A.v > 0) return; A.v = .16; A.r += .3 * A.s; const n = e.p2 ? 4 : 3; for (let i = 0; i < n; i++) G.bolt(e.x, e.y, A.r + i * TAU / n, 175, 9, '255,170,60', 3.4); G.snd(500, .05, 'triangle', .02, 300); } },
      { id: 'chains', min: 0, max: 800, wind: 1.15, cd: [1.4, 2.2], w: 2, anim: 'Cast', tele: (e, A) => cross(A),
        run(G, e, A) { G.snd(300, .4, 'square', .06, 900); G.shake(.25); let got = false; for (const s of cross(A)) { const [x, y, a, L] = s.line; chainFx(x, y, a, L, 1); if (!got) got = blow(G, s, 15); } } },
      { id: 'pray', p2: true, min: 0, max: 700, wind: .9, cd: [1, 1.6], w: 1.6, anim: 'Kneel', tele: e => [{ circle: [e.x, e.y, 100] }], run(G, e, A) { A.el = 0; G.say('He prays. Hold your hand.', 2.5); }, dur: 3,
        chan(G, e, dt, A) { A.el += dt; e.pray = .15; e.hp = Math.min(Math.max(e.hp, e.max * .6), e.hp + e.max * .008 * dt); if (A.el > 2.2 && !A.b) { A.b = 1; G.area({ x: e.x, y: e.y, r: 235, t: .85, dmg: 20, c: GOLD }); } } }],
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
  LTZ.set('penit', ["Penitent's", 'Korr counts your pain 15% higher per piece', 'All three: Korr counts every blow double, and each blow leaves you daring.']);
  LTZ.set('forgeh', ['Forgehand', 'your shots push enemies back, farther with each piece', 'All three: enemies driven into stone, iron or molten metal are hurt.']);
  LTZ.item('z5cagehood', { n: 'Counting Cage', slot: 'hood', set: 'penit', z: Z, col: '#6f6a70', d: 'You can see out of it well enough. That is not what it is for.' });
  LTZ.item('z5shroud', { n: "Penitent's Shroud", slot: 'cloak', set: 'penit', z: Z, col: '#7a3a22', d: 'Sackcloth, stiff with old wax and older apologies.' });
  LTZ.item('z5fists', { n: "Warden's Fists", slot: 'gloves', set: 'penit', z: Z, col: '#3f7f7c', d: 'Closed around a key so long that they forgot how to open.' });
  LTZ.item('z5visor', { n: "Smith's Visor", slot: 'hood', set: 'forgeh', z: Z, col: '#caa044', d: 'Smoked glass and brass. Through it, only bright things exist.' });
  LTZ.item('z5hide', { n: 'Bellows Hide', slot: 'cloak', set: 'forgeh', z: Z, col: '#a0522a', d: 'It still swells a little when you breathe in.' });
  LTZ.item('z5mitts', { n: 'Forgehand Mitts', slot: 'gloves', set: 'forgeh', z: Z, col: '#4a3a34', d: 'Burned through at the palm, where a hand would want to let go.' });
  LTZ.mod('favor', (G, v, l) => { const n = v > 0 && l && l.g === 2 ? G.setN('penit') : 0; return n ? v * (n > 2 ? 2 : 1 + .15 * n) : v; });
  LTZ.on('hurt', G => { if (G.setN('penit') > 2) G.drop(G.S.p.x, G.S.p.y, 2, 1); });
  LTZ.mod('knock', (G, v) => { const n = G.setN('forgeh'); return v + n * 4 + (n > 2 ? 6 : 0) + (tempered(G) ? 8 : 0); });
  LTZ.on('hit', (G, s, e) => {
    if (s.by !== 'you' || e.k === 'boss' || e.gone || G.setN('forgeh') < 3) return;
    const a = Math.atan2(s.vy, s.vx), x = e.x + Math.cos(a) * 20, y = e.y + Math.sin(a) * 20; if (e.driven > 0 && Math.abs(G.S.t - e.driven) < .5) return;
    if (!(x < 34 || y < 34 || x > WW - 34 || y > WH - 34) && !G.COLS.some(c => hyp(c.x - x, c.y - y) < c.r + e.r)) return;
    e.driven = G.S.t; G.fx(x, y, '#ffd87a', 8, 150); G.word(e.x, e.y - 30, 'driven in', '#ffd87a'); G.snd(900, .08, 'square', .03, 300); G.hurtEnemy(e, s.d * 1.2);
  });

  /* ---------- the forge at work ---------- */
  const here = G => G.S.zone === Z, tempered = G => here(G) && G.S.zs.temper > (G.S.zs.t || 0);
  LTZ.mod('dealt', (G, v, e, by) => by === 'you' && tempered(G) ? v * 1.35 : v);
  /* the count: every blow you take here is said aloud. Someone keeps it */
  const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], say = n => n < 20 ? ONES[n] : n < 30 ? 'twenty' + (n > 20 ? '-' + ONES[n - 20] : '') : 'thirty';
  LTZ.on('hurt', G => {
    if (!here(G)) return; const F = G.S.flags, n = F.count5 = (F.count5 || 0) + 1, p = G.S.p; if (n > 30) return; G.word(p.x, p.y - 46, say(n), '#e8b54a');
    if (n === 7) setTimeout(() => G.say('Somebody, somewhere in the dark, is counting with you.', 4), 700);
    if (n < 30) return; if (!G.has('iron')) G.S.boons.push('iron'); else G.S.boons.push('r_max'); G.S.gp[2] += 30; G.drop(p.x, p.y, 2, 10); G.ring(p.x, p.y, 220, GOLD);
    setTimeout(() => G.say('Thirty. The count is kept. Something in you has hardened.', 7), 300);
  });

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
        if (P.trap) { G.say('It was waiting for somebody to pull.', 5); for (let k = 0; k < 3; k++) { const e = G.spawn('chained', { x: x + (k - 1) * 90, y: y - 70 }); if (e) { e.agro = 1; e.cd = 1.5 + k * .8; } } G.drop(x, y + 60, 2, 10); return; }
        if (P.stay) { G.say('He looks at the broken lock, and sits down again where he was.', 5); G.drop(x, y + 60, 1, 2); return; }
        F.freed = (F.freed || 0) + 1; G.drop(x, y + 60, 1, 8); G.say(P.go, 6);
      } },
      P.stay ? { b: 'Leave him his lock', t: 'He would rather keep it.', fn(G) { done(G); G.S.flags.keptLock = 1; G.drop(x, y + 60, 1, 12); G.say('He nods, and passes something through the bars. It is wet with tears, and they are not all his.', 6); } }
        : { b: 'Walk on', t: 'Every chain here was put on willingly. So they say.' }]);
  }
  function forged(G, t) { G.fx(SMITH[0], SMITH[1] + 44, '#ffd87a', 40, 240); G.ring(G.S.p.x, G.S.p.y, 120, GOLD); G.snd(1500, .4, 'triangle', .07, 900); G.shake(.25); G.say(t, 5); }
  function smith(G) {
    const S = G.S, F = S.flags, a = 12 + 8 * (F.sm0 || 0), b = 12 + 8 * (F.sm1 || 0), hand = F.smHand !== S.night;
    G.ask('The Smith', '"I cannot see what you carry," he says. "I can hear that it rattles. What will you give the fire?"', [
      { b: 'Harder: ' + a + ' daring', t: 'Your attacks and abilities deal 6% more damage.', off: S.cur[2] < a, fn(G) { G.pay(2, a); F.sm0 = (F.sm0 || 0) + 1; S.boons.push('r_dmg'); forged(G, 'He strikes the lantern once. It holds.'); } },
      { b: 'Deeper: ' + b + ' tears', t: 'Your maximum light rises by 5.', off: S.cur[1] < b, fn(G) { G.pay(1, b); F.sm1 = (F.sm1 || 0) + 1; S.boons.push('r_max'); forged(G, 'He quenches it in what you gave him. It drinks.'); } },
      { b: 'Your hand on the anvil', t: hand ? 'Lose half your light. Gain 10 daring and the ear of Korr. Once a night.' : 'Not twice in one night.', off: !hand || S.p.light < 20, fn(G) { F.smHand = S.night; S.p.light *= .5; S.gp[2] += 25; G.drop(S.p.x, S.p.y, 2, 10); for (const l of S.lamps) if (l.g === 2) G.favor(l, 20, 'pain'); forged(G, 'There is already a print worn in the iron. Your hand fits it.'); } },
      { b: 'Nothing today', t: '' }]);
  }
  function strike(G, i) {
    const zs = G.S.zs, [x, y] = ANV[i]; if (zs.anv[i] > zs.t) return G.say('The iron is still ringing. Give it a moment.', 2);
    zs.anv[i] = zs.t + 45; zs.temper = zs.t + 12; G.fx(x, y, '#ffd87a', 34, 260); G.ring(x, y, 130, GOLD); G.shake(.3); G.buzz(200, .8, .3); G.snd(1700, .6, 'triangle', .09, 1100);
    G.say('Tempered. For a little while your blows land a third harder and push them back.', 4); for (const e of G.near(170)) if (e.k !== 'boss') { shove(G, e, ang(G.S.p, e), 60); e.z5k = .8; }
  }

  LTZ.zone(Z, {
    n: 'The Penitent Forge', short: 'Penitent Forge', sub: 'Where the faithful are hammered until they cannot break.',
    models: ['z5chained', 'z5penitent', 'z5hand', 'z5bellows', 'z5warden', 'z5king', 'z5pillar', 'z5crucible', 'z5anvil', 'z5cage', 'z5captive', 'z5smith', 'z5chains', 'z5ingots', 'z5nails', 'z5wall', 'z5grate'].map(m => 'z5/' + m),
    bg: '#0b0605', tint: '#e9dedb', moon: ['#ffc07a', .28], hemi: ['#8f8fb0', '#5a2a14', .36],
    music: { root: 82.4, scale: [0, 1, 5, 7, 8], beat: 1.15, wave: 'triangle' },
    roster: { chained: [1, 3], shade: [1, 1.6], casthand: [1, 1.8], husk: [2, 1.3], spit: [3, 1.2], moth: [4, .8] },
    elites: { 1: ['penitent'], 2: ['penitent'], 3: ['knight', 'penitent'], 4: ['penitent', 'thief'], 5: ['penitent', 'penitent'], 6: ['knight', 'penitent', 'wick'], 7: ['penitent'] },
    boss: king, lairs: [bellows, warden], altars: ALT, chests: [[...CHEST[0], 'z5shroud'], [...CHEST[1], 'z5visor'], [...CHEST[2], 'z5mitts'], [...CHEST[3], 'z5cagehood']],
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
    cols: { n: 0 }, solids: SOL, tiles: false, wall: 'z5wall', wallLen: 2.6, wallH: 2.1,
    decor: [{ m: 'z5chains', n: 54, h: [.28, .42], keep: 70 }, { m: 'z5ingots', n: 26, h: [.4, .55], keep: 80 }, { m: 'z5nails', n: 34, h: [.8, 1.5], keep: 90, hug: true }],
    ground: paintGround,
    enter(G) {
      if (!grid) makeGrid(); clearAll(); const zs = G.S.zs; zs.t = 0; zs.anv = ANV.map(() => 0); zs.wt = 18; zs.temper = 0; tether = SOL.filter(s => s.post && hyp(s.x - LAIR[0][0], s.y - LAIR[0][1]) < 500);
      ANV.forEach(([x, y], i) => G.spot({ id: 'anvil' + i, x, y, r: 74, h: 1.9, label: 'strike the anvil', mark: false, use: G => strike(G, i) }));
      CAGE.forEach(([x, y], i) => { if (!opened(G.S.flags, i)) G.spot({ id: 'cage' + i, x, y, r: 84, h: 2.9, label: 'look into the cage', use: G => cage(G, i) }); });
      G.spot({ id: 'smith', x: SMITH[0], y: SMITH[1] + 40, r: 96, h: 3.4, label: 'talk to the smith', name: 'The Smith', use: smith });
      G.spot({ id: 'wren5', x: WREN[0], y: WREN[1], r: 70, h: 1.5, label: 'read the scratched iron', use(G) {
        const F = G.S.flags; if (!F.note5) { F.note5 = 1; F.wrenNotes = (F.wrenNotes || 0) + 1; }
        G.ask('Scratched into the iron', '"The smith says the King was kind once. He could not bear to see anyone hurt, so he took it all himself, and then he could not give it back. I understand him better than I would like. I do not need a lamp to walk any more. I just follow the hammering. - W."', [{ b: 'Go on', t: '' }]);
      } });
    },
    night(G, n) { G.S.zs.wt = 14; if (n === 1) setTimeout(() => { if (G.S.zone === Z && G.S.phase === 'night' && G.S.msgT <= 0) G.say('The metal burns anyone who steps in it. Cross on the iron grates, or dash over.', 6); }, 9000); },
    step: work, inMetal,
    build: buildForge, draw: drawForge,
    map(c, k, ox, oy) { c.strokeStyle = 'rgba(255,150,40,.75)'; c.lineWidth = 1.4; for (const P of CH) { c.beginPath(); P.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](ox + Math.max(0, Math.min(WW, x)) * k, oy + Math.max(0, Math.min(WH, y)) * k)); c.stroke(); } }
  });

  function work(G, dt) {
    const S = G.S, zs = S.zs, p = S.p; zs.t = (zs.t || 0) + dt;
    /* molten metal: everyone who stands in it burns. Enemies that are thrown in burn much worse than those who wade */
    zs.mt = (zs.mt || 0) - dt;
    if (inMetal(p.x, p.y) && !(p.dash > 0)) {
      zs.in = (zs.in || 0) + dt;
      if (zs.in > .09 && zs.mt <= 0) { zs.mt = .6; G.fx(p.x, p.y, '#ffb03a', 16, 170); G.snd(120, .3, 'sawtooth', .05, 60); G.hurt(7 * scale(G)); if (G.mode !== 'play') return; if (!S.seen.metal) { S.seen.metal = 1; G.say('Molten metal. Cross on the iron grates, or dash over it. It burns them too.', 5); } }
    } else zs.in = 0;
    for (const e of S.en) {
      if (e.gone || e.k === 'boss') continue; const mv = e.z5x == null ? 0 : hyp(e.x - e.z5x, e.y - e.z5y); e.z5x = e.x; e.z5y = e.y; if (mv > 9) e.z5k = .9; e.z5k = (e.z5k || 0) - dt;
      if (e.k === 'casthand' || e.broken > 0 || e.born < 1 || !inMetal(e.x, e.y)) continue; e.mt = (e.mt || 0) - dt; if (e.mt > 0) continue; e.mt = .45;
      const thrown = e.z5k > 0, d = thrown ? 20 + 5 * G.lv() : 4 + G.lv() * .6; G.fx(e.x, e.y, '#ffb03a', thrown ? 12 : 4, 120); if (thrown || e.hp - d > e.max * .4) G.hurtEnemy(e, d); if (G.mode !== 'play') return;
    }
    /* the forge breathes: a gust that carries everyone the same way. Beating The Bellows ends it */
    if (S.phase === 'night' && !S.done['L' + Z + '-0'] && !wind && !S.en.some(e => e.k === 'boss')) {
      zs.wt -= dt; if (zs.wt <= 0) { wind = { a: [0, Math.PI, Math.PI / 2, -Math.PI / 2][Math.random() * 4 | 0] + G.rnd(-.3, .3), t: 5.2 }; zs.wt = G.rnd(24, 34); G.snd(60, 2, 'sawtooth', .04, 130); G.say(S.seen.gust ? 'The forge breathes in.' : 'The forge breathes in. When it breathes out, the wind will carry you, and them.', S.seen.gust ? 2 : 5); S.seen.gust = 1; }
    }
    if (wind) {
      wind.t -= dt; const on = wind.t < 3.2;
      if (on) { const v = 105 * Math.min(1, (3.2 - wind.t) * 2, wind.t * 2 + .1); if (!wind.b) { wind.b = 1; G.snd(200, 2.6, 'sawtooth', .045, 80); G.shake(.15); } if (!(p.dash > 0)) shove(G, p, wind.a, v * dt); for (const e of S.en) if (e.k !== 'boss' && !e.gone) { shove(G, e, wind.a, v * 1.15 * dt); e.z5k = Math.max(e.z5k || 0, .3); } }
      for (let i = 0; i < (on ? 2 : 1); i++) streaks.push({ x: p.x + G.rnd(-620, 620), y: p.y + G.rnd(-420, 420), a: wind.a, v: on ? 620 : -160, t: .6, T: .6, h: G.rnd(.2, 2.6) });
      if (wind.t <= 0) wind = null;
    }
    if (streaks.length) { for (const s of streaks) { s.t -= dt; s.x += Math.cos(s.a) * s.v * dt; s.y += Math.sin(s.a) * s.v * dt; } streaks = streaks.filter(s => s.t > 0).slice(-70); }
    if (cageFx && (cageFx.t -= dt) <= 0) cageFx = null;
    if (zs.temper > zs.t && Math.random() < .3) G.fx(p.x + G.rnd(-12, 12), p.y + G.rnd(-8, 8), '#ffd87a', 1, 50);
    zs.ham = (zs.ham ?? 3) - dt; if (zs.ham <= 0) { zs.ham = Math.random() < .5 ? .9 : G.rnd(3, 8); G.snd(1250, .3, 'triangle', .011, 820); } /* far hammers */
    if (Math.random() < .05 && G.D(p, POT) < 700) G.fx(POT.x + G.rnd(-40, 40), POT.y + G.rnd(-30, 30), '#ffc860', 2, 90);
  }

  /* ---------- drawing ---------- */
  function paintGround(f, W, H, r) {
    f.fillStyle = '#17110f'; f.fillRect(0, 0, W, H);
    const stone = ['#3b383f', '#444047', '#343238', '#494349', '#3a3539'], iron = ['#5e5c62', '#525158', '#69646a'];
    // big worn slabs, in rows of uneven height
    for (let y = 0; y < H;) {
      const h = 40 + r() * 34;
      for (let x = -r() * 60; x < W;) {
        const w = 46 + r() * 74; f.fillStyle = stone[r() * 5 | 0]; f.beginPath(); f.roundRect(x + 2, y + 2, w - 4, h - 4, 6); f.fill(); f.fillStyle = 'rgba(255,214,160,.10)'; f.fillRect(x + 6, y + 3, w - 12, 3); f.fillStyle = 'rgba(0,0,0,.28)'; f.fillRect(x + 5, y + h - 8, w - 10, 4);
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
    const road = (x0, y0, x1, y1) => { const L = hyp(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), n = Math.round(L / 74); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { if (r() < .12) continue; const t = (i + .5) / n; plate(x0 + (x1 - x0) * t - Math.sin(a) * 36 * s, y0 + (y1 - y0) * t + Math.cos(a) * 36 * s, L / n - 5, 66, a + (r() - .5) * .03); } };
    for (const q of [[2200, 1360, 2200, 2680], [2200, 1960, 820, 2420], [2200, 1960, 3560, 2420], [1900, 1330, 560, 1400], [2500, 1330, 3880, 1350], [1960, 900, 1300, 470], [2440, 900, 3090, 470], [1190, 420, 560, 470], [3210, 420, 3840, 470]]) road(...q);
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; plate(POT.x + Math.cos(a) * 180, POT.y + Math.sin(a) * 180, 84, 46, a); }
    // Korr's mark under the first altar: a hammer's ring, broken once
    f.strokeStyle = 'rgba(255,196,96,.5)'; f.lineWidth = 9; f.beginPath(); f.arc(2200, 1710, 190, .25, TAU - .25); f.stroke(); f.lineWidth = 4; f.beginPath(); f.arc(2200, 1710, 168, .4, TAU - .4); f.stroke(); f.lineWidth = 8; f.beginPath(); for (const [x, y] of [[2170, 1560], [2225, 1690], [2180, 1700], [2235, 1860]]) f.lineTo(x, y); f.stroke();
    // soot, scorched rings in the lairs, tally marks
    const soot = (x, y, R, o) => { const g = f.createRadialGradient(x, y, R * .1, x, y, R); g.addColorStop(0, `rgba(8,4,3,${o})`); g.addColorStop(1, 'rgba(8,4,3,0)'); f.fillStyle = g; f.fillRect(x - R, y - R, R * 2, R * 2); };
    for (let i = 0; i < 90; i++) soot(r() * W, r() * H, 60 + r() * 150, .25 + r() * .3);
    for (const [x, y] of LAIR) { soot(x, y, 330, .6); f.strokeStyle = 'rgba(210,120,40,.35)'; f.lineWidth = 12; f.beginPath(); f.arc(x, y, 235, 0, TAU); f.stroke(); }
    for (let i = 0; i < 46; i++) { f.save(); f.translate(r() * W, r() * H); f.rotate(r() * 3); f.strokeStyle = 'rgba(255,190,100,.38)'; f.lineWidth = 3; for (let k = 0; k < 4; k++) { f.beginPath(); f.moveTo(k * 9, 0); f.lineTo(k * 9 + 2, 26); f.stroke(); } f.beginPath(); f.moveTo(-6, 20); f.lineTo(36, 6); f.stroke(); f.restore(); }
    // the bed of each channel: burnt black, then a hot lip
    f.lineCap = 'round'; f.lineJoin = 'round';
    for (const [w, c] of [[150, 'rgba(10,5,4,.35)'], [104, 'rgba(10,5,4,.55)'], [76, '#0f0908'], [54, '#6a2408'], [46, '#ff9a2e']]) for (const P of CH) { f.strokeStyle = c; f.lineWidth = w; f.beginPath(); P.forEach(([x, y], i) => f[i ? 'lineTo' : 'moveTo'](x, y)); f.stroke(); }
    f.strokeStyle = '#0b0706'; f.lineWidth = 46; f.strokeRect(0, 0, W, H);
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
  const side = (P, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = hyp(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  function ribbon(T, P, hw, y, vk) {
    const pos = [], uv = [], idx = []; let L = 0;
    for (let i = 0; i < P.length; i++) { const [nx, ny] = side(P, i); if (i) L += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); for (const s of [-1, 1]) { pos.push((P[i][0] + nx * hw * s) / U, y, (P[i][1] + ny * hw * s) / U); uv.push(s < 0 ? 0 : 1, L * vk); } if (i) { const q = i * 2; idx.push(q - 2, q - 1, q, q - 1, q + 1, q); } }
    return geo(T, pos, idx, uv);
  }
  /* a low lip of black stone on each side of the metal */
  function curb(T, P) {
    const pos = [], idx = []; let n = 0;
    for (const s of [-1, 1]) for (let i = 0; i < P.length; i++) {
      const [ax, ay] = side(P, i), nx = ax * s, ny = ay * s, j = Math.sin(i * 12.9 + s * 4) * 3, h = .13 + .05 * Math.sin(i * 7.7 + s);
      for (const [d, y] of [[HW - 1, 0], [HW + 3 + j * .5, h], [HW + 13 + j, h * .9], [HW + 19 + j, 0]]) pos.push((P[i][0] + nx * d) / U, y, (P[i][1] + ny * d) / U);
      if (i) for (let k = 0; k < 3; k++) { const q = n + k, w = q - 4; if (s > 0) idx.push(w, w + 1, q, w + 1, q + 1, q); else idx.push(w, q, w + 1, w + 1, q, q + 1); } n += 4;
    }
    return geo(T, pos, idx);
  }
  function buildForge(G3, g) {
    const T = G3.T, X = pictures(T), F = G3.S?.flags, add = { transparent: true, blending: T.AdditiveBlending, depthWrite: false }; V = { cap: [], anv: [] };
    const mm = new T.MeshBasicMaterial({ map: X.metal, color: '#ffe0b0' }), cm = new T.MeshStandardMaterial({ color: '#3a2f30', roughness: .85, emissive: '#1a0902', side: T.DoubleSide }); V.sm = new T.MeshBasicMaterial({ map: X.spill, ...add, side: T.DoubleSide }); mm.side = T.DoubleSide;
    for (const P of CH) { const a = new T.Mesh(ribbon(T, P, HW + 2, .035, 1 / 260), mm), b = new T.Mesh(ribbon(T, P, 190, .025, 0), V.sm), c = new T.Mesh(curb(T, P), cm); c.receiveShadow = true; g.add(a, b, c); }
    const gr = G3.inst('z5grate', GR.map(q => ({ x: q.x, y: q.y, h: .3, ry: -(q.a + Math.PI / 2) })), false); if (gr) g.add(gr);
    const glow = (c, s, o, x, y, h) => { const q = G3.sprite(c, s, o); q.position.set(x / U, h, y / U); g.add(q); return q; };
    const top = new T.Mesh(new T.CircleGeometry(1.3, 28), mm); top.rotation.x = -Math.PI / 2; top.position.set(POT.x / U, 2.74, POT.y / U); g.add(top); V.big = glow('#ffa030', 7, .5, POT.x, POT.y, 3); glow('#ffa030', 2.2, .5, SMITH[0], SMITH[1] + 28, 1.4);
    CAGE.forEach(([x, y], i) => { const c = G3.prop('z5captive', 1.15); if (!c) return; c.position.set(x / U, .12, y / U); c.rotation.y = i === 3 ? Math.PI : 0; g.add(c); c.gl = glow('#ffc46a', 1.6, .35, x, y, 1.1); c.i = i; c.visible = c.gl.visible = !opened(F, i); V.cap.push(c); });
    V.anv = ANV.map(([x, y]) => glow('#ffb040', 1.7, .7, x, y, 1.3));
    const w = G3.prop('z5nails', 1.1); if (w) { w.position.set(WREN[0] / U, 0, WREN[1] / U - .5); g.add(w); } glow('#a9e2ff', 1.3, .5, WREN[0], WREN[1] - 8, .7);
    /* sparks that hang in the air, one draw for all of them */
    const n = 90; V.sd = Array.from({ length: n }, () => [Math.random(), Math.random(), Math.random(), .3 + Math.random()]); const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
    V.pts = new T.Points(pg, new T.PointsMaterial({ map: G3.halo, color: '#ffa640', size: .16, opacity: .9, ...add })); V.pts.frustumCulled = false; g.add(V.pts);
    /* streaks of wind */
    const sg = new T.PlaneGeometry(1, 1); sg.rotateX(-Math.PI / 2); V.im = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ color: '#ffcf8a', opacity: .4, side: T.DoubleSide, ...add }), 70); V.im.frustumCulled = false; V.im.count = 0; V.o = new T.Object3D(); g.add(V.im);
    /* the cage the Warden drops on you */
    const bm = new T.MeshBasicMaterial({ color: '#ffd87a', opacity: .8, ...add }); V.bars = new T.Group(); for (let i = 0; i < 12; i++) { const b = new T.Mesh(new T.CylinderGeometry(.035, .035, 2.4, 5), bm); b.position.set(Math.cos(i / 12 * TAU) * 2.2, 1.2, Math.sin(i / 12 * TAU) * 2.2); V.bars.add(b); } V.bars.visible = false; g.add(V.bars);
  }
  function drawForge(G3, t) {
    if (!V) return; const S = G3.S, zs = S.zs, p = S.p, still = S.done['L' + Z + '-0'];
    TX.metal.offset.y = -t * (still ? .02 : .055); V.sm.opacity = (still ? .7 : .9) + .1 * Math.sin(t * 1.3); V.big.scale.setScalar(7 + .5 * Math.sin(t * 2.1));
    for (const c of V.cap) c.visible = c.gl.visible = !opened(S.flags, c.i);
    V.anv.forEach((s, i) => { s.visible = !(zs.anv && zs.anv[i] > zs.t); s.scale.setScalar(1.6 + .25 * Math.sin(t * 3 + i)); });
    const a = V.pts.geometry.attributes.position, cx = p.x / U, cz = p.y / U, wr = (v, m) => (v % m + m) % m;
    V.sd.forEach(([x, y, z, v], i) => a.setXYZ(i, wr(x * 30 + Math.sin(t * .5 + i) * .4 - cx, 30) - 15 + cx, (y * 6 + t * v * .5) % 6, wr(z * 24 - t * .1 - cz, 24) - 12 + cz)); a.needsUpdate = true;
    let n = 0; const o = V.o; for (const s of streaks) { if (n >= 70) break; const k = Math.sin(s.t / s.T * Math.PI); o.position.set(s.x / U, s.h, s.y / U); o.rotation.set(0, -s.a, 0); o.scale.set((.6 + Math.abs(s.v) / 260) * k + .01, 1, .05); o.updateMatrix(); V.im.setMatrixAt(n++, o.matrix); } V.im.count = n; if (n) V.im.instanceMatrix.needsUpdate = true;
    V.bars.visible = !!cageFx; if (cageFx) { V.bars.position.set(cageFx.x / U, -2.4 * (1 - Math.min(1, (.9 - cageFx.t) * 8)) - Math.max(0, .25 - cageFx.t) * 9, cageFx.y / U); V.bars.rotation.y = t * .6; }
  }
})();
