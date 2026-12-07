// Petits outils d'interface : création d'éléments, icônes, sons, confettis, feuilles modales.

export function h(tag, props, ...children) {
  const el = tag instanceof Node ? tag : document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sv == null) continue; if (sk.startsWith('--')) el.style.setProperty(sk, String(sv)); else el.style[sk] = sv; } }
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// Mise en forme légère pour les explications : **gras**, *italique*, `japonais`, retours à la ligne.
// Le japonais entre accents graves est rendu par renderJp (fourni par l'appelant).
export function rich(text, renderJp) {
  const frag = document.createDocumentFragment();
  const paras = String(text).split(/\n\n+/);
  for (const para of paras) {
    const isList = /^\s*[-•] /.test(para);
    if (isList) {
      const ul = h('ul', { class: 'rich-list' });
      for (const line of para.split('\n')) {
        if (!line.trim()) continue;
        ul.append(h('li', null, inline(line.replace(/^\s*[-•] /, ''), renderJp)));
      }
      frag.append(ul);
    } else {
      const p = h('p');
      para.split('\n').forEach((line, i) => {
        if (i) p.append(h('br'));
        p.append(inline(line, renderJp));
      });
      frag.append(p);
    }
  }
  return frag;
}

function inline(text, renderJp) {
  const frag = document.createDocumentFragment();
  const re = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0;
  text.replace(re, (m, _g, idx) => {
    if (idx > last) frag.append(text.slice(last, idx));
    if (m.startsWith('`')) frag.append(renderJp(m.slice(1, -1)));
    else if (m.startsWith('**')) frag.append(h('strong', null, m.slice(2, -2)));
    else frag.append(h('em', null, m.slice(1, -1)));
    last = idx + m.length;
    return m;
  });
  if (last < text.length) frag.append(text.slice(last));
  return frag;
}

// ---------- Icônes (SVG en ligne) ----------
const ICONS = {
  speaker: '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  turtle: '<path d="M5 15c0-4 3-7 7-7s7 3 7 7H5z" fill="currentColor"/><path d="M19 13.5c1.5 0 2.5-.8 2.5-2s-1-2-2-2" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M7 15v3M17 15v3M10 15v2.5M14 15v2.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
  close: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" stroke="currentColor" stroke-width="2.4" fill="none"/>',
  back: '<path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  gear: '<path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M19.4 13.5l1.6 1.2-2 3.4-1.9-.7a7 7 0 0 1-1.8 1l-.3 2h-4l-.3-2a7 7 0 0 1-1.8-1l-1.9.7-2-3.4 1.6-1.2a7 7 0 0 1 0-3L3 9.3l2-3.4 1.9.7a7 7 0 0 1 1.8-1L9 3.6h4l.3 2a7 7 0 0 1 1.8 1l1.9-.7 2 3.4-1.6 1.2a7 7 0 0 1 0 3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" fill="none" stroke="currentColor" stroke-width="2"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  refresh: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4v4.5H15" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  chevron: '<path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  star: '<path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill="currentColor"/>',
  trophy: '<path d="M7 4h10v4a5 5 0 0 1-10 0V4z" fill="currentColor"/><path d="M7 5.5H4.5A2.5 2.5 0 0 0 7 10M17 5.5h2.5A2.5 2.5 0 0 1 17 10M12 13v4M8 21h8M9.5 17h5v4h-5z" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
};

export function icon(name, cls = '') {
  const span = document.createElement('span');
  span.className = 'ico ' + cls;
  span.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  return span;
}

