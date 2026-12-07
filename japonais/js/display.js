// Affichage du japonais selon le réglage : romaji, romaji + kana, kana, ou kanji avec furigana.
import { h } from './ui.js';
import { state } from './store.js';
import { parse } from './jp.js';
import { speak } from './audio.js';

export function mode() { return state.settings.script || 'both'; }

function ruby(segs) {
  const frag = document.createDocumentFragment();
  for (const s of segs) {
    if (s.r) frag.append(h('ruby', null, s.t, h('rt', null, s.r)));
    else frag.append(s.t);
  }
  return frag;
}

function kanjiLine(p) {
  const span = h('span', { class: 'jp-ja' });
  p.tokens.forEach(t => span.append(ruby(t.segs)));
  return span;
}

// Phrase ou mot complet.
export function jpNode(p, { size = 'm', cls = '' } = {}) {
  const m = mode();
  const el = h('div', { class: `jp jp-${size} jp-mode-${m} ${cls}`, lang: 'ja' });
  if (m === 'romaji') {
    el.append(h('div', { class: 'jp-main', lang: 'ja-Latn' }, p.romaji));
  } else if (m === 'both') {
    el.append(h('div', { class: 'jp-sub' }, p.kana), h('div', { class: 'jp-main', lang: 'ja-Latn' }, p.romaji));
  } else {
    const main = m === 'kana' ? h('div', { class: 'jp-main' }, p.kana) : h('div', { class: 'jp-main' }, kanjiLine(p));
    const hint = h('div', { class: 'jp-hint', lang: 'ja-Latn' }, p.romaji);
    el.append(main, hint);
    el.classList.add('has-hint');
    el.title = 'Touche pour voir le romaji';
    el.addEventListener('click', () => el.classList.toggle('show-hint'));
  }
  return el;
}

// Un mot isolé (tuile) : affichage compact.
export function tokenNode(tok) {
  const m = mode();
  const romaji = tok.romaji.replace(/[.,?!…:;“”"()~]/g, '').trim();
  const kana = tok.kana.replace(/[。、？！?!,.「」『』…～〜：:；;（）()]/g, '');
  if (m === 'romaji') return h('span', { class: 'tok', lang: 'ja-Latn' }, romaji);
  if (m === 'both') return h('span', { class: 'tok tok-both' }, h('small', { lang: 'ja' }, kana), h('span', { lang: 'ja-Latn' }, romaji));
  if (m === 'kana') return h('span', { class: 'tok', lang: 'ja' }, kana);
  const segs = tok.segs.map(s => ({ ...s, t: s.t.replace(/[。、？！?!,.「」『』…～〜：:；;（）()]/g, '') }));
  return h('span', { class: 'tok', lang: 'ja' }, ruby(segs));
}

// Ce que la synthèse vocale doit lire pour un mot isolé (particules lues correctement).
export function tokenSpeech(tok) {
  const map = { 'は': 'わ', 'へ': 'え', 'を': 'お' };
  return map[tok.clean] || tok.text;
}

// Japonais en ligne dans un texte d'explication (`...`), touchable pour l'écouter.
export function inlineJp(src) {
  if (!/[぀-ヿ㐀-鿿]/.test(src)) return h('code', null, src);
  const p = parse(src, { sentence: false });
  const m = mode();
  let content;
  if (m === 'romaji') content = h('b', { lang: 'ja-Latn' }, p.romaji);
  else if (m === 'both') content = [h('b', { lang: 'ja-Latn' }, p.romaji), h('small', { lang: 'ja' }, ' ', p.kana.replace(/ /g, ''))];
  else if (m === 'kana') content = [h('b', { lang: 'ja' }, p.kana.replace(/ /g, '')), h('small', null, ' ', p.romaji)];
  else content = [h('b', { lang: 'ja' }, kanjiLine(p)), h('small', null, ' ', p.romaji)];
  return h('span', {
    class: 'ijp', role: 'button', tabindex: '0',
    onclick: e => { e.stopPropagation(); speak(p.text); },
  }, content);
}

export function speakP(p, opts) { return speak(p.text, opts); }
