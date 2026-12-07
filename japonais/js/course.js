// Le cours : niveaux → unités → leçons → activités. Indexe les données et calcule la progression.
import { parse } from './jp.js';
import { state, isDone } from './store.js';
import A1 from '../data/a1.js';
import A2 from '../data/a2.js';
import B1 from '../data/b1.js';
import B2 from '../data/b2.js';
import SONS from '../data/sons.js';

// Personnages des dialogues : nom, genre de la voix, avatar.
export const CHARS = {
  leo: { n: 'Léo', g: 'm', e: '🧑🏼' },
  emma: { n: 'Emma', g: 'f', e: '👩🏼' },
  yuki: { n: 'Yuki', g: 'f', e: '👩🏻' },
  kenta: { n: 'Kenta', g: 'm', e: '🧑🏻' },
  tanaka: { n: 'M. Tanaka', g: 'm', e: '👨🏻‍💼' },
  sato: { n: 'Mme Satō', g: 'f', e: '👩🏻‍💼' },
  ten: { n: 'Employé', g: 'm', e: '🧑🏻‍🍳' },
  tenf: { n: 'Employée', g: 'f', e: '💁🏻‍♀️' },
  eki: { n: 'Agent', g: 'm', e: '👮🏻' },
  isha: { n: 'Médecin', g: 'f', e: '👩🏻‍⚕️' },
  obaa: { n: 'Mamie', g: 'f', e: '👵🏻' },
  haha: { n: 'Mère de Yuki', g: 'f', e: '👩🏻‍🦱' },
  sensei: { n: 'Professeur', g: 'm', e: '👨🏻‍🏫' },
  hito: { n: 'Passante', g: 'f', e: '👱🏻‍♀️' },
  kacho: { n: 'Chef de service', g: 'm', e: '🧔🏻' },
  aoi: { n: 'Aoi', g: 'f', e: '👧🏻' },
  unten: { n: 'Chauffeur', g: 'm', e: '👨🏻‍✈️' },
  kyaku: { n: 'Client', g: 'm', e: '🧑🏻‍💼' },
  ooya: { n: 'Propriétaire', g: 'm', e: '👴🏻' },
};

export const ACTS = {
  v: { name: 'Vocabulaire', e: '📚', min: 4 },
  g: { name: 'Grammaire & phrases', e: '💡', min: 4 },
  c: { name: 'Conversation', e: '💬', min: 3 },
  p: { name: 'Atelier', e: '🎧', min: 4 },
};

export const LEVELS = [A1, A2, B1, B2];
export const ITEMS = new Map();
export const LESSONS = [];        // toutes les leçons, dans l'ordre
export const UNITS = [];
export const LESSON_BY_ID = new Map();
export const PRON = SONS;

function addItem(src, fr, note, kind, lesson) {
  const p = parse(src, { sentence: kind === 's' ? true : null });
  // même écriture, lecture différente (降{ふ}ります / 降{お}ります) : identifiant distinct
  let id = p.text;
  const same = ITEMS.get(id);
  if (same && same.p.kana.replace(/\s/g, '') !== p.kana.replace(/\s/g, '')) id = `${p.text}（${p.kana.replace(/\s/g, '')}）`;
  let it = ITEMS.get(id);
  if (!it) {
    it = { id, kind, p, fr, note: note || '', lesson, src };
    ITEMS.set(id, it);
  }
  return it;
}

function line(ln, lesson) {
  const [who, src, fr] = ln;
  return { who, p: parse(src, { sentence: true }), fr, lesson, ch: CHARS[who] || { n: who, g: null, e: '🙂' } };
}