// ---------- Mascotte : Nigi, l'onigiri ----------
export function mascot(mood = 'happy', size = 96) {
  const eyes = {
    happy: '<path d="M37 55q4-5 8 0M55 55q4-5 8 0" stroke="#1F2330" stroke-width="3.2" fill="none" stroke-linecap="round"/>',
    wow: '<circle cx="41" cy="54" r="3.6" fill="#1F2330"/><circle cx="59" cy="54" r="3.6" fill="#1F2330"/><circle cx="42.2" cy="52.8" r="1.2" fill="#fff"/><circle cx="60.2" cy="52.8" r="1.2" fill="#fff"/>',
    think: '<circle cx="41" cy="55" r="3.2" fill="#1F2330"/><path d="M55 55h8" stroke="#1F2330" stroke-width="3.2" stroke-linecap="round"/>',
    sad: '<path d="M37 53q4 4 8 0M55 53q4 4 8 0" stroke="#1F2330" stroke-width="3.2" fill="none" stroke-linecap="round"/>',
  }[mood] || '';
  const mouth = {
    happy: '<path d="M44 63q6 7 12 0" stroke="#1F2330" stroke-width="3" fill="#E8503A" stroke-linejoin="round"/>',
    wow: '<ellipse cx="50" cy="65" rx="4.5" ry="5.5" fill="#E8503A" stroke="#1F2330" stroke-width="2.6"/>',
    think: '<path d="M45 65q5-3 10 0" stroke="#1F2330" stroke-width="3" fill="none" stroke-linecap="round"/>',
    sad: '<path d="M45 67q5-5 10 0" stroke="#1F2330" stroke-width="3" fill="none" stroke-linecap="round"/>',
  }[mood] || '';
  const wrap = document.createElement('span');
  wrap.className = 'mascot mascot-' + mood;
  wrap.style.width = wrap.style.height = size + 'px';
  wrap.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">
    <path d="M50 8C42 8 36 13 31 21L12 56c-6 11-4 23 6 29 8 5 20 6 32 6s24-1 32-6c10-6 12-18 6-29L69 21C64 13 58 8 50 8z" fill="#fff" stroke="#1F2330" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M30 74h40v17c-6 .6-13 1-20 1s-14-.4-20-1z" fill="#1F2330"/>
    <path d="M33 78h34" stroke="#2f3a2a" stroke-width="2" opacity=".6"/>
    <ellipse cx="31" cy="64" rx="5.5" ry="3.5" fill="#F6A5B5" opacity=".85"/>
    <ellipse cx="69" cy="64" rx="5.5" ry="3.5" fill="#F6A5B5" opacity=".85"/>
    ${eyes}${mouth}
  </svg>`;
  return wrap;
}

// ---------- Sons (Web Audio, aucun fichier) ----------
let actx = null;
let sfxOn = true;
export function setSfx(on) { sfxOn = on; }
function ctx() {
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    actx = new AC();
  }
  if (actx.state === 'suspended') actx.resume().catch(() => {});
  return actx;
}
function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  const c = ctx(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  const t = c.currentTime + start;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.05);
}
export function sfx(kind) {
  if (!sfxOn) return;
  try {
    if (kind === 'ok') { tone(784, 0, 0.12, 'triangle'); tone(1175, 0.09, 0.22, 'triangle'); }
    else if (kind === 'ko') { tone(220, 0, 0.18, 'square', 0.05); tone(185, 0.12, 0.25, 'square', 0.05); }
    else if (kind === 'tap') tone(660, 0, 0.05, 'sine', 0.05);
    else if (kind === 'match') tone(988, 0, 0.12, 'triangle', 0.08);
    else if (kind === 'done') { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.3, 'triangle', 0.1)); }
    else if (kind === 'level') { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.09, 0.35, 'triangle', 0.1)); }
  } catch (e) { /* sons facultatifs */ }
}

export function vibrate(ms = 30) { try { navigator.vibrate?.(ms); } catch (e) { /* rien */ } }

// ---------- Confettis ----------
export function confetti(n = 120) {
  const cv = h('canvas', { class: 'confetti' });
  document.body.append(cv);
  const dpr = window.devicePixelRatio || 1;
  const W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr;
  const g = cv.getContext('2d');
  const colors = ['#E8503A', '#F2B33D', '#58A65C', '#4BA3E3', '#F6A5B5', '#2B4C7E'];
  const parts = Array.from({ length: n }, () => ({
    x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.35,
    vx: (Math.random() - 0.5) * 16 * dpr, vy: (-Math.random() * 16 - 6) * dpr,
    s: (5 + Math.random() * 6) * dpr, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
    c: colors[Math.floor(Math.random() * colors.length)], round: Math.random() < 0.35,
  }));
  let frame = 0;
  const step = () => {
    frame++;
    g.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.vy += 0.45 * dpr; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c;
      if (p.round) { g.beginPath(); g.arc(0, 0, p.s / 2, 0, 7); g.fill(); }
      else g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      g.restore();
    }
    if (frame < 150) requestAnimationFrame(step); else cv.remove();
  };
  requestAnimationFrame(step);
}

// ---------- Messages et feuilles modales ----------
let toastTimer;
export function toast(msg, ms = 2400) {
  let t = $('#toast');
  if (!t) { t = h('div', { id: 'toast', class: 'toast', role: 'status' }); document.body.append(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}

const openSheets = new Set();
// Ferme les feuilles ouvertes (changement de page, bouton retour).
export function closeSheets() { [...openSheets].forEach(f => f()); }

export function sheet(content, { onClose, cls = '' } = {}) {
  const backdrop = h('div', { class: 'sheet-backdrop' });
  const panel = h('div', { class: 'sheet ' + cls, role: 'dialog', 'aria-modal': 'true' }, h('div', { class: 'sheet-grip' }), content);
  backdrop.append(panel);
  const close = () => {
    if (!openSheets.has(close)) return;
    openSheets.delete(close);
    backdrop.classList.remove('open');
    setTimeout(() => backdrop.remove(), 250);
    document.removeEventListener('keydown', onKey);
    onClose?.();
  };
  const onKey = e => { if (e.key === 'Escape') close(); };
  backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
  document.addEventListener('keydown', onKey);
  document.body.append(backdrop);
  openSheets.add(close);
  requestAnimationFrame(() => backdrop.classList.add('open'));
  return { close, panel };
}

export function confirmBox(message, okLabel = 'Confirmer') {
  return new Promise(resolve => {
    let done = false;
    const s = sheet(h('div', { class: 'confirm' },
      h('p', null, message),
      h('div', { class: 'row-btns' },
        h('button', { class: 'btn ghost', onclick: () => { done = true; s.close(); resolve(false); } }, 'Annuler'),
        h('button', { class: 'btn danger', onclick: () => { done = true; s.close(); resolve(true); } }, okLabel))),
    { onClose: () => { if (!done) resolve(false); } });
  });
}

export function ring(pct, size = 44, stroke = 5, cls = '') {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const wrap = document.createElement('span');
  wrap.className = 'ring ' + cls;
  wrap.innerHTML = `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg" stroke-width="${stroke}" fill="none"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" stroke-width="${stroke}" fill="none"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.max(0, Math.min(1, pct)))}" stroke-linecap="round"
      transform="rotate(-90 ${size / 2} ${size / 2})"/>
  </svg>`;
  return wrap;
}

export function fmtDate(d) {
  return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}
