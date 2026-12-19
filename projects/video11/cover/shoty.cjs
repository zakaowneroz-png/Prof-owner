const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: +(process.env.DSF||1) });
  for (const [v,out] of process.argv.slice(2).map(a=>a.split('='))) {
    await p.goto('about:blank'); await p.goto('file://' + process.cwd() + '/'+(process.env.PAGE||'cover-yellow.html')+'#' + v); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    await p.screenshot({ path: out, type: 'jpeg', quality: 92 }); }
  await b.close(); })();
