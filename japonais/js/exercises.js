// Fabrique les séries d'exercices : activités de leçon, révisions, bilans, examens, atelier.
import { ITEMS, LESSONS, unitItems, levelItems, learnedItems } from './course.js';
import { tiles, parse } from './jp.js';
import { shuffle, pick } from './ui.js';
import { state, speakingAllowed } from './store.js';

const PARTICLES = ['は', 'が', 'を', 'に', 'で', 'へ', 'と', 'も', 'の', 'から', 'まで', 'か', 'ね', 'よ', 'や', 'より'];
const CONFUSE = {
  'は': ['が'], 'が': ['は'], 'に': ['へ'], 'へ': ['に'], 'か': ['ね', 'よ'], 'ね': ['か', 'よ'], 'よ': ['か', 'ね'],
  'と': ['や'], 'や': ['と'],
};
const COMMON_P = ['は', 'が', 'を', 'に', 'で', 'も', 'の', 'と', 'へ', 'か'];

// Pool de distracteurs : la leçon, puis les leçons précédentes (les plus récentes d'abord),
// puis ce qui a déjà été vu. On évite de proposer des mots que l'élève n'a jamais rencontrés.
function pool(les, kind) {
  const seen = new Set();
  const out = [];
  const add = arr => { for (const it of arr) if (it.kind === kind && !seen.has(it.id)) { seen.add(it.id); out.push(it); } };
  if (les?.words) add([...les.words, ...les.sents]);
  const idx = les ? LESSONS.indexOf(les) : -1;
  for (let i = idx - 1; i >= 0 && i >= idx - 12; i--) add([...LESSONS[i].words, ...LESSONS[i].sents]);
  add(learnedItems());
  if (out.length < 8 && les?.unit) add(unitItems(les.unit));
  if (out.length < 8 && les?.level) add(levelItems(les.level));
  if (out.length < 6) add([...ITEMS.values()].slice(0, 80));
  return out;
}

function distractors(item, candidates, n, key = it => it.fr) {
  const used = new Set([key(item), item.id]);
  const out = [];
  for (const c of shuffle(candidates.slice(0, 40)).concat(shuffle(candidates.slice(40)))) {
    if (out.length >= n) break;
    const k = key(c);
    if (c.id === item.id || used.has(k) || used.has(c.id)) continue;
    if (c.p.romaji === item.p.romaji) continue;
    used.add(k); used.add(c.id);
    out.push(c);
  }
  return out;
}

export function exLearn(item) { return { type: 'learn', item }; }
export function exListenPick(item, candidates) {
  return { type: 'listen-pick', item, options: shuffle([item, ...distractors(item, candidates, 3)]), graded: true };
}
export function exFrPick(item, candidates) {
  return { type: 'fr-pick', item, options: shuffle([item, ...distractors(item, candidates, 3, it => it.p.text)]), graded: true };
}
export function exPairs(items) { return { type: 'pairs', items: shuffle(items).slice(0, 5), graded: true }; }
export function exSpeak(item) { return { type: 'speak', item, graded: true, speaking: true }; }
export function exType(item) { return { type: 'type', item, graded: true }; }

export function exBuild(item, candidates, mode = 'build') {
  const t = tiles(item.p);
  if (t.length < 2 || t.length > 10) return null;
  const own = new Set(t.map(x => x.clean));
  const extra = [];
  for (const c of shuffle(candidates)) {
    for (const tk of tiles(c.p)) {
      if (extra.length >= (t.length <= 3 ? 2 : 3)) break;
      if (own.has(tk.clean) || extra.some(e => e.clean === tk.clean)) continue;
      if (PARTICLES.includes(tk.clean) && Math.random() < 0.5) continue;
      extra.push(tk);
    }
    if (extra.length >= 3) break;
  }
  return { type: mode, item, tiles: shuffle([...t, ...extra]), answer: t.map(x => x.clean), graded: true };
}

export function exGap(item, les) {
  const t = tiles(item.p);
  if (t.length < 2) return null;
  const words = new Set((les?.words || []).map(w => w.p.text));
  const cands = [];
  t.forEach((tk, i) => {
    if (PARTICLES.includes(tk.clean)) cands.push({ i, kind: 'p' });
    else if (words.has(tk.clean)) cands.push({ i, kind: 'w' });
  });
  if (!cands.length) {
    // à défaut, un mot plein assez long
    t.forEach((tk, i) => { if (tk.clean.length >= 2 && !PARTICLES.includes(tk.clean)) cands.push({ i, kind: 'x' }); });
  }
  if (!cands.length) return null;
  const c = pick(cands);
  const target = t[c.i];
  let opts;
  if (c.kind === 'p') {
    const bad = new Set([target.clean, ...(CONFUSE[target.clean] || [])]);
    opts = shuffle(COMMON_P.filter(p => !bad.has(p))).slice(0, 3).map(p => parse(p).tokens[0]);
  } else {
    const others = [];
    const src = [...(les?.words || []), ...pool(les, 'w')];
    for (const w of shuffle(src)) {
      if (others.length >= 3) break;
      if (w.p.tokens.length !== 1) continue;
      const tk = w.p.tokens[0];
      if (tk.clean === target.clean || others.some(o => o.clean === tk.clean)) continue;
      others.push(tk);
    }
    if (others.length < 2) return null;
    opts = others;
  }
  return { type: 'gap', item, blank: c.i, tiles: t, options: shuffle([target, ...opts]), answer: target.clean, graded: true };
}

