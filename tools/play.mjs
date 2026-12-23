// Runs the game in its own hidden Chrome, plays a script in it and saves pictures. Several can run at once.
//   node tools/play.mjs script.js outPrefix [page]      page default: 3d/index.html
// The script runs inside the page after the game has loaded. A line "//SHOT name" saves outPrefix_name.png of the moment (and starts a new chunk;
// keep things you need later on window). Helpers in the page: L (window.__lt), wait(ms), go(zone0based,night,seed=7) enters a zone on that map, run(frames,input) plays frames,
// draw() draws one frame, look(kind or boss object, dist) puts one on show next to the player with nothing else around. A chunk's returned value is printed.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const [, , file, out = 'shot', page = '3d/index.html'] = process.argv, sleep = ms => new Promise(r => setTimeout(r, ms));
/* two test browsers on this computer at a time (LTMAX=n for more): wait for a free place (Windows runs out of room for new programs otherwise) */
let slot = null; const alive = p => { try { process.kill(p, 0); return true; } catch { return false; } };
for (let t = 0; !slot && t < 600; t++) { for (let i = 0; i < (+process.env.LTMAX || 2) && !slot; i++) { const f = path.join(os.tmpdir(), 'ltslot' + i); try { fs.writeFileSync(f, String(process.pid), { flag: 'wx' }); slot = f; } catch { try { if (!alive(+fs.readFileSync(f, 'utf8') || 0)) fs.rmSync(f, { force: true }); } catch { } } } if (!slot) await sleep(400 + Math.random() * 300); }
process.on('exit', () => { try { if (slot) fs.rmSync(slot, { force: true }); } catch { } });
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ltplay-'));
const ch = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--window-size=1280,800', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--no-first-run', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
let port; for (let i = 0; i < 100 && !port; i++) { await sleep(200); try { port = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { } }
const tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(), ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const wait = new Map(), errs = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { wait.get(d.id)?.(d); wait.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errs.push(d.params.args.map(a => a.description || a.value).join(' ')); };
const cmd = (method, params = {}) => new Promise(r => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async s => { const r = (await cmd('Runtime.evaluate', { expression: `(async()=>{${s}\n})()`, awaitPromise: true, returnByValue: true })).result; return r?.exceptionDetails ? 'ERROR ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) : r?.result?.value; };
const quit = c => { try { ws.close(); } catch { } ch.kill(); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { } process.exit(c); }, 600); };
setTimeout(() => { console.log('TIMED OUT after 4 minutes'); quit(1); }, 240000);
await cmd('Runtime.enable'); await cmd('Page.enable'); await cmd('Network.enable'); await cmd('Network.setCacheDisabled', { cacheDisabled: true });
await cmd('Page.navigate', { url: 'http://127.0.0.1:' + (process.env.LTPORT || 8769) + '/' + page });
for (let i = 0; i < 120; i++) { await sleep(300); if (await ev('return document.readyState==="complete"&&(!!window.__lt||!location.href.includes("3d/index"))')) break; }
await sleep(2500);
await ev(`window.ZN=${+process.env.ZN||0};window.SD=${+process.env.SD||7};window.L=window.__lt;window.wait=ms=>new Promise(r=>setTimeout(r,ms));if(L){window.confirm=()=>true;
 Object.defineProperty(document,'hidden',{get:()=>false});let tt=50;window.draw=(dt=.016)=>L.draw(tt+=dt,dt);
 window.go=async(z,n=1,seed=7)=>{L.jump(z,n,seed);for(let i=0;i<150&&L.mode!=='play';i++)await wait(100);await wait(400);document.getElementById('zcard').classList.remove('on');return L.mode};
 window.run=(n,o={})=>{for(let i=0;i<n&&L.mode==='play';i++){L.step(1/60,{x:0,y:0,fire:false,ang:0,...(typeof o==='function'?o(i):o)});if(i%2===0)L.draw(tt+=.033,.033)}return L.mode};
 window.look=(k,d=0)=>{L.S.en=[];L.S.queue=[];L.S.dusk=9999;const p=L.S.p,at={x:p.x+(d||110),y:p.y-40};const e=typeof k==='object'?L.spawn('boss',at,null,k):L.spawn(k,at);e.x=at.x;e.y=at.y;e.born=3;return e}}`);
const parts = fs.readFileSync(file, 'utf8').split(/^\/\/SHOT +(\S+).*$/m);
for (let i = 0; i < parts.length; i += 2) {
  const v = await ev(parts[i]); if (v !== undefined) console.log(typeof v === 'string' ? v : JSON.stringify(v));
  if (parts[i + 1]) { const r = await cmd('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${out}_${parts[i + 1]}.png`, Buffer.from(r.result.data, 'base64')); console.log('saved', `${out}_${parts[i + 1]}.png`); }
}
console.log(errs.length ? 'PAGE ERRORS:\n' + [...new Set(errs)].slice(0, 12).join('\n').slice(0, 3000) : 'no page errors'); quit(0);
