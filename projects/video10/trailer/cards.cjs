const { chromium } = require('playwright');
const ids=['k1','k2','y2008','y2010','y2011','y2013','y2017','y2018','y2020','y2022','t1','t2','end'];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const id of ids){await p.goto('about:blank');await p.goto('file://'+process.cwd()+'/cards.html#'+id);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);
await p.screenshot({path:'png/'+id+'.png',omitBackground:true});}await b.close();})();
