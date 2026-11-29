// tabaq3d – generator for Instagram templates (story 9:16 / post 4:5)
// usage:  node build.js                 -> blank templates (no text)
//         node build.js texts.json      -> also renders text versions (see texts.example.json)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, 'out');
const SIZES = { story: [1080, 1920], post: [1080, 1350] };

// ---------- palettes (derived from the logo) ----------
const PAL = {
  navy: { bg: '#0F172A', bg2: '#1E2B47', ink: '#F8FAFC', mute: '#94A3B8',
    n: ['#F1F5F9', '#CBD5E1', '#94A3B8'], a: ['#FF7B3D', '#E85A1A', '#C4450F'], grid: '#FFFFFF' },
  light: { bg: '#F1F5F9', bg2: '#DCE4EE', ink: '#0F172A', mute: '#64748B',
    n: ['#1E293B', '#0F172A', '#0A1020'], a: ['#FF7B3D', '#E85A1A', '#C4450F'], grid: '#0F172A' },
  orange: { bg: '#FF7B3D', bg2: '#FF9560', ink: '#0F172A', mute: '#0F172A',
    n: ['#FFFFFF', '#E2E8F0', '#CBD5E1'], a: ['#0F172A', '#0B1222', '#070C18'], grid: '#FFFFFF' },
};

// ---------- primitives ----------
const slab = (cx, cy, hw, hh, t, s) =>
  `<path d="M${cx - hw} ${cy}L${cx} ${cy + hh}L${cx} ${cy + hh + t}L${cx - hw} ${cy + t}Z" fill="${s[1]}"/>` +
  `<path d="M${cx + hw} ${cy}L${cx} ${cy + hh}L${cx} ${cy + hh + t}L${cx + hw} ${cy + t}Z" fill="${s[2]}"/>` +
  `<path d="M${cx - hw} ${cy}L${cx} ${cy - hh}L${cx + hw} ${cy}L${cx} ${cy + hh}Z" fill="${s[0]}"/>`;

// logo in its original 1080 coordinate space (centered at 540,540)
const logoSVG = (p) =>
  slab(540, 607, 240, 120, 42, p.n) +
  slab(540, 519, 240, 120, 42, p.n) +
  slab(540, 431, 240, 120, 42, p.a);

const spool = (cx, cy, r, set, p, id) => {
  let rings = '';
  for (let i = 0; i < 9; i++) {
    const rr = r * (0.47 + i * 0.045);
    rings += `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="${set[1]}" stroke-width="2.5" opacity=".7"/>`;
  }
  return `
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="${p.bg2}" stroke="${p.n[2]}" stroke-width="5" opacity=".98"/>
  <circle cx="${cx}" cy="${cy}" r="${r * 0.86}" fill="${set[0]}"/>
  ${rings}
  <circle cx="${cx}" cy="${cy}" r="${r * 0.44}" fill="${p.bg2}" stroke="${p.n[2]}" stroke-width="4"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => {
    const ang = (i * Math.PI) / 3;
    return `<circle cx="${cx + Math.cos(ang) * r * 0.31}" cy="${cy + Math.sin(ang) * r * 0.31}" r="${r * 0.055}" fill="${p.bg}"/>`;
  }).join('')}
  <circle cx="${cx}" cy="${cy}" r="${r * 0.14}" fill="${p.bg}" stroke="${p.n[2]}" stroke-width="3"/>`;
};

const nozzle = (x, y, p, filTop) => `
  <rect x="${x - 7}" y="${filTop}" width="14" height="${y - 250 - filTop}" fill="${p.a[0]}"/>
  <rect x="${x - 22}" y="${y - 260}" width="44" height="70" rx="6" fill="${p.n[2]}"/>
  <rect x="${x - 72}" y="${y - 200}" width="144" height="120" rx="14" fill="${p.n[0]}"/>
  <rect x="${x - 72}" y="${y - 200}" width="144" height="26" rx="12" fill="${p.n[1]}"/>
  <rect x="${x + 72}" y="${y - 175}" width="22" height="70" rx="6" fill="${p.a[1]}"/>
  <path d="M${x - 40} ${y - 80}h80v34h-80z" fill="${p.a[0]}"/>
  <path d="M${x - 34} ${y - 46}L${x - 9} ${y}h18L${x + 34} ${y - 46}Z" fill="${p.a[1]}"/>
  <path d="M${x - 9} ${y}h18l-3 6h-12z" fill="${p.n[0]}"/>`;

