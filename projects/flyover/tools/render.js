// node tools/render.js out.mp4 fps subframes [audio.wav] [t0] [t1]
const {chromium}=require('playwright');const path=require('path');const {spawn}=require('child_process');
(async()=>{const [out,fps,sub,audio,t0='0',t1=String(14.5*0.85)]=process.argv.slice(2);const FPS=+fps;
 const b=await chromium.launch({args:['--allow-file-access-from-files','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'].concat(process.platform==='win32'?['--enable-gpu','--use-angle=d3d11']:[])});
 const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('file://'+path.resolve(__dirname,'../film/index.html')+'?cfg='+encodeURIComponent(JSON.stringify({subframes:+sub,fps:FPS})));
 await p.evaluate(()=>window.ready);
 const n0=Math.round(+t0*FPS), n1=Math.round(+t1*FPS);
 const args=['-y','-v','error','-f','image2pipe','-framerate',String(FPS),'-i','-'];
 if(audio&&audio!=='-')args.push('-ss',String(n0/FPS),'-i',audio,'-c:a','aac','-b:a','256k','-shortest');
 args.push('-c:v','libx264','-preset','slow','-crf','14','-pix_fmt','yuv420p','-r',String(FPS),'-movflags','+faststart',out);
 const ff=spawn('ffmpeg',args,{stdio:['pipe','inherit','inherit']});
 const T=Date.now();
 for(let n=n0;n<n1;n++){await p.evaluate(t=>seek(t),n/FPS);const buf=await p.screenshot({type:'png'});
  if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));
  if(n%30===0)console.log(`frame ${n}/${n1} ${((Date.now()-T)/1000).toFixed(0)}s`);}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('done',out);})();
