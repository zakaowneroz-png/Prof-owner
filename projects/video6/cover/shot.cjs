const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const [w,s,out,...frames]=process.argv.slice(2);
  for (const fr of frames) { const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: +s });
    await p.goto('file://' + process.cwd() + '/cover.html#' + fr); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
    await p.screenshot({ path: out.replace('X', fr.replace('.jpg','')), type: out.endsWith('.jpg')?'jpeg':'png', ...(out.endsWith('.jpg')?{quality:92}:{}) }); await p.close(); }
  await b.close(); })();