// ---------- scenes (drawn in a 1080 x 900 box, bottom anchored) ----------
const scenes = {
  // 1) filament spools
  spools: (p) => `
    ${spool(540, 470, 340, p.a, p)}
    ${spool(150, 700, 200, p.n, p)}
    ${spool(950, 690, 215, p.n, p)}
    <path d="M205 560C260 700 120 780 240 900" fill="none" stroke="${p.a[0]}" stroke-width="10" stroke-linecap="round"/>
    <path d="M880 560C830 700 960 790 850 900" fill="none" stroke="${p.n[0]}" stroke-width="8" stroke-linecap="round" opacity=".9"/>
    ${spool(310, 800, 110, p.a, p)}`,

  // 2) FDM printer
  printer: (p) => {
    let layers = '';
    for (let i = 0; i < 28; i++) {
      const w = 140 + 56 * Math.sin(i / 8.5) + i * 0.6;
      layers += `<rect x="${540 - w / 2}" y="${696 - i * 7}" width="${w}" height="6.4" rx="3" fill="${i % 2 ? p.a[0] : p.a[1]}"/>`;
    }
    return `
    <rect x="150" y="850" width="780" height="8" rx="4" fill="${p.n[2]}" opacity=".35"/>
    ${spool(90, 770, 78, p.a, p)}${spool(990, 770, 78, p.n, p)}
    <rect x="170" y="790" width="740" height="62" rx="14" fill="${p.n[1]}"/>
    <rect x="170" y="790" width="740" height="14" rx="7" fill="${p.n[0]}"/>
    <rect x="200" y="170" width="44" height="630" rx="8" fill="${p.n[1]}"/>
    <rect x="836" y="170" width="44" height="630" rx="8" fill="${p.n[1]}"/>
    <rect x="200" y="170" width="680" height="44" rx="10" fill="${p.n[0]}"/>
    <rect x="244" y="355" width="592" height="30" rx="6" fill="${p.n[2]}"/>
    <rect x="300" y="696" width="480" height="30" rx="8" fill="${p.n[1]}"/>
    <rect x="300" y="696" width="480" height="8" rx="4" fill="${p.n[0]}"/>
    ${layers}
    <path d="M700 140C700 260 540 230 540 335" fill="none" stroke="${p.a[0]}" stroke-width="8" stroke-linecap="round"/>
    ${spool(700, 66, 66, p.a, p)}
    <rect x="466" y="325" width="148" height="120" rx="14" fill="${p.a[0]}"/>
    <rect x="466" y="325" width="148" height="26" rx="12" fill="${p.a[1]}"/>
    <rect x="606" y="365" width="46" height="66" rx="6" fill="${p.a[2]}"/>
    <path d="M506 445h68l-16 40h-36z" fill="${p.n[0]}"/>
    <path d="M526 485h28l-4 12h-20z" fill="${p.a[1]}"/>`;
  },

  // 3) exploded layers (logo language)
  layers: (p) => {
    let s = `<g stroke="${p.n[0]}" stroke-width="2" stroke-dasharray="4 10" opacity=".35">
      <path d="M280 120V860M800 120V860"/></g>`;
    for (let i = 0; i < 8; i++) {
      const top = i === 7;
      s += slab(540, 740 - i * 70, 260, 130, 24, top ? p.a : p.n);
    }
    s += slab(130, 330, 70, 35, 12, p.a) + slab(960, 500, 60, 30, 10, p.n) + slab(960, 250, 44, 22, 8, p.a) + slab(110, 560, 52, 26, 9, p.n);
    return s;
  },

  // 4) nozzle printing a layered part
  nozzle: (p) => {
    const N = 14, hw = 230, hh = 115, t = 14, cx = 540;
    let s = '';
    for (let i = 0; i < N; i++) {
      const cy = 770 - i * 14;
      const set = i >= N - 3 ? p.a : p.n;
      s += slab(cx, cy, hw, hh, t, set);
    }
    const cyTop = 770 - (N - 1) * 14;
    const P = (a, b) => [cx + (a * hw) / 2 + (b * hw) / 2, cyTop - (a * hh) / 2 + (b * hh) / 2];
    let d = '';
    const lines = 11;
    for (let k = 0; k <= lines; k++) {
      const a = -0.86 + (k * 1.72) / lines;
      const [x1, y1] = P(a, k % 2 ? 0.88 : -0.88);
      const [x2, y2] = P(a, k % 2 ? -0.88 : 0.88);
      d += (k === 0 ? `M${x1} ${y1}` : `L${x1} ${y1}`) + `L${x2} ${y2}`;
    }
    s += `<path d="${d}" fill="none" stroke="${p.a[2]}" stroke-width="3.5" stroke-linejoin="round" opacity=".85"/>`;
    const [ex, ey] = P(0.9, 0.6);
    s += nozzle(ex, ey, p, 0);
    return s;
  },

  // 5) slicer / toolpath
  toolpath: (p) => {
    const cx = 540, cy = 420, S = 700, x0 = cx - S / 2, y0 = cy - S / 2;
    let infill = '';
    for (let i = -S; i < S; i += 44) {
      infill += `<path d="M${x0 + i} ${y0}L${x0 + i + S} ${y0 + S}M${x0 + i + S} ${y0}L${x0 + i} ${y0 + S}"/>`;
    }
    const gc = ['G1 X120.4 Y88.2 E0.42', 'G1 X121.9 Y88.2 E0.51', 'G0 X96.0 Y64.5', 'G1 Z0.2 F900', 'M104 S215'];
    return `
    <defs><clipPath id="cp"><rect x="${x0 + 58}" y="${y0 + 58}" width="${S - 116}" height="${S - 116}" rx="40"/></clipPath>
    <clipPath id="hole"><circle cx="${cx}" cy="${cy}" r="130"/></clipPath></defs>
    <rect x="${x0}" y="${y0}" width="${S}" height="${S}" rx="70" fill="${p.bg2}" opacity=".9"/>
    <g clip-path="url(#cp)" stroke="${p.n[0]}" stroke-width="3" opacity=".3" fill="none">${infill}</g>
    <circle cx="${cx}" cy="${cy}" r="150" fill="${p.bg2}"/>
    ${[0, 1, 2].map((i) => `<rect x="${x0 + 14 + i * 22}" y="${y0 + 14 + i * 22}" width="${S - 28 - i * 44}" height="${S - 28 - i * 44}" rx="${58 - i * 14}" fill="none" stroke="${p.a[i === 0 ? 0 : 1]}" stroke-width="11" opacity="${1 - i * 0.2}"/>`).join('')}
    ${[0, 1, 2].map((i) => `<circle cx="${cx}" cy="${cy}" r="${150 - i * 20}" fill="none" stroke="${p.a[i === 0 ? 0 : 1]}" stroke-width="11" opacity="${1 - i * 0.2}"/>`).join('')}
    <g fill="${p.n[0]}" opacity=".55" font-family="DejaVu Sans Mono, monospace" font-size="22">
      ${gc.map((t, i) => `<text x="${x0}" y="${y0 + S + 50 + i * 30}">${t}</text>`).join('')}</g>
    <g stroke="${p.a[0]}" stroke-width="4"><path d="M${x0 + 600} ${y0 + 150}h50M${x0 + 625} ${y0 + 125}v50"/></g>
    <circle cx="${x0 + 625}" cy="${y0 + 150}" r="9" fill="${p.a[0]}"/>`;
  },
};

