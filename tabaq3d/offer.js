// Offer template: node offer.js   (put a product photo at tabaq3d/product.png to replace the drawn stand-in)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { page, PAL, SIZES } = require('./build.js');

const OFFER = { name: 'CREALITY SPARKX i7', sub: 'Color Combo', badge: 'متوفرة الآن للطلب', old: 279, now: 259, off: '10%', cur: 'ر.ع.' };

const printerArt = (p) => `
<svg viewBox="0 0 600 560" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="300" cy="530" rx="230" ry="16" fill="${p.ink}" opacity=".12"/>
  <rect x="150" y="20" width="300" height="86" rx="16" fill="${p.n[1]}"/>
  <rect x="150" y="20" width="300" height="20" rx="10" fill="${p.n[0]}"/>
  ${['#FF7B3D', '#F8FAFC', '#94A3B8', '#38BDF8'].map((c, i) => `<circle cx="${205 + i * 63}" cy="68" r="22" fill="${c}"/><circle cx="${205 + i * 63}" cy="68" r="8" fill="${p.bg}"/>`).join('')}
  <path d="M236 106V150M300 106V150M364 106V150" stroke="${p.n[2]}" stroke-width="5"/>
  <rect x="90" y="140" width="420" height="370" rx="26" fill="${p.n[0]}"/>
  <rect x="112" y="162" width="376" height="290" rx="14" fill="${p.bg}" opacity=".92"/>
  <rect x="112" y="162" width="376" height="290" rx="14" fill="none" stroke="${p.n[2]}" stroke-width="3"/>
  <rect x="120" y="250" width="360" height="14" rx="5" fill="${p.n[2]}"/>
  <rect x="262" y="262" width="76" height="62" rx="10" fill="${p.a[0]}"/><path d="M280 324h40l-10 24h-20z" fill="${p.n[1]}"/>
  <rect x="165" y="428" width="270" height="12" rx="5" fill="${p.n[1]}"/>
  ${Array.from({ length: 16 }, (_, i) => `<rect x="${252 + (i % 2) * 2}" y="${424 - i * 6}" width="${96 - (i % 2) * 4}" height="5" rx="2" fill="${p.a[i % 2 ? 0 : 1]}"/>`).join('')}
  <rect x="190" y="470" width="150" height="26" rx="8" fill="${p.bg}" opacity=".9"/>
  <rect x="440" y="470" width="42" height="26" rx="8" fill="${p.a[0]}"/>
  <rect x="120" y="496" width="360" height="8" rx="4" fill="${p.a[0]}" opacity=".7"/>
</svg>`;

const html = (p, story) => {
  const img = fs.existsSync(path.join(__dirname, 'product.png'))
    ? `<img src="data:image/png;base64,${fs.readFileSync(path.join(__dirname, 'product.png')).toString('base64')}" style="max-width:100%;max-height:100%;object-fit:contain;filter:drop-shadow(0 24px 30px rgba(0,0,0,.35))">`
    : printerArt(p);
  const accent = p.a[0], onAccent = p.bg === '#FF7B3D' ? '#FFFFFF' : '#FFFFFF';
  const pill = p.bg === '#FF7B3D' ? `background:${p.ink};color:#fff` : `background:${accent};color:#fff`;
  const k = story ? 1 : 0.86;
  return `<style>
   .o>*{flex-shrink:0}.o{width:100%;height:100%;gap:${14 * k}px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;font-family:'Noto Kufi Arabic','Noto Sans Arabic',sans-serif}
   .pill{${pill};font-size:${42 * k}px;font-weight:700;padding:${14 * k}px ${46 * k}px;border-radius:999px}
   .nm{direction:ltr;text-align:center;font-family:'DejaVu Sans',sans-serif;font-weight:800;line-height:1.05}
   .nm b{display:block;font-size:${88 * k}px;letter-spacing:1px}.nm i{display:block;font-style:normal;font-size:${48 * k}px;font-weight:600;color:${p.bg === '#FF7B3D' ? p.ink : accent};margin-top:10px;letter-spacing:6px;text-transform:uppercase}
   .art svg{height:100%;width:auto;max-width:100%}.o>.art{width:100%;flex:1 1 0;min-height:0;display:flex;align-items:center;justify-content:center;margin:0}
   .pr{display:flex;align-items:center;gap:${40 * k}px;direction:rtl}
   .old{font-size:${54 * k}px;opacity:.65;text-decoration:line-through;text-decoration-thickness:4px;font-weight:600}
   .now{display:flex;align-items:baseline;gap:14px;font-weight:800}.now .n{font-size:${170 * k}px;line-height:1;color:${p.bg === '#FF7B3D' ? p.ink : accent}}
   .now .c{font-size:${54 * k}px}
   .off{${pill};font-size:${40 * k}px;font-weight:800;padding:${10 * k}px ${30 * k}px;border-radius:${18 * k}px;transform:rotate(-4deg)}
   .sub{font-size:${36 * k}px;opacity:.8;font-weight:500}
  </style>
  <div class="o">
   <div class="pill">${OFFER.badge}</div>
   <div class="nm"><b>${OFFER.name}</b><i>${OFFER.sub}</i></div>
   <div class="art">${img}</div>
   <div class="pr"><div class="old">${OFFER.old} ${OFFER.cur}</div><div class="off">خصم <bdi dir="ltr">${OFFER.off}</bdi></div></div>
   <div class="now"><span class="n">${OFFER.now}</span><span class="c">${OFFER.cur}</span></div>
   <div class="sub">بعد الخصم الخاص من طرفي</div>
  </div>`;
};

(async () => {
  const b = await chromium.launch(), pg = await (await b.newContext()).newPage();
  for (const size of Object.keys(SIZES)) {
    await pg.setViewportSize({ width: SIZES[size][0], height: SIZES[size][1] });
    const dir = path.join(__dirname, 'out', 'offer-' + size); fs.mkdirSync(dir, { recursive: true });
    for (const pal of Object.keys(PAL)) {
      await pg.setContent(page(pal, size, { html: html(PAL[pal], size === 'story') }));
      await pg.screenshot({ path: path.join(dir, pal + '.png') });
    }
  }
  await b.close();
})();
