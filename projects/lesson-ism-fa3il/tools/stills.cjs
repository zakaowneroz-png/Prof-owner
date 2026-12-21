// node stills.cjs <outdir>: صورة لآخر كل مشهد + كشف الفايض
const {chromium}=require('playwright'),path=require('path');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:process.env.PAGE?{width:1080,height:1920}:{width:1920,height:1080}});
await p.goto('file://'+path.resolve(__dirname,'../comp/'+(process.env.PAGE||'index.html').split('#')[0])+(process.env.PAGE?.includes('#')?'#'+process.env.PAGE.split('#')[1]:''));await p.evaluate(()=>document.fonts.ready);
const T=await p.evaluate(()=>S.map((s,i)=>(S[i+1]?S[i+1][0]:DUR)-.05));p.on('pageerror',e=>console.log(e));
for(let i=0;i<T.length;i++){await p.evaluate(t=>seek(t),T[i]);const o=await p.evaluate(()=>over());if(o.length)console.log(i,T[i],o.join(' | '));
await p.screenshot({path:`${process.argv[2]}/${String(i).padStart(2,'0')}.png`})}
await b.close()})();
