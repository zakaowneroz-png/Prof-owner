// renders art-texts.html#A-V for A,V in 1..4 and one numbered board per painting
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const out = process.argv[2] || path.join(__dirname, 'text-options');
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  for (const a of [1, 2, 3, 4]) {
    const files = [];
    for (const v of [1, 2, 3, 4]) {
      const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
      await p.goto('file://' + __dirname + `/art-texts.html#${a}-${v}`);
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(300);
      const f = path.join(out, `art${a}-text${v}.jpg`);
      await p.screenshot({ path: f, type: 'jpeg', quality: 92 });
      files.push(f); await p.close();
    }
    const p = await b.newPage({ viewport: { width: 2240, height: 990 } });
    await p.setContent(`<body style="margin:0;background:#0B0B0C;display:grid;grid-template-columns:repeat(4,1fr);gap:40px;padding:40px;font:900 64px sans-serif;color:#0B0B0C">` +
      files.map((f, i) => `<div style="position:relative"><img src="data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}" style="width:100%;border-radius:18px;display:block"><div style="position:absolute;top:24px;left:24px;width:100px;height:100px;border-radius:50px;background:#FFC400;display:grid;place-items:center">${i + 1}</div></div>`).join('') + `</body>`);
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(out, `board-art${a}.jpg`), type: 'jpeg', quality: 90 });
    await p.close();
  }
  await b.close();
})();
