/* Zone 1, the Ash Cloister (index 0). The zone itself (bosses, gear, lairs, lore) lives in index.html; this file adds to it:
   shelves of urns, fallen saints, broken arches, ash drifts, urns that break, Urn-Crawlers, the Urn-Bearer, fire grates,
   three great censers, Sister Wren's first note, the last empty urn, and the Tallyman, who follows you through every zone. */
(() => {
  const TAU = Math.PI * 2, Q = {};                                  // Q = what this file remembers about the scene (rebuilt with it)
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const hash = (...a) => { let h = 7; for (const x of a) { h = Math.imul(h ^ ((x | 0) + 0x9e3779b9), 0x5bd1e995); h ^= h >>> 15; } return (h >>> 0) / 4294967296; };
  const api = () => LTZ.api;

  /* ---------------- the ruins: [model, x, y, turn, height] ---------------- */
  const PLACES = [
    /* the arrival circle: two broken gates and a saint */
    ['arch', 2200, 1770, 0, 4.4], ['arch', 1720, 1330, 1.45, 4.2], ['saint', 2690, 1500, -.35, 1.75],
    /* the urn walk, south-west of the center: a lane between shelves */
    ['niche', 1330, 1890, 0, 2.9], ['niche', 1530, 1900, .08, 2.7], ['niche', 1730, 1885, -.06, 2.9], ['niche', 1390, 2150, .1, 2.6], ['niche', 1610, 2160, -.05, 2.8], ['arch', 1130, 2030, 1.57, 4.2],
    /* the Abbot's urns, around his lair */
    ['niche', 420, 205, .25, 2.9], ['niche', 640, 200, -.15, 2.7], ['niche', 185, 420, 1.35, 2.8], ['niche', 180, 640, 1.65, 2.7], ['saint', 800, 770, .5, 1.7], ['arch', 870, 330, 1.2, 4.2],
    /* the kiln yard, south-east */
    ['arch', 3560, 2360, 1.2, 4.3], ['niche', 4190, 2280, -1.45, 2.8], ['niche', 4200, 2560, -1.6, 2.6], ['saint', 3700, 2810, .15, 1.75],
    /* saints' row, north-east */
    ['saint', 3010, 620, .2, 1.8], ['saint', 3060, 960, -.5, 1.7], ['arch', 2770, 780, 1.4, 4.4], ['niche', 3300, 290, .05, 2.8], ['niche', 3700, 250, -.1, 2.7], ['arch', 3900, 1060, .15, 4.2],
    /* odd corners */
    ['niche', 2620, 2700, -.05, 2.7], ['niche', 1830, 2720, .1, 2.8], ['arch', 620, 2250, .2, 4.3], ['saint', 300, 1960, 1.1, 1.7], ['niche', 1500, 240, .04, 2.8], ['saint', 1650, 760, .3, 1.75],
    ['arch', 3150, 1960, .9, 4.2], ['saint', 2560, 2130, 2.7, 1.7], ['niche', 1150, 1270, .3, 2.7], ['arch', 3330, 1400, 1.7, 4.1]];
  const CENSERS = [[1960, 2330], [1380, 1010], [3070, 1700]];
  const NAT = { niche: 2.84, saint: 1.8, arch: 4.98 };              // each model's own height
  const FEET = {                                                    // where each one is solid: [along x, r] in model units
    niche: [[-1.35, .5], [-.68, .52], [0, .52], [.68, .52], [1.35, .5]],
    saint: [[-1.7, .5], [-.9, .6], [0, .58], [.8, .56], [1.6, .62]],
    arch: [[-1.8, .56], [1.7, .56]]
  };
  const solids = [];
  for (const [m, x, y, ry, h] of PLACES) { const s = h / NAT[m] * 40; for (const [dx, r] of FEET[m]) solids.push({ x: x + Math.cos(ry) * dx * s, y: y - Math.sin(ry) * dx * s, r: r * s, hide: 1 }); }
  for (const [x, y] of CENSERS) solids.push({ x, y, r: 58, hide: 1 });

  /* grates with a fire asleep underneath */
  const VENTS = [[1890, 1010], [2510, 900], [2850, 1240], [2430, 1960], [2010, 2090], [1470, 2025], [1130, 1620], [760, 1330], [1190, 720], [560, 900], [3340, 860], [3660, 1330], [3420, 2050], [3650, 2590], [2860, 2420], [2240, 2560], [1440, 2520], [700, 2700], [340, 2380], [4080, 1420], [2960, 380], [1800, 470]];
  const NOTE = [2470, 1200], LAST = [1530, 1956];                    // Wren's stone, and the empty place on the shelf

  /* ---------------- urns: they stand against every wall, shelf and column ---------------- */
  function urns(G) {
    const r = seeded(4021), Z = G.ZONES[0], out = [], C = G.COLS, W = G.WW, H = G.WH;
    const ok = (x, y) => x > 50 && y > 60 && x < W - 50 && y < H - 50 && !C.some(c => Math.hypot(x - c.x, y - c.y) < c.r + 13) && !out.some(o => Math.hypot(x - o.x, y - o.y) < 25)
      && ![...Z.altars, ...Z.chests].some(a => Math.hypot(x - a[0], y - a[1]) < 115) && !VENTS.some(a => Math.hypot(x - a[0], y - a[1]) < 60) && Math.hypot(x - NOTE[0], y - NOTE[1]) > 60 && Math.hypot(x - 2200, y - 1500) > 230;
    const put = (x, y) => { if (ok(x, y)) out.push({ x, y, h: .72 + r() * .42, ry: r() * TAU }); };
    for (const [m, x, y, ry] of PLACES) if (m === 'niche') for (let i = 0; i < 9; i++) { const a = -95 + r() * 190, b = 34 + r() * 34; put(x + Math.cos(ry) * a + Math.sin(ry) * b, y - Math.sin(ry) * a + Math.cos(ry) * b); }
    for (const c of C) if (!c.hide && r() < .5) { const a0 = r() * TAU, n = 2 + r() * 3 | 0; for (let i = 0; i < n; i++) { const a = a0 + i * .62 + r() * .2, d = c.r + 17 + r() * 12; put(c.x + Math.cos(a) * d, c.y + Math.sin(a) * d); } }
    for (let i = 0; i < 26; i++) {                                   // rows of three along the outer walls
      const t = r(), side = r() * 4 | 0, flat = side < 2, x = flat ? 60 + t * (W - 180) : side === 2 ? 64 : W - 64, y = flat ? (side ? H - 66 : 76) : 80 + t * (H - 220);
      for (let k = 0; k < 3; k++) put(x + (flat ? k * 31 : r() * 8), y + (flat ? r() * 9 : k * 31));
    }
    return out;
  }
  const alive = (z, i) => !z.br[i];
  function smash(G, i) {                                            // break urn i. A listening one lets its crawler out
    const u = Q.urns[i], z = G.S.zs; if (!alive(z, i)) return; z.br[i] = 1; z.ver++;
    G.fx(u.x, u.y, '#b5613c', 9, 150); G.fx(u.x, u.y, '#a79fa6', 9, 80); G.snd(420, .09, 'square', .025, 170); G.snd(1300, .05, 'triangle', .02, 600);
    if (z.nest?.has(i)) return wake(G, i);
    if (Math.random() < .07) G.drop(u.x, u.y, Math.random() * 3 | 0, 1);
  }
  function wake(G, i) {
    const u = Q.urns[i], z = G.S.zs; z.nest.delete(i); if (alive(z, i)) { z.br[i] = 2; z.ver++; }
    const e = hatch(G, u.x, u.y); if (!e) return; e.roam = 1; e.agro = 1; e.home = { x: u.x, y: u.y };      // like the roaming dead, so it never holds up the dawn
    G.fx(u.x, u.y, '#a79fa6', 14, 110); G.ring(u.x, u.y, 46, '#ff9a4a'); G.snd(190, .3, 'sawtooth', .035, 420);
  }
  function hatch(G, x, y) { const e = G.spawn('urncrawler', { x, y }); if (!e) return null; e.x = x; e.y = y; e.born = .5; e.rise = .75; e.cd = 1.3; G.push(e); return e; }

  /* ---------------- enemies ---------------- */
  LTZ.kind('urncrawler', {
    name: 'Urn-Crawler', hp: 28, sp: 96, dmg: 0, r: 15, em: 5, model: 'z1crawler', h: 1.25, walk: 1.7, near: 14, base: 'shade',
    hint: 'Some of the urns are listening. The ones that tremble are not empty.',
    ai(G, e, dt, o) {                                               // unfolds, scuttles in bursts, then leaps in a straight line it shows first
      const p = G.S.p;
      if (e.rise > 0) { e.rise -= dt; e.born = Math.min(e.born, .5); o.sp = 0; return; }
      if (e.leap > 0) { e.leap -= dt; e.x += Math.cos(e.la) * 330 * dt; e.y += Math.sin(e.la) * 330 * dt; if (!e.bit && Math.hypot(p.x - e.x, p.y - e.y) < e.r + p.r + 3) { e.bit = 1; G.hurt(8 * (1 + G.lv() * .05)); } if (e.leap <= 0) e.rest = .7; o.sp = 0; return; }   // only the leap hurts, once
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

  /* ---------------- Sister Wren, the last urn, the censers ---------------- */
  function people(G) {
    const S = G.S;
    G.spot({
      id: 'wren1', x: NOTE[0], y: NOTE[1] + 14, r: 72, label: 'read the scratched stone', name: '', h: 1.8, use(G) {
        const F = G.S.flags, first = !F.note1; if (first) { F.note1 = 1; F.wrenNotes = (F.wrenNotes || 0) + 1; G.snd(660, .6, 'sine', .05, 990); }
        G.ask('Scratched into the stone', '"Hello, whoever wakes next! It is not so bad. Plant a lamp, stay near it, and hum something. I am going down to find where the light goes. I will leave you notes, so you will not be the only one talking. Sister Wren." Under it she has drawn a small bird.',
          [{ b: first ? 'Touch the bird' : 'Go on', t: first ? 'The scratches are still sharp. She was not here long ago.' : 'You know it by heart now.', fn(G) { if (first) { G.heal(15); G.fx(NOTE[0], NOTE[1], '#ffd28a', 18, 110); } } }]);
      }
    });
    if (!S.flags.lastUrn) G.spot({
      id: 'lastUrn', x: LAST[0], y: LAST[1], r: 62, label: 'look at the empty place', name: '', h: 2, mark: false, use(G) {
        const S = G.S, n = S.wake || 1;
        G.ask('An empty place on the shelf', 'Every urn here has a number cut into it. They run in order, and they stop just before yours. The place after it is swept clean, and someone has already cut the number ' + (n + 1) + ' behind it.',
          [{ b: 'Leave a little light for them', t: 'It costs 10 light.', off: S.p.light < 25, fn(G) { G.S.p.light -= 10; G.S.flags.lastUrn = 1; G.unspot('lastUrn'); G.drop(LAST[0], LAST[1], 1, 5); G.fx(LAST[0], LAST[1], '#a9e2ff', 26, 120); G.say('For a moment every urn in the row is warm.', 5); G.snd(523, 1, 'sine', .06, 784); } },
          { b: 'Step back', t: 'Not yet.' }]);
      }
    });
    CENSERS.forEach(([x, y], i) => G.spot({
      id: 'censer' + i, x, y, r: 118, label: 'swing the censer', name: '', h: 3.6, mark: false, use(G) {
        const S = G.S, c = S.zs.cen[i];
        if (S.night < 2) return G.say('A great censer. It is cold, and too heavy to move for nothing.', 4);
        if (c.t > 0) return; if (c.cd > 0) return G.say('The coals need ' + Math.ceil(c.cd) + ' more seconds.', 2);
        if (S.p.light < 20) return G.say('It wants 8 light to wake the coals, and you have too little.', 3);
        S.p.light -= 8; c.t = 9; c.cd = 38; c.k = 0; G.ring(x, y, 230, '#ffb04d'); G.fx(x, y, '#ffb04d', 40, 260); G.snd(98, 1.6, 'sine', .11, 74); G.snd(196, 1.2, 'sine', .05, 147); G.buzz(300, .6, .4);
        if (!S.seen.censer) { S.seen.censer = 1; G.say('The censer swings. While it burns, its smoke slows and scorches the dead around it.', 6); }
      }
    }));
  }

  LTZ.extend(0, {
    models: ['z1/z1urn', 'z1/z1shards', 'z1/z1niche', 'z1/z1saint', 'z1/z1arch', 'z1/z1drift', 'z1/z1vent', 'z1/z1censer', 'z1/z1bowl', 'z1/z1note', 'z1/z1crawler', 'z1/z1bearer'],
    kinds: ['urncrawler', 'urnbearer'],
    elites: { 3: ['wick'], 4: ['knight'], 5: ['thief', 'urnbearer'], 6: ['wick', 'knight'], 7: ['thief'] },
    solids,
    decor: [{ m: 'z1drift', n: 34, h: [.28, .6], keep: 150 }, { m: 'z1shards', n: 26, h: [.22, .34], keep: 90 }],
    enter(G) { const z = G.S.zs; z.br = {}; z.ver = 1; z.fly = []; z.cen = CENSERS.map(() => ({ t: 0, cd: 0, k: 0 })); z.vent = VENTS.map((v, i) => ({ t: 2 + (i * 2.7) % 6, on: 0 })); people(G); },
    night(G, n) {                                                   // a few walk in from the dark; the first zone's own mix stays as it was
      const q = G.S.queue; if (n >= 4) for (let i = 0; i < (n >= 6 ? 2 : 1); i++) q.push({ k: 'urncrawler', t: 9 + i * 8 + Math.random() * 6 }); q.sort((a, b) => a.t - b.t);
    },
    step(G, dt) {
      const S = G.S, z = S.zs, p = S.p, n = S.night, L = Q.urns; if (!z.cen) return;
      if (L) {
        const open = n > 2 || (n === 2 && S.phase === 'night');       // nothing hides in the urns before the second night
        if (open && z.nk !== n) {                                    // each night, new ones listen
          z.nk = n; z.nest = new Set(); const want = [0, 0, 7, 10, 13, 15, 17, 17][Math.min(7, n)];
          for (let i = 0; i < 600 && z.nest.size < want; i++) { const k = Math.random() * L.length | 0, u = L[k]; if (alive(z, k) && Math.hypot(u.x - p.x, u.y - p.y) > 260 && ![...z.nest].some(j => Math.hypot(L[j].x - u.x, L[j].y - u.y) < 170)) z.nest.add(k); }
        }
        const mine = S.shots.filter(s => s.by === 'you' && s.t > 0);
        for (let i = 0; i < L.length; i++) {
          const u = L[i], dx = p.x - u.x, dy = p.y - u.y; if (dx > 700 || dx < -700 || dy > 600 || dy < -600 || !alive(z, i)) continue; const d = Math.hypot(dx, dy);
          if (d < 92 && z.nest?.has(i)) { wake(G, i); continue; }
          if (d < 27) { if (p.dash > 0) { smash(G, i); continue; } if (d > 0) { p.x = u.x + dx / d * 27; p.y = u.y + dy / d * 27; } }
          for (const s of mine) if (Math.abs(s.x - u.x) < 15 && Math.abs(s.y - u.y) < 15) { smash(G, i); break; }
        }
      }
      for (const f of z.fly) f.t += dt; if (z.fly.length && z.fly[0].t >= z.fly[0].T) z.fly.shift();
      /* the grates: they glow, then breathe out. From the third night they burn whoever stands on them, the dead too */
      VENTS.forEach(([x, y], i) => {
        const v = z.vent[i]; if (Math.abs(x - p.x) > 560 || Math.abs(y - p.y) > 460) return; v.t -= dt; v.on = Math.max(0, v.on - dt * .8);
        if (v.t > 0) return; v.t = 7 + (i * 1.3) % 3;
        if (n < 3 || S.phase !== 'night') { v.on = .5; for (let k = 0; k < 5; k++) G.fx(x + G.rnd(-20, 20), y + G.rnd(-20, 20), '#8d868f', 1, 30); return; }
        v.on = 1.6; if (!S.seen.vent) { S.seen.vent = 1; G.say('The floor grates breathe fire now. It burns the dead as well as you.', 5); }
        G.area({ x, y, r: 62, t: 1.3, dmg: 9, en: 20, c: '#ff7a32', then: G => { G.fx(x, y, '#ffb04d', 22, 240); G.fx(x, y, '#8d868f', 10, 90); v.on = 1.8; } });
      });
      z.cen.forEach((c, i) => {
        c.cd = Math.max(0, c.cd - dt); if (c.t <= 0) return; c.t -= dt; const [x, y] = CENSERS[i]; c.k -= dt; const hit = c.k <= 0; if (hit) c.k = .6;
        for (const e of [...S.en]) if (!e.gone && Math.hypot(e.x - x, e.y - y) < 230 + e.r) { e.slow = S.t + .3; if (hit && !e.broken) { G.hurtEnemy(e, 5 + G.lv() * .5); G.fx(e.x, e.y, '#ffb04d', 2, 60); } }
      });
    },
    build(G3, group) {
      const { T, U } = G3, G = api(), M = window.MODELS || {}; Q.urns = Q.im = Q.sh = null; if (!G || !M.z1urn || !M.z1bowl) return;
      const add = () => new T.MeshBasicMaterial({ map: G3.halo, color: '#ff6a1f', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
      for (const m of ['niche', 'saint', 'arch']) if (M['z1' + m]) group.add(G3.inst('z1' + m, PLACES.filter(p => p[0] === m).map(([, x, y, ry, h]) => ({ x, y, ry, h })), true));
      const L = Q.urns = urns(G); Q.im = G3.inst('z1urn', L, false); Q.sh = G3.inst('z1shards', L.map(u => ({ ...u, h: u.h * .42 })), false); group.add(Q.im, Q.sh);
      Q.m0 = Q.im.instanceMatrix.array.slice(); Q.s0 = Q.sh.instanceMatrix.array.slice(); Q.ver = -1; Q.mt = new T.Matrix4(); Q.rt = new T.Matrix4();
      group.add(G3.inst('z1vent', VENTS.map(([x, y], i) => ({ x, y, h: .3, ry: i * 1.7 })), false), G3.inst('z1censer', CENSERS.map(([x, y], i) => ({ x, y, h: 3.75, ry: i * .7 })), true));
      Q.vg = VENTS.map(([x, y]) => { const f = G3.flat(add(), .32); f.position.x = x / U; f.position.z = y / U; group.add(f); return f; });
      Q.bowls = CENSERS.map(([x, y]) => {
        const g = new T.Group(), b = G3.prop('z1bowl', 2.05), s = G3.sprite('#ff9a3a', 2.2, .45), r = G3.flat(add(), .05); b.position.y = -2.05; s.position.y = -1.4; g.add(b, s); g.position.set(x / U, 2.86, y / U);
        r.position.x = x / U; r.position.z = y / U; r.scale.set(230 / U * 1.25, 230 / U * 1.25, 1); group.add(g, r); return { g, s, r, a: 0 };
      });
      Q.puff = Q.puff || G3.pool(() => new T.Sprite(new T.SpriteMaterial({ map: G3.halo, color: '#b9a7a0', transparent: true, opacity: .2, depthWrite: false })));
      Q.fly = Q.fly || G3.pool(() => G3.prop('z1urn', .85));
      const nt = G3.prop('z1note', 1.5); if (nt) { nt.position.set(NOTE[0] / U, 0, NOTE[1] / U); nt.rotation.y = -.2; const s = G3.sprite('#ffb85c', 1.3, .5); s.position.set(-.45, .42, .42); nt.add(s); group.add(nt); }
    },
    draw(G3, t, dt) {
      const S = G3.S, z = S.zs, U = G3.U; if (!Q.im || !z.cen) return;
      if (Q.ver !== z.ver || Q.of !== z) {                           // hide the broken, show their shards
        Q.ver = z.ver; Q.of = z; const a = Q.im.instanceMatrix.array, b = Q.sh.instanceMatrix.array; a.set(Q.m0); b.set(Q.s0);
        for (let i = 0; i < Q.urns.length; i++) { const k = z.br[i]; if (k) a.fill(0, i * 16, i * 16 + 15); if (k !== 1) b.fill(0, i * 16, i * 16 + 15); }
        Q.im.instanceMatrix.needsUpdate = Q.sh.instanceMatrix.needsUpdate = true;
      }
      if (z.nest) {                                                 // the tell: a listening urn shivers now and then
        let ch = 0;
        for (const i of z.nest) { const u = Q.urns[i]; if (Math.abs(u.x - S.p.x) > 520 || Math.abs(u.y - S.p.y) > 420) continue; Q.mt.fromArray(Q.m0, i * 16).multiply(Q.rt.makeRotationZ(Math.sin(t * 1.7 + i) > .15 ? Math.sin(t * 46 + i) * .09 : 0)); Q.im.setMatrixAt(i, Q.mt); ch = 1; }
        if (ch) Q.im.instanceMatrix.needsUpdate = true;
      }
      Q.vg.forEach((f, i) => { const on = Math.min(1, z.vent[i].on), s = 1 + on * .7; f.material.opacity = .16 + .05 * Math.sin(t * 2 + i) + on * .75; f.scale.set(s, s, 1); });
      const puffs = [];
      Q.bowls.forEach((b, i) => {
        const c = z.cen[i], on = c.t > 0 ? Math.min(1, c.t) : 0, a = b.a += (on - b.a) * Math.min(1, dt * 3);
        b.g.rotation.x = Math.cos(t * 2.3) * .5 * a + Math.sin(t * .8 + i) * .02; b.g.rotation.z = Math.sin(t * 2.3) * .5 * a; b.s.scale.setScalar(2 + a * 2.5); b.r.material.opacity = a * (.3 + .05 * Math.sin(t * 5));
        if (a > .05) for (let k = 0; k < 12; k++) { const q = (t * .22 + k / 12) % 1, an = k * 2.4 + t * .7; puffs.push({ x: CENSERS[i][0] / U + Math.cos(an) * q * 5.4, z: CENSERS[i][1] / U + Math.sin(an) * q * 5.4, y: .5 + q * .8, s: 1.8 + q * 3.2, o: a * .5 * Math.sin(q * Math.PI) }); }
      });
      z.vent.forEach((v, i) => { if (v.on > .1 && Math.abs(VENTS[i][0] - S.p.x) < 600) for (let k = 0; k < 3; k++) { const q = (t * .6 + k / 3) % 1; puffs.push({ x: VENTS[i][0] / U + Math.sin(k * 4 + t) * .2, z: VENTS[i][1] / U, y: .3 + q * 1.8, s: .7 + q * 1.3, o: Math.min(.3, v.on * .3) * Math.sin(q * Math.PI) }); } });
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
      if (x < 120 || y < 130 || x > G.WW - 120 || y > G.WH - 120 || G.COLS.some(c => off([c.x, c.y], c.r + 62)) || Z.chests.some(c => off(c, 130)) || Z.altars.some(c => off(c, 150)) || Z.lairs.some(l => off(l.at, 380)) || S.spots.some(s => off([s.x, s.y], 130)) || S.lamps.some(l => off([l.x, l.y], 70))) continue;
      const ns = a[1] < G.WH * .33 ? 'north' : a[1] > G.WH * .66 ? 'south' : '', ew = a[0] < G.WW * .33 ? 'west' : a[0] > G.WW * .66 ? 'east' : '';
      Object.assign(ty, { on: 1, x: Math.round(x), y: Math.round(y), new: 1, dir: ns + ew || 'center' }); F.tyMet = 1; return;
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
    if (y.new && S.msgT <= 0) { delete y.new; G.say('Near the ' + y.dir + ' altar, a pen is scratching.', 6); }
    if (!y.done && !S.spots.some(s => s.id === 'tally')) G.spot({ id: 'tally', x: y.x, y: y.y + 30, r: 95, label: 'read his ledger', name: 'The Tallyman', h: 3.1, use: ledger });
    const dx = S.p.x - y.x, dy = S.p.y - y.y - 8, d = Math.hypot(dx, dy); if (d < 52 && d > 0) { S.p.x = y.x + dx / d * 52; S.p.y = y.y + 8 + dy / d * 52; }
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
