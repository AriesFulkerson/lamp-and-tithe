/* Zone 2, the Sunken Choir: what the first version in index.html did not have.
   A tide that rises and falls, five bells you can ring, the Drowned Choristers and the Font-Bearer, and two secrets.
   Everything is measured in map pixels; h01(x,y) is how high the floor stands (0 a deep hole, 1 always dry) and water covers it below zs.lv. */
(() => {
  const Zi = 1, W = 4400, H = 3000, U = 40, TAU = Math.PI * 2, CELL = 40, NX = W / CELL + 1, NY = H / CELL + 1;
  const hyp = Math.hypot, clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); };
  const ALT = [[2200, 1710], [880, 2460], [3520, 2400], [572, 1350], [3828, 1200], [1100, 420], [3300, 450], [2200, 2760]];
  const CHEST = [[338, 1500], [4062, 1500], [1523, 2767], [2962, 250]], LAIR = [[3892, 500], [508, 2500]];
  /* the bells, smallest voice first: x, y, height of the frame, note */
  const BELLS = [[1800, 2010, 2.1, 784], [2760, 1230, 2.35, 659], [1230, 1010, 2.6, 523], [3230, 1960, 2.85, 440], [2200, 800, 3.3, 294]];
  const LANTERN = [1610, 560], STONE = [2560, 1850], REACH = 350;

  /* ---------------------------------------------------------------- the floor's height */
  let hf = null;
  function heights() {
    if (hf) return hf;
    const g = new Map(), rr = (x, y, s) => { const k = x + ',' + y + ',' + s; if (!g.has(k)) { const q = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; g.set(k, q - Math.floor(q)); } return g.get(k); };
    const vn = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), a = sm(x - i), b = sm(y - j); return (rr(i, j, s) * (1 - a) + rr(i + 1, j, s) * a) * (1 - b) + (rr(i, j + 1, s) * (1 - a) + rr(i + 1, j + 1, s) * a) * b; };
    hf = new Float32Array(NX * NY);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const x = i * CELL, y = j * CELL; let h = .40 + (vn(x / 520, y / 520, 1) - .5) * .95 + (vn(x / 190, y / 190, 2) - .5) * .3;
      const up = (d, r, f, v) => { h = Math.max(h, v * (1 - sm((d - r) / f))); };
      up(x < 420 || x > 3980 ? 999 : Math.abs(y - 1640), 85, 150, .97);            // the nave
      up(y < 330 || y > 2780 ? 999 : Math.abs(x - 2200), 80, 140, .95);            // the transept
      ALT.forEach((a, n) => up(hyp(x - a[0], y - a[1]), n ? 150 : 270, 140, 1));
      for (const c of CHEST) up(hyp(x - c[0], y - c[1]), 60, 90, .8);
      for (const b of BELLS) up(hyp(x - b[0], y - b[1]), 70, 90, .7);
      up(hyp(x - STONE[0], y - STONE[1]), 60, 80, .9);
      { const d = hyp(x - LANTERN[0], y - LANTERN[1]), k = 1 - sm((d - 90) / 170); h = h * (1 - k) + .2 * k; }
      hf[j * NX + i] = clamp(h, .03, 1);
    }
    return hf;
  }
  function h01(x, y) {
    const f = heights(), a = clamp(x / CELL, 0, NX - 1.001), b = clamp(y / CELL, 0, NY - 1.001), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * NX + i;
    return (f[k] * (1 - u) + f[k + 1] * u) * (1 - v) + (f[k + NX] * (1 - u) + f[k + NX + 1] * u) * v;
  }
  const LAMPR = 135, LOW = .12, HIGH = .62;
  function wet(S, x, y) {
    const z = S.zs; if (z.lv === undefined) return false;
    for (const p of z.pud) if (hyp(x - p.x, y - p.y) < p.r) return true;
    if (z.lv <= h01(x, y)) return false;
    for (const l of S.lamps) if (hyp(x - l.x, y - l.y) < LAMPR) return false;
    return true;
  }

  /* ---------------------------------------------------------------- pillars, pews, stalls, pipes: a cathedral plan, broken */
  const solids = [];
  {
    let sd = 4242; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, R = (a, b) => a + r() * (b - a);
    const keep = [...ALT.map((a, i) => [a[0], a[1], i ? 175 : 330]), ...CHEST.map(c => [...c, 105]), ...LAIR.map(l => [...l, 265]), ...BELLS.map(b => [b[0], b[1], 150]), [...LANTERN, 150], [...STONE, 110]];
    const free = (x, y, rad, gap) => x > 120 && x < W - 120 && y > 120 && y < H - 120 && !keep.some(k => hyp(x - k[0], y - k[1]) < k[2] + rad) && !solids.some(o => hyp(x - o.x, y - o.y) < gap + rad + o.r);
    /* a long piece is one model and a row of circles along it */
    const long = (m, x, y, ry, h, rad, off, gap) => {
      const c = Math.cos(ry), s = -Math.sin(ry), P = off.map(o => [x + c * o, y + s * o]);
      if (!P.every(p => free(p[0], p[1], rad, gap))) return false;
      for (const p of P) solids.push({ x: p[0], y: p[1], r: rad, hide: true });
      solids.push({ x, y, r: rad, m, h, ry }); return true;
    };
    for (const b of BELLS) { const w = b[2] * .43 * U; for (const o of [-w, w]) solids.push({ x: b[0] + o, y: b[1], r: 13, hide: true }); solids.push({ x: b[0], y: b[1], r: b[2] * 9.5, hide: true }); }
    const pillar = (X, Y) => { if (r() > .14 && free(X, Y, 30, 40)) solids.push({ x: X, y: Y, r: 30, m: 'z2pillar', h: R(2.6, 3.7), ry: R(0, TAU) }); };
    for (const s of [-1, 1]) for (let x = 520; x < 3950; x += 335) pillar(x + R(-14, 14), 1640 + s * 205 + R(-10, 10));
    for (const s of [-1, 1]) for (let y = 460; y < 2700; y += 320) if (Math.abs(y - 1640) > 260) pillar(2200 + s * 200 + R(-10, 10), y + R(-12, 12));
    for (const [cx, cy] of [[1480, 1290], [2960, 1000], [1330, 2150], [2790, 2230], [3560, 1500], [830, 1000]]) for (let j = 0; j < 3; j++) for (const i of [-1, 1]) if (r() > .2)
      long('z2pew', cx + i * 92 + R(-9, 9), cy + (j - 1) * 135 + R(-10, 10), R(-.16, .16) + (r() < .16 ? R(-.9, .9) : 0) + (r() < .3 ? Math.PI : 0), R(1.05, 1.2), 15, [-34, -11, 11, 34], 34);
    for (const s of [-1, 1]) for (const y of [430, 575, 1010, 1160]) long('z2stall', 2200 + s * 335, y, -s * Math.PI / 2, 2.5, 23, [-40, 0, 40], 30);
    for (let i = 0; i < 6; i++) { const a = -.95 + i * .42, x = LAIR[1][0] + Math.cos(a) * 335, y = LAIR[1][1] + Math.sin(a) * 318; if (free(x, y, 32, 30)) solids.push({ x, y, r: 32, m: 'z2pipes', h: R(3, 4), ry: R(0, TAU) }); }
    ALT.forEach((a, n) => { for (const s of [-1, 1]) solids.push({ x: a[0] + s * (n ? 150 : 190), y: a[1] - (n ? 70 : 120), r: 17, m: 'z2rack', h: 1.15, ry: -s * .5 }); });
    for (let i = 0, n = 0; i < 900 && n < 26; i++) {
      const x = R(130, W - 130), y = R(130, H - 130), k = r(), m = k < .62 ? 'z2pillar' : k < .86 ? 'z2pipes' : 'z2stall', rad = m === 'z2pillar' ? R(25, 31) : 30;
      if (Math.abs(y - 1640) < 170 || Math.abs(x - 2200) < 170 || !free(x, y, rad, 165)) continue;
      if (m === 'z2stall') { if (long(m, x, y, R(-.5, .5), 2.4, 23, [-40, 0, 40], 60)) n++; }
      else { n++; solids.push({ x, y, r: rad, m, h: m === 'z2pillar' ? R(2.1, 3.6) : R(2.3, 3.3), ry: R(0, TAU) }); }
    }
  }

  /* ---------------------------------------------------------------- bells */
  const VOICE = ['first voice', 'second voice', 'third voice', 'fourth voice', 'last voice'];
  function ringBell(G, i, hand) {
    const S = G.S, z = S.zs, b = z.bells[i], B = BELLS[i];
    if (b.cd > 0) { if (hand) G.say('It is still humming. Give it a moment.', 2); return; }
    b.cd = 15; b.hits = 0; b.swing = 1;
    G.snd(B[3], 2.4, 'sine', .1, B[3] * .985); G.snd(B[3] * 2.76, 1.2, 'sine', .035, B[3] * 2.7); G.snd(B[3] / 2, 2.8, 'triangle', .06, B[3] * .49); G.shake(.25); G.buzz(260, .6, .4);
    z.waves.push({ x: B[0], y: B[1], r: 20, R: REACH, v: 620, kind: 'bell', done: new Set() }); G.fx(B[0], B[1], '#e0c070', 14, 200);
    if (S.flags.hymn2) return;
    /* the hymn: all five, smallest voice first */
    const was = z.hymn;
    if (i === z.hymn) { z.hymn++; G.word(B[0], B[1] - 60, VOICE[i], '#ffe2a0'); if (z.hymn === 1) G.say('The smallest bell. Somewhere under the water, someone breathes in.', 4); }
    else { z.hymn = i === 0 ? 1 : 0; if (was > 1) G.say('The hymn breaks off.', 3); }
    if (z.hymn === 5) hymn(G);
  }
  function hymn(G) {
    const S = G.S, z = S.zs, p = S.p; S.flags.hymn2 = 1; G.shake(.6);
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
  LTZ.kind('chorister', {
    name: 'Drowned Chorister', hp: 40, sp: 66, dmg: 7, r: 15, em: 6, model: 'z2chorister', h: 1.75, walk: 1.5, near: 22,
    ai(G, e, dt, o) {
      const S = G.S, p = S.p, d = hyp(p.x - e.x, p.y - e.y); e.sing = Math.max(0, (e.sing || 0) - dt);
      if (wet(S, e.x, e.y)) o.sp *= 1.45;                                                    // the water is theirs
      if (S.flags.hymn2) {                                                                    // friends: they walk with you, bite no one, and nothing can hurt them
        e.born = Math.min(e.born, .46); e.safe = .3; e.agro = 1; e.burnT = 0; e.pn = e.pn ?? Math.random() * TAU;
        o.tx = p.x + Math.cos(e.pn) * 150; o.ty = p.y + Math.sin(e.pn) * 120;
        if (d < 62) { o.tx = e.x + (e.x - p.x) * 3; o.ty = e.y + (e.y - p.y) * 3; o.sp = Math.max(o.sp, 230); } else if (hyp(o.tx - e.x, o.ty - e.y) < 26) o.sp = 0; else o.sp *= 1.6;
        return;
      }
      if (e.roam && !e.agro) return;
      if (e.sing > 0) { o.sp *= .15; return; }
      let b = null, bd = 430; for (const q of S.en) if (q !== e && q.k === 'chorister' && !q.gone && !(q.broken > 0)) { const f = hyp(q.x - e.x, q.y - e.y); if (f < bd) { bd = f; b = q; } }
      if (d < 120) o.sp *= d < 80 ? .55 : .12;
      else if (b && bd > 70) { o.tx = p.x * .62 + b.x * .38; o.ty = p.y * .62 + b.y * .38; }
      else if (d < 150) o.sp *= .3;
    },
    pose(v, e, o, w) {
      w.q = (w.q || 0) + ((e.sing > 0 ? 1 : 0) - (w.q || 0)) * Math.min(1, o.dt * 6); const B = w.R.bone;
      if (B.Head) { B.Head.rotation.x = .12 - w.q * .5; B.Head.rotation.z = Math.sin(o.t * 1.7 + e.ph) * .07 * (1 - w.q); }
      w.R.root.rotation.x = -w.q * .12; const s = w.sc || (w.sc = w.R.root.scale.x); w.R.root.scale.y = s * (1 + w.q * .07);
      if (w.gl) { w.gl.visible = w.q > .05; w.gl.scale.setScalar((.5 + w.q * (1.2 + .15 * Math.sin(o.t * 23 + e.ph))) / s); }
    },
    look(G3, v) { const w = v.u, B = w.R && w.R.bone.Head; if (!B) return; const g = G3.sprite('#58e8d8', 1, .8); g.position.set(0, .2, .16); g.visible = false; B.add(g); w.gl = g; }
  });

  /* ---------------------------------------------------------------- the Font-Bearer */
  function spill(G, e, word) {
    if (!e.full) return; e.full = 0; e.fill = 0; e.pr = 0; G.S.zs.pud?.push({ x: e.x, y: e.y, r: 62, t: 7, T: 7 });
    G.fx(e.x, e.y, '#6fd8d8', 26, 240); G.snd(260, .5, 'triangle', .06, 70); if (word) G.word(e.x, e.y - 60, word, '#8ff0e4');
  }
  function pour(G, e) {
    const S = G.S; if (e.gone || e.broken > 0) return; e.full = 0; e.fill = 0; e.rest = 1.3; e.cd = 2.2; G.snd(320, .8, 'sawtooth', .05, 60); G.shake(.2);
    S.zs.floods?.push({ x: e.x, y: e.y, a: e.pa, s: 20, L: 430, w: 46, v: 520, n: 0, dmg: 15 * (1 + G.lv() * .03) });
  }
  LTZ.kind('fontbearer', {
    name: 'Font-Bearer', hp: 250, sp: 44, dmg: 17, r: 27, em: 16, model: 'z2font', h: 2.75, walk: .95, near: 14, elite: 'Font-Bearer', sz: 1,
    hint: 'A Font-Bearer. While its font is full it shrugs off most blows. Let it pour, or ring a bell, and strike while the font is dry. Standing water fills it again.',
    ai(G, e, dt) {
      const S = G.S, p = S.p, o = arguments[3]; if (e.full === undefined) e.full = 1;
      if (e.pr > 0) { e.pr -= dt; if (e.pr <= 0) pour(G, e); return true; }
      e.rest = Math.max(0, (e.rest || 0) - dt); if (e.rest > 0) return true;
      if (!e.full) { e.fill = (e.fill || 0) + dt * (wet(S, e.x, e.y) ? 1 : .32); o.sp *= .8; if (e.fill > 2.6) { e.full = 1; e.cd = Math.max(e.cd, 1.2); G.word(e.x, e.y - 60, 'full', '#8ff0e4'); G.snd(180, .5, 'sine', .05, 320); } }
      if (e.full && e.cd <= 0 && e.born > 1.2 && hyp(p.x - e.x, p.y - e.y) < 350) {
        e.cd = 3; e.pr = 1.05; e.pa = Math.atan2(p.y - e.y, p.x - e.x); G.snd(140, 1, 'sine', .05, 90);
        G.area({ shape: { line: [e.x, e.y, e.pa, 430, 46] }, t: 1.05, dmg: 0, quiet: 1 }); return true;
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

  /* ---------------------------------------------------------------- every frame */
  const FLOAT = { moth: 1, chorister: 1, fontbearer: 1, wick: 1, boss: 1 };
  function step(G, dt) {
    const S = G.S, z = S.zs, p = S.p; if (z.lv === undefined) return; z.f++;
    /* the tide: 80 seconds, low and high both hold a while. While the Cantor sings it runs twice as fast */
    const cantor = S.en.some(e => e.k === 'boss' && e.lair == null && !(e.broken > 0)); z.tt += dt * (cantor ? 2 : 1);
    const was = z.lv; z.lv = LOW + (HIGH - LOW) * sm((.5 - .5 * Math.cos(z.tt / 80 * TAU) - .22) / .56); const up = z.lv > was + 1e-6;
    if (up && !z.up) { G.snd(70, 2.5, 'sine', .05, 110); if (!S.seen.tide) { S.seen.tide = 1; G.say('The tide is coming in. Black water slows whoever wades in it, and your lamps push it back.', 7); } } z.up = up;
    p.wet = wet(S, p.x, p.y);
    if (z.f % 14 === 0) { if (p.wet && Math.abs(p.x - z.px) + Math.abs(p.y - z.py) > 6) z.rip.push({ x: p.x, y: p.y, t: 1 }); z.px = p.x; z.py = p.y; }
    for (const L of [z.rip, z.pud]) { for (const r of L) r.t -= dt; for (let i = L.length - 1; i >= 0; i--) if (L[i].t <= 0) L.splice(i, 1); }
    /* wading: whoever walks on the floor loses a quarter of each step. Also a nudge for anyone caught behind a pew */
    for (const e of S.en) {
      if (e.gone) continue;
      if (e._x !== undefined && e.k !== 'boss') {
        const dx = e.x - e._x, dy = e.y - e._y, m = hyp(dx, dy);
        if (m < 22 && m > 0 && !FLOAT[e.k] && wet(S, e.x, e.y)) { e.x -= dx * .27; e.y -= dy * .27; if ((z.f + (e.ph * 9 | 0)) % 24 === 0) z.rip.push({ x: e.x, y: e.y, t: .8 }); }
        const still = e.sing > 0 || e.pr > 0 || e.rest > 0 || e.stun > S.t || e.broken > 0 || e.k === 'spit' || (e.roam && !e.agro) || (e.k === 'chorister' && (S.flags.hymn2 || hyp(p.x - e.x, p.y - e.y) < 200)) || hyp(p.x - e.x, p.y - e.y) < 60;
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
    BELLS.forEach((B, i) => {
      const b = z.bells[i]; b.cd -= dt; b.hold = Math.max(0, b.hold - dt); if (b.hold <= 0) b.hits = 0;
      if (!S.seen.bell2 && hyp(p.x - B[0], p.y - B[1]) < 250) { S.seen.bell2 = 1; G.say('A drowned bell. Strike it three times, or ring it by hand. Its voice stops whatever hunts you.', 6); }
      for (const s of S.shots) if (s.by === 'you' && s.t > 0 && hyp(s.x - B[0], s.y - B[1]) < B[2] * 9.5 + 14) {
        s.t = 0; b.swing = Math.max(b.swing, .25); G.fx(s.x, s.y, '#e0c070', 4, 90); if (b.cd > 0) continue;
        b.hits++; b.hold = 2.5; G.snd(B[3], .25, 'sine', .04, B[3]); if (b.hits >= 3) ringBell(G, i);
      }
    });
    /* rings that travel */
    for (const w of z.waves) {
      const r0 = w.r, pd = hyp(p.x - w.x, p.y - w.y); w.r += w.v * dt;
      if (w.kind === 'song') { if (!w.hitP && pd <= w.r + 8 && pd > r0 - 8 && w.r < w.R + 8) { w.hitP = 1; G.hurt(w.dmg); if (G.mode !== 'play') return; } continue; }
      if (w.kind === 'good' && !w.hitP && pd < w.r) { w.hitP = 1; G.heal(Math.min(6, 1 + w.n)); }
      if (w.kind === 'bell') S.bolts = S.bolts.filter(b => { const d = hyp(b.x - w.x, b.y - w.y); if (d > w.r || d < r0 - 30) return true; G.fx(b.x, b.y, '#e0c070', 3, 60); return false; });
      for (const e of [...S.en]) {
        const d = hyp(e.x - w.x, e.y - w.y); if (e.gone || w.done.has(e) || d > w.r + e.r) continue; w.done.add(e); if (e.broken > 0) continue;
        if (w.kind === 'good') { if (e.k !== 'chorister' && e.k !== 'boss') { G.hurtEnemy(e, 9 + 3 * w.n); e.slow = S.t + 1.5; } continue; }
        if (e.k === 'chorister' && S.flags.hymn2) continue;
        if (e.k === 'boss') { if (/Bellringer/.test(e.b?.n || '')) { G.word(e.x, e.y - 90, 'he knows this one', '#e0c070'); continue; } e.stun = S.t + 1.4; e.atk = null; e.ch = 0; G.word(e.x, e.y - 90, 'the bell holds it', '#e0c070'); continue; }
        if (e.k === 'fontbearer') spill(G, e, 'spilled');
        e.sing = 0; e.stun = S.t + (e.el ? 2.2 : 1.9); const a = Math.atan2(e.y - w.y, e.x - w.x), k = 95 * (1 - .5 * d / w.R); e.x += Math.cos(a) * k; e.y += Math.sin(a) * k; G.push(e); e._x = e.x; e._y = e.y; e.hit = .12;
      }
      if (G.mode !== 'play') return;
    }
    z.waves = z.waves.filter(w => w.r < w.R);
    /* poured water rolls down its line, carries you along and leaves pools */
    for (const f of z.floods) {
      f.s += f.v * dt; const c = Math.cos(f.a), s = Math.sin(f.a), dx = p.x - f.x, dy = p.y - f.y, al = dx * c + dy * s, ac = Math.abs(-dx * s + dy * c);
      if (al > f.s - 75 && al < f.s + 14 && ac < f.w + 8 && !(p.dash > 0)) { if (!f.hit) { f.hit = 1; G.hurt(f.dmg); if (G.mode !== 'play') return; } p.x += c * 330 * dt; p.y += s * 330 * dt; G.push(p); }
      const n = Math.floor(f.s / 82); if (n > f.n && f.s < f.L) { f.n = n; z.pud.push({ x: f.x + c * f.s, y: f.y + s * f.s, r: 44, t: 6, T: 6 }); G.fx(f.x + c * f.s, f.y + s * f.s, '#6fd8d8', 5, 130); }
    }
    z.floods = z.floods.filter(f => f.s < f.L);
    /* the light under the water */
    if (!S.flags.lantern2 && !S.seen.lan2 && hyp(p.x - LANTERN[0], p.y - LANTERN[1]) < 230) { S.seen.lan2 = 1; G.say(z.lv > .2 ? 'A light is burning under the water. Perhaps when the tide goes out.' : 'A lantern lies in the empty pool, still lit.', 5); }
    /* what swims under the floor: once each high tide */
    if (z.lv > HIGH - .02 && !z.fishOn && !z.fish) { z.fishOn = 1; const a = Math.random() < .5 ? 0 : Math.PI; z.fish = { a, t: 0, x: clamp(p.x, 700, W - 700) - Math.cos(a) * 1050, y: clamp(p.y + (p.y > 1640 ? 190 : -190) + G.rnd(-60, 60), 260, H - 260) }; }
    if (z.lv < .3) z.fishOn = 0;
    if (z.fish) {
      const f = z.fish; f.t += dt; f.x += Math.cos(f.a) * 135 * dt; f.y += Math.sin(f.t * .5) * 14 * dt;
      if (!S.seen.fish2 && f.t > 3 && hyp(f.x - p.x, f.y - p.y) < 330) { S.seen.fish2 = 1; G.snd(48, 3.5, 'sine', .1, 62); G.say('Something passes under the floor. It is longer than the nave. It does not look up.', 6); }
      if (f.t > 16) z.fish = null;
    }
  }
  LTZ.mod('speed', (G, v) => G.S.zone === Zi && G.S.p.wet && G.S.flags.lantern2 !== 'left' && G.S.zs.lv !== undefined ? v * .74 : v);
  LTZ.mod('maxLight', (G, v) => G.S.flags.lantern2 === 'taken' ? v + 8 : v);
  LTZ.on('enter', (G, zone) => { if (zone !== Zi) G.S.p.wet = false; });

  function enter(G) {
    const S = G.S; S.p.wet = false;
    S.zs = { lv: LOW, tt: 14, f: 0, px: 0, py: 0, hymn: 0, bt: 3, pud: [], rip: [], waves: [], floods: [], fish: null, bells: BELLS.map(() => ({ cd: 0, hits: 0, hold: 0, swing: 0 })) };
    BELLS.forEach((b, i) => G.spot({ id: 'bell' + i, x: b[0], y: b[1], r: 92, h: b[2] + .3, label: 'ring the bell', mark: false, use: G => ringBell(G, i, true) }));
    G.spot({ id: 'wren2', x: STONE[0], y: STONE[1], r: 75, h: 1.7, label: 'read the stone', use(G) {
      const F = G.S.flags; if (!F.note2) { F.note2 = 1; F.wrenNotes = (F.wrenNotes || 0) + 1; }
      G.ask('Scratched in a stone, in small neat letters', '"Five bells, and I have rung four! The sexton left the hymn on his wall: the smallest voice first, then each one larger, the great one last. I had to stop before the end. The water was coming in, and I am a poor swimmer. If you read this, ring it through for me. I would love to know what they do. W."', [{ b: 'Go on', t: 'The letters are cut deep and even. Whoever wrote this was not in a hurry yet.' }]);
    } });
    if (!S.flags.lantern2) G.spot({ id: 'lan2', x: LANTERN[0], y: LANTERN[1], r: 80, h: 1.2, label: 'reach for the lantern', mark: false, use(G) {
      const S = G.S; if (S.zs.lv > .21 && !S.lamps.some(l => hyp(l.x - LANTERN[0], l.y - LANTERN[1]) < LAMPR)) return G.say('Three feet of black water. Your hand does not come near it. The tide has to be out.', 4);
      G.ask("A Lamplighter's lantern, still lit", 'The one who carried it is not here. The flame leans toward yours.', [
        { b: 'Take the flame', t: 'Your maximum light rises by 8, for good. The pool goes dark.', fn(G) { G.S.flags.lantern2 = 'taken'; G.unspot('lan2'); G.heal(60); G.fx(LANTERN[0], LANTERN[1], '#ffb04d', 40, 200); G.ring(LANTERN[0], LANTERN[1], 160, '#ffb04d'); G.snd(392, 1.2, 'sine', .08, 784); G.say('It is very light. It weighs about as much as a name.', 5); } },
        { b: 'Leave it burning', t: 'The water here will no longer slow you. Ysme leaves you 20 tears.', fn(G) { G.S.flags.lantern2 = 'left'; G.unspot('lan2'); G.drop(LANTERN[0], LANTERN[1], 1, 20); G.ring(LANTERN[0], LANTERN[1], 160, '#8fd0ff'); G.snd(330, 1.4, 'sine', .07, 495); G.say('The black water parts around your feet, as if it had been told about you.', 5); } },
        { b: 'Step back', t: '' }]);
    } });
  }

  /* ---------------------------------------------------------------- the painted floor */
  function ground(f, w, h, r) {
    f.fillStyle = '#2c3a3c'; f.fillRect(0, 0, w, h); const tone = ['#7b8a84', '#84928a', '#6f7f7c', '#8d9a8f', '#77857d'], cool = ['#5f7376', '#68797a', '#566a6e'];
    /* big flagstones, colder where the floor lies low */
    for (let y = 0, n = 0; y < h; y += 58, n++) for (let x = -(n % 2) * 46; x < w;) {
      const L = 62 + r() * 62, low = h01(x + L / 2, y + 29) < .45; f.fillStyle = low ? cool[r() * 3 | 0] : tone[r() * 5 | 0]; f.globalAlpha = .82 + r() * .18; f.beginPath(); f.roundRect(x + 2, y + 2, L - 4, 54, 5); f.fill(); f.globalAlpha = 1;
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
    runner(420, 1550, 3980, 1730); runner(2120, 330, 2280, 2780);
    /* the rose window, laid in the floor where the two meet, and a small one under every altar */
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
    rose(2200, 1710, 235); for (const a of ALT.slice(1)) rose(a[0], a[1], 112);
    /* graves of singers under the floor: pale slabs with a brass line of music */
    for (let i = 0; i < 46; i++) {
      const x = 160 + r() * (w - 320), y = 160 + r() * (h - 320); if (Math.abs(y - 1640) < 160 || Math.abs(x - 2200) < 150 || ALT.some(a => hyp(a[0] - x, a[1] - y) < 220)) continue;
      f.save(); f.translate(x, y); f.rotate((r() - .5) * .12 + (r() < .4 ? Math.PI / 2 : 0)); f.fillStyle = 'rgba(12,24,28,.5)'; f.fillRect(-39, -73, 78, 146); f.fillStyle = '#98a294'; f.fillRect(-35, -69, 70, 138); f.fillStyle = 'rgba(30,50,52,.25)'; f.fillRect(-27, -60, 54, 120);
      f.strokeStyle = 'rgba(190,150,70,.8)'; f.lineWidth = 2; for (let k = 0; k < 4; k++) { f.beginPath(); f.moveTo(-23, -46 + k * 8); f.lineTo(23, -46 + k * 8); f.stroke(); }
      f.fillStyle = 'rgba(200,160,80,.9)'; for (let k = 0; k < 5; k++) { f.beginPath(); f.arc(-18 + k * 9, -46 + r() * 24, 3, 0, TAU); f.fill(); } f.beginPath(); f.arc(0, 22, 14, 0, TAU); f.stroke(); f.restore();
    }
    /* silt and weed gather in the low places */
    const F = heights(), c = document.createElement('canvas'); c.width = NX; c.height = NY; const q = c.getContext('2d'), im = q.createImageData(NX, NY);
    for (let i = 0; i < NX * NY; i++) { const d = clamp((.62 - F[i]) / .5, 0, 1); im.data.set([16 + 20 * (1 - d), 40 + 14 * (1 - d), 44, 215 * d ** .8], i * 4); } q.putImageData(im, 0, 0); f.imageSmoothingEnabled = true; f.drawImage(c, -CELL / 2, -CELL / 2, w + CELL, h + CELL);
    for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * h, k = h01(x, y); if (k > .6 || k < .08) continue; const s = 18 + r() * 55; f.fillStyle = r() < .6 ? 'rgba(150,146,110,.13)' : 'rgba(50,80,50,.17)'; f.beginPath(); f.ellipse(x, y, s, s * (.25 + r() * .2), (r() - .5) * .9, 0, TAU); f.fill(); }
    /* lines of salt the tide has left: they show how far it comes */
    for (const [lv, col, lw] of [[HIGH - .01, 'rgba(214,226,205,.5)', 5], [HIGH - .05, 'rgba(200,215,195,.22)', 3], [.4, 'rgba(190,210,195,.16)', 3], [.23, 'rgba(180,205,195,.2)', 3]]) {
      f.strokeStyle = col; f.lineWidth = lw; f.lineCap = 'round'; f.beginPath(); const P = [[0, 0], [1, 0], [1, 1], [0, 1]];
      for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
        const k = j * NX + i, v = [F[k], F[k + 1], F[k + NX + 1], F[k + NX]], X = [];
        for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if ((a < lv) !== (b < lv)) { const t = (lv - a) / (b - a), A = P[e], B = P[(e + 1) % 4]; X.push([(i + A[0] + (B[0] - A[0]) * t) * CELL, (j + A[1] + (B[1] - A[1]) * t) * CELL]); } }
        for (let e = 0; e + 1 < X.length; e += 2) { f.moveTo(...X[e]); f.lineTo(...X[e + 1]); }
      } f.stroke();
    }
    f.strokeStyle = '#101c20'; f.lineWidth = 46; f.strokeRect(0, 0, w, h);
  }

  /* ---------------------------------------------------------------- pictures: water, bells, rings */
  let V = null, tx = null;
  function textures(T) {
    if (tx) return tx; const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return new T.CanvasTexture(c); };
    tx = {};
    tx.h = cv(NX, NY, x => { const im = x.createImageData(NX, NY), F = heights(); for (let i = 0; i < NX * NY; i++) im.data.set([F[i] * 255, 0, 0, 255], i * 4); x.putImageData(im, 0, 0); }); tx.h.generateMipmaps = false; tx.h.minFilter = T.LinearFilter; tx.h.flipY = false;
    tx.rose = cv(256, 256, x => { x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256); x.translate(128, 128); const g = ['#ff5a48', '#ffc45a', '#4fd0e8', '#e8f0d8', '#a070ff']; for (const [n, a, b, k] of [[12, 70, 120, 0], [12, 38, 66, 2], [6, 8, 34, 1]]) for (let i = 0; i < n; i++) { const m = i / n * TAU + (k === 2 ? TAU / 24 : 0), hw = Math.PI / n * .8; x.fillStyle = g[(k + (i % 2) * 2) % 5]; x.beginPath(); x.arc(0, 0, b, m - hw, m + hw); x.arc(0, 0, a, m + hw * .75, m - hw * .75, true); x.fill(); } });
    tx.ring = cv(512, 512, x => { for (let r = 150; r < 255; r++) { const q = (r - 150) / 105, a = r > 247 ? (255 - r) / 8 : q ** 5 + .42 * Math.max(0, Math.sin(q * 19)) * q * q; x.strokeStyle = `rgba(255,255,255,${Math.min(1, a)})`; x.lineWidth = 1.6; x.beginPath(); x.arc(256, 256, r, 0, TAU); x.stroke(); } });
    tx.rip = cv(128, 128, x => { for (const [r, a] of [[58, .5], [54, .9], [40, .35], [27, .2]]) { x.strokeStyle = `rgba(255,255,255,${a})`; x.lineWidth = 3; x.beginPath(); x.arc(64, 64, r, 0, TAU); x.stroke(); } });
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
    for (const k of ['rose', 'fish', 'flood', 'ring', 'rip']) tx[k].encoding = T.sRGBEncoding; return tx;
  }
  const VS = 'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  const FS = `varying vec3 vP;uniform sampler2D uH,uR;uniform float uT,uL;uniform vec4 uA[9];uniform vec3 uC[9];uniform vec3 uW[6];
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float sw(vec2 p){return ns(p*1.5+vec2(uT*.22,uT*.1))*.55+ns(p*3.1-vec2(uT*.3,-uT*.24))*.3+ns(p*6.5+vec2(-uT*.35,uT*.5))*.15;}
void main(){vec2 p=vP.xz;float h=texture2D(uH,(p+vec2(.5))/vec2(${(W / U + 1).toFixed(1)},${(H / U + 1).toFixed(1)})).r;float n0=ns(p*2.2)*.6+ns(p*6.)*.4;
 float d=uL-h+(n0-.5)*.045;for(int i=1;i<9;i++)if(uA[i].w>0.){float q=distance(p,uA[i].xz)-uA[i].w;d=min(d,q*.09+(n0-.5)*.03);}
 if(d<-.05)discard;
 float wet=smoothstep(-.05,-.005,d);if(d<0.){gl_FragColor=vec4(0.,.012,.016,.38*wet);return;}
 float e=.09,a=sw(p),bx=sw(p+vec2(e,0.))-a,bz=sw(p+vec2(0.,e))-a;float dep=smoothstep(0.,.3,d);vec3 n=normalize(vec3(-bx*1.5,1.,-bz*1.5));
 vec3 v=normalize(cameraPosition-vP);vec3 c=mix(vec3(.012,.05,.055),vec3(.002,.014,.022),dep);
 /* a cold sky that is not there, broken up by the ripples */
 float fr=pow(1.-max(dot(n,v),0.),3.);c+=vec3(.05,.15,.17)*fr*1.6+vec3(.02,.062,.066)*pow(1.-abs(2.*sw(p*.8+3.)-1.),9.)+vec3(.008,.024,.028)*smoothstep(.45,.8,a);
 /* the flames you carry and plant, mirrored in the water */
 for(int i=0;i<9;i++){if(uA[i].y<=0.)continue;vec3 L=uA[i].xyz-vP;float ld=length(L);L/=ld;vec3 hv=normalize(L+v);float s=max(dot(n,hv),0.);float at=1./(1.+ld*ld*.035);c+=uC[i]*(pow(s,190.)*2.2+pow(s,26.)*.17+.018)*at;}
 /* the rose window hangs in the water, though the wall it was in is gone */
 for(int i=0;i<6;i++){vec2 q=(p-uW[i].xy)/uW[i].z+vec2(bx,bz)*.32;if(abs(q.x)<1.&&abs(q.y)<1.)c+=pow(texture2D(uR,q*.5+.5).rgb,vec3(1.4))*(.02+.1*a*a)*smoothstep(1.,.75,length(q))*dep;}
 vec2 hw=vec2(1.)/vec2(111.,76.);float sl=length(vec2(texture2D(uH,(p+vec2(1.5,.5))/vec2(111.,76.)).r-h,texture2D(uH,(p+vec2(.5,1.5))/vec2(111.,76.)).r-h));float ds=min(d/max(sl,.05),d/.07);
 float edge=smoothstep(.16,.03,abs(ds-.1-(a-.5)*.12));c+=vec3(.2,.36,.34)*edge*.42;c+=vec3(.05,.1,.1)*smoothstep(.09,0.,abs(ds-.55-(a-.5)*.5))*.5;
 gl_FragColor=vec4(c,mix(.5,.86,dep));
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`;
  const ROSES = [[1560, 1310, 260], [2830, 2130, 280], [2930, 960, 260], [1300, 2230, 250], [3650, 1900, 230], [760, 900, 250]];
  function build(G3, group) {
    const T = G3.T, X = textures(T), col = c => new T.Color(c), add = (map, c, o) => new T.MeshBasicMaterial({ map, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending });
    if (!V) {
      const many = f => ({ value: Array.from({ length: 9 }, f) });
      V = { m: new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, uniforms: { uH: { value: X.h }, uR: { value: X.rose }, uT: { value: 0 }, uL: { value: LOW }, uA: many(() => new T.Vector4()), uC: many(() => new T.Vector3()), uW: { value: ROSES.map(r => new T.Vector3(r[0] / U, r[1] / U, r[2] / U)) } } }) };
      V.g = new T.PlaneGeometry(W / U, H / U); V.fishM = add(X.fish, '#9fe8e0', 0); V.C = { song: col('#57e0d2'), good: col('#ffd890'), bell: col('#ffcf70') };
      const decal = (m, y, o) => () => { const q = G3.flat(m(), y); q.renderOrder = o; return q; };
      V.wave = G3.pool(decal(() => add(X.ring, '#fff', 1), .2, 3)); V.rip = G3.pool(decal(() => add(X.rip, '#7fc8c8', .3), .19, 2));
      V.pud = G3.pool(decal(() => new T.MeshBasicMaterial({ map: G3.halo, color: '#0c4a52', transparent: true, depthWrite: false }), .05, 1));
      V.fl = G3.pool(() => { const o = new T.Mesh(new T.PlaneGeometry(1, 1), add(X.flood, '#bff4ee', .95)); o.rotation.order = 'YXZ'; o.rotation.x = -Math.PI / 2; o.renderOrder = 3; return o; });
    }
    const w = V.w = new T.Mesh(V.g, V.m); w.rotation.x = -Math.PI / 2; w.position.set(W / 2 / U, .1, H / 2 / U); w.renderOrder = -1; group.add(w);
    V.fish = new T.Mesh(new T.PlaneGeometry(21, 5.2), V.fishM); V.fish.rotation.order = 'YXZ'; V.fish.rotation.x = -Math.PI / 2; V.fish.position.y = .17; V.fish.renderOrder = 1; V.fish.visible = false; group.add(V.fish);
    V.b = BELLS.map(b => {
      const g = new T.Group(), fr = G3.prop('z2frame', b[2]), bl = G3.prop('z2bell', b[2] * .63), pv = new T.Group(); if (fr) g.add(fr); if (bl) { bl.position.y = -b[2] * .63; pv.add(bl); } pv.position.y = b[2] * .91; g.add(pv);
      const gl = G3.sprite('#ffc860', b[2] * 1.5, .3); gl.position.y = b[2] * .5; g.add(gl); g.position.set(b[0] / U, 0, b[1] / U); group.add(g); return { pv, gl, a: 0, v: 0 };
    });
    const st = G3.prop('z2stone', 1.25); if (st) { st.position.set(STONE[0] / U, 0, STONE[1] / U); st.rotation.y = -.25; group.add(st); } const sg = G3.sprite('#ffc070', 1.6, .3); sg.position.set(STONE[0] / U, .8, STONE[1] / U + .2); group.add(sg);
    for (const o of solids) if (o.m === 'z2rack') { const q = G3.sprite('#ffb45a', 2.1, .5); q.position.set(o.x / U, 1.25, o.y / U + .1); group.add(q); }
    V.lan = new T.Group(); const la = G3.prop('z2lantern', .95); if (la) { la.rotation.set(0, .4, .5); V.lan.add(la); } V.lg = G3.sprite('#ff9a3c', 4.2, .8); V.lg.position.y = .45; V.ld = G3.flat(add(G3.halo, '#ff8a2c', .5), .16); V.ld.scale.set(3, 3, 1); V.ld.renderOrder = 1; V.lan.add(V.lg, V.ld); V.lan.position.set(LANTERN[0] / U, 0, LANTERN[1] / U); group.add(V.lan);
  }
  const GC = [[1, .32, .16], [.3, .65, 1], [1, .78, .15]];
  function draw(G3, t, dt) {
    const S = G3.S, z = S.zs, u = V && V.m.uniforms, p = S.p; if (!u || !z || z.lv === undefined) return; u.uT.value = t % 1000; u.uL.value = z.lv; const wy = V.w.position.y = .03 + z.lv * .26;
    u.uA.value[0].set(p.x / U, 2.2, p.y / U, 0); u.uC.value[0].set(1.1, .78, .42).multiplyScalar(.5 + .5 * clamp(p.light / 100, 0, 1));
    for (let i = 1; i < 9; i++) { const l = S.lamps[i - 1], A = u.uA.value[i]; if (l) { A.set(l.x / U, 1.8, l.y / U, LAMPR / U); u.uC.value[i].set(...GC[l.g]); } else A.set(0, 0, 0, 0); }
    V.wave(z.waves, (m, w) => { const s = w.r / U; m.position.x = w.x / U; m.position.z = w.y / U; m.scale.set(s, s, 1); m.material.color.copy(V.C[w.kind]); m.material.opacity = clamp((w.R - w.r) / (w.R * .3), 0, 1) * (w.kind === 'song' ? 1 : .8); });
    V.rip(z.rip, (m, r) => { const s = .25 + (1 - r.t) * 1.1; m.position.set(r.x / U, wy + .015, r.y / U); m.scale.set(s, s, 1); m.material.opacity = r.t * .4; });
    V.pud(z.pud, (m, q) => { const s = q.r / U * 1.5 * Math.min(1, (q.T - q.t) * 5 + .3); m.position.set(q.x / U, .05, q.y / U); m.scale.set(s, s, 1); m.material.opacity = Math.min(.95, q.t * .7); });
    V.fl(z.floods, (m, f) => { const L = 105; m.position.set((f.x + Math.cos(f.a) * (f.s - L / 2)) / U, .32, (f.y + Math.sin(f.a) * (f.s - L / 2)) / U); m.rotation.y = -f.a; m.scale.set(L / U, f.w * 2.3 / U, 1); });
    const f = z.fish; V.fish.visible = !!f; if (f) { V.fish.position.set(f.x / U, wy + .01, f.y / U); V.fish.rotation.y = -f.a + Math.sin(f.t * .7) * .05; V.fishM.opacity = clamp(Math.min(f.t / 2, (16 - f.t) / 2), 0, 1) * .8 * clamp((z.lv - .35) * 5, 0, 1) * clamp((z.lv - h01(f.x, f.y)) * 6 + .35, .12, 1); }
    V.b.forEach((b, i) => {
      const q = z.bells[i]; if (q.swing > 0) { b.v += q.swing * 2.3; q.swing = 0; } b.v += (-b.a * 22 - b.v * .55) * dt; b.a = clamp(b.a + b.v * dt, -.42, .42); b.pv.rotation.z = b.a; b.pv.rotation.x = b.a * .25;
      b.gl.material = G3.haloMat('#ffc860', Math.round(clamp(q.cd > 0 ? .06 : .3 + .07 * Math.sin(t * 2 + i) + q.hits * .15, 0, .9) * 20) / 20);
    });
    const left = S.flags.lantern2; V.lan.visible = left !== 'taken'; V.lg.material = G3.haloMat(left === 'left' ? '#8fc8ff' : '#ff9a3c', z.lv > .2 ? .6 : .9); V.lg.scale.setScalar(3.6 + .4 * Math.sin(t * 2.3) + .2 * Math.sin(t * 7.1)); V.ld.position.y = wy + .02;
  }
  let mm = null;
  function map(c, k, ox, oy) {
    const z = LTZ.api.S.zs; if (z.lv === undefined) return;
    if (!mm) { mm = []; const F = heights(); for (let n = 0; n < 9; n++) { const cv = document.createElement('canvas'); cv.width = NX; cv.height = NY; const x = cv.getContext('2d'), im = x.createImageData(NX, NY), lv = LOW + (HIGH - LOW) * n / 8; for (let i = 0; i < NX * NY; i++) if (F[i] < lv) im.data.set([60, 150, 165, 90], i * 4); x.putImageData(im, 0, 0); mm.push(cv); } }
    c.drawImage(mm[Math.round((z.lv - LOW) / (HIGH - LOW) * 8)], ox, oy, W * k, H * k);
    BELLS.forEach((b, i) => { const s = 1.6 + i * .45, x = ox + b[0] * k, y = oy + b[1] * k; c.fillStyle = z.bells[i].cd > 0 ? 'rgba(224,192,112,.4)' : '#e0c070'; c.beginPath(); c.moveTo(x, y - s - 1); c.lineTo(x + s, y + s); c.lineTo(x - s, y + s); c.fill(); });
  }

  LTZ.extend(Zi, {
    models: ['chorister', 'font', 'bell', 'frame', 'pew', 'stall', 'pipes', 'pillar', 'rack', 'weed', 'silt', 'wall', 'lantern', 'stone'].map(m => 'z2/z2' + m),
    roster: { shade: [1, 38], moth: [1, 20], spit: [1, 18], husk: [1, 12], chorister: [1, 30] },
    elites: { 1: ['wick'], 2: ['knight'], 3: ['thief', 'fontbearer'], 4: ['wick', 'thief'], 5: ['knight', 'wick', 'fontbearer'], 6: ['thief', 'knight', 'fontbearer'], 7: ['wick'] },
    cols: { n: 0 }, solids, decor: [{ m: 'z2weed', n: 110, h: [.45, 1], keep: 90 }, { m: 'z2silt', n: 46, h: [.22, .42], keep: 100 }], wall: 'z2wall', wallLen: 4, wallH: 2.6, tiles: false,
    hemi: ['#7fb0c0', '#1c3038', .3], ground, enter, step, build, draw, map
  });
})();
