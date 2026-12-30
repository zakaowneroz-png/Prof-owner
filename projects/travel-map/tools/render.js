// NODE_USE_ENV_PROXY=1 node tools/render.js stills 0 1.5 …        ← stills/sheet.jpg
// NODE_USE_ENV_PROXY=1 node tools/render.js video out.mp4 audio.wav  ← 4 عمال بالتوازي، 1080×1920 30fps
const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),fs=require('fs'),path=require('path'),server=require('./server.js');
const FPS=30;
(async()=>{const [mode,...a]=process.argv.slice(2),sv=await server(),b=await chromium.launch();
 const open=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(sv.url);await p.evaluate(()=>window.ready);return p};
 const grab=(p,t)=>p.evaluate(async t=>{seek(t);const u=cv.toDataURL('image/jpeg',.97);return u.slice(23)},t).then(s=>Buffer.from(s,'base64'));
 const pre=async(p,t0,t1)=>{const r=await p.evaluate(([x,y])=>preload(x,y),[t0,t1]);if(r.bad)console.log('⚠️ بلاطات ناقصة',r)};
 if(mode==='stills'){const p=await open(),dir=path.resolve(__dirname,'../stills');fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
  console.log(JSON.stringify(await p.evaluate(()=>info())));let n=0;
  for(const t of a){await pre(p,+t,+t);fs.writeFileSync(`${dir}/${String(n++).padStart(2,'0')}.jpg`,await grab(p,+t))}
  execFileSync('ffmpeg',['-y','-v','error','-i',dir+'/%02d.jpg','-vf',`scale=400:-1,tile=5x${Math.ceil(a.length/5)}:padding=6`,'-frames:v','1',dir+'/sheet.jpg'])}
 else{const [out,audio]=a,p0=await open(),N=Math.round(await p0.evaluate(()=>DUR)*FPS);await p0.close();const K=4,parts=[],T=Date.now();
  await Promise.all(Array.from({length:K},async(_,k)=>{const n0=Math.round(N*k/K),n1=Math.round(N*(k+1)/K),f=`${out}.part${k}.mp4`;parts[k]=f;const b2=await chromium.launch(),p=await b2.newPage({viewport:{width:1080,height:1920}});await p.goto(sv.url);await p.evaluate(()=>window.ready);await pre(p,n0/FPS,n1/FPS);
   const ff=spawn('ffmpeg',['-y','-v','error','-threads','1','-f','image2pipe','-c:v','mjpeg','-framerate',String(FPS),'-i','-','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','medium','-crf','16','-bf','0',f],{stdio:['pipe','inherit','inherit']});
   for(let n=n0;n<n1;n++){const buf=await grab(p,n/FPS);if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if((n-n0)%60===0)console.log(`w${k} ${n-n0}/${n1-n0} ${((Date.now()-T)/1000).toFixed(0)}s`)}
   ff.stdin.end();await new Promise(r=>ff.on('close',r));await b2.close()}));
  fs.writeFileSync(out+'.txt',parts.map(f=>`file '${path.resolve(f)}'`).join('\n'));
  execFileSync('ffmpeg',['-y','-v','error','-f','concat','-safe','0','-i',out+'.txt',...(audio?['-i',audio,'-map','0:v','-map','1:a','-c:a','aac','-b:a','256k','-ar','48000','-t',String(N/FPS)]:[]),'-c:v','copy','-movflags','+faststart',out]);
  parts.forEach(f=>fs.unlinkSync(f));fs.unlinkSync(out+'.txt');console.log('done',out,((Date.now()-T)/1000).toFixed(0)+'s')}
 await b.close();sv.close()})();