LEVELS.forEach((L, li) => {
  L.idx = li;
  L.units.forEach((U, ui) => {
    U.id = `${L.id}-${ui + 1}`;
    U.level = L; U.idx = ui;
    UNITS.push(U);
    U.lessons.forEach((les, i) => {
      les.id = `${U.id}-${i + 1}`;
      les.unit = U; les.level = L; les.idx = i;
      les.words = (les.w || []).map(([src, fr, note]) => addItem(src, fr, note, 'w', les));
      les.sents = (les.s || []).map(([src, fr, lit]) => addItem(src, fr, lit, 's', les));
      if (les.tip?.x) les.tip.ex = les.tip.x.map(([src, fr]) => ({ p: parse(src), fr }));
      if (les.d) {
        les.dialogue = {
          ctx: les.d.c, me: les.d.me, q: les.d.q || [],
          lines: les.d.l.map(l => line(l, les)),
        };
        if (!les.dialogue.me) {
          const whos = [...new Set(les.d.l.map(l => l[0]))];
          les.dialogue.me = whos.includes('leo') ? 'leo' : whos.includes('emma') ? 'emma' : whos[1] || whos[0];
        }
      }
      les.acts = [];
      if (les.words.length) les.acts.push('v');
      if (les.sents.length || les.tip) les.acts.push('g');
      if (les.dialogue) les.acts.push('c');
      LESSONS.push(les);
      LESSON_BY_ID.set(les.id, les);
    });
  });
});

// Atelier de prononciation
PRON.lessons.forEach((les, i) => {
  les.id = `P-${i + 1}`;
  les.idx = i;
  les.acts = ['p'];
  if (les.tip?.x) les.tip.ex = les.tip.x.map(([src, fr]) => ({ p: parse(src), fr }));
  les.pairs = (les.mp || []).map(([a, fa, b, fb]) => ({ a: { p: parse(a), fr: fa }, b: { p: parse(b), fr: fb } }));
  les.reps = (les.rep || []).map(([src, fr]) => ({ id: 'P:' + parse(src).text, kind: 'w', p: parse(src), fr, note: '', lesson: les, pron: true }));
  LESSON_BY_ID.set(les.id, les);
});

export const actKey = (les, act) => `${les.id}:${act}`;
export const testKey = U => `${U.id}:test`;
export const examKey = L => `${L.id}:exam`;

export function lessonProgress(les) {
  const n = les.acts.length;
  const d = les.acts.filter(a => isDone(actKey(les, a))).length;
  return n ? d / n : 0;
}
export function lessonDone(les) { return lessonProgress(les) >= 1; }

export function lessonUnlocked(les) {
  if (state.settings.unlockAll) return true;
  if (les.id.startsWith('P-')) return true;
  const i = LESSONS.indexOf(les);
  if (i <= 0) return true;
  if (lessonDone(LESSONS[i - 1])) return true;
  // un niveau déjà validé par examen débloque le suivant
  const prevLevel = LEVELS[les.level.idx - 1];
  if (les.idx === 0 && les.unit.idx === 0 && prevLevel && state.tests[examKey(prevLevel)]?.passed) return true;
  // une leçon déjà commencée reste ouverte
  return les.acts.some(a => isDone(actKey(les, a)));
}

export function unitDone(U) { return U.lessons.every(lessonDone); }
export function unitTestUnlocked(U) { return state.settings.unlockAll || unitDone(U); }
export function levelExamUnlocked(L) { return state.settings.unlockAll || L.units.every(unitDone); }

// Nombre « d'étapes » d'un niveau : activités + bilans + examen.
export function levelSteps(L) {
  let total = 0, done = 0;
  for (const U of L.units) {
    for (const les of U.lessons) {
      total += les.acts.length;
      done += les.acts.filter(a => isDone(actKey(les, a))).length;
    }
    total += 1; if (state.tests[testKey(U)]?.passed) done += 1;
  }
  total += 1; if (state.tests[examKey(L)]?.passed) done += 1;
  return { total, done, pct: total ? done / total : 0 };
}

export function levelValidated(L) { return !!state.tests[examKey(L)]?.passed; }

// Niveau en cours : le premier niveau non validé.
export function currentLevel() {
  return LEVELS.find(L => !levelValidated(L)) || LEVELS[LEVELS.length - 1];
}

// Prochaine activité à faire (pour le bouton « Continuer »).
export function nextStep() {
  for (const les of LESSONS) {
    if (!lessonUnlocked(les)) break;
    const act = les.acts.find(a => !isDone(actKey(les, a)));
    if (act) return { les, act };
  }
  return null;
}

export function unitItems(U) {
  const out = [];
  for (const les of U.lessons) out.push(...les.words, ...les.sents);
  return [...new Set(out)];
}
export function levelItems(L) { return [...new Set(L.units.flatMap(unitItems))]; }

// Éléments déjà rencontrés (pour les distracteurs et la révision).
export function learnedItems() {
  return [...ITEMS.values()].filter(it => state.items[it.id]);
}
