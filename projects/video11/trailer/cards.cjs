const { chromium } = require('playwright');
const ids=['k1','k2','w1','w2','w3','w4','w5','t1','t2','end'];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const id of ids){await p.goto('about:blank');await p.goto('file://'+process.cwd()+'/cards.html#'+id);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);
await p.screenshot({path:'png/'+id+'.png',omitBackground:true});}await b.close();})();
