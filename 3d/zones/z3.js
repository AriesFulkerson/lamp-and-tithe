/* Zone 3: the Tallow Market. Warm, greasy, every candle was somebody. Rules of the place:
   tallow pools are slippery, slow whatever stands in them, and burn when a flame touches them; vats tip when shot, dashed into or charged;
   Wax Hounds melt in the glow of Vael's lamps. */
{
const TAU = Math.PI * 2, hyp = Math.hypot, WAX = '#ffd27a', FIRE = '#ff9a3c', HOT = '255,190,90';
const RIND = [2590, 1330], FACES = [2200, 900], NOTE = [1530, 1560], PRICER = [3980, 2280], BRIDE = [470, 1080];
const ALTARS = [[2200, 1560], [620, 500], [3760, 560], [430, 1720], [3960, 1480], [1050, 2600], [3330, 2580], [2200, 250]];
const CHESTS = [[230, 2760, 'z3ahood'], [4170, 220, 'z3ccloak'], [2950, 230, 'z3agloves'], [1720, 2790, 'z3chood']];
const VATS = [[1870, 1180], [2560, 1800], [1100, 1560], [3240, 1540], [1360, 820], [3060, 860], [1620, 2260], [2860, 2300], [760, 2330], [3640, 1960], [2200, 2150], [3420, 330], [980, 230]];

/* stalls stand in rows that face the lanes; people-shaped candles hang on racks at the ends */
const STALLS = [], RACKS = [];
{ let sd = 77; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, bad = (x, y, q) => [...ALTARS.map(a => [...a, 190]), ...CHESTS.map(a => [a[0], a[1], 130]), ...VATS.map(a => [...a, 105]), [...RIND, 170], [...FACES, 240], [...NOTE, 110], [...PRICER, 300], [...BRIDE, 300], [2200, 1500, 360]].some(k => hyp(x - k[0], y - k[1]) < k[2] + q);
  for (const [y, a, b] of [[640, 850, 1900], [640, 2520, 3500], [1160, 760, 1800], [1160, 2700, 3700], [1880, 700, 1750], [1880, 2700, 3560], [2420, 1300, 2000], [2420, 2440, 3100], [330, 1350, 1950], [2700, 2350, 3000]])
    for (let x = a, i = 0; x < b; x += 205 + r() * 40, i++) { const X = x + r() * 16, Y = y + (r() - .5) * 44; if (r() < .16 || bad(X, Y, 0)) continue; (i % 5 === 3 ? RACKS : STALLS).push({ x: Math.round(X), y: Math.round(Y), ry: (r() - .5) * .5 }) } }

const fin = v => v === undefined ? 0 : v, isElite = (G, e) => e.k === 'boss' || e.el || e.k === 'wick' || e.k === 'knight' || e.k === 'thief';
const hs = G => 1 + G.lv() * .03;

/* ---------------------------------------------------------------- tallow */
function pool(G, x, y, r, life = 26) {
  const L = G.S.zs.pools; if (!L) return null; x = G.clamp(x, 40, G.WW - 40); y = G.clamp(y, 40, G.WH - 40);
  for (const q of L) if (!q.lit && hyp(q.x - x, q.y - y) < 34) { q.t = Math.max(q.t, life); q.r = Math.min(84, Math.max(q.r, r)); return q }
  if (L.length > 17) L.splice(L.findIndex(q => !q.lit) < 0 ? 0 : L.findIndex(q => !q.lit), 1);
  const q = { x, y, r, t: life, a: 0, lit: 0, wn: 0, ry: G.rnd(0, 6) }; L.push(q); return q }
function light(G, q, wait = .7) {
  if (q.lit || q.wn) return; q.wn = 1;
  G.area({ x: q.x, y: q.y, r: q.r, t: wait, dmg: 0, quiet: 1, c: FIRE, then(G) { q.lit = 4.2; q.t = 9; G.snd(150, .5, 'sawtooth', .04, 70); G.fx(q.x, q.y, FIRE, 12, 120) } }) }
const inPool = (G, x, y, pad = 0) => (G.S.zs.pools || []).find(q => q.a > .6 && hyp(q.x - x, q.y - y) < q.r + pad);
function flameAt(G, x, y, r) { for (const q of G.S.zs.pools || []) if (hyp(q.x - x, q.y - y) < q.r + r) light(G, q) }
function tallow(G, dt) {
  const S = G.S, z = S.zs, p = S.p;
  for (const q of z.pools) { q.t -= dt; q.a = Math.min(1, q.a + dt * 3);
    if (q.lit > 0) { q.lit -= dt; if (q.lit <= 0) { q.t = 0; continue } }
  }
  z.pools = z.pools.filter(q => q.t > 0);
  if ((z.pt -= dt) <= 0) { z.pt = .25;
    for (const q of z.pools) if (q.lit > 0) {
      for (const w of z.pools) if (w !== q && !w.lit && hyp(w.x - q.x, w.y - q.y) < q.r + w.r - 8) light(G, w, .8);
      if (q.lit > .4 && hyp(p.x - q.x, p.y - q.y) < q.r) { G.hurt(8 * hs(G)); if (G.mode !== 'play') return }
      for (const e of [...S.en]) if (!e.gone && !(e.k === 'boss' && (e.broken || e.mel)) && e.k !== 'taper' && hyp(e.x - q.x, e.y - q.y) < q.r + e.r * .5) { G.hurtEnemy(e, e.k === 'boss' ? e.max * .0035 : 11 * (1 + G.lv() * .08)); if (G.mode !== 'play') return }
    } else {
      for (const e of S.en) if (e.k !== 'boss' && e.k !== 'hawker' && e.k !== 'z3melt' && !e.gone && hyp(e.x - q.x, e.y - q.y) < q.r) e.slow = S.t + .3;
      if (S.fires.some(f => f.t > .3 && hyp(f.x - q.x, f.y - q.y) < q.r + 6) || S.en.some(e => e.burnT > S.t && hyp(e.x - q.x, e.y - q.y) < q.r)) light(G, q) } }
  /* sliding: in tallow you keep the speed you came with */
  const vx = (p.x - fin(z.lx ?? p.x)) / dt, vy = (p.y - fin(z.ly ?? p.y)) / dt, q = inPool(G, p.x, p.y);
  if (q && !q.lit && hyp(vx, vy) < 900) {
    if (!z.sl) { z.sl = 1; z.sx = vx; z.sy = vy; if (!S.seen.z3slip) { S.seen.z3slip = 1; G.say('Tallow. You slide on it, they stick in it, and it burns when a flame touches it.', 6) } }
    const k = Math.min(1, dt * 3.2); z.sx += (vx - z.sx) * k; z.sy += (vy - z.sy) * k; if (!(p.dash > 0)) { p.x = z.lx + z.sx * dt; p.y = z.ly + z.sy * dt; G.push(p) } else { z.sx = vx * .7; z.sy = vy * .7 }
  } else z.sl = 0;
  z.lx = p.x; z.ly = p.y }

/* ---------------------------------------------------------------- vats */
function tip(G, v, a) {
  if (v.tip) return; v.tip = 1; v.an = a; v.tt = 0; G.shake(.2); G.snd(90, .6, 'square', .06, 45); G.fx(v.x + Math.cos(a) * 40, v.y + Math.sin(a) * 40, WAX, 30, 260);
  [[66, 62], [132, 60], [194, 50]].forEach(([d, r], i) => G.area({ x: v.x + Math.cos(a) * d, y: v.y + Math.sin(a) * d, r, t: .12 + i * .13, dmg: 0, en: 18 + G.lv() * 2, quiet: 1, mine: 1, c: WAX, then(G, w) { pool(G, w.x, w.y, r, 34) } })) }
function vats(G, dt) {
  const S = G.S, p = S.p;
  for (const v of S.zs.vats) {
    if (v.tip) { v.tt += dt; continue }
    const d = hyp(p.x - v.x, p.y - v.y);
    if (d < 250 && !S.seen.z3vat) { S.seen.z3vat = 1; G.say('A vat of tallow. Shoot it or dash into it, and it will tip away from you.', 6) }
    if (p.dash > 0 && d < 34 + p.r + 10) { tip(G, v, Math.atan2(v.y - p.y, v.x - p.x)); continue }
    for (const s of S.shots) if (s.t > 0 && hyp(s.x + s.vx * dt - v.x, s.y + s.vy * dt - v.y) < 44) { tip(G, v, Math.atan2(s.vy, s.vx)); break }
    if (!v.tip) for (const e of S.en) if (e.k === 'boss' && (e.ch > 0 || e.lc) && hyp(e.x - v.x, e.y - v.y) < 34 + e.r + 6) { tip(G, v, e.ca); break } }
  for (const e of S.en) if (e.k === 'boss') e.lc = e.ch > 0 }

/* ---------------------------------------------------------------- people and things to press F on */
const wax = G => { const f = G.S.flags; return 8 * fin(f.z3year) - 6 * fin(f.z3hour) - 5 * fin(f.z3toll) };
function rind(G) {
  const S = G.S, c = S.cur, f = S.flags, y = fin(f.z3year), h = fin(f.z3hour), pay = (g, n, then) => G => { if (G.pay(g, n)) { G.snd(660, .3, 'sine', .06, 880); then(G) } };
  G.ask('Mother Rind', S.flags.z3rind ? '"Back again. They always need more light." You carry ' + c[0] + ' blood, ' + c[1] + ' tears and ' + c[2] + ' daring.' : '"Everything here was somebody\'s. That is why it burns so well." You carry ' + c[0] + ' blood, ' + c[1] + ' tears and ' + c[2] + ' daring.', [
    { b: "Somebody's evening. 8 blood", t: 'A jar of warm light. Fills your lantern now.', off: c[0] < 8, fn: pay(0, 8, G => { G.S.p.light = G.maxL(); G.say('It tastes of supper, and a door closing.', 4) }) },
    { b: 'A year, barely used. 14 tears', t: y > 2 ? 'She has no more to sell you.' : 'Your most light rises by 8. (' + y + ' of 3)', off: y > 2 || c[1] < 14, fn: pay(1, 14, G => { G.S.flags.z3year = y + 1; G.S.p.light += 8; G.say('Someone, somewhere, is suddenly old.', 4) }) },
    { b: 'The candle that never goes out. 25 daring', t: f.z3never ? 'You carry it already.' : 'Once a night, when your light would go out, it does not. She will not say what is in it.', off: !!f.z3never || c[2] < 25, fn: pay(2, 25, G => { G.S.flags.z3never = 1; G.say('It is lighter than it should be. It is warm on one side, like a cheek.', 5) }) },
    { b: 'Sell her an hour of yours', t: h > 2 ? '"No. You will want the rest."' : 'You get 12 blood, 12 tears and 12 daring. Your most light falls by 6. (' + h + ' of 3)', off: h > 2, fn: G => { G.S.flags.z3hour = h + 1; for (const g of [0, 1, 2]) G.S.cur[g] += 12; G.S.p.light = Math.min(G.S.p.light, G.maxL()); G.say('You try to remember which hour it was. That is how you know.', 5) } },
    { b: 'Leave', t: '', fn() {} }]);
  S.flags.z3rind = 1 }
function likeness(G) {
  const z = G.S.zs; if (z.woke) return G.say('The middle stand is empty. There are wet footprints of wax.', 4);
  G.ask('Three wax figures', 'Lamplighters, life size, unsold. The middle one has your face. The price on it has been lowered twice.', [
    { b: 'Light its wick', t: 'Give it 15 light. It looks like it wants to say something.', off: G.S.p.light < 22, fn: G => { G.S.p.light -= 15; z.woke = 1; const e = G.spawn('z3self', { x: FACES[0], y: FACES[1] + 40 }); if (e) { e.x = FACES[0]; e.y = FACES[1] + 60 } G.ring(FACES[0], FACES[1], 120, WAX); G.fx(FACES[0], FACES[1], WAX, 30, 180); G.shake(.3); G.say('It opens your eyes.', 4) } },
    { b: 'Leave it on the stand', t: '', fn() {} }]) }
function note(G) { const f = G.S.flags; if (!f.note3) { f.note3 = 1; f.wrenNotes = fin(f.wrenNotes) + 1; G.fx(NOTE[0], NOTE[1], '#a9e2ff', 14, 90); G.snd(520, .6, 'sine', .06, 780) }
  G.ask('Scratched on a counter', '"The stalls sell candles by name. I found one marked Wren. It was not expensive. I bought it, of course I did. I have not lit it. I keep checking that I have not lit it." - W.', [{ b: 'Go on', t: '', fn() {} }]) }

/* ---------------------------------------------------------------- enemies */
LTZ.kind('hound', { name: 'Wax Hound', hp: 40, sp: 128, dmg: 9, r: 15, em: 5, model: 'z3hound', h: 1.5, walk: 2.1, near: 16, punch: 1.6,
  hint: "Wax Hounds circle, crouch, then leap. They melt in the glow of Vael's lamps.",
  ai(G, e, dt, o) {
    const S = G.S, p = S.p, d = hyp(p.x - e.x, p.y - e.y) || 1; if (e.roam && !e.agro) return;
    if (e.dir == null) { e.dir = Math.random() < .5 ? 1 : -1; e.oa = Math.atan2(e.y - p.y, e.x - p.x); e.lc2 = G.rnd(.6, 2); e.st = 0 }
    /* melting */
    const m = S.lamps.some(l => l.g === 0 && G.tier(l) >= 0 && hyp(l.x - e.x, l.y - e.y) < G.glow(l)); e.melt = G.clamp((e.melt || 0) + (m ? dt : -dt * .5), 0, 1.6);
    if (m && (e.mt = (e.mt || 0) - dt) <= 0) { e.mt = .5; G.fx(e.x, e.y, WAX, 4, 50); G.hurtEnemy(e, 7 * (1 + G.lv() * .1), 'lamp'); if (e.gone || e.broken || G.mode !== 'play') return true }
    if (m) o.sp *= .5;
    if (e.st === 1) { e.tm -= dt; if (e.tm <= 0) { e.st = 2; e.tm = .36; G.snd(320, .15, 'sawtooth', .025, 160) } return true }
    if (e.st === 2) { e.tm -= dt; const v = m ? 300 : 540; e.x += Math.cos(e.la) * v * dt; e.y += Math.sin(e.la) * v * dt; if (e.tm <= 0) { e.st = 3; e.tm = .75 } return true }
    if (e.st === 3) { e.tm -= dt; o.sp *= .15; if (e.tm <= 0) { e.st = 0; e.lc2 = G.rnd(1.1, 2.6); e.oa = Math.atan2(e.y - p.y, e.x - p.x) } return }
    e.lc2 -= dt; e.oa += e.dir * dt * .75;
    if (d < 215 && d > 60 && e.lc2 <= 0 && e.born > .8) { let n = 0; for (const q of S.en) if (q.k === 'hound' && (q.st === 1 || q.st === 2)) n++;
      if (n < 3) { e.st = 1; e.tm = .6; e.la = Math.atan2(p.y - e.y, p.x - e.x); G.area({ shape: { line: [e.x, e.y, e.la, 195, 15] }, t: .6, dmg: 0, quiet: 1, own: e, c: '#ff8a4a' }); return true } e.lc2 = .3 }
    if (d < 420) { o.tx = p.x + Math.cos(e.oa) * 155; o.ty = p.y + Math.sin(e.oa) * 155 }
    if (d < 60) { o.tx = e.x + (e.x - p.x); o.ty = e.y + (e.y - p.y) } },
  die(G, e, how) { if (how === 'kill' && G.S.zs.pools && Math.random() < .3) pool(G, e.x, e.y, 34, 9) },
  pose(v, e, o, w) {
    const x = v.position.x, z = v.position.z, dx = x - (w.hx ?? x), dz = z - (w.hz ?? z); w.hx = x; w.hz = z; const br = e.broken > 0;
    if ((e.st === 0 || br || e.st == null) && hyp(dx, dz) > .008) w.want = Math.atan2(dx, dz); else if (e.st) w.want = Math.PI / 2 - e.la;
    if (w.want != null) { w.ry = w.ry ?? w.want; let q = (w.want - w.ry) % TAU; if (q > Math.PI) q -= TAU; if (q < -Math.PI) q += TAU; w.ry += q * Math.min(1, o.dt * 9); v.rotation.y = w.ry }
    const s = v.scale.x, k = (e.melt || 0) / 1.6; w.cr = (w.cr || 0) + ((e.st === 1 ? 1 : 0) - (w.cr || 0)) * Math.min(1, o.dt * 10);
    v.scale.set(s * (1 + k * .18), s * (1 - w.cr * .22 - k * .3), s * (1 + k * .1)); v.position.y = e.st === 2 ? Math.sin((1 - e.tm / .36) * Math.PI) * .5 : 0; v.rotation.x = e.st === 2 ? -.25 + (1 - e.tm / .36) * .5 : 0 } });

LTZ.kind('taper', { name: 'Taper', hp: 46, sp: 74, dmg: 7, r: 15, em: 7, model: 'z3taper', h: 2, sway: 'robe',
  hint: 'Tapers were people. When one reaches you, it burns itself down. Beat it first, or step away.',
  ai(G, e, dt, o) {
    if (e.roam && !e.agro) return; const p = G.S.p;
    if (e.fuse) { return true }
    if (hyp(p.x - e.x, p.y - e.y) < 74 && e.born > .7) { e.fuse = 1; G.snd(500, .9, 'sine', .04, 1300);
      G.area({ x: e.x, y: e.y, r: 96, t: 1, dmg: 0, quiet: 1, own: e, c: FIRE, then(G) { if (e.gone || e.broken > 0) return; e.gone = true; G.area({ x: e.x, y: e.y, r: 96, t: .01, dmg: 13, en: 34 + G.lv() * 3, c: FIRE }); flameAt(G, e.x, e.y, 60); for (let i = 0; i < 4; i++) G.fire(e.x + Math.cos(i * 1.57) * 34, e.y + Math.sin(i * 1.57) * 34, 2.2) } }); return true } },
  die(G, e, how) { if (how === 'kill') { G.fire(e.x, e.y, 2.4); flameAt(G, e.x, e.y, 14) } },
  look(G3, v) { const s = G3.sprite('#ffb04d', 1.5, .55); s.position.y = 1.85; v.add(s); v.u.gl = s },
  pose(v, e, o, w) { const br = e.broken > 0, f = e.fuse && !br ? 1 : 0; if (w.gl) { w.gl.visible = !br; w.gl.scale.setScalar(1.4 + .15 * Math.sin(o.t * 13 + e.ph) + f * (1.2 + .8 * Math.sin(o.t * 26))) }
    w.body.rotation.z = Math.sin(e.ph * 1.1) * .09; w.body.rotation.x = .06 + Math.sin(e.ph * 2.2) * .03; w.body.position.y = Math.abs(Math.sin(e.ph * 1.1)) * .07; const s = v.scale.x; if (f) { w.sq = Math.min(1, (w.sq || 0) + o.dt); v.scale.set(s * (1 + w.sq * .3), s * (1 - w.sq * .4), s * (1 + w.sq * .3)) } } });

LTZ.kind('hawker', { name: 'Hawker', hp: 58, sp: 66, dmg: 8, r: 17, em: 8, model: 'z3hawker', h: 2.75, walk: 1.05, near: 6,
  hint: 'Hawkers throw hot tallow. What lands stays on the ground.',
  ai(G, e, dt, o) {
    if (e.roam && !e.agro) return; const S = G.S, p = S.p, d = hyp(p.x - e.x, p.y - e.y) || 1; e.th = Math.max(0, (e.th || 0) - dt);
    if (e.th > 0) return true;
    if (e.cd <= 0 && d < 430 && e.born > 1) { e.cd = G.rnd(3, 4); e.th = .55; const L = .38, vx = (p.x - fin(S.zs.ox ?? p.x)) / .25, vy = (p.y - fin(S.zs.oy ?? p.y)) / .25, n = hyp(vx, vy) > 400 ? 0 : 1;
      G.area({ x: G.clamp(p.x + vx * L * n, 50, G.WW - 50), y: G.clamp(p.y + vy * L * n, 50, G.WH - 50), r: 60, t: 1.1, dmg: 9, c: WAX, lob: [e.x, e.y], then(G, w) { pool(G, w.x, w.y, 54, 13) } }); G.snd(180, .3, 'sine', .04, 320); return true }
    if (d < 235) { o.tx = e.x + (e.x - p.x); o.ty = e.y + (e.y - p.y); o.sp *= .9 } else if (d < 330) { o.tx = e.x - (p.y - e.y); o.ty = e.y + (p.x - e.x); o.sp *= .45 } },
  die(G, e, how) { if (how === 'kill') { pool(G, e.x, e.y, 60, 18); G.fx(e.x, e.y, WAX, 16, 160) } },
  look(G3, v) { const s = G3.sprite('#ffb04d', 1.8, .5); s.position.set(0, 2.45, -.55); v.add(s) },
  pose(v, e, o, w) { const b = w.R.bone.RightArm, k = e.th > 0 ? Math.sin((1 - e.th / .55) * Math.PI) : 0; w.tk = (w.tk || 0) + (k - (w.tk || 0)) * Math.min(1, o.dt * 14); if (b && w.tk > .01) { b.rotateX(-1.7 * w.tk); w.R.bone.Spine1?.rotateX(-.25 * w.tk) } } });

/* your own likeness, unsold: it moves like you and dodges like you */
LTZ.kind('z3self', { name: 'Unsold Likeness', elite: 'Unsold Likeness', sz: 1, hp: 420, sp: 118, dmg: 8, r: 15, em: 16, model: 'hero', h: 1.85, walk: 2.4, near: -99,
  hint: 'A wax figure with your face. It knows how you dodge.',
  ai(G, e, dt, o) {
    const S = G.S, p = S.p, d = hyp(p.x - e.x, p.y - e.y) || 1, a = Math.atan2(p.y - e.y, p.x - e.x); e.dd = (e.dd ?? 1) - dt;
    if (e.ds > 0) { e.ds -= dt; e.x += Math.cos(e.da) * 620 * dt; e.y += Math.sin(e.da) * 620 * dt; if (Math.random() < .6) G.fx(e.x, e.y, WAX, 1, 40); return true }
    if (e.dd <= 0 && S.shots.some(s => s.by === 'you' && hyp(s.x - e.x, s.y - e.y) < 110)) { e.dd = 2.2; e.ds = .17; e.da = a + (Math.random() < .5 ? 1.57 : -1.57); G.fx(e.x, e.y, WAX, 9, 130) }
    if (e.aim > 0) { e.aim -= dt; if (e.aim <= 0) { for (const k of [-.13, 0, .13]) G.bolt(e.x, e.y, e.sa + k, 300, 9, HOT, 1.8); G.snd(700, .08, 'triangle', .03, 420); if (e.n2 > 0) { e.n2--; e.aim = .28; e.sa = a } else e.cd = G.rnd(1.5, 2.3) } return true }
    if (e.cd <= 0 && d < 420 && e.born > 1) { e.aim = .7; e.n2 = 2; e.sa = a; G.area({ shape: { cone: [e.x, e.y, a, 300, .24] }, t: .7, dmg: 0, quiet: 1, own: e, c: '#ffb04d' }); return true }
    if (d < 190) { o.tx = e.x * 2 - p.x; o.ty = e.y * 2 - p.y } else if (d < 280) { const s = Math.sin(e.ph * .25) > 0 ? 1 : -1; o.tx = e.x - (p.y - e.y) * s; o.ty = e.y + (p.x - e.x) * s } },
  die(G, e, how) { G.ember(e.x, e.y, 24); G.S.flags.likeness = how === 'kill' ? 'broken' : 'free'; if (how === 'kill') { G.drop(e.x, e.y, 2, 6); G.say('It breaks along the seams of your face. There was a wick in it, and the wick was hair.', 6) } else { G.drop(e.x, e.y, 1, 6); G.say('It walks out of the market wearing your face. You hope it is kinder with it.', 6) } },
  look(G3, v) { const s = G3.sprite('#ffb04d', 1.1, .7); s.position.y = 1.8; v.add(s) },
  pose(v, e, o, w) { const m = w.mats[0]; if (m) m.color.setRGB(1.5, 1.05, .5); v.rotation.x = e.ds > 0 ? .5 : 0 } });

/* what is left of the Bride when she comes apart */
LTZ.kind('z3melt', { name: 'Wedding Wax', hp: 95, sp: 30, dmg: 0, r: 20, em: 2, model: 'z3melt', h: 1,
  ai(G, e, dt, o) { const b = e.to; if (!b || b.gone || !b.mel) { e.gone = true; return true }
    const d = hyp(b.x - e.x, b.y - e.y) || 1; if (d < 34) { e.gone = true; b.hp = Math.min(b.max, b.hp + b.max * .07); G.word(b.x, b.y - 40, 'remembers', '#ffd9d0'); G.fx(b.x, b.y, '#ffe9dc', 14, 120); G.snd(420, .4, 'sine', .05, 300); return true }
    const v = 232 / 8.5; e.x += (b.x - e.x) / d * v * dt; e.y += (b.y - e.y) / d * v * dt; return true },
  hurt(G, e, d) { if (e.hp - d <= e.max * .36) { e.gone = true; G.fx(e.x, e.y, '#ffe9dc', 18, 170); G.snd(240, .2, 'triangle', .05, 90); G.ember(e.x, e.y, 5); return 0 } return d },
  look(G3, v) { const s = G3.flat(new G3.T.MeshBasicMaterial({ map: G3.halo, color: '#ff6a5a', transparent: true, opacity: .8, depthWrite: false, blending: G3.T.AdditiveBlending }), .05); s.scale.set(1.5, 1.5, 1); v.add(s) },
  pose(v, e, o, w) { w.body.rotation.z = Math.sin(o.t * 5 + e.ph) * .12; w.body.scale.y = 1 + .12 * Math.sin(o.t * 7 + e.ph) } });

/* ---------------------------------------------------------------- gear */
LTZ.set('apprentice', ["Chandler's Apprentice", 'Lamps cost 1 less light to plant per piece', 'All three: 3 less again, and every lamp you plant bursts with hot wax.']);
LTZ.set('coin', ['Coin-Cutter', 'Elites and bosses leave 6 extra light per piece', 'All three: they also leave twice the blood or tears.']);
LTZ.item('z3ahood', { n: "Apprentice's Cap", slot: 'hood', set: 'apprentice', z: 2, col: '#c89a50', d: 'Stiff with drippings. The last boy left his name in it, then his hair.' });
LTZ.item('z3shroud', { n: 'Bridal Shroud', slot: 'cloak', set: 'apprentice', z: 2, col: '#e6dccb', d: 'She was fitted for it while it was still warm.' });
LTZ.item('z3agloves', { n: 'Dipping Gloves', slot: 'gloves', set: 'apprentice', z: 2, col: '#b9802f', d: 'Coat over coat over coat. It is hard to say where the hand ends.' });
LTZ.item('z3chood', { n: "Coin-Cutter's Hood", slot: 'hood', set: 'coin', z: 2, col: '#2f5a44', d: 'Coin-cutters shaved a little light off everything they touched.' });
LTZ.item('z3ccloak', { n: 'Cloak of Small Pockets', slot: 'cloak', set: 'coin', z: 2, col: '#27493a', d: 'Forty pockets. Something in one of them is still ticking.' });
LTZ.item('z3grips', { n: "Merchant's Grips", slot: 'gloves', set: 'coin', z: 2, col: '#c79a34', d: 'The Price-Taker never closed his hands all the way. There was always room for more.' });
LTZ.mod('lampCost', (G, v) => { const n = G.setN('apprentice'); return v - n - (n > 2 ? 3 : 0) });
LTZ.on('plant', (G, l) => { if (G.setN('apprentice') > 2) G.area({ x: l.x, y: l.y, r: 120, t: .05, dmg: 0, en: 40 + G.lv() * 4, mine: 1, c: WAX }) });
const spill = how => (G, e) => { const n = G.setN('coin'); if (!n || !isElite(G, e)) return; G.ember(e.x + 24, e.y, 6 * n); if (n > 2) G.drop(e.x, e.y, how, e.k === 'boss' ? 25 : 6) };
LTZ.on('kill', spill(0)); LTZ.on('spare', spill(1));
LTZ.mod('maxLight', (G, v) => Math.max(40, v + wax(G)));
/* the candle that never goes out */
const never = G => { const S = G.S, f = S.flags, key = S.zone * 10 + S.night; if (!f.z3never || f.z3used === key || S.phase !== 'night') return false;
  f.z3used = key; S.p.light = Math.max(S.p.light, G.maxL() * .35); S.p.inv = Math.max(S.p.inv, 1.5); G.ring(S.p.x, S.p.y, 220, WAX); G.fx(S.p.x, S.p.y, WAX, 40, 260); G.snd(330, 1.2, 'sine', .09, 165); G.say('The candle does not go out. Somewhere behind you, someone does.', 5); return true };
LTZ.mod('taken', (G, v, quiet) => v >= G.S.p.light && never(G) ? 0 : v);
LTZ.mod('drain', (G, v) => G.S.p.light < 1 && never(G) ? 0 : v);
/* a warning that belongs to one enemy goes away with it */
LTZ.on('step', G => { const W = G.S.warn; for (let i = W.length; i--;) { const o = W[i].own; if (o && (o.gone || o.broken > 0)) W.splice(i, 1) } });

/* ---------------------------------------------------------------- bosses */
const aimed = (e, A) => A.a, pull = (G, e) => { const z = G.S.zs; z.pull = { e, t: .45 } };
const price = {
  n: 'The Price-Taker', model: 'z3price', h: 5, sz: .95, hp: 8200, walk: 1.1, at: PRICER, col: '#ffcf5a', drop: 'z3grips', c: '240,190,80', sum: 'hound', n2: 2, every: 11, ring: 8, base: ['charge'],
  found: 'Scales creak in the dark. "Everyone pays to pass."', falls: 'The coins in his hat go on falling for a while. Most of them are teeth.',
  tick(G, e) { const S = G.S, f = S.flags; if (e.met) return; e.met = 1; if (S.zs.refused) return;
    const n = fin(f.z3toll), c = [35, 50, 65][Math.min(2, n)];
    G.ask('The Price-Taker', n ? '"You again. The price has gone up. It does that."' : 'One pan of his scale is empty. He holds it out to you and waits. "A little light, to pass. It is considered fair."', [
      { b: 'Pay ' + c + ' light', t: (n > 1 ? 'He looks satisfied. He may be done with you.' : 'He lets you pass tonight.') + ' Your most light falls by 5, for good.', off: S.p.light < c + 8, fn(G) { S.p.light -= c; f.toll = fin(f.toll) + c; f.z3toll = n + 1; S.p.light = Math.min(S.p.light, G.maxL()); e.gone = true; G.fx(e.x, e.y, '#ffcf5a', 40, 200); G.snd(520, .8, 'sine', .08, 260);
        if (n > 1) { S.done['L2-0'] = 1; S.lairSt[0].awake = 0; G.say('"Paid in full." He takes off his gloves, lays them in the pan, and is not there.', 6); G.give('z3grips') } else G.say('The pan drops an inch. When you look up, he has moved on.', 5) } },
      { b: 'Refuse', t: 'Then he will weigh you instead.', fn(G) { S.zs.refused = 1; e.acd = 1.2; G.say('"Then I will take it all."', 4); G.shake(.3) } }]) },
  phase2(G, e) { G.say('"With interest."', 4) },
  end(G, e, how) { G.S.flags.pricer = how },
  look(G3, v) { const a = G3.sprite('#ffb04d', 2.6, .5); a.position.set(-2.1, 1.9, .2); v.add(a) },
  pose(v, e, o, w) { const b = w.R.bone, k = Math.sin(o.t * 1.7) * .12 + (w.slk = (w.slk || 0) + ((e.atk?.k === 'slam' ? .5 : 0) - (w.slk || 0)) * Math.min(1, o.dt * 5)); for (const n of ['PanL', 'PanR']) if (b[n]) b[n].rotation.set(Math.sin(o.t * 1.3 + (n === 'PanL' ? 1 : 0)) * .1 + w.slk, 0, k) },
  moves: [
    { id: 'coins', min: 130, max: 520, wind: .85, cd: [1.6, 2.6], w: 2, anim: 'Cast', aim: true, tele: (e, A) => [{ cone: [e.x, e.y, A.a, 420, .4] }], dur: .75,
      run(G, e, A) { A.n = 0; A.nx = 0 }, chan(G, e, dt, A) { A.nx -= dt; if (A.nx <= 0 && A.n < 3) { A.nx = .25; for (let i = 0; i < 5; i++) G.bolt(e.x, e.y, A.a + (i - 2) * .17 + (A.n % 2 ? .085 : 0), 235 + A.n * 25, 11, '240,190,80', 2.4); A.n++; G.snd(900, .06, 'square', .02, 1300) } } },
    { id: 'scales', min: 0, max: 235, wind: .9, cd: [1.6, 2.6], w: 3, anim: 'Slam', aim: true, tele: (e, A) => [{ cone: [e.x, e.y, A.a, 245, 1] }],
      run(G, e, A) { G.shake(.5); G.snd(70, .5, 'square', .08, 35); G.fx(e.x + Math.cos(A.a) * 120, e.y + Math.sin(A.a) * 120, '#ffcf5a', 30, 260); if (G.inShape({ cone: [e.x, e.y, A.a, 245, 1] }, G.S.p, 6)) G.hurt(21 * hs(G)) } },
    { id: 'levy', min: 160, max: 700, wind: .7, cd: [2, 3], w: 2, anim: 'Roar', tele: () => [], dur: 1.7,
      run(G, e, A) { A.nx = 0 }, chan(G, e, dt, A) { A.nx -= dt; if (A.nx <= 0) { A.nx = .34; const p = G.S.p; G.area({ x: p.x, y: p.y, r: 56, t: .85, dmg: 13, c: '#ffcf5a', drop: 1 }) } } },
    { id: 'collect', p2: 1, min: 0, max: 420, wind: 1.25, cd: [2.2, 3.2], w: 2, anim: 'Cast', tele: e => [{ ring: [e.x, e.y, 165, 390] }],
      run(G, e) { G.ring(e.x, e.y, 390, '#ffcf5a'); G.snd(260, .7, 'sawtooth', .06, 90); G.shake(.4); if (G.inShape({ ring: [e.x, e.y, 165, 390] }, G.S.p, -4)) { const l = G.S.p.light; G.hurt(17 * hs(G)); if (G.S.p.light < l) { e.hp = Math.min(e.max, e.hp + e.max * .02); G.word(e.x, e.y - 60, 'collected', '#ffcf5a') } } } }] };

function comeApart(G, e) {
  const S = G.S; e.re = 1; e.mel = 1; e.melT = 11; e.atk = null; e.chn = null; e.ch = 0; S.bolts = []; S.warn = S.warn.filter(w => !w.br); G.shake(.4); G.snd(300, 1.2, 'sine', .09, 60); G.fx(e.x, e.y, '#ffe9dc', 50, 260);
  G.say('She comes apart. Burn the wax before it runs back together.', 6); const a0 = G.rnd(0, 6);
  for (let i = 0; i < 4; i++) { const a = a0 + i * TAU / 4, x = G.clamp(e.x + Math.cos(a) * 235, 50, G.WW - 50), y = G.clamp(e.y + Math.sin(a) * 235, 50, G.WH - 50), q = G.spawn('z3melt', { x, y }); if (q) { q.x = x; q.y = y; q.to = e } } }
const bride = {
  n: 'The Wax Bride', model: 'z3bride', h: 4.5, sz: .95, hp: 7400, walk: 1.15, at: BRIDE, col: '#ffb9b0', drop: 'z3shroud', c: '255,215,200', sum: 'taper', n2: 1, every: 11, ring: 8, base: [],
  found: 'A bell rings once for a wedding. The guests are all candles.', falls: 'She sets, at last, with her hands open. Nobody comes to claim her.',
  hurt(G, e, d) { if (e.mel) return 0; if (!e.re && e.hp - d <= e.max * .64) { e.hp = Math.min(e.hp, e.max * .64); comeApart(G, e); return 0 } return d * (e.soft > G.S.t ? 1.5 : 1) },
  look(G3, v) { const a = G3.sprite('#ffb98a', 1.6, .6); a.position.y = 4.1; v.add(a); v.u.hd = a },
  pose(v, e, o, w) { const m = e.mel || e.sink ? 1 : 0; w.mk = (w.mk || 0) + (m - (w.mk || 0)) * Math.min(1, o.dt * (m ? 6 : 3.5)); const s = v.scale.x, k = w.mk; v.scale.set(s * (1 + k * .35), s * (1 - k * .95), s * (1 + k * .35)); if (w.hd) w.hd.visible = k < .4 },
  phase2(G, e) {},
  moves: [
    { id: 'sink', min: 250, max: 700, wind: .7, cd: [1.4, 2.2], w: 3, anim: 'Cast', tele: e => [{ circle: [e.x, e.y, 70] }], dur: 1.5,
      run(G, e, A) { e.sink = 1; A.k = 1.5; G.snd(220, .6, 'sine', .06, 80) },
      chan(G, e, dt, A) { const p = G.S.p; e.safe = .2; A.k -= dt; const d = hyp(p.x - e.x, p.y - e.y) || 1, v = Math.min(330, d * 3); if (d > 40) { e.x += (p.x - e.x) / d * v * dt; e.y += (p.y - e.y) / d * v * dt } if (Math.random() < .5) G.fx(e.x, e.y, '#ffe9dc', 2, 60);
        if (!A.up && (A.k <= .85)) { A.up = 1; e.gx = e.x; e.gy = e.y; G.area({ x: e.x, y: e.y, r: 118, t: .85, dmg: 17, br: 1, c: '#ff8a7a', then(G) { G.fx(e.x, e.y, '#ffe9dc', 30, 260); pool(G, e.x, e.y, 70, 16) } }) }
        if (A.up) { e.x = e.gx; e.y = e.gy } if (A.k <= .1) e.sink = 0 } },
    { id: 'bouquet', min: 130, max: 520, wind: .85, cd: [1.7, 2.6], w: 2, anim: 'Cast', aim: true, tele: (e, A) => [{ cone: [e.x, e.y, A.a, 400, .38] }], dur: 1,
      run(G, e, A) { A.n = 0; A.nx = 0 }, chan(G, e, dt, A) { A.nx -= dt; if (A.nx <= 0 && A.n < 4) { A.nx = .24; const o = A.n % 2 ? .085 : 0; for (let i = 0; i < 5; i++) G.bolt(e.x, e.y, A.a + (i - 2) * .16 + o, 270, 11, '255,215,200', 2.2); A.n++; G.snd(620, .1, 'triangle', .03, 380) } } },
    { id: 'train', min: 0, max: 200, wind: .85, cd: [1.4, 2.4], w: 3, anim: 'Slam', tele: e => [{ circle: [e.x, e.y, 178] }],
      run(G, e) { G.shake(.4); G.ring(e.x, e.y, 178, '#ffd9d0'); G.fx(e.x, e.y, '#ffe9dc', 40, 280); G.snd(160, .4, 'triangle', .07, 60); if (hyp(G.S.p.x - e.x, G.S.p.y - e.y) < 184) G.hurt(18 * hs(G)); const a = G.rnd(0, 6); for (let i = 0; i < 3; i++) pool(G, e.x + Math.cos(a + i * 2.1) * 120, e.y + Math.sin(a + i * 2.1) * 120, 50, 14) } },
    { id: 'vows', if: (G, e) => e.re, min: 0, max: 520, wind: .6, cd: [2.4, 3.4], w: 3, anim: 'Roar', tele: () => [],
      run(G, e) { [[0, 130], [130, 250], [250, 370]].forEach(([a, b], i) => G.area({ shape: { ring: [e.x, e.y, a, b] }, r: b, t: .95 + i * .55, dmg: 15, br: 1, c: '#ff8a7a' })); G.snd(440, 1.4, 'sine', .06, 220) } }] };

const chandler = {
  n: 'The Chandler', model: 'z3chandler', h: 5.2, sz: 1, hp: 10500, walk: 1.15, c: '255,180,80', sum: 'hound', n2: 2, every: 10, ring: 10, base: ['slam', 'charge'],
  arrive: 'The Chandler walks the lanes tonight. He is short one wick.', kneel: 'The Chandler kneels, and his candles lean in to look. Strike, or let him go home.',
  spared: 'He lifts one candle off the wheel, looks at it for a long time, and blows it out. Someone, somewhere, stops hurting.', killed: 'The wheel rolls a long way before it falls. Every candle on it is still burning.',
  phase2(G, e) { G.say('The ones he had not finished climb down.', 5); for (let i = 0; i < 3; i++) { const a = i * 2.1 + 1, q = G.spawn('taper', { x: e.x + Math.cos(a) * 110, y: e.y + Math.sin(a) * 110 }); if (q) q.born = 0 } },
  look(G3, v) { for (const [x, z] of [[0, .95], [1.5, .1], [-1.5, .1]]) { const a = G3.sprite('#ffb04d', 2.4, .5); a.position.set(x, 4.15, z); v.add(a) } },
  pose(v, e, o, w) { const b = w.R.bone; for (let i = 0; i < 3; i++) { const h = b['Hang' + i]; if (h) { h.rotation.set(Math.sin(o.t * 1.4 + i * 2) * .16, Math.sin(o.t * .7 + i) * .5, Math.sin(o.t * 1.1 + i) * .1); h.scale.setScalar(e.p2 ? .001 : 1) } } },
  moves: [
    { id: 'pour', min: 0, max: 330, wind: .95, cd: [1.6, 2.6], w: 3, anim: 'Slam', aim: true, tele: (e, A) => [{ cone: [e.x, e.y, A.a, 300, .52] }],
      run(G, e, A) { G.shake(.35); G.snd(120, .6, 'sine', .08, 50); G.fx(e.x + Math.cos(A.a) * 130, e.y + Math.sin(A.a) * 130, WAX, 40, 280); if (G.inShape({ cone: [e.x, e.y, A.a, 300, .52] }, G.S.p, 6)) G.hurt(17 * hs(G)); for (const [d, k, r] of [[120, 0, 54], [215, -.28, 54], [225, .28, 54]]) pool(G, e.x + Math.cos(A.a + k) * d, e.y + Math.sin(A.a + k) * d, r, 20) } },
    { id: 'hook', min: 200, max: 480, wind: .95, cd: [1.2, 1.8], w: 2, anim: 'Cast', aim: true, tele: (e, A) => [{ line: [e.x, e.y, A.a, 460, 24] }],
      run(G, e, A) { G.snd(500, .3, 'sawtooth', .05, 120); G.S.beams?.push({ x: e.x, y: e.y, a: A.a, len: 460, w: 6, t: .25, T: .25 }); if (G.inShape({ line: [e.x, e.y, A.a, 460, 24] }, G.S.p, 6)) { const l = G.S.p.light; G.hurt(10 * hs(G)); if (G.S.p.light < l) { pull(G, e); G.word(G.S.p.x, G.S.p.y - 40, 'hooked', WAX) } } } },
    { id: 'light', if: (G, e) => (G.S.zs.pools || []).filter(q => !q.lit && !q.wn && hyp(q.x - e.x, q.y - e.y) < 620).length > 1, min: 0, max: 700, wind: .8, cd: [2, 3], w: 5, anim: 'Roar', tele: () => [],
      run(G, e) { G.say('He drops a match.', 2); for (const q of G.S.zs.pools) if (hyp(q.x - e.x, q.y - e.y) < 700) light(G, q, .9) } },
    { id: 'wheel', p2: 1, min: 0, max: 460, wind: .7, cd: [2.4, 3.4], w: 3, anim: 'Roar', tele: () => [], dur: 2.3,
      run(G, e, A) { A.nx = 0; A.n = 0; A.o = G.rnd(0, 1) }, chan(G, e, dt, A) { A.nx -= dt; if (A.nx <= 0 && A.n < 3) { A.nx = .8; for (let i = 0; i < 6; i++) G.area({ shape: { line: [e.x, e.y, A.o + A.n * .52 + i * TAU / 6, 430, 21] }, x: e.x, y: e.y, t: .95, dmg: 14, quiet: i > 0, c: FIRE }); A.n++ } } }] };

/* ---------------------------------------------------------------- the place */
LTZ.zone(2, {
  n: 'The Tallow Market', short: 'Tallow Market', sub: 'Light was bought and sold here. Everything that burns was for sale.',
  models: ['z3/z3hound', 'z3/z3taper', 'z3/z3hawker', 'z3/z3melt', 'z3/z3price', 'z3/z3bride', 'z3/z3chandler', 'z3/z3rind', 'z3/z3stall', 'z3/z3rack', 'z3/z3mass', 'z3/z3vat', 'z3/z3candles', 'z3/z3crate', 'z3/z3wall'],
  bg: '#0c0603', tint: '#ffeed6', moon: ['#ffd3a0', .26], hemi: ['#c0a0a8', '#4a2a20', .24],
  music: { root: 98, scale: [0, 1, 4, 5, 7, 8, 11], beat: .95, wave: 'triangle' },
  roster: { hound: [1, 3.2], shade: [1, 1.6], hawker: [2, 1.6], taper: [2, 2], moth: [3, .7], husk: [5, .8] }, kinds: ['z3melt', 'z3self'],
  elites: { 1: ['thief'], 2: ['knight'], 3: ['knight', 'thief'], 4: ['z3self'], 5: ['knight', 'knight'], 6: ['z3self', 'thief', 'knight'], 7: ['knight'] },
  marks: .16, boss: chandler, lairs: [price, bride], chests: CHESTS, altars: ALTARS,
  lore: ['Prices chalked on a stall: one hour of light, one year of your life. It was considered fair.',
    'Ledger: the Market paid more tithe than the Cloister and the Choir together. Ask what it paid with.',
    'Scratched on a counter: "They offered me a candle that would never go out. I asked what was in it." - W.',
    "The Tallow Knights were the Market's guard. They are still guarding the money.",
    "Your ember spits and flares near the Chandler's stalls. It does not like what it smells.",
    "A child's drawing of a sun, sold as a relic for forty hours of light.",
    'The Lantern Thieves came from here. Theft was a trade, and a respected one.',
    "Ledger: Vael's lamps burned brightest in the Market. Ysme's were never lit.",
    'A wax figure of a Lamplighter. Its face looks like yours.',
    'The Chandler\'s sign: "Every flame has a body. Every body has a flame."'],
  cols: { m: ['z3mass'], h: [2.1, 3.3], n: 30, r: [26, 36], gap: 175 },
  solids: [...STALLS.map(s => ({ ...s, r: 50, m: 'z3stall', h: 2.75 })), ...RACKS.map(s => ({ ...s, r: 46, m: 'z3rack', h: 2.9 })), ...VATS.map(([x, y]) => ({ x, y, r: 34, m: '-', hide: 1 })), { x: RIND[0], y: RIND[1], r: 34, m: 'z3rind', h: 2.5, ry: -.25 }, ...[-105, 0, 105].map(d => ({ x: FACES[0] + d, y: FACES[1], r: 20, m: '-', hide: 1 }))],
  decor: [{ m: 'z3candles', n: 95, h: [.45, .95], keep: 110, hug: 1 }, { m: 'z3candles', n: 45, h: [.35, .7], keep: 110 }, { m: 'z3crate', n: 40, h: [.6, .95], keep: 110, hug: 1, shadow: 1 }],
  wall: 'z3wall', wallLen: 3, wallH: 2.9, tiles: false,

  /* greasy cobbles, gutters of set wax, and the chandlers' wheel inlaid in the square */
  ground(f, W, H, r) {
    f.fillStyle = '#17100e'; f.fillRect(0, 0, W, H); const tone = ['#57463f', '#64514a', '#4c3d38', '#6e594e', '#5c4b46', '#614d41', '#533f3a'];
    const main = (x, y) => Math.abs(y - 1500) < 130 || Math.abs(y - 900) < 90 || Math.abs(y - 2160) < 95 || Math.abs(x - 2200) < 120;
    for (let y = 0, n = 0, h; y < H; y += h, n++) { h = 21 + (n * 7 % 5); for (let x = -r() * 26; x < W;) { const w = 19 + r() * 20, m = main(x, y), Y = y + (r() - .5) * 4; if (r() > .02) {
      f.globalAlpha = m ? 1 : .74 + r() * .14; f.fillStyle = tone[r() * 7 | 0]; const a = 5 + r() * 5, b = (r() - .5) * 4; f.beginPath(); f.moveTo(x + a, Y + 1.5); f.lineTo(x + w - a, Y + 1.5 + b); f.quadraticCurveTo(x + w - 1.5, Y + 2, x + w - 1.5, Y + a); f.lineTo(x + w - 2 - b * .4, Y + h - a); f.quadraticCurveTo(x + w - 2, Y + h - 1.5, x + w - a, Y + h - 1.5); f.lineTo(x + a, Y + h - 1.5 + b * .4); f.quadraticCurveTo(x + 1.5, Y + h - 2, x + 1.5, Y + h - a); f.lineTo(x + 1.5, Y + a); f.quadraticCurveTo(x + 1.5, Y + 1.5, x + a, Y + 1.5); f.fill();
      f.globalAlpha = .13; f.fillStyle = '#ffe3bb'; f.fillRect(x + a, Y + 3, w - a * 2, 2.5); f.globalAlpha = .28; f.fillStyle = '#0c0606'; f.fillRect(x + a, Y + h - 5, w - a * 2, 3) } x += w } } f.globalAlpha = 1;
    const blot = (x, y, R, c, a) => { f.fillStyle = c; f.globalAlpha = a; f.beginPath(); const n = 11, o = r() * 6; for (let i = 0; i <= n; i++) { const q = o + i / n * TAU, k = R * (.72 + r() * .5); i ? f.quadraticCurveTo(x + Math.cos(q - .28) * k * 1.12, y + Math.sin(q - .28) * k * 1.12, x + Math.cos(q) * k, y + Math.sin(q) * k) : f.moveTo(x + Math.cos(q) * k, y + Math.sin(q) * k) } f.fill(); f.globalAlpha = 1 };
    for (let i = 0; i < 130; i++) blot(r() * W, r() * H, 40 + r() * 120, '#120703', .13 + r() * .16);          /* soot and grease */
    /* wax that ran between the stones and set: long branching runs */
    const run = (x, y, a, L, w) => { f.strokeStyle = '#c89a52'; f.lineCap = 'round'; const P = [[x, y]]; for (let q = 0; q < L; q += 24) { a += (r() - .5) * .7; x += Math.cos(a) * 24; y += Math.sin(a) * 24; P.push([x, y]); if (r() < .09 && w > 7) run(x, y, a + (r() < .5 ? .9 : -.9), L * .35, w * .55) }
      for (const [c, k, d, al] of [['#170b07', 1.4, 3, .5], ['#a58a60', 1, 0, .9], ['#d8c296', .42, -2, .7]]) { f.strokeStyle = c; f.globalAlpha = al; f.lineWidth = w * k; f.beginPath(); P.forEach((p, i) => i ? f.lineTo(p[0], p[1] + d) : f.moveTo(p[0], p[1] + d)); f.stroke() } f.globalAlpha = 1; blot(x, y, w * 1.4, '#a58a60', .92); blot(x, y - 2, w * .8, '#d8c296', .7) };
    for (const s of [...STALLS, ...RACKS]) { blot(s.x, s.y + 20, 74, '#2a1308', .6); if (r() < .75) run(s.x + (r() - .5) * 70, s.y + 44, 1.57 + (r() - .5) * 1.4, 50 + r() * 130, 4 + r() * 6) }
    for (const [x, y] of VATS) { blot(x, y, 80, '#1a0a04', .8); blot(x, y + 6, 58, '#a58a60', .85); for (let i = 0; i < 4; i++) run(x, y + 10, r() * TAU, 60 + r() * 90, 6 + r() * 6) }
    for (let i = 0; i < 34; i++) run(r() * W, r() * H, r() * TAU, 50 + r() * 130, 3 + r() * 5);
    /* red cloth laid down the main lane, worn through */
    f.globalAlpha = .5; for (const [x, y, w, h] of [[2130, 1960, 140, 760], [2130, 380, 140, 440]]) { f.fillStyle = '#6d1a14'; f.fillRect(x, y, w, h); f.fillStyle = '#c79a4a'; f.fillRect(x + 8, y, 5, h); f.fillRect(x + w - 13, y, 5, h) } f.globalAlpha = 1; for (let i = 0; i < 26; i++) blot(2130 + r() * 140, (r() < .6 ? 1960 + r() * 760 : 380 + r() * 440), 10 + r() * 24, '#3a2010', .7);
    /* the wheel in the square: twelve candles, one for each hour that was sold */
    const cx = 2200, cy = 1500; f.lineCap = 'butt'; for (const [R, w, c] of [[300, 24, '#150a07'], [300, 9, '#a08054'], [214, 16, '#150a07'], [214, 6, '#a08054'], [92, 14, '#150a07'], [92, 6, '#a08054']]) { f.strokeStyle = c; f.lineWidth = w; f.beginPath(); f.arc(cx, cy, R, 0, TAU); f.stroke() }
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, c = Math.cos(a), s = Math.sin(a); f.strokeStyle = '#8f7049'; f.lineWidth = 5; f.beginPath(); f.moveTo(cx + c * 96, cy + s * 96); f.lineTo(cx + c * 210, cy + s * 210); f.stroke(); f.save(); f.translate(cx + c * 257, cy + s * 257); f.rotate(a + Math.PI / 2); f.fillStyle = i === 7 ? '#3a1d10' : '#c4a878'; f.fillRect(-8, -14, 16, 36); f.fillStyle = i === 7 ? '#120703' : '#b8552a'; f.beginPath(); f.ellipse(0, -24, 6, 12, 0, 0, TAU); f.fill(); f.restore() }
    for (let i = 0; i < 40; i++) { const a = r() * TAU, d = 60 + r() * 270; blot(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 5 + r() * 17, r() < .6 ? '#b79c70' : '#150a07', .6) }
    f.strokeStyle = '#120703'; f.lineWidth = 60; f.strokeRect(0, 0, W, H) },

  enter(G) {
    const z = G.S.zs; Object.assign(z, { pools: [], vats: VATS.map(([x, y]) => ({ x, y, tip: 0, an: 0, tt: 0 })), pt: 0, ot: 0, faces: [0, 0, 0] });
    G.spot({ id: 'rind', x: RIND[0], y: RIND[1] + 46, r: 80, h: 2.9, name: 'Mother Rind', label: 'see what she sells', use: rind });
    G.spot({ id: 'faces', x: FACES[0], y: FACES[1] + 44, r: 78, h: 2.3, name: 'Unsold', label: 'look closer', use: likeness });
    G.spot({ id: 'note3', x: NOTE[0], y: NOTE[1], r: 72, h: 1.3, name: 'Scratched stone', label: 'read', use: note }) },
  night(G) { const z = G.S.zs; if (!z.vats) return; for (const v of z.vats) v.tip = v.tt = 0; z.refused = 0; z.woke = 0; z.pools = z.pools.filter(q => !q.lit); z.pull = null },
  step(G, dt) {
    const S = G.S, z = S.zs, p = S.p; if (!z.pools) return;
    if ((z.ot -= dt) <= 0) { z.ot = .25; z.ox = z.nx ?? p.x; z.oy = z.ny ?? p.y; z.nx = p.x; z.ny = p.y }
    if (z.pull) { const e = z.pull.e, d = hyp(e.x - p.x, e.y - p.y) || 1; z.pull.t -= dt; if (z.pull.t <= 0 || d < e.r + p.r + 30 || e.gone) z.pull = null; else { p.x += (e.x - p.x) / d * 820 * dt; p.y += (e.y - p.y) / d * 820 * dt; G.push(p); z.lx = p.x; z.ly = p.y } }
    vats(G, dt); tallow(G, dt); if (G.mode !== 'play') return;
    /* the Bride, in pieces: she waits as a pool until every piece has come home or burned */
    for (const e of S.en) if (e.mel && !e.gone) { e.stun = S.t + .12; e.safe = .2; e.melT -= dt; const left = S.en.filter(q => q.k === 'z3melt' && !q.gone).length;
      if (!left || e.melT <= 0) { e.mel = 0; e.stun = S.t + 1.7; e.safe = 0; e.soft = S.t + 4; e.acd = 1.4; e.p2 = 1; e.sum = 8; for (const q of S.en) if (q.k === 'z3melt') q.gone = true; G.ring(e.x, e.y, 170, '#ffd9d0'); G.snd(200, 1, 'sine', .08, 520); G.say(e.hp <= e.max * .65 ? 'She stands up smaller, and soft. Now.' : 'She remembers most of herself.', 4) } } },

  build(G3, g) {
    const { T, U } = G3, S = G3.S, C = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t };
    /* pools of tallow */
    const tex = C(256, 256, x => { x.translate(128, 128); const L = (k, c, a, dy = 0) => { x.fillStyle = c; x.globalAlpha = a; x.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60 * TAU, R = (96 + 13 * Math.sin(q * 3 + 1) + 9 * Math.sin(q * 5 + 2) + 6 * Math.sin(q * 8)) * k; x.lineTo(Math.cos(q) * R, Math.sin(q) * R + dy) } x.fill() }; L(1.08, '#4a260c', .55, 5); L(1, '#d49a45', .96); L(.9, '#eec27a', .9); L(.72, '#e2ac58', .8, 3); x.globalAlpha = .75; x.fillStyle = '#fff1cf'; for (const [a, b, w, h, r] of [[-40, -48, 30, 9, -.4], [30, -30, 15, 5, .2], [-20, 34, 22, 6, .1], [48, 26, 10, 4, .8]]) { x.beginPath(); x.ellipse(a, b, w, h, r, 0, TAU); x.fill() } });
    const mk = (map, o = {}) => new T.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: .3, metalness: 0, emissive: '#5a3410', emissiveMap: map, polygonOffset: true, polygonOffsetFactor: -2, ...o });
    const mw = mk(tex), mf = new T.MeshBasicMaterial({ map: tex, color: '#c8400c', transparent: true, opacity: .62, depthWrite: false, blending: T.AdditiveBlending });
    this.poolP = G3.pool(() => { const o = G3.flat(mw, .035); o.receiveShadow = true; return o }); this.glowP = G3.pool(() => G3.flat(mf, .045)); this.flameP = G3.pool(() => G3.flame3('#ff7a26', .9));
    this.lobP = G3.pool(() => { const o = new T.Group(); o.add(new T.Mesh(G3.ball(.16, 9), G3.basic('#ffe0a0')), G3.sprite('#ffb04d', 1.2, .8)); return o });
    this.dropP = G3.pool(() => { const o = new T.Mesh(G3.cyl(.42, .42, .09, 18), G3.basic('#e8b040')); return o });
    /* make one of each now, under the floor, so the first splash does not stall */
    this.poolP([1], m => m.position.set(55, -3, 37)); this.glowP([1], m => m.position.set(55, -3, 37)); this.flameP([1], m => m.position.set(55, -3, 37)); this.lobP([1], m => m.position.set(55, -3, 37)); this.dropP([1], m => m.position.set(55, -3, 37));
    /* vats: each tips on its own */
    this.vatV = VATS.map(([x, y], i) => { const o = new T.Group(), q = G3.prop('z3vat', 1.55); if (q) { q.rotation.y = i * 1.3; o.add(q) } const s = G3.sprite('#ff9a3c', 2.4, .38); s.position.y = 1.15; o.add(s); o.position.set(x / U, 0, y / U); g.add(o); return { o, s, q } });
    /* three wax Lamplighters on low stands */
    const M = window.MODELS?.hero; this.faceV = []; const st = G3.merge([[G3.cyl(.5, .58, .28, 12), '#4a2a18', [0, .14, 0]], [G3.cyl(.46, .46, .06, 12), '#c79a4e', [0, .3, 0]], [G3.box(.34, .2, .03), '#e6d2a6', [0, .2, .57]]]);
    [-105, 0, 105].forEach((d, i) => { const o = new T.Group(); o.add(G3.mesh(st)); if (M && window.loadRig) { const R = window.loadRig(T, M, 1.78); R.mat.color.setRGB(1.5, 1.08, .55); R.mat.emissiveMap = R.mat.map; R.mat.emissive.setRGB(.2, .13, .05); R.root.position.y = .32; const a = R.act.Walking || Object.values(R.act)[0]; if (a) { a.play(); R.mixer.update([.1, .55, .8][i]) } o.add(R.root); o.fig = R.root } o.position.set((FACES[0] + d) / U, 0, FACES[1] / U); g.add(o); this.faceV.push(o) });
    /* Wren's scratched stone */
    { const o = G3.mesh(G3.merge([[G3.box(.95, .5, .5), '#6b4a34', [0, .25, 0]], [G3.box(1.05, .09, .6), '#8a6a52', [0, .53, .03], [.2, 0, .04]], [G3.box(.6, .012, .03), '#e8dcc0', [-.05, .6, .0], [.2, .1, .04]], [G3.box(.45, .012, .03), '#e8dcc0', [.05, .585, .1], [.2, -.05, .04]], [G3.box(.52, .012, .03), '#e8dcc0', [-.04, .57, .2], [.2, .04, .04]]])); o.position.set(NOTE[0] / U, 0, NOTE[1] / U); o.rotation.y = .3; g.add(o); const s = G3.sprite('#a9e2ff', 1.5, .4); s.position.set(NOTE[0] / U, .8, NOTE[1] / U); g.add(s) }
    /* strings of candles over the lanes */
    const ln = [], P = [], tops = STALLS.map(s => [s.x, s.y - 8]), used = {}, str = (a, b) => { const L = hyp(a[0] - b[0], a[1] - b[1]) / U, n = Math.max(4, Math.round(L / .85)); let q = null; for (let i = 0; i <= n; i++) { const t = i / n, x = (a[0] + (b[0] - a[0]) * t) / U, z = (a[1] + (b[1] - a[1]) * t) / U, y = 3.35 - Math.sin(t * Math.PI) * Math.min(.9, L * .075); if (q) ln.push(...q, x, y, z); q = [x, y, z]; if (i && i < n) P.push([x, y - .12 - (i % 3) * .07, z]) } };
    for (let i = 0; i < tops.length; i++) for (let j = i + 1; j < tops.length; j++) { const d = hyp(tops[i][0] - tops[j][0], tops[i][1] - tops[j][1]), row = Math.abs(tops[i][1] - tops[j][1]) < 60; if (row && d < 300 || !row && d < 640 && (used[i] || 0) + (used[j] || 0) < 1) { if (!row) used[i] = used[j] = 1; str(tops[i], tops[j]) } }
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(ln, 3)); g.add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: '#2a160c' })));
    if (P.length) { const o = new T.Object3D(), a = new T.InstancedMesh(G3.cyl(.045, .06, .3, 7), new T.MeshLambertMaterial({ color: '#e6c48a', emissive: '#6a4420' }), P.length), b = new T.InstancedMesh(new T.ConeGeometry(.045, .16, 6), G3.basic('#ffe6a8'), P.length); P.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.updateMatrix(); a.setMatrixAt(i, o.matrix); o.position.y += .23; o.updateMatrix(); b.setMatrixAt(i, o.matrix) }); a.frustumCulled = b.frustumCulled = false; g.add(a, b);
      const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(P.flatMap(p => [p[0], p[1] + .24, p[2]]), 3)); this.strM = new T.PointsMaterial({ map: G3.halo, color: '#ffab4a', size: 1.5, transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending }); g.add(new T.Points(pg, this.strM)) }
    /* a warm stain of light on the ground at every stall: it reads as lamplight and costs nothing */
    const W = [...STALLS.map(s => [s.x, s.y + 40, 3.6]), ...RACKS.map(s => [s.x, s.y + 20, 2.6]), ...VATS.map(v => [...v, 2.6]), [RIND[0], RIND[1] + 30, 3.4], [FACES[0], FACES[1] + 10, 4.2]], wm = new T.InstancedMesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: G3.halo, color: '#c8641c', transparent: true, opacity: .42, depthWrite: false, blending: T.AdditiveBlending }), W.length), o = new T.Object3D();
    W.forEach(([x, y, s], i) => { o.position.set(x / U, .03, y / U); o.rotation.set(0, 0, 0); o.scale.set(s, 1, s); o.updateMatrix(); wm.setMatrixAt(i, o.matrix) }); wm.frustumCulled = false; g.add(wm);
    /* embers that drift up around you */
    const n = G3.coarse ? 50 : 110, eg = new T.BufferGeometry(); this.em = Array.from({ length: n }, () => [Math.random() * 26 - 13, Math.random() * 5, Math.random() * 20 - 10, .25 + Math.random() * .5]); eg.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); this.emG = new T.Points(eg, new T.PointsMaterial({ map: G3.halo, color: '#ff9a3c', size: .22, transparent: true, opacity: .9, depthWrite: false, blending: T.AdditiveBlending })); this.emG.frustumCulled = false; g.add(this.emG) },

  draw(G3, t, dt) {
    const S = G3.S, z = S.zs, U = G3.U; if (!z.pools || !this.poolP) return;
    this.poolP(z.pools, (m, q) => { const k = q.r / U * 1.12 * (.3 + .7 * q.a) * Math.min(1, q.t / 1.2 + .15); m.position.set(q.x / U, .035, q.y / U); m.rotation.z = q.ry; m.scale.set(k, k, 1) });
    const L = z.pools.filter(q => q.lit > 0), F = []; for (const q of L) for (let i = 0; i < (q.r > 45 ? 7 : 4); i++) { const a = q.ry + i * 2.4, d = q.r * .3 * Math.sqrt(i); F.push([q.x + Math.cos(a) * d, q.y + Math.sin(a) * d, Math.min(1, q.lit * 1.5, (4.2 - q.lit) * 4 + .2), i + q.ry]) }
    this.glowP(L, (m, q) => { const k = q.r / U * 1.3 * (1 + .05 * Math.sin(t * 14 + q.ry)); m.position.set(q.x / U, .045, q.y / U); m.rotation.z = q.ry; m.scale.set(k, k, 1) });
    this.flameP(F, (m, f) => { const k = f[2] * (.85 + .25 * Math.sin(t * 17 + f[3] * 3)); m.position.set(f[0] / U, .1, f[1] / U); m.scale.set(.75 * f[2], 1.15 * k, .75 * f[2]) });
    this.lobP(S.warn.filter(w => w.lob), (m, w) => { const q = 1 - w.t / (w.T || 1.1); m.position.set((w.lob[0] + (w.x - w.lob[0]) * q) / U, 1.9 * (1 - q) + Math.sin(q * Math.PI) * 3.2 + .1, (w.lob[1] + (w.y - w.lob[1]) * q) / U) });
    this.dropP(S.warn.filter(w => w.drop), (m, w) => { m.position.set(w.x / U, .3 + w.t * 11, w.y / U); m.rotation.set(t * 9, 0, 1.2) });
    this.vatV.forEach((v, i) => { const q = z.vats[i], k = q.tip ? Math.min(1, q.tt * 3.4) : 0, e = k * k * (3 - 2 * k) * 1.25; v.o.rotation.set(Math.sin(q.an) * e, 0, -Math.cos(q.an) * e); v.o.position.y = Math.sin(e) * .35; v.s.visible = !q.tip });
    /* the figures turn to face you, but only while you are not close enough to be sure */
    this.faceV.forEach((o, i) => { const d = hyp(S.p.x - (FACES[0] + (i - 1) * 105), S.p.y - FACES[1]); if (d > 330 && o.fig) o.fig.rotation.y = Math.atan2(S.p.x - (FACES[0] + (i - 1) * 105), S.p.y - FACES[1]); if (i === 1 && o.fig) o.fig.visible = !z.woke });
    if (this.strM) this.strM.opacity = .5 + .06 * Math.sin(t * 7) + .04 * Math.sin(t * 17);
    const P = this.emG.geometry.attributes.position, cx = S.p.x / U, cz = S.p.y / U; this.em.forEach((e, i) => { e[1] += e[3] * dt; if (e[1] > 5) { e[1] = 0; e[0] = Math.random() * 26 - 13 + cx; e[2] = Math.random() * 20 - 10 + cz } let x = e[0], y = e[2]; if (x - cx > 13) e[0] -= 26; if (x - cx < -13) e[0] += 26; if (y - cz > 10) e[2] -= 20; if (y - cz < -10) e[2] += 20; P.setXYZ(i, e[0] + Math.sin(t * .8 + i) * .3, e[1], e[2]) }); P.needsUpdate = true },
  map(c, k, ox, oy) { c.fillStyle = '#c79a4e'; for (const [x, y] of VATS) c.fillRect(ox + x * k - 1, oy + y * k - 1, 2, 2); c.fillStyle = '#e58cff'; c.beginPath(); c.arc(ox + RIND[0] * k, oy + RIND[1] * k, 2.2, 0, TAU); c.fill() }
});
}
