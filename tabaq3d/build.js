// tabaq3d – blank-ish Instagram templates meant to be written on.
// Subtle one-colour icon pattern, logo top-right, @user + Instagram icon at the bottom.
// usage: node build.js [texts.json]   (texts.json -> extra text versions, see texts.example.json)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'out');
const SIZES = { story: [1080, 1920], post: [1080, 1350] };

const PAL = {
  navy:   { bg: '#0F172A', ink: '#FFFFFF', icon: 0.13, n: ['#F1F5F9', '#CBD5E1', '#94A3B8'], a: ['#FF7B3D', '#E85A1A', '#C4450F'] },
  light:  { bg: '#F1F5F9', ink: '#0F172A', icon: 0.11, n: ['#1E293B', '#0F172A', '#0A1020'], a: ['#FF7B3D', '#E85A1A', '#C4450F'] },
  white:  { bg: '#FFFFFF', ink: '#0F172A', icon: 0.10, n: ['#1E293B', '#0F172A', '#0A1020'], a: ['#FF7B3D', '#E85A1A', '#C4450F'] },
  orange: { bg: '#FF7B3D', ink: '#0F172A', icon: 0.16, n: ['#FFFFFF', '#E2E8F0', '#CBD5E1'], a: ['#0F172A', '#0B1222', '#070C18'] },
};

const slab = (cx, cy, hw, hh, t, s) =>
  `<path d="M${cx - hw} ${cy}L${cx} ${cy + hh}L${cx} ${cy + hh + t}L${cx - hw} ${cy + t}Z" fill="${s[1]}"/>` +
  `<path d="M${cx + hw} ${cy}L${cx} ${cy + hh}L${cx} ${cy + hh + t}L${cx + hw} ${cy + t}Z" fill="${s[2]}"/>` +
  `<path d="M${cx - hw} ${cy}L${cx} ${cy - hh}L${cx + hw} ${cy}L${cx} ${cy + hh}Z" fill="${s[0]}"/>`;
const logo = (p) => slab(540, 607, 240, 120, 42, p.n) + slab(540, 519, 240, 120, 42, p.n) + slab(540, 431, 240, 120, 42, p.a);

// outline icons, 100x100 box
const ICONS = [
  '<path d="M22 92V22H78V92M12 92H88M22 44H78M40 44V58H60V44M50 58V68M36 92V80H64V92"/>',                    // printer
  '<circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="27"/><circle cx="50" cy="50" r="12"/><circle cx="50" cy="50" r="3"/>', // spool
  '<path d="M38 8H62V28H38ZM32 28H68V46H32ZM40 46L50 66L60 46M50 66V70M50 78V92"/>',                         // nozzle
  '<path d="M10 30L50 12L90 30L50 48ZM10 46L50 64L90 46M10 62L50 80L90 62"/>',                              // layers
  '<path d="M50 8L88 28V72L50 92L12 72V28ZM12 28L50 48L88 28M50 48V92"/>',                                  // cube
  '<circle cx="50" cy="50" r="33" stroke-width="12" stroke-dasharray="9.7 9.7"/><circle cx="50" cy="50" r="26"/><circle cx="50" cy="50" r="11"/>', // gear
  '<path d="M16 80H84M30 80V56H70V80M50 56V30M38 30H62M34 18H66"/>',                                        // bed + part
  '<path d="M10 70C25 30 40 90 55 50S80 40 90 30M10 86H90"/>',                                              // filament strand
];

function pattern(W, H, p, avoid) {
  let s = '';
  const step = 190, size = 78;
  let r = 0;
  for (let y = 60; y < H; y += step * 0.9, r++) {
    for (let x = (r % 2 ? step / 2 : 0) - 20, c = 0; x < W + 40; x += step, c++) {
      if (avoid.some((a) => x + size > a[0] && x < a[2] && y + size > a[1] && y < a[3])) continue;
      const i = (r * 3 + c * 5) % ICONS.length;
      const rot = (((r * 7 + c * 13) % 5) - 2) * 7;
      s += `<g transform="translate(${x} ${y}) rotate(${rot} ${size / 2} ${size / 2}) scale(${size / 100})">${ICONS[i]}</g>`;
    }
  }
  return `<g fill="none" stroke="${p.ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" opacity="${p.icon}">${s}</g>`;
}

function page(palKey, sizeKey, text) {
  const p = PAL[palKey], [W, H] = SIZES[sizeKey], story = sizeKey === 'story';
  const logoK = 0.2, lw = 480 * logoK, lh = 458 * logoK, lx = W - 70 - lw, ly = story ? 210 : 80;
  const hy = H - (story ? 230 : 70); // handle bottom edge
  const avoid = [[lx - 30, ly - 30, lx + lw + 30, ly + lh + 30], [W / 2 - 230, hy - 110, W / 2 + 230, hy + 40]];
  const zTop = ly + lh + 50, zBot = hy - 90;
  const txt = text && text.html ? `<div class="txt" style="top:${zTop}px;height:${zBot - zTop}px">${text.html}</div>` : text ? `<div class="txt" style="top:${zTop}px;height:${zBot - zTop}px">${text.title ? `<h1>${text.title}</h1>` : ''}${text.body ? `<p>${text.body}</p>` : ''}</div>` : '';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  *{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;background:${p.bg};position:relative}
  svg.bg{position:absolute;inset:0}
  .ig{position:absolute;left:0;right:0;top:${hy - 38}px;display:flex;justify-content:center;align-items:center;gap:12px;color:${p.ink};opacity:.9;
    font:700 30px/1 'Poppins','Montserrat','DejaVu Sans',sans-serif;letter-spacing:.5px}
  .txt{position:absolute;left:90px;right:90px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;direction:rtl;
    font-family:'Cairo','Noto Kufi Arabic','Noto Sans Arabic','DejaVu Sans',sans-serif;color:${p.ink}}
  h1{font-size:84px;line-height:1.25;font-weight:800;margin-bottom:28px}p{font-size:44px;line-height:1.6;opacity:.85}
  </style></head><body>
  <svg class="bg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
    ${pattern(W, H, p, avoid)}
    <g transform="translate(${lx} ${ly}) scale(${logoK}) translate(-300 -311)">${logo(p)}</g>
  </svg>
  <div class="ig"><svg width="34" height="34" viewBox="0 0 100 100" fill="none" stroke="${p.ink}" stroke-width="8" stroke-linecap="round">
    <rect x="8" y="8" width="84" height="84" rx="26"/><circle cx="50" cy="50" r="20"/><circle cx="73" cy="27" r="3" fill="${p.ink}"/></svg>
    <span>tabaq3d</span></div>${txt}</body></html>`;
}

module.exports = { page, PAL, SIZES };
if (require.main === module) (async () => {
  const texts = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) : [];
  const b = await chromium.launch(), pg = await (await b.newContext()).newPage();
  for (const size of Object.keys(SIZES)) {
    await pg.setViewportSize({ width: SIZES[size][0], height: SIZES[size][1] });
    fs.mkdirSync(path.join(OUT, size), { recursive: true });
    for (const pal of Object.keys(PAL)) {
      await pg.setContent(page(pal, size, null));
      await pg.screenshot({ path: path.join(OUT, size, `${pal}.png`) });
      for (const [i, t] of texts.entries()) {
        fs.mkdirSync(path.join(OUT, size + '-text'), { recursive: true });
        await pg.setContent(page(pal, size, t));
        await pg.screenshot({ path: path.join(OUT, size + '-text', `${i + 1}-${pal}.png`) });
      }
    }
  }
  await b.close();
})();
