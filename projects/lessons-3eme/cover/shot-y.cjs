const { chromium } = require('playwright');
(async () => { const b = await chromium.launch();
 for (const v of ['v1','v2','v3','v4']) { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + __dirname + '/cover-yellow.html#' + v); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: __dirname + '/y-' + v + '.png' }); await p.close(); }
 await b.close(); })();
