// Original volleyball glyph: three swirling seams from the centre, plus one
// stripe per panel, each clipped to its panel so every line ends on a seam or the rim.
const C = 512;
const pt = (a, r) => [C + r * Math.cos((a * Math.PI) / 180), C + r * Math.sin((a * Math.PI) / 180)];
const bez = (p0, p1, p2, p3, t) => {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
};
function seamPoints(a, R, swirl) {
  const p0 = [C, C], p1 = pt(a - swirl, R * 0.5), p2 = pt(a - swirl * 0.45, R * 0.9), p3 = pt(a, R * 1.25);
  return Array.from({ length: 60 }, (_, i) => bez(p0, p1, p2, p3, i / 59));
}
function offset(points, d) {
  const out = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    out.push([points[i][0] - (dy / len) * d, points[i][1] + (dx / len) * d]);
  }
  // extend both ends so clipping trims them on the boundaries
  const ext = (p, q) => {
    const dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy) || 1;
    return [p[0] + (dx / l) * 500, p[1] + (dy / l) * 500];
  };
  return [ext(out[0], out[1]), ...out, ext(out[out.length - 1], out[out.length - 2])];
}
const poly = (pts) => pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
function ball({ r = 290, seam = '#1F4FD1', fill = '#FFFFFF', w = 30, id = 'b', swirl = 55, gap = 0.42 } = {}) {
  const bases = [-90, 30, 150];
  const seams = bases.map((a) => seamPoints(a, r, swirl));
  let defs = `<clipPath id="${id}c"><circle cx="${C}" cy="${C}" r="${r}"/></clipPath>`;
  let body = '';
  bases.forEach((a, i) => {
    const next = seams[(i + 1) % 3];
    const arc = Array.from({ length: 30 }, (_, k) => pt(a + (120 * k) / 29, r * 1.4));
    const sector = [[C, C], ...seams[i], ...arc, ...[...next].reverse()];
    defs += `<clipPath id="${id}s${i}"><polygon points="${poly(sector)}"/></clipPath>`;
    // stripe parallel to the seam, inside the panel
    const stripe = offset(seams[i], r * gap);
    if (gap) body += `<g clip-path="url(#${id}s${i})"><polyline points="${poly(stripe)}"/></g>`;
    body += `<polyline points="${poly(seams[i])}"/>`;
  });
  return `<defs>${defs}</defs><circle cx="${C}" cy="${C}" r="${r}" fill="${fill}"/>
  <g clip-path="url(#${id}c)" fill="none" stroke="${seam}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
}
const bg = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2F63F0"/><stop offset="1" stop-color="#102C86"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#g)"/>`;
module.exports = { ball, bg };
if (require.main === module) {
  const { chromium } = require('playwright');
  (async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1200, height: 400 } });
    const opts = [{ swirl: 55, gap: 0.42 }, { swirl: 70, gap: 0.38 }, { swirl: 45, gap: 0.5 }];
    const cells = opts.map((o, i) => `<svg width="380" height="380" viewBox="0 0 1024 1024">${bg}${ball({ ...o, id: 'v' + i })}</svg>`).join('');
    await page.setContent(`<body style="margin:0;display:flex;gap:10px">${cells}</body>`);
    await page.screenshot({ path: process.argv[2] });
    await browser.close();
  })();
}
