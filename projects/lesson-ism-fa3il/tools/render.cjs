// node render.cjs <out.mp4> [scale=1] [from] [to] : رندر سريع، الفريمات الثابتة كتعاود بلا تصوير. الشورتس: PAGE="short.html#1"
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{spawn,execFileSync}=require('child_process');
const [out,sc='1',f='0',t]=process.argv.slice(2),FPS=30,N=4;
(async()=>{const url='file://'+path.resolve(__dirname,'../comp/'+(process.env.PAGE||'index.html').split('#')[0])+(process.env.PAGE?.includes('#')?'#'+process.env.PAGE.split('#')[1]:'');
const parts=await Promise.all([...Array(N).keys()].map(async w=>{const b=await chromium.launch(),p=await b.newPage({viewport:process.env.PAGE?{width:1080,height:1920}:{width:1920,height:1080},deviceScaleFactor:+sc});
 await p.goto(url);await p.evaluate(()=>document.fonts.ready);const D=t?+t:await p.evaluate(()=>DUR),a0=Math.round(f*FPS),tot=Math.round(D*FPS)-a0,a=a0+Math.floor(tot*w/N),z=a0+Math.floor(tot*(w+1)/N),file=`${out}.p${w}.mp4`;
 const ff=spawn('ffmpeg',['-nostdin','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','16','-g','60','-threads','1','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',file].map(String).filter((x,i,l)=>1),{stdio:['pipe','inherit','inherit']});
 let key=null,buf,shots=0;for(let i=a;i<z;i++){const k=await p.evaluate(t=>seek(t),i/FPS);if(k!==key){buf=await p.screenshot({type:'jpeg',quality:95});key=k;shots++}
  if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}
 ff.stdin.end();await new Promise((r,j)=>ff.on('close',c=>c?j(Error('ffmpeg '+c)):r()));await b.close();console.log('جزء',w,z-a,'فريم،',shots,'صورة');return file}));
fs.writeFileSync(out+'.txt',parts.map(x=>`file '${path.resolve(x)}'\n`).join(''));
execFileSync('ffmpeg',['-nostdin','-v','error','-y','-f','concat','-safe','0','-i',out+'.txt','-c','copy',out]);parts.forEach(x=>fs.unlinkSync(x));fs.unlinkSync(out+'.txt')})();
