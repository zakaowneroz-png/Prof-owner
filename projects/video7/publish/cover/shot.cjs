const { chromium } = require('playwright');
(async () => { const b = await chromium.launch();
 for (const [s, out] of [[2, 'video7-cover-4k.png'], [1, 'video7-cover-1080.png']]) {
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: s });
  await p.goto('file://' + __dirname + '/cover.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  await p.screenshot({ path: __dirname + '/' + out }); }
 await b.close(); })();
