// node tools/stills.js out_dir t1 t2 ...   (renders stills from film/index.html)
const {chromium}=require('playwright');const path=require('path');
(async()=>{const [out,...ts]=process.argv.slice(2);
 const b=await chromium.launch({args:['--allow-file-access-from-files','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 p.on('console',m=>console.log('page:',m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('file://'+path.resolve(__dirname,'../film/index.html'));
 console.log(JSON.stringify(await p.evaluate(()=>window.ready)));
 for(const t of ts){const t0=Date.now();await p.evaluate(t=>seek(t),+t);await p.screenshot({path:`${out}/still_${(+t).toFixed(2)}.png`});console.log(t,Date.now()-t0,'ms');}
 await b.close();})();
