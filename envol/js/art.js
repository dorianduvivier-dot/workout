// Dessins : ballon, filet, silhouette des muscles, icônes.

/* ---------- Ballon ---------- */
const P = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
const rad = d => d * Math.PI / 180;
const qp = ([a, c, b], u) => [0, 1].map(i => (1 - u) ** 2 * a[i] + 2 * u * (1 - u) * c[i] + u * u * b[i]);
function panels(R = 96) {
  const out = [];
  const main = k => [[0, 0], P(R * 0.62, rad(k * 120 - 128)), P(R, rad(k * 120 - 80))];
  for (let k = 0; k < 3; k++) {
    const near = main(k + 1), lines = [0, 1, 2].map(j => {
      const st = qp(near, [0, 0.42, 0.74][j]);
      return [st, P(R * [0.62, 0.84, 0.97][j], rad(k * 120 - 128 + [0, 52, 84][j])), P(R, rad(k * 120 - 80 + j * 40))];
    });
    lines.push(near);
    for (let j = 0; j < 3; j++) {
      const pts = [];
      for (let u = 0; u <= 1.001; u += 0.1) pts.push(qp(lines[j], u));
      for (let a = 0; a <= 40; a += 8) pts.push(P(R, rad(k * 120 - 80 + j * 40 + a)));
      if (j < 2) for (let u = 1; u >= -0.001; u -= 0.1) pts.push(qp(lines[j + 1], u));
      const u0 = [0, 0.42, 0.74][j], u1 = j < 2 ? [0.42, 0.74][j] : 1;
      for (let u = u1; u >= u0 - 0.001; u -= (u1 - u0) / 5) pts.push(qp(near, Math.max(0, u)));
      out.push({ blue: j === 1, d: 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z' });
    }
  }
  return out;
}
const PANELS = panels();
let nb = 0;
export function ball(cls = '') {
  const id = 'b' + (++nb);
  return `<svg class="ball ${cls}" viewBox="-100 -100 200 200" aria-hidden="true"><defs><clipPath id="${id}"><circle r="96"/></clipPath></defs>
  <g clip-path="url(#${id})"><circle r="96" fill="#FFD60A"/>${PANELS.map(p => `<path d="${p.d}" fill="${p.blue ? '#16308F' : '#FFD60A'}" stroke="#0B1440" stroke-width="2.6" stroke-linejoin="round"/>`).join('')}
  <path d="M-96 20A96 96 0 0 0 96 -10A110 110 0 0 1 -96 20Z" fill="#0B1440" opacity=".16"/><path d="M-74 -46A88 88 0 0 1 -8 -86A100 100 0 0 0 -74 -46Z" fill="#fff" opacity=".75"/></g></svg>`;
}

/* ---------- Filet avec antenne ---------- */
export function net(w = 400, h = 64, ant = 0.9) {
  let g = '';
  for (let x = 6; x < w; x += 17) g += `M${x} 12V${h}`;
  for (let y = 27; y < h; y += 16) g += `M0 ${y}H${w}`;
  const ax = w * ant; let a = '';
  for (let i = 0; i < 12; i++) a += `<rect x="${ax - 2.5}" y="${h - 12 * (i + 1)}" width="5" height="12" fill="${i % 2 ? '#fff' : '#E5392B'}"/>`;
  return `<svg class="net" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="${g}" stroke="#fff" stroke-opacity=".5" stroke-width="1.5" fill="none"/><rect width="${w}" height="13" fill="#fff"/><rect y="13" width="${w}" height="2.5" fill="#0B1440" opacity=".25"/>${a}</svg>`;
}

/* ---------- Silhouette ---------- */
const MIR = s => s + s.replace(/^<(\w+)/, '<$1 transform="matrix(-1 0 0 1 200 0)"');
const NEUTRE = ['<circle cx="100" cy="28" r="17"/>', '<rect x="92" y="42" width="16" height="16" rx="4"/>', '<ellipse cx="55" cy="188" rx="6" ry="9"/>', '<ellipse cx="88" cy="243" rx="8" ry="6"/>', '<ellipse cx="88" cy="326" rx="9" ry="5"/>'];
const FACE = {
  traps: ['M92 54 L76 63 L92 64 Z'], delts: ['M66 61 Q53 64 53 80 Q55 88 61 90 Q70 78 76 64 Z'], chest: ['M98 66 L80 65 Q70 72 72 88 Q78 101 98 99 Z'],
  biceps: ['M56 91 Q50 110 54 128 L66 128 Q71 108 66 90 Z'], forearms: ['M53 132 Q46 152 50 177 L60 177 Q67 152 66 132 Z'],
  abs: ['M86 103 h11 v14 h-11 Z', 'M86 120 h11 v15 h-11 Z', 'M86 138 h11 v17 h-11 Z'], cote: ['M83 104 L75 102 Q73 130 79 155 L83 155 Z', 'M78 158 L99 158 L99 172 Q88 176 77 168 Z'],
  quads: ['M77 172 Q71 200 77 233 Q87 238 97 233 Q101 202 99 176 Z'], calves: ['M80 252 Q76 284 82 318 L94 318 Q98 284 96 252 Z'],
};
const DOS = {
  lats: ['M97 88 L79 70 Q69 92 76 122 Q86 136 97 140 Z'], traps: ['M93 50 Q84 58 72 64 L97 90 L97 50 Z'], rear: ['M66 61 Q53 64 53 80 Q55 88 61 90 Q70 78 74 66 Z'],
  triceps: ['M56 91 Q50 110 54 128 L66 128 Q71 108 66 90 Z'], forearms: ['M53 132 Q46 152 50 177 L60 177 Q67 152 66 132 Z'], lowerback: ['M88 141 h10 v17 h-10 Z'],
  glutes: ['M78 158 Q71 174 79 190 Q91 196 99 188 L99 160 Z'], hamstrings: ['M78 194 Q73 214 79 234 Q88 238 97 234 Q101 214 99 194 Z'], calves: ['M80 252 Q73 274 81 302 Q89 307 95 299 Q99 274 96 252 Z'],
};
export function body(mus, sec = []) {
  const on = m => m === 'rear' && mus.includes('cuff') ? 'm1' : mus.includes(m) ? 'm1' : sec.includes(m) || (m === 'rear' && sec.includes('cuff')) ? 'm2' : 'm0';
  const vue = (R, dx) => `<g transform="translate(${dx})"><g class="m0">${NEUTRE.map(MIR).join('')}</g>${Object.entries(R).map(([m, ds]) => `<g class="${on(m)}">${ds.map(d => MIR(`<path d="${d}"/>`)).join('')}</g>`).join('')}</g>`;
  return `<svg class="body" viewBox="40 6 280 330" role="img" aria-label="Muscles travaillés, de face et de dos">${vue(FACE, 0)}${vue(DOS, 160)}</svg>`;
}

/* ---------- Icônes ---------- */
const I = {
  jour: 'M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4z', plan: 'M5 6h14v14H5zM5 10.5h14M9 3.5V7M15 3.5V7', charges: 'M3 12h18M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5',
  but: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', regl: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  ok: 'M5 12.5 10 17.5 19.5 7', plus: 'M12 5v14M5 12h14', moins: 'M5 12h14', x: 'M6 6l12 12M18 6 6 18', g: 'M14.5 5.5 8 12l6.5 6.5', d: 'M9.5 5.5 16 12l-6.5 6.5',
  swap: 'M4 8.5h14l-3.5-3.5M20 15.5H6l3.5 3.5', play: 'M8 5.5v13l10.5-6.5z', grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01', bin: 'M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13',
  liste: 'M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01', info: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 11v5M12 8h.01', alerte: 'M12 4.5 21 19.5H3zM12 10.5v4M12 17h.01', haut: 'M12 19V5M6 11l6-6 6 6', exos: 'M12 6.8a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4zM4.5 6.5 9 10h6l4.5-3.5M9 10v11M15 10v11M9 15.5h6', pause: 'M8.5 6v12M15.5 6v12', tour: 'M8.5 15.8C5.6 15.2 3.5 13.7 3.5 12c0-2.3 3.8-4.2 8.5-4.2s8.5 1.9 8.5 4.2-3.8 4.2-8.5 4.2M14.5 13l-3 3.2 3 3.2', video: 'M4 6.5h16v11H4zM10.5 9.5v5l4-2.5z',
};
export const ico = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
