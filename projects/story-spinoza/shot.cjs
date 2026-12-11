const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: +(process.argv[2] || 1) });
  await p.goto('file://' + __dirname + '/story.html');
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  await p.screenshot({ path: require('path').resolve(__dirname, process.argv[3] || 'story.png') });
  await b.close();
})();
