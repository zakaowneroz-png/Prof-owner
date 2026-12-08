const { chromium } = require('playwright');
(async () => { const b = await chromium.launch();
 for (const id of ['s1','s2','s3']) for (const [sc, tag] of [[1, '1080'], [2, '4k']]) {
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: sc });
  await p.goto('file://' + __dirname + '/story.html#' + id); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  await p.screenshot({ path: `${__dirname}/story-${id.slice(1)}-${tag}.png` }); }
 await b.close(); })();
