const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [img,out] of [["f1.jpg","c1.png"],["f2.jpg","c2.png"],["f3.jpg","c3.png"],["f4.jpg","c4.png"]]){const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+require('path').resolve('cover.html')+'#'+img);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
await p.screenshot({path:out});}await b.close()})();
