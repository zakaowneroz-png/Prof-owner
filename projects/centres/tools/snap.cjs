// quick stills: node tools/snap.cjs out.jpg t1,t2,...  (renders E.render(t) directly)
const {chromium}=require('playwright');const path=require('path');
(async()=>{const [out,ts]=process.argv.slice(2);const T=ts.split(',').map(Number);
const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+path.resolve('comp/index.html'));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
const files=[];for(const t of T){await p.evaluate(t=>{document.querySelectorAll('video').forEach(v=>{const s=+v.dataset.start;v.currentTime=Math.max(0,t-s)});window.EDIT.render(t)},t);
await p.waitForTimeout(700);const f=`/tmp/claude-0/s/070446400155/scratchpad/s_${t}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:80});files.push(f)}
await b.close();
const {execSync}=require('child_process');
execSync(`python3 -c "
from PIL import Image,ImageDraw
fs='${files.join(' ')}'.split();ts='${T.join(' ')}'.split()
n=len(fs);cols=min(n,5);rows=(n+cols-1)//cols;W,H=324,576
c=Image.new('RGB',(cols*W,rows*H),'#222')
for i,(f,t) in enumerate(zip(fs,ts)):
  im=Image.open(f).resize((W,H));ImageDraw.Draw(im).text((8,8),t,fill='yellow');c.paste(im,((i%cols)*W,(i//cols)*H))
c.save('${out}')"`)})();
