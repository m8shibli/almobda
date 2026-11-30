// Renders the overlay for given times over real source frames -> build/prev_*.jpg
// Usage: node preview.js <source> t1 t2 ...
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const src = process.argv[2], times = process.argv.slice(3).map(Number);
fs.mkdirSync('build', { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.error('page error:', e.message));
  await p.goto('file://' + path.resolve(__dirname, 'overlay.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction('window.READY');
  for (const t of times) {
    await p.evaluate(t => window.render(t), t);
    await p.screenshot({ path: `build/ov_${t}.png`, omitBackground: true });
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(t), '-i', src, '-i', `build/ov_${t}.png`, '-filter_complex', '[0:v]scale=1080:1920[a];[a][1:v]overlay', '-frames:v', '1', '-q:v', '3', `build/prev_${t}.jpg`]);
  }
  await b.close();
})();
