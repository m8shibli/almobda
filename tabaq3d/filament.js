// Product card for a filament: node filament.js [story|post] [navy|light|orange] [photo-file]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { page, PAL, SIZES } = require('./build.js');

const P = { badge: 'متوفر الآن', name: 'Hyper ABS Yellow', spec: '1.75mm  ·  1KG', brand: 'CREALITY', price: '9.35', cur: 'ر.ع.' };
const [size = 'story', pal = 'navy', photo = 'photo-filament-1.jpg'] = process.argv.slice(2);

const html = (p, story) => {
  const k = story ? 1 : 0.86, orange = p.bg === '#FF7B3D';
  const accent = orange ? p.ink : p.a[0];
  const pill = orange ? `background:${p.ink};color:#fff` : `background:${p.a[0]};color:#fff`;
  const img = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, photo)).toString('base64');
  return `<style>
   .o>*{flex-shrink:0}.o{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:${16 * k}px;font-family:'Noto Kufi Arabic','Noto Sans Arabic',sans-serif}
   .pill{${pill};font-size:${42 * k}px;font-weight:700;padding:${14 * k}px ${46 * k}px;border-radius:999px}
   .nm{direction:ltr;text-align:center;font-family:'DejaVu Sans',sans-serif;line-height:1.1}
   .nm small{display:block;font-size:${34 * k}px;letter-spacing:10px;font-weight:600;opacity:.7;margin-bottom:12px}
   .nm b{display:block;font-size:${84 * k}px;font-weight:800}
   .nm i{display:block;font-style:normal;font-size:${44 * k}px;font-weight:600;color:${accent};margin-top:10px;letter-spacing:4px}
   .o>.ph{width:100%;flex:1 1 0;min-height:0;border-radius:${40 * k}px;overflow:hidden;box-shadow:0 24px 50px rgba(0,0,0,.35)}
   .ph img{width:100%;height:100%;object-fit:cover;object-position:50% 52%;display:block}
   .now{display:flex;align-items:baseline;gap:14px;font-weight:800;direction:rtl}.now .n{font-size:${160 * k}px;line-height:1;color:${accent};font-family:'DejaVu Sans',sans-serif}
   .now .c{font-size:${54 * k}px}
  </style>
  <div class="o">
   <div class="pill">${P.badge}</div>
   <div class="nm"><small>${P.brand}</small><b>${P.name}</b><i>${P.spec}</i></div>
   <div class="ph"><img src="${img}"></div>
   <div class="now"><span class="n">${P.price}</span><span class="c">${P.cur}</span></div>
  </div>`;
};

(async () => {
  const b = await chromium.launch(), pg = await (await b.newContext()).newPage();
  await pg.setViewportSize({ width: SIZES[size][0], height: SIZES[size][1] });
  const dir = path.join(__dirname, 'out', 'filament-' + size); fs.mkdirSync(dir, { recursive: true });
  await pg.setContent(page(pal, size, { html: html(PAL[pal], size === 'story') }));
  const f = path.join(dir, `hyper-abs-yellow-${pal}.png`);
  await pg.screenshot({ path: f }); await b.close(); console.log(f);
})();
