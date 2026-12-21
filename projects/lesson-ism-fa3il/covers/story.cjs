// node covers/story.cjs
const {chromium}=require('playwright'),path=require('path');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+path.resolve(__dirname,'story.html'));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
const r=path.resolve(__dirname,'../renders');await p.screenshot({path:r+'/story-youtube.png'});await b.close()})()
