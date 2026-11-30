// Renders the transparent overlay (overlay.html) to a lossless PNG-in-MOV per worker + exports the sound cue sheet.
// Usage: node render.js [outDir] [workers]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const outDir = path.resolve(process.argv[2] || 'build'), WORKERS = +(process.argv[3] || 4), FPS = 30;
fs.mkdirSync(outDir, { recursive: true });
const url = 'file://' + path.resolve(__dirname, 'overlay.html');
async function open(b) {
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.error('page error:', e.message));
  await p.goto(url); await p.evaluate(() => document.fonts.ready); await p.waitForFunction('window.READY');
  return p;
}
(async () => {
  const b = await chromium.launch();
  const probe = await open(b);
  const { cues, duration, n } = await probe.evaluate(() => ({ cues: window.CUES, duration: window.DURATION, n: window.NFRAMES }));
  fs.writeFileSync(path.join(outDir, 'cues.json'), JSON.stringify({ duration, cues }, null, 1));
  await probe.evaluate(() => window.render(11.0));
  const blank = await probe.screenshot({ type: 'png', omitBackground: true });
  await probe.close();
  const per = Math.ceil(n / WORKERS); let done = 0; const segs = [];
  await Promise.all([...Array(WORKERS)].map(async (_, w) => {
    const a = w * per, e = Math.min(n, a + per); if (a >= e) return;
    const seg = path.join(outDir, `ov_${w}.mov`); segs[w] = seg;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-c:v', 'png', '-pix_fmt', 'rgba', seg]);
    ff.stderr.on('data', d => process.stderr.write(d));
    const p = await open(b);
    for (let f = a; f < e; f++) {
      const active = await p.evaluate(t => window.render(t), f / FPS);
      const buf = active ? await p.screenshot({ type: 'png', omitBackground: true }) : blank;
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (++done % 300 === 0) console.log(`${done}/${n}`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await p.close();
  }));
  await b.close();
  fs.writeFileSync(path.join(outDir, 'segments.txt'), segs.filter(Boolean).map(s => `file '${s}'`).join('\n'));
  console.log('overlay done');
})();