// ---------- Activités d'une leçon ----------

function vocabActivity(les) {
  const out = [];
  const words = les.words;
  const cand = pool(les, 'w');
  for (let i = 0; i < words.length; i += 3) {
    const chunk = words.slice(i, i + 3);
    chunk.forEach(w => out.push(exLearn(w)));
    chunk.forEach((w, j) => out.push((i + j) % 2 ? exFrPick(w, cand) : exListenPick(w, cand)));
  }
  if (words.length >= 3) {
    const sh = shuffle(words);
    out.push(exPairs(sh.slice(0, 5)));
    if (sh.length > 6) out.push(exPairs(sh.slice(5).concat(sh.slice(0, Math.max(0, 5 - (sh.length - 5))))));
  }
  const toSay = shuffle(words.filter(w => w.p.kana.length >= 3)).slice(0, 2);
  toSay.forEach(w => out.push(exSpeak(w)));
  // une dernière écoute pour ancrer
  const last = shuffle(words)[0];
  if (last) out.push(exListenPick(last, cand));
  return out;
}

function grammarActivity(les) {
  const out = [];
  if (les.tip) out.push({ type: 'tip', tip: les.tip, les });
  const sents = les.sents.slice(0, 7);
  const cand = pool(les, 's');
  const kinds = ['build', 'gap', 'dictation', 'build', 'gap', 'listen', 'dictation'];
  const pending = [];
  sents.forEach((s, i) => {
    out.push(exLearn(s));
    pending.push(s);
    if (pending.length === 2 || i === sents.length - 1) {
      for (const p of pending) {
        const k = kinds[(sents.indexOf(p)) % kinds.length];
        let ex = null;
        if (k === 'build') ex = exBuild(p, cand, 'build');
        else if (k === 'dictation') ex = exBuild(p, cand, 'dictation');
        else if (k === 'gap') ex = exGap(p, les);
        if (!ex) ex = exListenPick(p, cand);
        out.push(ex);
      }
      pending.length = 0;
    }
  });
  const toSay = shuffle(sents).slice(0, 2);
  toSay.forEach(s => out.push(exSpeak(s)));
  if (sents.length >= 3) out.push(exListenPick(pick(sents), cand));
  return out;
}

function otherLines(les, n) {
  const lines = [];
  const near = LESSONS.filter(l => l.dialogue && l !== les && l.level === les.level);
  for (const l of shuffle(near)) for (const ln of l.dialogue.lines) lines.push(ln);
  return shuffle(lines).slice(0, n * 4);
}

function convActivity(les) {
  const d = les.dialogue;
  const out = [{ type: 'dialogue', d, les }];
  for (const q of d.q) out.push({ type: 'question', q, d, graded: true });
  // « Que répondre ? » : réplique de l'autre → bonne réponse
  const pairs = [];
  for (let i = 0; i + 1 < d.lines.length; i++) {
    const a = d.lines[i], b = d.lines[i + 1];
    if (a.who !== d.me && b.who === d.me) pairs.push([a, b]);
  }
  const others = otherLines(les, 4);
  for (const [a, b] of shuffle(pairs).slice(0, 2)) {
    const wrong = [];
    for (const o of others) {
      if (wrong.length >= 2) break;
      if (o.p.text === b.p.text || wrong.some(w => w.p.text === o.p.text)) continue;
      if (o.p.text.length < 3) continue;
      wrong.push(o);
    }
    if (wrong.length === 2) out.push({ type: 'respond', prompt: a, answer: b, options: shuffle([b, ...wrong]), graded: true });
  }
  out.push({ type: 'roleplay', d, speaking: true });
  return out;
}

export function lessonSession(les, act) {
  let ex;
  if (act === 'v') ex = vocabActivity(les);
  else if (act === 'g') ex = grammarActivity(les);
  else if (act === 'c') ex = convActivity(les);
  else if (act === 'p') ex = pronSession(les);
  return { kind: 'lesson', les, act, exercises: filterSpeaking(ex), requeue: true };
}

function filterSpeaking(list) {
  if (speakingAllowed()) return list;
  return list.filter(e => !e.speaking);
}

// ---------- Atelier de prononciation ----------
function pronSession(les) {
  const out = [];
  if (les.tip) out.push({ type: 'tip', tip: les.tip, les });
  for (const r of les.reps.slice(0, 3)) out.push(exLearn(r));
  for (const pr of shuffle(les.pairs)) {
    const target = Math.random() < 0.5 ? 'a' : 'b';
    out.push({ type: 'minimal', pair: pr, target, graded: true });
  }
  for (const r of shuffle(les.reps).slice(0, 4)) out.push(exSpeak(r));
  return out;
}

