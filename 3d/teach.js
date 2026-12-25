/* Teaching by doing. A first run opens with a short practice at the first altar: one prompt at a time, gone as soon as you have done it.
   Nothing can end your run and the night waits while it lasts. After that, each new thing gets one short prompt the first time it matters.
   What you have learned is kept on this device ('lt-taught'), so nobody is taught twice.
   TEACH(h): h = {pb() button names, flat(x,y,h) world to screen, dawn() rest until dawn, busy() whether the altar button means something else here} */
window.TEACH = h => {
  let G = LTZ.api; const KEY = 'lt-taught', hyp = Math.hypot;
  let K = { basics: 0, tips: {} }; try { K = Object.assign(K, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(K)); } catch (e) { } };
  const by = (key, pad, touch) => G.dev === 'pad' ? pad(h.pb()) : G.dev === 'touch' ? touch : key;   // words for what you are holding

  /* the prompt */
  const css = document.createElement('style'); css.textContent = `
#teach{position:absolute;left:50%;bottom:142px;transform:translateX(-50%);width:max-content;max-width:min(560px,calc(100vw - 32px));background:rgba(28,14,24,.92);border:1px solid #b98a4a;border-radius:10px;padding:9px 16px;text-align:center;font-size:19px;line-height:1.3;box-shadow:0 6px 26px #000a;pointer-events:none}
#teach b{color:#ffd28a}#teach kbd{font-size:16px;margin:0 1px;color:#fff0c9;border-color:#b98a4a}
#teach.new{animation:teachIn .35s}#teach.ok{border-color:#9fe0a8;color:#d9ffd9}@keyframes teachIn{from{opacity:0;transform:translate(-50%,14px)}}
#teach i{display:block;font-style:normal;font-size:14px;color:var(--dim)}#hud #teach button{pointer-events:auto;font-size:15px;min-height:44px;padding:4px 14px;margin:6px 3px 0}@media(pointer:fine){#hud #teach button[data-a=skip]{min-height:26px;padding:1px 10px;font-size:13px;opacity:.75}}
#teachDots{display:flex;gap:6px;justify-content:center;margin-bottom:4px}#teachDots u{width:22px;height:4px;border-radius:2px;background:#5a3a44}#teachDots u.d{background:#ffd28a}
@media(prefers-reduced-motion:reduce){#teach.new{animation:none}}
@media(pointer:coarse){#teach{bottom:auto;top:200px;left:140px;right:16px;transform:none;width:auto;max-width:none;font-size:16px;padding:7px 11px}#teachDots{display:none}#teach.new{animation:none}}
@media(pointer:coarse) and (max-height:480px){#teach{top:auto;bottom:80px;left:150px;right:190px;font-size:15px}}`;
  document.head.append(css);
  const el = document.createElement('div'); el.id = 'teach'; el.hidden = true; el.setAttribute('role', 'status'); document.getElementById('hud').append(el);
  let shown = '', okT = 0;
  const kb = s => `<kbd>${s}</kbd>`;
  function show(html, o = {}) {
    const dots = o.dots == null ? '' : `<div id="teachDots">${STEPS.map((s, i) => `<u class="${i < o.dots ? 'd' : ''}"></u>`).join('')}</div>`;
    const all = dots + html + (o.btn ? `<div><button data-a="${o.act}">${o.btn}</button></div>` : '');
    if (all === shown) return; const fresh = html !== show.last; show.last = html; shown = all; el.innerHTML = all; el.hidden = !html; document.body.classList.toggle('teach', !!html); el.classList.remove('new', 'ok'); if (fresh && html) { void el.offsetWidth; el.classList.add('new'); }
  }
  const hide = () => { if (shown) { shown = ''; show.last = ''; el.hidden = true; document.body.classList.remove('teach'); el.innerHTML = ''; } };
  el.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); if (b.dataset.a === 'skip') skip(); else if (b.dataset.a === 'dawn') h.dawn(); });

  /* ---------------- the practice ---------------- */
  let T = null;                                  // the practice under way: {i step, t seconds in it, foes, ...}
  const alive = e => e && !e.gone && G.S.en.includes(e), mine = () => T.foes.filter(alive);
  function place(a0, d) {                        // an open, reachable place near you
    const p = G.S.p; for (let i = 0; i < 16; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .4, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (G.clear(x, y) >= 34 && G.sees(p, { x, y }, 14) && G.M.canReach(x, y) && !G.COLS.some(c => hyp(c.x - x, c.y - y) < c.r + 30)) return [x, y]; }
    return G.snap(p.x + Math.cos(a0) * d, p.y + Math.sin(a0) * d, 16);
  }
  const tall = () => innerWidth < 640 && innerHeight > innerWidth;   // phone held upright: the prompt fills the top, so they come from below
  function foe(a, d) { if (tall()) { a = -a + .35; d = Math.min(d, 210); } const [x, y] = place(a, d), e = G.spawn('shade', { x, y }); if (!e) return; Object.assign(e, { x, y, roam: 1, agro: 1, home: { x, y }, les: 1 }); T.foes.push(e); G.fx(x, y, '#8d868f', 14, 80); return e; }
  const tame = e => { if (!e.hurtOnce && e.hp < e.max) e.hurtOnce = 1; if (!e.hurtOnce && G.D(e, G.S.p) < 120) e.stun = G.S.t + .2; };   // it does not strike until you have

  const STEPS = [
    { id: 'move', text: () => by(`${kb('W')} ${kb('A')} ${kb('S')} ${kb('D')} to walk`, () => 'Walk with the <b>left stick</b>', '<b>Drag</b> on the ground to walk'),
      start() { T.d = 0; T.x = G.S.p.x; T.y = G.S.p.y; }, step() { const p = G.S.p, d = hyp(p.x - T.x, p.y - T.y); if (d < 60) T.d += d; T.x = p.x; T.y = p.y; return T.d > 170; } },
    { id: 'fight', text: () => by('Hold the <b>left mouse button</b> to attack', b => `Hold ${kb(b.rt)} to attack`, 'Hold <b>Attack</b>') + '<i>Your shots find the enemy by themselves.</i>', at: () => mine()[0],
      start() { foe(-Math.PI / 2, 230); }, step() { const e = mine()[0]; if (!e) { foe(-Math.PI / 2, 230); return; } tame(e); return e.broken > 0; } },
    { id: 'kindle', at: () => mine().find(e => e.broken > 0) || mine()[0],
      text() { const e = mine().find(q => q.broken > 0); if (!e) return STEPS[1].text(); const n = 'Vael burns. Ysme heals. Korr shields. Any will do.'; return (G.D(e, G.S.p) > 255 || !G.sees(G.S.p, e, 6) ? 'It is beaten. <b>Walk up to it</b>' : by(`It is beaten. Press ${kb(1)} ${kb(2)} or ${kb(3)} to put your flame inside it`, b => `It is beaten. Press ${kb(b.b)} ${kb(b.x)} or ${kb(b.y)} to put your flame inside it`, 'It is beaten. <b>Tap a flame</b> below to put it inside')) + `<i>${n}</i>`; },
      step() { if (T.kindled) return true; const L = mine(); if (!L.length) foe(-Math.PI / 2, 230); for (const e of L) { tame(e); if (e.broken > 0) { e.broken = Math.max(e.broken, 3.6); e.safe = .3; } } } },
    { id: 'dash', text: () => by(`Your Wick fights for you now. Press ${kb('Space')} to dash`, b => `Your Wick fights for you now. Press ${kb(b.a)} to dash`, 'Your Wick fights for you now. Tap <b>Dash</b>') + '<i>Nothing can touch you while you dash.</i>',
      start() { T.dashed = 0; const a = -Math.PI / 2; foe(a - .5, 300); foe(a + .5, 300); }, step() { return T.dashed; } },
    { id: 'snuff', at: () => G.S.lamps[0], text: () => by(`It melts as it fights. Hold ${kb('E')} to snuff it in a great burst`, b => `It melts as it fights. Hold ${kb(b.lt)} to snuff it in a great burst`, 'It melts as it fights. Hold <b>Snuff</b> for a great burst') + '<i>Or let it burn all the way down, and it goes free.</i>',
      start() { T.ended = 0; }, step() { if (mine().length < 1 && !T.more && T.t > 3) { T.more = 1; foe(-Math.PI / 2, 280); } return T.ended || !G.S.lamps.length || T.t > 45; } },
    { id: 'rest', at: () => { const a = G.ZONES[0].altars[0]; return { x: a[0], y: a[1], alt: 1 }; },
      text() { if (T.foes.some(e => alive(e) && !(e.broken > 0) && G.D(e, G.S.p) < 420)) return 'Finish off the last of them'; return by(`Your light is your life, and the dark eats it. Press ${kb('F')} at the altar to rest`, b => `Your light is your life, and the dark eats it. Press ${kb(b.lb)} at the altar to rest`, 'The dark eats your light. Go to the altar and tap <b>Rest</b> to refill it') + (tall() ? '' : '<i>Altars refill it. If you fall, you wake there.</i>'); },
      start() { T.rested = 0; }, step() { return T.rested; } }];

  function go(i) { T.i = i; T.t = 0; STEPS[i].start?.(); }
  function begin() { G = LTZ.api;                             // called when a run starts, or a run saved in the middle of practice is loaded
    const S = G.S; S.seen.les = 1; tip = null; gap = 0; T = null; hide();   // this practice stands in for the zone's own first lesson
    if (K.basics || S.visit || S.zone || S.night > 1 || S.phase !== 'calm') { S.seen.kindle = 1; return; }
    S.seen.kindle = 1; S.seen.warm = 1; T = { i: 0, t: 0, foes: [], wait: G.dev === 'touch' ? 2.9 : 2.2 }; go(0);
  }
  function end(done) { K.basics = 1; keep(); const S = G.S; if (!T) return; for (const e of T.foes) if (alive(e)) { e.gone = true; G.fx(e.x, e.y, '#8d868f', 14, 90); } T = null; hide(); S.seen.warm = 0; if (S.phase === 'calm') S.dusk = Math.max(S.dusk, 60); tips('ready'); }
  const skip = () => { if (T) end(0); };

  /* ---------------- one prompt for each new thing, the first time it matters ---------------- */
  let tip = null, gap = 0; const TIPS = {
    ready: { s: 9, text: () => 'Night falls soon. Explore, or rest at the altar to bring it now.', done: () => G.S.phase === 'night' },
    elite: { s: 9, on: S => S.en.some(e => !e.gone && (e.el || e.k === 'boss') && (!e.roam || e.agro) && G.D(e, S.p) < 480), text: () => 'Bosses and elites never give up. Fight them to the end, and only then will they kneel.' },
    low: { s: 8, on: S => S.p.light < G.maxL() * .5, text: () => 'Your light is low. Gather the <b>embers</b> beaten enemies leave, or fight beside a Wick of Ysme.', done: S => S.p.light > G.maxL() * .7 },
    feed: { s: 10, at: () => G.S.lamps.filter(l => l.fav < 60).sort((a, b) => G.D(a, G.S.p) - G.D(b, G.S.p))[0], on: S => S.lamps.some(l => l.fav < 45 && G.D(l, S.p) < 200) && S.p.light > 45 && !h.busy(), text: () => by(`Your Wick is nearly gone. Press ${kb('F')} beside it to give it some of your light`, b => `Your Wick is nearly gone. Press ${kb(b.lb)} beside it to give it some of your light`, 'Your Wick is nearly gone. Tap <b>Give light</b> beside it'), done: S => did.tithe || h.busy() || !S.lamps.length },
    flare: { s: 14, on: S => S.flare >= 100 && S.en.some(e => !e.roam || e.agro), text: () => by(`Your flare is full. Press ${kb('Q')} when they crowd you`, () => 'Your flare is full. Press <b>up on the D-pad</b> when they crowd you', 'Your flare is full. Tap <b>Flare</b> when they crowd you'), done: S => S.flare < 100 },
    pay: { s: 9, on: S => S.cur[0] + S.cur[1] + S.cur[2] >= 5, text: () => 'Kills leave <b style="color:#ff7a86">blood</b>, mercy leaves <b style="color:#fff">tears</b>, fighting up close earns <b style="color:#f0c040">daring</b>. Spend them at altars.' },
    mercy: { s: 8, on: S => S.night > 1 && S.en.some(e => e.broken > 0 && e.broken < 2.9 && !e.gone && G.D(e, S.p) < 420), text: () => 'You can let a beaten enemy run. That is mercy, and Ysme pays for it.' },
    map: { s: 10, on: S => S.phase === 'calm' && S.night > 1, text: () => by(`${kb('M')} opens the map. Chests and sleeping bosses are out there`, () => '' + `${kb(h.pb().mp)}` + ' opens the map. Chests and sleeping bosses are out there', 'Tap the small map to open it. Chests and sleeping bosses are out there') } };
  const did = {};
  const tips = id => { tip = { id, t: TIPS[id].s }; did.tithe = 0; if (id !== 'ready') { K.tips[id] = 1; keep(); } };
  function clearNight(S) { return S.phase === 'night' && S.clear && !S.en.some(e => !e.roam); }

  LTZ.on('step', (g, dt) => {
    G = LTZ.api; const S = G.S; if (!S || !dt) return;
    if (okT > 0 && (okT -= dt) > 0) return;
    if (T) {
      S.dusk = Math.max(S.dusk, 100); S.p.light = Math.max(S.p.light, G.maxL() * .5); T.t += dt; if ((T.wait -= dt) > 0) return;
      if (STEPS[T.i].step(dt)) { okT = .55; el.classList.add('ok'); G.snd(660, .22, 'sine', .05, 990); if (T.i + 1 < STEPS.length) go(T.i + 1); else end(1); return; }
      show(STEPS[T.i].text(), { dots: T.i, btn: G.dev !== 'mouse' ? '' : 'Skip practice', act: 'skip' }); return;
    }
    if (clearNight(S)) { tip = null; show(by(`The night is clear. Rest at an altar, or press ${kb('R')} to rest here until dawn`, () => 'The night is clear. Rest at an altar, or press <b>down on the D-pad</b> to rest here until dawn', 'The night is clear. Rest at an altar, or'), G.dev === 'touch' ? { btn: 'Rest here until dawn', act: 'dawn' } : {}); return; }
    if (tip) { const d = TIPS[tip.id]; if ((tip.t -= dt) <= 0 || d.done?.(S)) { tip = null; gap = 4; hide(); } else show(d.text()); return; }
    hide(); if ((gap -= dt) > 0) return; gap = .3;
    for (const id in TIPS) if (TIPS[id].on && !K.tips[id] && TIPS[id].on(S)) { tips(id); break; }
  });
  LTZ.on('kindle', () => { if (T) T.kindled = 1; }); LTZ.on('dash', () => { if (T) T.dashed = 1; }); LTZ.on('wickEnd', () => { if (T) T.ended = 1; });

  return {
    begin, skip, get on() { return !!T; }, get step() { return T ? STEPS[T.i].id : ''; }, get taught() { return K; },
    did(w) { did[w] = 1; if (w === 'altar' && T && STEPS[T.i].id === 'rest') { T.rested = 1; } },
    quiet(s) { tip = null; gap = s; hide(); },
    again() { K = { basics: 0, tips: {} }; keep(); },
    safe() { if (!T) return false; const p = G.S.p; p.light = G.maxL() * .5; p.inv = Math.max(p.inv, 1.5); return true; },
    /* a soft arrow over what the prompt is about; at the edge of the screen when it is out of sight */
    over(X, at, W, H, t, calm) {
      if (G?.mode !== 'play') return; const st = T ? T.wait > 0 ? null : STEPS[T.i] : tip && TIPS[tip.k ?? tip.id ?? tip], q = st?.at?.(); if (!q) return; const c = at(q.x, q.y, q.alt ? 2.9 : 2.5), m = 46, off = c.x < m || c.x > W - m || c.y < m + 20 || c.y > H - 150, b = calm ? 0 : Math.sin(t * 5) * 5; let x = c.x, y = c.y - 14 + b, a = Math.PI / 2;
      if (st.id === 'kindle' && !off) return;                     // the three flames are already drawn over it
      if (off) { a = Math.atan2(c.y - H / 2, c.x - W / 2); x = Math.max(m, Math.min(W - m, c.x)); y = Math.max(m + 20, Math.min(H - 150, c.y)); }
      X.save(); X.translate(x, y); X.rotate(a); X.beginPath(); X.moveTo(12, 0); X.lineTo(-9, -12); X.lineTo(-4, 0); X.lineTo(-9, 12); X.closePath(); X.lineWidth = 6; X.strokeStyle = '#14080f'; X.stroke(); X.fillStyle = '#ffd28a'; X.fill(); X.restore();
    } };
};
