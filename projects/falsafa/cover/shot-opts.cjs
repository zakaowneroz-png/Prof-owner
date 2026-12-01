const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const fr = process.argv.slice(2);
 for (const f of fr) { const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.goto('file://' + process.cwd() + '/cover.html#' + f); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  await p.screenshot({ path: 'opt-' + f.replace('.jpg','') + '.png' }); }
 await b.close(); })();
