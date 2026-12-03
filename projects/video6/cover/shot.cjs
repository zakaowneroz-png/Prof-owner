const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [fr,out,sc] of JSON.parse(process.argv[2])){const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:sc});
await p.goto('file://'+require('path').resolve('cover.html')+'#'+fr);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
await p.screenshot({path:out,type:'jpeg',quality:92});await p.close()}await b.close()})();
