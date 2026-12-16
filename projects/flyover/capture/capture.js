// Capture @zakaria.faykhi profile: base page (layers hidden) + each layer alone on transparent bg.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const OUT=process.argv[2];
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:2,locale:'fr-FR',colorScheme:'light'});
 await p.goto('https://www.instagram.com/zakaria.faykhi/',{waitUntil:'networkidle',timeout:60000}).catch(e=>console.log(e.message));
 await p.waitForTimeout(2500);await p.keyboard.press('Escape');
 const x=p.locator('svg[aria-label="Fermer"]').first();if(await x.count())await x.click().catch(()=>{});
 for(let i=0;i<10;i++){await p.mouse.wheel(0,1200);await p.waitForTimeout(600);}
 await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(1500);
 // wait for every image
 await p.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));});
 const info=await p.evaluate(()=>{
  const kill=[];
  // sticky/fixed bars, dialogs, "show more" button
  for(const el of document.querySelectorAll('body *')){const cs=getComputedStyle(el);if((cs.position==='fixed'||cs.position==='sticky')&&el.getBoundingClientRect().height<200)kill.push(el);}
  for(const el of document.querySelectorAll('[role=dialog]'))kill.push(el);
  for(const el of document.querySelectorAll('a,button,div[role=button]'))if(/Afficher plus/.test(el.textContent)&&el.textContent.length<80)kill.push(el);
  kill.forEach(e=>e.style.setProperty('display','none','important'));
  const R=e=>{const r=e.getBoundingClientRect();return{x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height}};
  const L=[];let n=0;const mark=(el,kind,extra={})=>{el.setAttribute('data-layer',`${kind}${n}`);L.push({id:`${kind}${n}`,kind,...R(el),...extra});n++;};
  const header=document.querySelector('header');
  const av=header&&(header.querySelector('canvas')?.parentElement||header.querySelector('img')?.closest('span,div'));
  // avatar: the biggest roundish img in header area
  const imgs=[...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.top+scrollY<330&&r.width>100});
  if(imgs[0]){let el=imgs[0];for(let k=0;k<4&&el.parentElement;k++){const r=el.parentElement.getBoundingClientRect();if(r.width>200)break;el=el.parentElement;}mark(el,'avatar');}
  // highlights
  const hl=[...document.querySelectorAll('li, div[role=button], div[role=menuitem]')].filter(e=>{const r=e.getBoundingClientRect(),y=r.top+scrollY;return y>300&&y<480&&r.width>70&&r.width<160&&r.height>90&&r.height<170;});
  const seen=new Set();for(const e of hl){const r=R(e);const k=Math.round(r.x/10);if(seen.has(k))continue;if([...seen].some(s=>Math.abs(s-k)<4))continue;seen.add(k);mark(e,'chip');}
  // posts
  const posts=[...document.querySelectorAll('a[href*="/p/"],a[href*="/reel/"]')];
  posts.forEach(a=>mark(a,'post',{href:a.getAttribute('href')}));
  const rect=e=>e?R(e):null;
  const user=[...document.querySelectorAll('h2,span,a')].find(e=>e.textContent.trim()==='zakaria.faykhi'&&e.getBoundingClientRect().top+scrollY<160);
  const footer=[...document.querySelectorAll('footer, nav')].pop();
  const tabs=[...document.querySelectorAll('a[role=tab], div[role=tablist], a[href$="/reels/"]')].map(R)[0];
  return{layers:L,H:document.documentElement.scrollHeight,user:rect(user),footer:rect(footer),tabs};
 });
 console.log(JSON.stringify({n:info.layers.length,H:info.H,user:info.user,footer:info.footer,tabs:info.tabs}));
 await p.setViewportSize({width:1440,height:info.H});await p.waitForTimeout(800);
 // full page, layers visible (reference) and hidden (base)
 await p.screenshot({path:path.join(OUT,'page-ref.png'),fullPage:true});
 await p.addStyleTag({content:'[data-layer]{visibility:hidden!important}'});
 await p.screenshot({path:path.join(OUT,'page-base.png'),fullPage:true});
 // each piece alone on transparent bg
 await p.addStyleTag({content:'html,body,body *{background-color:transparent!important;} body *{visibility:hidden!important} .solo, .solo *{visibility:visible!important}'});
 for(const l of info.layers){
  await p.evaluate(id=>{document.querySelectorAll('.solo').forEach(e=>e.classList.remove('solo'));const e=document.querySelector(`[data-layer="${id}"]`);e.classList.add('solo');e.style.setProperty('visibility','visible','important');},l.id);
  const pad=28;await p.screenshot({path:path.join(OUT,'layers',l.id+'.png'),omitBackground:true,clip:{x:l.x-pad,y:l.y-pad,width:l.w+2*pad,height:l.h+2*pad}});
 }
 fs.writeFileSync(path.join(OUT,'layout.json'),JSON.stringify(info,null,1));
 await b.close();
})();
