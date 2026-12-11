// renders options.html#o1..o4 to option-N.jpg and a numbered 2x2 board
const { chromium } = require('playwright');
const path = require('path');
const out = process.argv[2] || __dirname;
(async () => {
  const b = await chromium.launch();
  const files = [];
  for (const n of [1, 2, 3, 4]) {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    await p.goto('file://' + __dirname + '/options.html#o' + n);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    const f = path.join(out, `option-${n}.jpg`);
    await p.screenshot({ path: f, type: 'jpeg', quality: 92 });
    files.push(f);
    await p.close();
  }
  const p = await b.newPage({ viewport: { width: 2240, height: 2120 } });
  await p.setContent(`<body style="margin:0;background:#0B0B0C;display:grid;grid-template-columns:repeat(4,1fr);gap:40px;padding:40px;font:900 64px sans-serif;color:#0B0B0C">` +
    files.map((f, i) => `<div style="position:relative"><img src="data:image/jpeg;base64,${require('fs').readFileSync(f).toString('base64')}" style="width:100%;border-radius:18px;display:block"><div style="position:absolute;top:24px;left:24px;width:100px;height:100px;border-radius:50px;background:#FFC400;display:grid;place-items:center">${i + 1}</div></div>`).join('') + `</body>`);
  await p.setViewportSize({ width: 2240, height: 1080 });
  await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(out, 'options-board.jpg'), type: 'jpeg', quality: 90, fullPage: true });
  await b.close();
})();
