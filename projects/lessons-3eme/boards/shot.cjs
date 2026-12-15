const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const f of process.argv.slice(2)){const p=await b.newPage({viewport:{width:2400,height:1200},deviceScaleFactor:1});
await p.goto('file://'+require('path').resolve(f));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.locator('body').screenshot({path:f.replace('.html','.png')});}
await b.close()})();
