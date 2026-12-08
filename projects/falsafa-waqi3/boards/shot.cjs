const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const scale=+(process.env.SCALE||1);
for(const f of process.argv.slice(2)){const p=await b.newPage({viewport:{width:1920,height:1200},deviceScaleFactor:scale});
await p.goto('file://'+require('path').resolve(f));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
await p.locator('body').screenshot({path:f.replace('.html','.png')});}
await b.close()})();
