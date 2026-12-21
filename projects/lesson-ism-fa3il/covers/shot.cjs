const {chromium}=require('playwright'),path=require('path');(async()=>{const b=await chromium.launch();
for(const i of[1,2,3]){const p=await b.newPage({viewport:{width:1920,height:1080}});await p.goto('file://'+path.resolve(__dirname,'thumbs.html')+'#'+i);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.screenshot({path:path.resolve(__dirname,'../renders/thumb'+i+'.jpg'),type:'jpeg',quality:92})}await b.close()})()
