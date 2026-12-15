const { chromium } = require('playwright');
(async () => { const b = await chromium.launch();
 for (const id of ['s1','s2','s3']) { const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.goto('file://' + process.cwd() + '/story.html#' + id); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  await p.screenshot({ path: `story-${id.slice(1)}.png` }); }
 await b.close(); })();
