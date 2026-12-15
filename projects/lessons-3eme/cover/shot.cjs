const { chromium } = require('playwright');
(async () => { const [,, frame, out, scale] = process.argv; const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: +(scale||1) });
  await p.goto('file://' + __dirname + '/cover.html#' + frame); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  await p.screenshot({ path: out, type: out.endsWith('.jpg') ? 'jpeg' : 'png', quality: out.endsWith('.jpg') ? 95 : undefined }); await b.close(); })();
