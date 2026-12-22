/* node tools/blender/z3/shrink.js : after the final renders, make the z3 textures smaller so the folder stays under 9 MB.
   Only shrinks pictures bigger than the wanted size, so running it twice does no harm. */
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync: run } = require('child_process');
const dir = path.join(__dirname, '../../../3d/models/z3'), want = { z3bride: [768, 448], z3price: [768, 448], z3chandler: [768, 448], z3hawker: [512, 448], z3hound: [512, 448], z3taper: [512, 448], ...Object.fromEntries(['rind', 'wall', 'crate', 'stall', 'mass', 'rack', 'vat', 'melt', 'candles'].map(n => ['z3' + n, [512, 288]])) };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'z3-')), width = b => { for (let i = 2; i < b.length;) { const m = b[i + 1], n = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return b.readUInt16BE(i + 7); i += 2 + n } };
let sum = 0;
for (const f of fs.readdirSync(dir)) { const file = path.join(dir, f), w = want[f.slice(0, -3)]; let s = fs.readFileSync(file, 'utf8');
  if (w) for (const [k, px] of [['map', w[0]], ['nmap', w[1]]]) s = s.replace(new RegExp('("' + k + '":"data:image/jpeg;base64,)([^"]+)'), (all, a, b) => { const j = Buffer.from(b, 'base64'); if (width(j) <= px) return all;
    fs.writeFileSync(tmp + '/a.jpg', j); run('ffmpeg', ['-loglevel', 'error', '-y', '-i', tmp + '/a.jpg', '-vf', `scale=${px}:${px}:flags=lanczos`, '-q:v', '4', tmp + '/b.jpg']); const o = fs.readFileSync(tmp + '/b.jpg'); return o.length < j.length ? a + o.toString('base64') : all });
  if (w) fs.writeFileSync(file, s); sum += s.length }
console.log((sum / 1048576).toFixed(2) + ' MB');