// ---------- page ----------
function page(sceneKey, palKey, sizeKey, text) {
  const p = PAL[palKey];
  const [W, H] = SIZES[sizeKey];
  const story = sizeKey === 'story';
  const k = story ? 1 : 0.8;
  const artX = (W - 1080 * k) / 2, artY = H - 900 * k;
  const lockY = story ? 300 : 120; // lockup center line
  const ls = 0.2; // logo scale
  const handleW = 250;
  const lockW = 480 * ls + 26 + handleW;
  const lx = (W - lockW) / 2;
  const zoneTop = lockY + 110, zoneBot = artY - 30;

  const txt = text
    ? `<div class="txt" style="top:${zoneTop}px;height:${zoneBot - zoneTop}px">
         ${text.title ? `<h1>${text.title}</h1>` : ''}${text.body ? `<p>${text.body}</p>` : ''}</div>` : '';

  return `<!doctype html><html><head><meta charset="utf-8"><style>
  *{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;background:${p.bg}}
  svg{position:absolute;inset:0}
  .txt{position:absolute;left:90px;right:90px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;direction:rtl;
    font-family:'Cairo','Noto Sans Arabic','DejaVu Sans',sans-serif;color:${p.ink}}
  h1{font-size:84px;line-height:1.25;font-weight:800;margin-bottom:28px}
  p{font-size:44px;line-height:1.6;opacity:.85}
  </style></head><body>
  <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="glow" cx="50%" cy="${(artY + 450 * k) / H * 100}%" r="70%">
        <stop offset="0" stop-color="${p.bg2}"/><stop offset="1" stop-color="${p.bg}"/></radialGradient>
      <pattern id="dots" width="54" height="54" patternUnits="userSpaceOnUse"><circle cx="27" cy="27" r="2" fill="${p.grid}" opacity=".11"/></pattern>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#glow)"/>
    <rect width="${W}" height="${H}" fill="url(#dots)"/>
    <g transform="translate(${artX} ${artY}) scale(${k})">${scenes[sceneKey](p)}</g>
    <g transform="translate(${lx} ${lockY - 46}) scale(${ls}) translate(-300 -311)">${logoSVG(p)}</g>
    <text x="${lx + 480 * ls + 26}" y="${lockY + 16}" font-family="Poppins, Montserrat, DejaVu Sans, sans-serif" font-weight="700" font-size="46" letter-spacing="1" fill="${p.ink}">@tabaq3d</text>
  </svg>${txt}</body></html>`;
}

(async () => {
  const texts = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) : [];
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ deviceScaleFactor: 1 });
  const pg = await ctx.newPage();
  for (const size of Object.keys(SIZES)) {
    const [W, H] = SIZES[size];
    await pg.setViewportSize({ width: W, height: H });
    for (const pal of Object.keys(PAL)) {
      for (const sc of Object.keys(scenes)) {
        const jobs = [{ dir: path.join(OUT, size), name: `${sc}-${pal}`, text: null }];
        texts.forEach((t, i) => jobs.push({ dir: path.join(OUT, size + '-text'), name: `${i + 1}-${sc}-${pal}`, text: t }));
        for (const j of jobs) {
          fs.mkdirSync(j.dir, { recursive: true });
          await pg.setContent(page(sc, pal, size, j.text));
          await pg.screenshot({ path: path.join(j.dir, j.name + '.png') });
        }
      }
    }
  }
  await browser.close();
  console.log('done ->', OUT);
})();