// ---------- Révisions ----------
function exerciseForItem(it, mode, candidates) {
  const box = state.items[it.id]?.b || 1;
  const les = it.lesson;
  const choices = [];
  if (mode === 'speak') return exSpeak(it);
  if (it.kind === 'w') {
    if (mode === 'listen') choices.push('listen', 'listen', 'type');
    else {
      choices.push('listen', 'fr');
      if (box >= 2) choices.push('type', 'speak');
      if (box >= 3) choices.push('type');
    }
  } else {
    if (mode === 'listen') choices.push('dictation', 'listen');
    else {
      choices.push('build', 'dictation', 'listen', 'gap');
      if (box >= 2) choices.push('speak');
    }
  }
  let k = pick(choices);
  if (k === 'speak' && !speakingAllowed()) k = 'listen';
  let ex = null;
  if (k === 'listen') ex = exListenPick(it, candidates);
  else if (k === 'fr') ex = exFrPick(it, candidates);
  else if (k === 'type') ex = it.p.romaji.length <= 18 ? exType(it) : exListenPick(it, candidates);
  else if (k === 'speak') ex = exSpeak(it);
  else if (k === 'build') ex = exBuild(it, candidates, 'build');
  else if (k === 'dictation') ex = exBuild(it, candidates, 'dictation');
  else if (k === 'gap') ex = exGap(it, les);
  return ex || exListenPick(it, candidates);
}

export function reviewSession(ids, { mode = 'mix', max = 15 } = {}) {
  const items = ids.map(id => ITEMS.get(id)).filter(Boolean).slice(0, max);
  const words = pool(null, 'w'), sents = pool(null, 's');
  const ex = items.map(it => {
    const e = exerciseForItem(it, mode, it.kind === 'w' ? pool(it.lesson, 'w').concat(words) : pool(it.lesson, 's').concat(sents));
    e.review = true;
    return e;
  });
  // quelques paires pour varier
  const ws = items.filter(i => i.kind === 'w');
  if (mode === 'mix' && ws.length >= 4) ex.splice(Math.min(4, ex.length), 0, { ...exPairs(ws.slice(0, 5)), review: true });
  return { kind: 'review', mode, exercises: shuffle(ex), requeue: true };
}

// ---------- Bilans et examens ----------
function testExercises(items, n, les0) {
  const out = [];
  const sh = shuffle(items);
  const ws = sh.filter(i => i.kind === 'w'), ss = sh.filter(i => i.kind === 's');
  const wc = pool(les0, 'w'), sc = pool(les0, 's');
  const plan = [];
  for (let i = 0; i < n; i++) plan.push(['wl', 'sb', 'wf', 'sd', 'sg', 'sl', 'wt', 'sb', 'ss', 'wl', 'sd', 'ws'][i % 12]);
  for (const k of plan) {
    let ex = null;
    if (k[0] === 'w' && ws.length) {
      const it = ws.shift();
      if (k === 'wl') ex = exListenPick(it, wc);
      else if (k === 'wf') ex = exFrPick(it, wc);
      else if (k === 'wt') ex = exType(it);
      else ex = speakingAllowed() ? exSpeak(it) : exListenPick(it, wc);
    } else if (ss.length) {
      const it = ss.shift();
      if (k === 'sb') ex = exBuild(it, sc, 'build');
      else if (k === 'sd') ex = exBuild(it, sc, 'dictation');
      else if (k === 'sg') ex = exGap(it, it.lesson);
      else if (k === 'ss') ex = speakingAllowed() ? exSpeak(it) : exListenPick(it, sc);
      if (!ex) ex = exListenPick(it, sc);
    }
    if (ex) { ex.test = true; out.push(ex); }
  }
  return out;
}

export function unitTestSession(U) {
  const items = unitItems(U);
  const ex = testExercises(items, 12, U.lessons[0]);
  const dl = U.lessons.filter(l => l.dialogue);
  const les = dl.length ? pick(dl) : null;
  if (les) {
    const conv = convActivity(les).filter(e => e.type === 'respond' || e.type === 'question').slice(0, 2);
    conv.forEach(e => (e.test = true));
    ex.push(...conv);
  }
  return { kind: 'test', unit: U, exercises: ex, requeue: false };
}

export function levelExamSession(L) {
  const items = levelItems(L);
  const ex = testExercises(items, 20, L.units[0].lessons[0]);
  const dl = shuffle(L.units.flatMap(U => U.lessons.filter(l => l.dialogue))).slice(0, 2);
  for (const les of dl) {
    const conv = convActivity(les).filter(e => e.type === 'respond' || e.type === 'question').slice(0, 2);
    conv.forEach(e => (e.test = true));
    ex.push(...conv);
  }
  return { kind: 'exam', level: L, exercises: shuffle(ex), requeue: false };
}

// Entraînement libre à l'oral (shadowing) sur les phrases déjà vues.
export function shadowSession() {
  const seen = learnedItems().filter(i => i.kind === 's');
  const src = seen.length >= 5 ? seen : LESSONS.slice(0, 3).flatMap(l => l.sents);
  return { kind: 'shadow', exercises: shuffle(src).slice(0, 8).map(it => ({ ...exSpeak(it), shadow: true })), requeue: false };
}
