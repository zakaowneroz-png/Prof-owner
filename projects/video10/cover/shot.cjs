const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: +(process.env.DSF||1) });
  for (const [img,out] of process.argv.slice(2).map(a=>a.split('='))) {
    await p.goto('about:blank'); await p.goto('file://' + process.cwd() + '/cover.html#' + img); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    await p.screenshot({ path: out, type: out.endsWith('.jpg')?'jpeg':'png', ...(out.endsWith('.jpg')?{quality:92}:{}) }); }
  await b.close(); })();
