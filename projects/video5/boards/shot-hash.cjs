const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const [f,...ks]=process.argv.slice(2);
for(const k of ks){const p=await b.newPage({viewport:{width:2400,height:1200}});
await p.goto('file://'+require('path').resolve(f)+'#'+k);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
await p.locator('body').screenshot({path:`04-${k}.png`});}await b.close()})();
