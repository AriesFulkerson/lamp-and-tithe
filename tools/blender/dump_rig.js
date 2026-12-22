// node dump_rig.js snuffer  -> rigs/snuffer.json : bones, inverse binds and motions of a packed model, for kit.py's rig_human()
const fs = require('fs'); global.window = global; const n = process.argv[2];
require('../../3d/models/' + n + '.js'); const m = MODELS[n === 'lamplighter' ? 'hero' : n];
const f = new Float32Array(Uint8Array.from(Buffer.from(m.inv, 'base64')).buffer);
fs.mkdirSync(__dirname + '/rigs', { recursive: true });
fs.writeFileSync(__dirname + '/rigs/' + n + '.json', JSON.stringify({ bones: m.bones, inv: [...f], clips: m.clips }));
console.log(n, m.bones.map(b => b[0]).join(' '), '|', Object.keys(m.clips).join(' '));
