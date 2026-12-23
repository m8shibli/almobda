const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.goto('file://' + __dirname + '/carousel.html');
  await p.evaluate(() => document.fonts.ready);
  const s = await p.$$('.s');
  for (let i = 0; i < s.length; i++) {
    await s[i].screenshot({ path: `${__dirname}/output/slide-${i + 1}.png` });
    const over = await s[i].evaluate(e => { const m = e.querySelector('main'); return m.scrollHeight - m.clientHeight; });
    if (over > 0) console.log('overflow', i + 1, over);
  }
  await b.close();
})();
