const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 });
  for (const id of ['s1','s2','s3']) { await p.goto('about:blank'); await p.goto('file://' + process.cwd() + '/story.html#' + id);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400); await p.screenshot({ path: `../renders/story-${id.slice(1)}.png` }); }
  await b.close(); })();
