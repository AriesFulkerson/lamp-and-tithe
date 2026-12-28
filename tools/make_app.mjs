// Puts the game inside the Android app: 3d/ -> android/app/src/main/assets/www (light models only, nothing from the internet).
//   node tools/make_lite.mjs && node tools/make_app.mjs && (cd android && ./gradlew assembleRelease)
import fs from 'node:fs';const OUT='android/app/src/main/assets/www',KEEP='android/web';
fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT+'/zones',{recursive:true});fs.mkdirSync(KEEP,{recursive:true});
const get=async(u,f)=>{if(!fs.existsSync(f)){const r=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140 Safari/537.36'}});if(!r.ok)throw Error(r.status+' '+u);fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()))}return f};
let s=fs.readFileSync('3d/index.html','utf8');const three=/<script src="(https:\/\/cdn[^"]+three\.min\.js)"/.exec(s)[1],css=/<link rel="stylesheet" href="(https:\/\/fonts[^"]+)">/.exec(s)[1];
await get(three,KEEP+'/three.min.js');await get(css.replace(/&amp;/g,'&'),KEEP+'/fonts-src.css');
/* only the Latin letters the game uses */
let n=0,out='';for(const b of fs.readFileSync(KEEP+'/fonts-src.css','utf8').split('/* ').slice(1)){if(!b.startsWith('latin */'))continue;const u=/url\((https:[^)]+)\)/.exec(b)[1],f='font'+(n++)+'.woff2';await get(u,KEEP+'/'+f);out+=b.slice(8).replace(u,f)}fs.writeFileSync(KEEP+'/fonts.css',out);
s=s.replace(three,'three.min.js').replace(css,'fonts.css');if(/src="https?:|href="https?:/.test(s))throw Error('something still comes from the internet');
fs.writeFileSync(OUT+'/index.html',s);for(const f of fs.readdirSync(KEEP))if(f!=='fonts-src.css')fs.copyFileSync(KEEP+'/'+f,OUT+'/'+f);
for(const f of fs.readdirSync('3d'))if(f.endsWith('.js')&&s.includes(f+'?'))fs.copyFileSync('3d/'+f,OUT+'/'+f);else if(f.endsWith('.js'))console.log('left out',f);
for(const f of fs.readdirSync('3d/zones'))if(f.endsWith('.js'))fs.copyFileSync('3d/zones/'+f,OUT+'/zones/'+f);fs.cpSync('3d/lite',OUT+'/lite',{recursive:true});console.log('app pages ready',n,'fonts');
