// Courbe de la RM théorique : ce qui est fait (trait plein), la suite prévue (pointillés).
import { fmt } from './engine.js';
import { short, diff, add } from './dates.js';

export function chart(svg, real, plan) {
  const W = svg.clientWidth || 340, H = 190, L = 6, R = 46, T = 26, B = 26;
  const all = [...real, ...plan]; if (!all.length) return;
  const d0 = real[0].d, span = Math.max(14, diff(d0, all[all.length - 1].d));
  const vs = all.map(p => p.v), pad = Math.max(2, (Math.max(...vs) - Math.min(...vs)) * 0.15), lo = Math.min(...vs) - pad, hi = Math.max(...vs) + pad;
  const x = d => L + diff(d0, d) / span * (W - L - R), y = v => T + (hi - v) / (hi - lo) * (H - T - B);
  const path = a => 'M' + a.map(p => `${x(p.d).toFixed(1)} ${y(p.v).toFixed(1)}`).join('L');
  const nice = [1, 2, 5, 10, 20, 50].find(n => (hi - lo) / n <= 4) || 100;
  let g = '';
  for (let v = Math.ceil(lo / nice) * nice; v <= hi; v += nice) g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${W - R + 8}" y="${y(v) + 4}">${fmt(v)}</text>`;
  const end = real[real.length - 1], fin = plan[plan.length - 1];
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `${g}<text x="${L}" y="${H - 6}">${short(d0)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${short(add(d0, span))}</text>
    ${plan.length > 1 ? `<path d="${path(plan)}" fill="none" stroke="var(--dim)" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round"/><text x="${x(fin.d) - 4}" y="${y(fin.v) - 9}" text-anchor="end">prévu ${fmt(Math.round(fin.v))}</text>` : ''}
    ${real.length > 1 ? `<path d="${path(real)}" fill="none" stroke="var(--blue-ink)" stroke-width="2.5" stroke-linejoin="round"/>` : ''}
    ${real.map(p => `<circle cx="${x(p.d)}" cy="${y(p.v)}" r="4.5" fill="var(--blue-ink)" stroke="var(--bg)" stroke-width="2"/>`).join('')}
    <g class="tip"></g>`;
  const tip = svg.querySelector('.tip');
  const show = p => {
    const tx = Math.min(W - R - 60, Math.max(64, x(p.d)));
    tip.innerHTML = `<line x1="${x(p.d)}" x2="${x(p.d)}" y1="${T - 4}" y2="${H - B}" stroke="var(--dim)"/><circle cx="${x(p.d)}" cy="${y(p.v)}" r="6.5" fill="var(--yellow)" stroke="var(--ink)" stroke-width="2"/><text class="v" x="${tx}" y="14" text-anchor="middle">${short(p.d)} : ${fmt(Math.round(p.v * 10) / 10)} kg</text>`;
  };
  show(end);
  const near = e => { const b = svg.getBoundingClientRect(), px = e.clientX - b.left; show(real.reduce((a, p) => Math.abs(x(p.d) - px) < Math.abs(x(a.d) - px) ? p : a)); };
  svg.onpointerdown = near; svg.onpointermove = near;
}
