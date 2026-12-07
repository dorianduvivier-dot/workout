// Hanasō — appli pour apprendre à parler japonais. Écrans, navigation, progression.
import { h, $, $$, icon, mascot, ring, sheet, toast, confetti, sfx, setSfx, confirmBox, rich, fmtDate, clear, closeSheets } from './ui.js';
import {
  state, save, saveNow, today, addXp, addTime, streak, bestStreak, doneToday, isDone, markDone, markTest,
  dueItems, strength, knownCount, pronAverage, dayKey, addDays, daysBetween, exportJson, replaceState, resetState,
  speakingAllowed,
} from './store.js';
import {
  LEVELS, LESSONS, ITEMS, PRON, ACTS, actKey, testKey, examKey, lessonProgress, lessonDone, lessonUnlocked,
  unitDone, unitTestUnlocked, levelExamUnlocked, levelSteps, levelValidated, currentLevel, nextStep,
} from './course.js';
import { lessonSession, reviewSession, unitTestSession, levelExamSession, shadowSession } from './exercises.js';
import { startSession } from './player.js';
import { jpNode, inlineJp } from './display.js';
import { parse } from './jp.js';
import {
  speak, jaVoices, onVoices, setAudioPrefs, ttsSupported, recognitionSupported, recordSupported, audioHelp, unlockAudio, voiceGender, refreshVoices, voiceChoiceHelp,
} from './audio.js';

const app = $('#app');
const view = $('#view');
let uiLevel = null; // niveau affiché dans le parcours

// ---------- Réglages appliqués ----------
function applySettings() {
  const s = state.settings;
  setAudioPrefs({ voice: s.voice, rate: s.rate, slowRate: s.slowRate });
  setSfx(s.sfx);
  document.documentElement.dataset.theme = s.theme;
  const dark = s.theme === 'dark' || (s.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  $('meta[name="theme-color"]')?.setAttribute('content', dark ? '#151824' : '#FBF7F0');
}

// ---------- Succès ----------
const BADGES = [
  ['first', '🌱', 'Premier pas', 'Termine ta première activité', () => Object.keys(state.done).length >= 1],
  ['lessons10', '📘', 'Bon élève', 'Termine 10 leçons', () => LESSONS.filter(lessonDone).length >= 10],
  ['lessons40', '📚', 'Rat de bibliothèque', 'Termine 40 leçons', () => LESSONS.filter(lessonDone).length >= 40],
  ['streak3', '🔥', 'Ça chauffe', '3 jours d’affilée', () => streak() >= 3],
  ['streak7', '🏮', 'Une semaine', '7 jours d’affilée', () => streak() >= 7],
  ['streak30', '🎏', 'Un mois', '30 jours d’affilée', () => streak() >= 30],
  ['streak100', '🗻', 'Mont Fuji', '100 jours d’affilée', () => streak() >= 100],
  ['words50', '🍙', 'Onigiri', '50 mots et phrases appris', () => knownCount() >= 50],
  ['words200', '🍱', 'Bentō', '200 mots et phrases appris', () => knownCount() >= 200],
  ['words500', '🏯', 'Château', '500 mots et phrases appris', () => knownCount() >= 500],
  ['master50', '🧠', 'Mémoire solide', '50 éléments maîtrisés (révisés sur 2 semaines)', () => knownCount(4) >= 50],
  ['speak10', '🗣️', 'Bavard', '10 phrases bien prononcées', () => state.stats.speakOk >= 10],
  ['speak100', '🎤', 'Orateur', '100 phrases bien prononcées', () => state.stats.speakOk >= 100],
  ['pron80', '🎯', 'Bonne prononciation', 'Moyenne d’au moins 80 % sur 20 essais', () => state.speech.length >= 20 && pronAverage() >= 0.8],
  ['pron90', '🏹', 'Accent de pro', 'Moyenne d’au moins 90 % sur 30 essais', () => state.speech.length >= 30 && pronAverage() >= 0.9],
  ['ear100', '👂', 'Oreille fine', '100 bonnes réponses à l’écoute', () => state.stats.listenOk >= 100],
  ['review10', '🔁', 'Assidu', '10 séances de révision', () => state.stats.reviews >= 10],
  ['perfect', '💯', 'Sans faute', 'Une activité réussie à 100 %', () => state.stats.perfect >= 1],
  ['test', '🏆', 'Premier bilan', 'Réussis un bilan d’unité', () => Object.entries(state.tests).some(([k, v]) => k.endsWith(':test') && v.passed)],
  ['atelier', '🎧', 'Oreille japonaise', 'Termine tout l’atelier de prononciation', () => PRON.lessons.every(l => isDone(actKey(l, 'p')))],
  ['early', '🌅', 'Lève-tôt', 'Une activité avant 8 h', () => state.stats.early >= 1],
  ['late', '🌙', 'Oiseau de nuit', 'Une activité après 22 h', () => state.stats.late >= 1],
  ['A1', '🥉', 'A1 validé', 'Réussis l’examen A1', () => levelValidated(LEVELS[0])],
  ['A2', '🥈', 'A2 validé', 'Réussis l’examen A2', () => levelValidated(LEVELS[1])],
  ['B1', '🥇', 'B1 validé', 'Réussis l’examen B1', () => levelValidated(LEVELS[2])],
  ['B2', '👑', 'B2 validé', 'Réussis l’examen B2', () => levelValidated(LEVELS[3])],
];

function checkBadges() {
  const fresh = [];
  for (const [id, e, n, d, test] of BADGES) {
    if (state.badges[id]) continue;
    try { if (test()) { state.badges[id] = Date.now(); fresh.push({ id, e, n, d }); } } catch (err) { /* rien */ }
  }
  if (fresh.length) save();
  return fresh;
}

// ---------- Fin d'une activité ----------
function endNodes({ goalBefore, streakBefore, badges }) {
  const nodes = [];
  const t = today();
  const goal = state.goal.dailyXp;
  const s = streak();
  if (s > streakBefore) nodes.push(h('div', { class: 'end-banner streak-banner' }, `🔥 Série : ${s} jour${s > 1 ? 's' : ''} !`));
  const reached = t.xp >= goal;
  nodes.push(h('div', { class: 'end-goal' },
    h('div', { class: 'end-goal-label' }, reached && !goalBefore ? '🎯 Objectif du jour atteint !' : `Objectif du jour : ${Math.min(t.xp, goal)} / ${goal} XP`),
    h('div', { class: 'bar' }, h('div', { class: 'bar-fill', style: { width: Math.min(100, (t.xp / goal) * 100) + '%' } }))));
  if (reached && !goalBefore) setTimeout(() => confetti(), 300);
  for (const b of badges) nodes.push(h('div', { class: 'end-banner badge-banner' }, h('span', { class: 'badge-emo' }, b.e), h('div', null, h('b', null, 'Nouveau succès : ', b.n), h('small', null, b.d))));
  return nodes;
}

function snapshot() { return { goalBefore: today().xp >= state.goal.dailyXp, streakBefore: streak() }; }

function runLesson(les, act) {
  const snap = snapshot();
  state.last = { les: les.id, act };
  save();
  const session = lessonSession(les, act);
  startSession(session, {
    title: les.t,
    onComplete: r => {
      const perfect = r.acc === 1 && r.graded >= 3;
      const bonus = 5 + (perfect ? 3 : 0);
      const xp = r.xp + bonus;
      addXp(xp); addTime(r.ms);
      markDone(actKey(les, act), r.acc);
      if (perfect) state.stats.perfect++;
      save();
      const badges = checkBadges();
      const lessonComplete = lessonDone(les);
      return {
        xp,
        title: lessonComplete ? 'Leçon terminée ! 🎉' : `${ACTS[act].name} : terminé !`,
        sub: lessonComplete ? `« ${les.t} » est bouclée.` : perfect ? 'Sans aucune faute, bravo !' : 'Les erreurs reviendront dans tes révisions.',
        nodes: endNodes({ ...snap, badges }),
        mood: perfect ? 'wow' : 'happy',
      };
    },
    onExit: end => { render(); if (end) afterLesson(les); },
  });
}

function afterLesson(les) {
  // propose la suite directement
  const nx = nextStep();
  if (!nx) return;
  if (nx.les === les || nx.les.unit === les.unit) openLesson(nx.les);
}

function runReview(mode = 'mix') {
  let ids = dueItems();
  if (mode === 'weak') {
    ids = Object.entries(state.items).filter(([, v]) => v.ko > 0).sort((a, b) => (b[1].ko - b[1].ok / 3) - (a[1].ko - a[1].ok / 3)).map(([k]) => k);
  } else if (!ids.length || mode !== 'mix') {
    // révision libre : les éléments les plus fragiles / anciens
    const all = Object.entries(state.items).sort((a, b) => a[1].b - b[1].b || a[1].due - b[1].due).map(([k]) => k);
    ids = mode === 'mix' ? all : [...new Set([...ids, ...all])];
  }
  ids = ids.filter(id => ITEMS.has(id));
  if (!ids.length) { toast('Termine d’abord une leçon : ses mots arriveront ici.'); return; }
  const snap = snapshot();
  const session = reviewSession(ids, { mode, max: mode === 'speak' ? 8 : 15 });
  if (!session.exercises.length) { toast('Rien à réviser pour le moment.'); return; }
  startSession(session, {
    title: 'Révision',
    onComplete: r => {
      const xp = r.xp + 3;
      addXp(xp); addTime(r.ms);
      today().acts++;
      state.stats.reviews++;
      save();
      const badges = checkBadges();
      const left = dueItems().length;
      return {
        xp,
        title: 'Révision terminée !',
        sub: left ? `Encore ${left} élément${left > 1 ? 's' : ''} à revoir aujourd’hui.` : 'Ta mémoire est à jour. 🧠',
        nodes: endNodes({ ...snap, badges }),
      };
    },
    onExit: () => render(),
  });
}

function runTest(kind, obj) {
  const snap = snapshot();
  const session = kind === 'exam' ? levelExamSession(obj) : unitTestSession(obj);
  const key = kind === 'exam' ? examKey(obj) : testKey(obj);
  startSession(session, {
    title: kind === 'exam' ? `Examen ${obj.id}` : 'Bilan',
    onComplete: r => {
      const score = r.acc;
      const res = markTest(key, score);
      const pass = score >= 0.7;
      const xp = r.xp + (pass ? (kind === 'exam' ? 30 : 10) : 2);
      addXp(xp); addTime(r.ms);
      save();
      const badges = checkBadges();
      const nodes = [];
      if (kind === 'exam' && pass) {
        nodes.push(certificate(obj));
        setTimeout(() => confetti(220), 200);
      }
      nodes.push(...endNodes({ ...snap, badges }));
      return {
        xp, pass, big: kind === 'exam' && pass,
        title: pass ? (kind === 'exam' ? `Niveau ${obj.id} validé !` : 'Bilan réussi ! 🏆') : 'Pas encore… 💪',
        sub: pass ? `Score : ${Math.round(score * 100)} %` : `Score : ${Math.round(score * 100)} % — il faut 70 %. Révise un peu et retente !`,
        nodes, mood: pass ? 'wow' : 'think',
      };
    },
    onExit: () => render(),
  });
}

function certificate(L) {
  return h('div', { class: 'certificate' },
    h('div', { class: 'cert-seal' }, '合格'),
    h('div', { class: 'cert-title' }, 'Certificat Hanasō'),
    h('div', { class: 'cert-level' }, `Niveau ${L.id} · ${L.name}`),
    h('div', { class: 'cert-date' }, 'Validé le ' + fmtDate(Date.now())));
}

// ---------- Barre du haut ----------
function topbar() {
  const t = today();
  const goal = state.goal.dailyXp;
  const s = streak();
  const bar = $('#topbar');
  clear(bar).append(
    h('button', { class: 'brand', onclick: () => go('path') }, h('span', { class: 'brand-ja', lang: 'ja' }, '話そう'), h('span', { class: 'brand-fr' }, 'Hanasō')),
    h('div', { class: 'top-chips' },
      h('button', { class: 'chip-stat' + (doneToday() ? ' lit' : ''), title: 'Série de jours', onclick: () => go('progress') }, h('span', null, '🔥'), h('b', null, s)),
      h('button', { class: 'chip-stat goal', title: 'Objectif du jour', onclick: () => go('progress') },
        ring(t.xp / goal, 26, 4, t.xp >= goal ? 'complete' : ''), h('b', null, `${t.xp}`), h('small', null, `/${goal}`)),
      h('button', { class: 'icon-btn', 'aria-label': 'Réglages', onclick: () => go('settings') }, icon('gear'))));
}

function tabbar(active) {
  const due = dueItems().length;
  const tabs = [
    ['path', '🏯', 'Parcours'],
    ['review', '🔁', 'Révisions', due],
    ['pron', '🎧', 'Prononciation'],
    ['progress', '📈', 'Progrès'],
  ];
  const nav = $('#tabbar');
  clear(nav).append(...tabs.map(([id, e, label, badge]) => h('button', {
    class: 'tab' + (active === id ? ' active' : ''), onclick: () => go(id), 'aria-current': active === id ? 'page' : null,
  }, h('span', { class: 'tab-ico' }, e, badge ? h('span', { class: 'tab-badge' }, badge > 99 ? '99+' : badge) : null), h('span', { class: 'tab-label' }, label))));
}

// ---------- Navigation ----------
function go(route) {
  if (location.hash !== '#' + route) location.hash = route;
  else render();
}
window.addEventListener('hashchange', () => { closeSheets(); render(); });

function render() {
  applySettings();
  if (!state.onboarded) { onboarding(); return; }
  const route = (location.hash || '#path').slice(1);
  const main = ['path', 'review', 'pron', 'progress'].includes(route) ? route : null;
  app.classList.toggle('subpage', !main);
  topbar();
  tabbar(main || '');
  clear(view);
  view.scrollTop = 0;
  const views = { path: viewPath, review: viewReview, pron: viewPron, progress: viewProgress, settings: viewSettings, vocab: viewVocab, about: viewAbout, goal: viewGoal };
  (views[route] || viewPath)();
  window.scrollTo(0, 0);
}

function subHeader(title, back = 'progress') {
  return h('div', { class: 'subhead' },
    h('button', { class: 'icon-btn', 'aria-label': 'Retour', onclick: () => history.length > 1 ? history.back() : go(back) }, icon('back')),
    h('h1', null, title));
}

// ---------- Parcours ----------
function viewPath() {
  const cur = currentLevel();
  const L = uiLevel || cur;
  uiLevel = L;
  const nx = nextStep();

  const seg = h('div', { class: 'level-seg', role: 'tablist' }, LEVELS.map(x => h('button', {
    class: 'seg' + (x === L ? ' active' : '') + (levelValidated(x) ? ' validated' : ''),
    style: { '--lv': x.color }, role: 'tab',
    onclick: () => { uiLevel = x; render(); },
  }, x.id, levelValidated(x) ? ' ✓' : '')));

  const nodes = [seg];

  if (nx && (nx.les.level === L || L === cur)) {
    const les = nx.les;
    const pctL = lessonProgress(les);
    nodes.push(h('div', { class: 'hero', style: { '--lv': les.level.color } },
      h('div', { class: 'hero-text' },
        h('span', { class: 'hero-kicker' }, pctL > 0 ? 'On continue' : (LESSONS.indexOf(les) === 0 ? 'Ta toute première leçon' : 'Prochaine leçon')),
        h('h2', null, les.e, ' ', les.t),
        h('p', null, `${ACTS[nx.act].e} ${ACTS[nx.act].name} · ~${ACTS[nx.act].min} min`)),
      h('button', { class: 'btn btn-primary hero-btn', onclick: () => runLesson(les, nx.act) }, 'C’est parti !'),
      mascot('happy', 74)));
  }

  const due = dueItems().length;
  if (due >= 5) {
    nodes.push(h('button', { class: 'review-nudge', onclick: () => runReview('mix') },
      h('span', null, '🔁'), h('div', null, h('b', null, `${due} éléments à réviser`), h('small', null, 'Quelques minutes pour ne pas oublier')), icon('chevron')));
  }

  const st = levelSteps(L);
  nodes.push(h('div', { class: 'level-card', style: { '--lv': L.color } },
    h('div', { class: 'level-head' },
      h('div', { class: 'level-badge' }, L.id),
      h('div', null, h('h2', null, L.name), h('p', null, L.desc))),
    h('div', { class: 'bar' }, h('div', { class: 'bar-fill', style: { width: Math.round(st.pct * 100) + '%' } })),
    h('div', { class: 'level-meta' }, `${Math.round(st.pct * 100)} % du niveau`, ' · ', `${L.units.reduce((a, U) => a + U.lessons.filter(lessonDone).length, 0)}/${L.units.reduce((a, U) => a + U.lessons.length, 0)} leçons`)));

  L.units.forEach((U, ui) => {
    const color = U.color || L.color;
    const lessonsDone = U.lessons.filter(lessonDone).length;
    const section = h('section', { class: 'unit', style: { '--uc': color } },
      h('div', { class: 'unit-head' },
        h('div', { class: 'unit-emoji' }, U.e),
        h('div', { class: 'unit-titles' },
          h('span', { class: 'unit-kicker' }, `Unité ${ui + 1} · ${lessonsDone}/${U.lessons.length}`),
          h('h3', null, U.t),
          h('p', null, U.cando)),
        unitDone(U) && state.tests[testKey(U)]?.passed ? h('span', { class: 'unit-done' }, '✓') : null));
    const path = h('div', { class: 'path' });
    U.lessons.forEach((les, i) => {
      const unlocked = lessonUnlocked(les);
      const pct = lessonProgress(les);
      const isNext = nx && nx.les === les;
      const node = h('button', {
        class: 'node' + (unlocked ? '' : ' locked') + (pct >= 1 ? ' done' : '') + (isNext ? ' next' : ''),
        style: { '--offset': [0, 1, 0, -1][i % 4] },
        onclick: () => unlocked ? openLesson(les) : toast('Termine la leçon précédente pour débloquer celle-ci 🔒'),
        'aria-label': les.t,
      },
        h('span', { class: 'node-ring' }, ring(pct, 84, 7)),
        h('span', { class: 'node-face' }, unlocked ? les.e : icon('lock')),
        isNext ? h('span', { class: 'node-flag' }, 'ICI') : null,
        h('span', { class: 'node-label' }, les.t));
      path.append(node);
    });
    const tUnlocked = unitTestUnlocked(U);
    const tRes = state.tests[testKey(U)];
    path.append(h('button', {
      class: 'node test' + (tUnlocked ? '' : ' locked') + (tRes?.passed ? ' done' : ''),
      onclick: () => tUnlocked ? openTest(U) : toast('Termine toutes les leçons de l’unité pour passer le bilan.'),
    },
      h('span', { class: 'node-face' }, tUnlocked ? '🏆' : icon('lock')),
      h('span', { class: 'node-label' }, tRes ? `Bilan · ${Math.round(tRes.best * 100)} %` : 'Bilan de l’unité')));
    section.append(path);
    nodes.push(section);
  });

  const exUnlocked = levelExamUnlocked(L);
  const exRes = state.tests[examKey(L)];
  nodes.push(h('div', { class: 'exam-card' + (exUnlocked ? '' : ' locked'), style: { '--lv': L.color } },
    h('div', { class: 'exam-emoji' }, exRes?.passed ? '🎓' : '📜'),
    h('div', null,
      h('h3', null, `Examen ${L.id}`),
      h('p', null, exRes?.passed ? `Validé (${Math.round(exRes.best * 100)} %) le ${fmtDate(exRes.at)}` : exUnlocked ? 'Prouve ton niveau : 70 % pour valider.' : 'Disponible quand toutes les unités sont terminées.')),
    h('button', { class: 'btn ' + (exUnlocked ? 'btn-primary' : 'ghost'), disabled: !exUnlocked, onclick: () => runTest('exam', L) }, exRes ? 'Repasser' : 'Passer')));

  view.append(h('div', { class: 'page path-page' }, nodes));
  requestAnimationFrame(() => $('.node.next')?.scrollIntoView({ block: 'center', behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' }));
}

function openLesson(les) {
  const content = h('div', { class: 'lesson-sheet' },
    h('div', { class: 'ls-head', style: { '--lv': les.level.color } },
      h('div', { class: 'ls-emoji' }, les.e),
      h('div', null,
        h('span', { class: 'ls-kicker' }, `${les.level.id} · Unité ${les.unit.idx + 1} · Leçon ${les.idx + 1}`),
        h('h2', null, les.t),
        h('p', null, 'Tu sauras : ', les.goal))),
    h('div', { class: 'acts' }, les.acts.map(a => {
      const done = isDone(actKey(les, a));
      const info = state.done[actKey(les, a)];
      const detail = a === 'v' ? `${les.words.length} mots et expressions` : a === 'g' ? (les.tip?.t || `${les.sents.length} phrases`) : (les.dialogue?.ctx || 'Dialogue');
      return h('button', { class: 'act' + (done ? ' done' : ''), onclick: () => { s.close(); runLesson(les, a); } },
        h('span', { class: 'act-ico' }, ACTS[a].e),
        h('span', { class: 'act-text' }, h('b', null, ACTS[a].name), h('small', null, detail)),
        h('span', { class: 'act-state' }, done ? (info?.acc != null ? `${Math.round(info.acc * 100)} %` : '✓') : `${ACTS[a].min} min`),
        done ? h('span', { class: 'act-check' }, icon('check')) : icon('chevron'));
    })),
    les.words.length ? h('details', { class: 'preview' },
      h('summary', null, 'Aperçu du vocabulaire'),
      h('div', { class: 'preview-list' }, les.words.map(w => h('div', { class: 'preview-row', onclick: () => speak(w.p.text) },
        h('button', { class: 'mini-speaker' }, icon('speaker')), jpNode(w.p, { size: 's' }), h('span', { class: 'fr-small' }, w.fr))))) : null);
  const s = sheet(content);
}

function openTest(U) {
  const res = state.tests[testKey(U)];
  const s = sheet(h('div', { class: 'lesson-sheet' },
    h('div', { class: 'ls-head', style: { '--lv': U.level.color } },
      h('div', { class: 'ls-emoji' }, '🏆'),
      h('div', null, h('span', { class: 'ls-kicker' }, `Unité ${U.idx + 1}`), h('h2', null, 'Bilan : ' + U.t), h('p', null, U.cando))),
    h('p', { class: 'sheet-text' }, 'Environ 14 questions sur toute l’unité : écoute, phrases, oral, conversation. Il faut 70 % pour réussir. Pas de seconde chance pendant le bilan !'),
    res ? h('p', { class: 'sheet-text' }, `Meilleur score : ${Math.round(res.best * 100)} %`) : null,
    h('button', { class: 'btn btn-primary wide', onclick: () => { s.close(); runTest('test', U); } }, res ? 'Repasser le bilan' : 'Commencer le bilan')));
}

// ---------- Révisions ----------
function viewReview() {
  const due = dueItems().length;
  const total = Object.keys(state.items).length;
  const weak = Object.values(state.items).filter(v => v.ko > 0).length;
  const page = h('div', { class: 'page' });
  page.append(h('div', { class: 'review-hero' },
    mascot(due ? 'think' : 'happy', 84),
    h('div', null,
      h('h2', null, due ? `${due} à réviser` : total ? 'Tout est à jour !' : 'Pas encore de révisions'),
      h('p', null, due ? 'Révise au bon moment pour retenir à long terme.' : total ? 'Reviens demain, ou fais une révision libre.' : 'Les mots de tes leçons arriveront ici, au bon moment pour ne pas les oublier.')),
    h('button', { class: 'btn btn-primary wide', disabled: !total, onclick: () => runReview('mix') }, due ? 'Réviser maintenant' : 'Révision libre')));

  page.append(h('h3', { class: 'section-title' }, 'Entraînements ciblés'));
  const mode = (e, t, d, m, dis) => h('button', { class: 'mode-card', disabled: dis, onclick: () => runReview(m) }, h('span', { class: 'mode-emoji' }, e), h('b', null, t), h('small', null, d));
  page.append(h('div', { class: 'mode-grid' },
    mode('🎧', 'Écoute', 'Comprendre à l’oreille', 'listen', !total),
    mode('🗣️', 'Parole', 'Dire à voix haute', 'speak', !total || !speakingAllowed()),
    mode('🎯', 'Points faibles', weak ? `${weak} élément${weak > 1 ? 's' : ''} difficile${weak > 1 ? 's' : ''}` : 'Rien pour l’instant', 'weak', !weak)));

  page.append(h('button', { class: 'list-link', onclick: () => go('vocab') },
    h('span', null, '📖'), h('div', null, h('b', null, 'Mon vocabulaire'), h('small', null, `${total} mots et phrases appris`)), icon('chevron')));

  page.append(h('div', { class: 'info-card' },
    h('b', null, 'Comment ça marche ?'),
    h('p', null, 'Chaque mot vit dans une « boîte ». Bonne réponse : il monte et revient plus tard (1 jour, 3 jours, 1 semaine, 2 semaines, 1 mois…). Erreur : il redescend et revient vite. C’est la répétition espacée, la méthode la plus efficace pour mémoriser.')));
  view.append(page);
}

function viewVocab() {
  const page = h('div', { class: 'page' }, subHeader('Mon vocabulaire', 'review'));
  let filter = 'all', q = '';
  const list = h('div', { class: 'vocab-list' });
  const input = h('input', { class: 'search', type: 'search', placeholder: 'Chercher (français ou romaji)…', oninput: () => { q = input.value.trim().toLowerCase(); draw(); } });
  const chips = h('div', { class: 'chips' });
  const setF = f => { filter = f; drawChips(); draw(); };
  const drawChips = () => chips.replaceChildren(
    ...[['all', 'Tout'], ['w', 'Mots'], ['s', 'Phrases'], ['weak', 'Fragiles']].map(([k, l]) => h('button', { class: 'chip' + (filter === k ? ' selected' : ''), onclick: () => setF(k) }, l)));
  const draw = () => {
    const ids = Object.keys(state.items).filter(id => ITEMS.has(id));
    let items = ids.map(id => ITEMS.get(id));
    if (filter === 'w' || filter === 's') items = items.filter(i => i.kind === filter);
    if (filter === 'weak') items = items.filter(i => state.items[i.id].b <= 2);
    if (q) items = items.filter(i => i.fr.toLowerCase().includes(q) || i.p.romaji.toLowerCase().includes(q) || i.p.kana.includes(q) || i.p.text.includes(q));
    items.sort((a, b) => state.items[b.id].at - state.items[a.id].at);
    list.replaceChildren(...(items.length ? items.slice(0, 400).map(it => {
      const st = strength(it.id);
      return h('div', { class: 'vocab-row', onclick: () => speak(it.p.text) },
        h('button', { class: 'mini-speaker', 'aria-label': 'Écouter' }, icon('speaker')),
        h('div', { class: 'vocab-main' }, jpNode(it.p, { size: 's' }), h('div', { class: 'fr-small' }, it.fr)),
        h('div', { class: 'strength', title: `Mémorisation : ${st}/5` }, [1, 2, 3, 4, 5].map(n => h('i', { class: n <= st ? 'on' : '' }))));
    }) : [h('p', { class: 'empty' }, q ? 'Aucun résultat.' : 'Rien ici pour l’instant : fais une leçon !')]));
  };
  drawChips(); draw();
  page.append(input, chips, list);
  view.append(page);
}

// ---------- Prononciation ----------
const GOJUON = [
  ['あ', 'い', 'う', 'え', 'お'], ['か', 'き', 'く', 'け', 'こ'], ['さ', 'し', 'す', 'せ', 'そ'], ['た', 'ち', 'つ', 'て', 'と'],
  ['な', 'に', 'ぬ', 'ね', 'の'], ['は', 'ひ', 'ふ', 'へ', 'ほ'], ['ま', 'み', 'む', 'め', 'も'], ['や', '', 'ゆ', '', 'よ'],
  ['ら', 'り', 'る', 'れ', 'ろ'], ['わ', '', '', '', 'を'], ['ん', '', '', '', ''],
  ['が', 'ぎ', 'ぐ', 'げ', 'ご'], ['ざ', 'じ', 'ず', 'ぜ', 'ぞ'], ['だ', 'ぢ', 'づ', 'で', 'ど'], ['ば', 'び', 'ぶ', 'べ', 'ぼ'], ['ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ'],
];
const YOON = [['きゃ', 'きゅ', 'きょ'], ['しゃ', 'しゅ', 'しょ'], ['ちゃ', 'ちゅ', 'ちょ'], ['にゃ', 'にゅ', 'にょ'], ['ひゃ', 'ひゅ', 'ひょ'], ['みゃ', 'みゅ', 'みょ'], ['りゃ', 'りゅ', 'りょ'], ['ぎゃ', 'ぎゅ', 'ぎょ'], ['じゃ', 'じゅ', 'じょ'], ['びゃ', 'びゅ', 'びょ'], ['ぴゃ', 'ぴゅ', 'ぴょ']];
let chartKata = false;

function viewPron() {
  const page = h('div', { class: 'page' });
  const avg = pronAverage();
  const goal = state.goal.pron / 100;
  const n = state.speech.length;
  page.append(h('div', { class: 'pron-hero' },
    h('div', { class: 'gauge-wrap' }, ring(avg ?? 0, 120, 12, avg != null && avg >= goal ? 'complete' : 'pron'),
      h('div', { class: 'gauge-text' }, h('strong', null, avg != null ? Math.round(avg * 100) + ' %' : '—'), h('small', null, 'prononciation'))),
    h('div', { class: 'pron-info' },
      h('h2', null, 'Ton accent'),
      h('p', null, avg == null ? 'Fais des exercices oraux : ton score apparaîtra ici.' : `Moyenne de tes ${n} derniers essais. Objectif : ${state.goal.pron} %.`),
      h('div', { class: 'bar small' }, h('div', { class: 'bar-fill', style: { width: Math.min(100, ((avg ?? 0) / goal) * 100) + '%' } })),
      !recognitionSupported ? h('p', { class: 'hint' }, 'Ton navigateur ne propose pas la reconnaissance vocale : tu t’enregistres et tu compares avec le modèle (Chrome sur Android/ordinateur ou Safari donnent un score automatique).') : null)));

  page.append(h('button', { class: 'list-link accent', disabled: !speakingAllowed(), onclick: () => runShadow() },
    h('span', null, '🪞'), h('div', null, h('b', null, 'Shadowing'), h('small', null, 'Répète des phrases déjà vues en imitant la voix')), icon('chevron')));

  page.append(h('h3', { class: 'section-title' }, 'Atelier des sons'));
  page.append(h('p', { class: 'section-sub' }, 'Les sons qui piègent les francophones, un par un. Commence par là si tu débutes !'));
  const grid = h('div', { class: 'atelier' });
  PRON.lessons.forEach((les, i) => {
    const done = isDone(actKey(les, 'p'));
    grid.append(h('button', { class: 'atelier-card' + (done ? ' done' : ''), onclick: () => runPron(les) },
      h('span', { class: 'atelier-emoji' }, les.e),
      h('b', null, les.t),
      h('small', null, les.goal),
      done ? h('span', { class: 'atelier-check' }, icon('check')) : null));
  });
  page.append(grid);

  page.append(h('h3', { class: 'section-title' }, 'Tableau des syllabes'));
  page.append(h('p', { class: 'section-sub' }, 'Toutes les syllabes du japonais. Touche pour écouter. (Les kana ne sont pas obligatoires pour parler, mais ils aident à bien prononcer.)'));
  const toggle = h('div', { class: 'level-seg small' },
    h('button', { class: 'seg' + (!chartKata ? ' active' : ''), onclick: () => { chartKata = false; render(); } }, 'Hiragana'),
    h('button', { class: 'seg' + (chartKata ? ' active' : ''), onclick: () => { chartKata = true; render(); } }, 'Katakana'));
  page.append(toggle);
  const conv = k => chartKata ? k.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60)) : k;
  const cell = k => k ? h('button', { class: 'kana-cell', onclick: () => speak(k, { rate: 0.8 }) }, h('span', { lang: 'ja' }, conv(k)), h('small', null, parse(k).romaji)) : h('span', { class: 'kana-cell empty' });
  page.append(h('div', { class: 'kana-grid' }, GOJUON.flat().map(cell)));
  page.append(h('div', { class: 'kana-grid three' }, YOON.flat().map(cell)));
  view.append(page);
}

function runPron(les) {
  const snap = snapshot();
  startSession(lessonSession(les, 'p'), {
    title: les.t,
    onComplete: r => {
      const xp = r.xp + 5;
      addXp(xp); addTime(r.ms);
      markDone(actKey(les, 'p'), r.acc);
      save();
      const badges = checkBadges();
      return { xp, title: 'Atelier terminé !', sub: les.t, nodes: endNodes({ ...snap, badges }) };
    },
    onExit: () => render(),
  });
}

function runShadow() {
  const snap = snapshot();
  startSession(shadowSession(), {
    title: 'Shadowing',
    onComplete: r => {
      const xp = r.xp + 3;
      addXp(xp); addTime(r.ms);
      today().acts++;
      save();
      const badges = checkBadges();
      const avg = r.speak.length ? Math.round(r.speak.reduce((a, b) => a + b, 0) / r.speak.length * 100) : null;
      return { xp, title: 'Shadowing terminé !', sub: avg != null ? `Score moyen : ${avg} %` : 'Continue à imiter la mélodie des phrases.', nodes: endNodes({ ...snap, badges }) };
    },
    onExit: () => render(),
  });
}

// ---------- Progrès ----------
function plan() {
  const g = state.goal;
  const ti = Math.max(0, LEVELS.findIndex(L => L.id === g.level));
  let total = 0, done = 0;
  for (let i = 0; i <= ti; i++) { const s = levelSteps(LEVELS[i]); total += s.total; done += s.done; }
  const [y, m, d] = g.start.split('-').map(Number);
  const endKey = dayKey(new Date(y, m - 1 + g.months, d));
  const totalDays = Math.max(1, daysBetween(g.start, endKey));
  const elapsed = Math.max(0, Math.min(totalDays, daysBetween(g.start, dayKey())));
  const expected = Math.round(total * (elapsed / totalDays));
  const remainingDays = Math.max(1, totalDays - elapsed);
  const perDay = Math.max(0, total - done) / remainingDays;
  const minutes = Math.round(perDay * 4 + (done > 0 ? 4 : 2));
  const immersion = [0, 10, 20, 30][ti];
  return { total, done, expected, endKey, perDay, minutes, diff: done - expected, remainingDays, immersion };
}

function viewProgress() {
  const page = h('div', { class: 'page' });
  const cur = currentLevel();
  const validated = LEVELS.filter(levelValidated);
  const lastValid = validated[validated.length - 1];

  // Échelle CECRL
  page.append(h('div', { class: 'cefr' },
    h('div', { class: 'cefr-head' },
      h('span', { class: 'cefr-kicker' }, 'Ton niveau'),
      h('h2', null, lastValid ? `${lastValid.id} validé` : 'Débutant'),
      h('p', null, `En route vers ${cur.id} : ${Math.round(levelSteps(cur).pct * 100)} %`)),
    h('div', { class: 'ladder' }, LEVELS.map(L => {
      const st = levelSteps(L);
      const v = levelValidated(L);
      return h('div', { class: 'rung' + (v ? ' valid' : '') + (L === cur ? ' current' : ''), style: { '--lv': L.color } },
        h('div', { class: 'rung-bar' }, h('div', { class: 'rung-fill', style: { height: Math.round((v ? 1 : st.pct) * 100) + '%' } })),
        h('b', null, L.id), h('small', null, v ? '✓' : Math.round(st.pct * 100) + ' %'));
    }))));

  // Ce que tu sais faire
  page.append(h('h3', { class: 'section-title' }, `Ce que tu sais faire en ${cur.id}`));
  page.append(h('div', { class: 'cando' }, cur.units.map(U => {
    const ok = state.tests[testKey(U)]?.passed;
    const part = U.lessons.filter(lessonDone).length / U.lessons.length;
    return h('div', { class: 'cando-row' + (ok ? ' ok' : '') },
      h('span', { class: 'cando-ico' }, ok ? '✅' : part > 0 ? '⏳' : '⬜'),
      h('span', null, U.cando));
  })));

  // Objectif
  const p = plan();
  const g = state.goal;
  const status = p.diff >= 0 ? (p.done === 0 ? 'C’est le moment de commencer !' : `En avance de ${p.diff} étape${p.diff > 1 ? 's' : ''} 🚀`) : `En retard de ${-p.diff} étape${p.diff < -1 ? 's' : ''} — on rattrape !`;
  page.append(h('div', { class: 'goal-card' },
    h('div', { class: 'goal-top' },
      h('div', null, h('span', { class: 'cefr-kicker' }, 'Mon objectif'), h('h2', null, `${g.level} d’ici le ${fmtDate(p.endKey)}`)),
      h('button', { class: 'btn soft small', onclick: () => go('goal') }, 'Modifier')),
    h('div', { class: 'bar' }, h('div', { class: 'bar-fill', style: { width: Math.round((p.done / p.total) * 100) + '%' } }),
      h('div', { class: 'bar-mark', style: { left: Math.round((p.expected / p.total) * 100) + '%' }, title: 'Où tu devrais être' })),
    h('div', { class: 'goal-meta' }, h('span', null, `${p.done}/${p.total} étapes`), h('span', { class: p.diff >= 0 ? 'ahead' : 'behind' }, status)),
    h('div', { class: 'goal-reco' },
      h('div', null, h('strong', null, `~${p.minutes} min`), h('small', null, 'par jour dans l’appli')),
      h('div', null, h('strong', null, p.perDay >= 1 ? `${p.perDay.toFixed(1)}` : `${(p.perDay * 7).toFixed(1)}`), h('small', null, p.perDay >= 1 ? 'activités / jour' : 'activités / semaine')),
      p.immersion ? h('div', null, h('strong', null, `+${p.immersion} min`), h('small', null, 'd’écoute réelle (séries, podcasts)')) : null)));

  // Objectif du jour + série + calendrier
  const t = today();
  page.append(h('div', { class: 'daily' },
    h('div', { class: 'daily-item' }, ring(t.xp / g.dailyXp, 64, 8, t.xp >= g.dailyXp ? 'complete' : ''), h('div', null, h('strong', null, `${t.xp} / ${g.dailyXp} XP`), h('small', null, 'aujourd’hui'))),
    h('div', { class: 'daily-item' }, h('span', { class: 'big-emoji' }, '🔥'), h('div', null, h('strong', null, `${streak()} jour${streak() > 1 ? 's' : ''}`), h('small', null, `record : ${bestStreak()}`)))));
  page.append(calendar());

  // Statistiques
  const minutes = Math.round(Object.values(state.days).reduce((a, d) => a + (d.ms || 0), 0) / 60000);
  const words = Object.keys(state.items).filter(id => ITEMS.get(id)?.kind === 'w').length;
  const sents = Object.keys(state.items).filter(id => ITEMS.get(id)?.kind === 's').length;
  const avg = pronAverage();
  const stat = (v, l, e) => h('div', { class: 'stat-card' }, h('span', null, e), h('strong', null, v), h('small', null, l));
  page.append(h('h3', { class: 'section-title' }, 'Statistiques'));
  page.append(h('div', { class: 'stat-grid' },
    stat(words, 'mots appris', '🍙'), stat(sents, 'phrases apprises', '💬'),
    stat(knownCount(4), 'éléments maîtrisés', '🧠'), stat(LESSONS.filter(lessonDone).length, 'leçons terminées', '📘'),
    stat(minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60}` : `${minutes} min`, 'de pratique', '⏱️'),
    stat(state.stats.speakN, 'essais à l’oral', '🗣️'),
    stat(avg != null ? Math.round(avg * 100) + ' %' : '—', 'prononciation', '🎯'),
    stat(state.stats.answers ? Math.round(state.stats.correct / state.stats.answers * 100) + ' %' : '—', 'de bonnes réponses', '✅')));

  // Succès
  const got = BADGES.filter(b => state.badges[b[0]]).length;
  page.append(h('h3', { class: 'section-title' }, `Succès · ${got}/${BADGES.length}`));
  page.append(h('div', { class: 'badges' }, BADGES.map(([id, e, n, d]) => h('div', {
    class: 'badge' + (state.badges[id] ? ' got' : ''), title: d,
    onclick: () => toast(`${e} ${n} — ${d}${state.badges[id] ? ' ✓' : ''}`),
  }, h('span', { class: 'badge-emo' }, e), h('small', null, n)))));

  page.append(h('div', { class: 'links' },
    h('button', { class: 'list-link', onclick: () => go('settings') }, h('span', null, '⚙️'), h('div', null, h('b', null, 'Réglages'), h('small', null, 'Affichage, voix, oral, sauvegarde')), icon('chevron')),
    h('button', { class: 'list-link', onclick: () => go('about') }, h('span', null, '🧭'), h('div', null, h('b', null, 'La méthode'), h('small', null, 'Comment apprendre à parler efficacement')), icon('chevron'))));
  view.append(page);
}

function calendar() {
  const weeks = 6;
  const todayK = dayKey();
  const now = new Date();
  const dow = (now.getDay() + 6) % 7; // lundi = 0
  const start = addDays(todayK, -(weeks * 7 - 1) + (6 - dow));
  const grid = h('div', { class: 'cal-grid' });
  ['L', 'M', 'M', 'J', 'V', 'S', 'D'].forEach(d => grid.append(h('span', { class: 'cal-dow' }, d)));
  for (let i = 0; i < weeks * 7; i++) {
    const k = addDays(start, i);
    const d = state.days[k];
    const lvl = !d || !d.acts ? 0 : d.xp >= state.goal.dailyXp ? 3 : d.xp >= state.goal.dailyXp / 2 ? 2 : 1;
    grid.append(h('span', { class: `cal-day l${lvl}` + (k === todayK ? ' today' : '') + (k > todayK ? ' future' : ''), title: `${k} : ${d?.xp || 0} XP` }));
  }
  return h('div', { class: 'calendar' }, grid, h('div', { class: 'cal-legend' }, 'Moins ', [0, 1, 2, 3].map(l => h('span', { class: 'cal-day l' + l })), ' Objectif atteint'));
}

// ---------- Objectif ----------
const LEVEL_INFO = {
  A1: 'Te présenter, commander, demander ton chemin, parler de ta journée avec des phrases simples.',
  A2: 'Raconter ce que tu as fait, demander un service, parler familièrement avec des amis.',
  B1: 'Tenir une vraie conversation, donner ton avis, te débrouiller dans presque toutes les situations de voyage.',
  B2: 'Parler avec aisance et nuance, comprendre le japonais naturel, être poli au travail.',
};

function goalPicker(target, onChange) {
  const g = target;
  const wrap = h('div', { class: 'goal-picker' });
  const draw = () => {
    wrap.replaceChildren(
      h('label', { class: 'field-label' }, 'Niveau visé'),
      h('div', { class: 'choice-list' }, LEVELS.map(L => h('button', {
        class: 'choice' + (g.level === L.id ? ' selected' : ''), style: { '--lv': L.color },
        onclick: () => { g.level = L.id; draw(); onChange?.(); },
      }, h('span', { class: 'choice-badge' }, L.id), h('div', null, h('b', null, L.name), h('small', null, LEVEL_INFO[L.id]))))),
      h('label', { class: 'field-label' }, 'En combien de temps ?'),
      h('div', { class: 'chips' }, [3, 6, 9, 12, 18, 24, 36].map(m => h('button', {
        class: 'chip' + (g.months === m ? ' selected' : ''), onclick: () => { g.months = m; draw(); onChange?.(); },
      }, m < 12 || m % 12 ? `${m} mois` : `${m / 12} an${m > 12 ? 's' : ''}`))));
  };
  draw();
  return wrap;
}

function minutesFor(g) {
  const ti = LEVELS.findIndex(L => L.id === g.level);
  let total = 0, done = 0;
  for (let i = 0; i <= ti; i++) { const s = levelSteps(LEVELS[i]); total += s.total; done += s.done; }
  const days = g.months * 30.4;
  return Math.round(((total - done) / days) * 4 + 4);
}
function xpForMinutes(m) { return m <= 6 ? 20 : m <= 11 ? 40 : m <= 17 ? 60 : 100; }

function viewGoal() {
  const g = { ...state.goal };
  const page = h('div', { class: 'page' }, subHeader('Mon objectif'));
  const reco = h('div', { class: 'reco' });
  const drawReco = () => {
    const m = minutesFor(g);
    reco.replaceChildren(h('span', null, '⏱️'), h('div', null, h('b', null, `~${m} min par jour`), h('small', null, m > 40 ? 'C’est ambitieux ! Tu peux allonger le délai.' : 'dans l’appli, révisions comprises')));
  };
  const xpChips = h('div', { class: 'chips' });
  const drawXp = () => xpChips.replaceChildren(...[[20, 'Tranquille', '5 min'], [40, 'Régulier', '10 min'], [60, 'Sérieux', '15 min'], [100, 'Intensif', '25 min']].map(([x, l, d]) => h('button', {
    class: 'chip big' + (g.dailyXp === x ? ' selected' : ''), onclick: () => { g.dailyXp = x; drawXp(); },
  }, h('b', null, l), h('small', null, `${x} XP · ${d}`))));
  drawXp();
  const pronChips = h('div', { class: 'chips' });
  const drawPron = () => pronChips.replaceChildren(...[70, 80, 90].map(x => h('button', { class: 'chip' + (g.pron === x ? ' selected' : ''), onclick: () => { g.pron = x; drawPron(); } }, `${x} %`)));
  drawPron();
  page.append(goalPicker(g, drawReco), reco,
    h('label', { class: 'field-label' }, 'Objectif quotidien'), xpChips,
    h('label', { class: 'field-label' }, 'Objectif de prononciation'), h('p', { class: 'hint' }, 'Score moyen visé à l’oral (reconnaissance vocale).'), pronChips,
    h('button', {
      class: 'btn btn-primary wide', onclick: () => {
        const restart = g.level !== state.goal.level || g.months !== state.goal.months;
        state.goal = { ...g, start: restart ? dayKey() : state.goal.start };
        saveNow(); toast('Objectif enregistré ✓'); go('progress');
      },
    }, 'Enregistrer'));
  drawReco();
  view.append(page);
}

// ---------- Réglages ----------
function viewSettings() {
  const s = state.settings;
  const page = h('div', { class: 'page settings' }, subHeader('Réglages'));
  const set = (k, v) => { s[k] = v; saveNow(); applySettings(); render(); };
  const toggle = (k, label, sub) => h('label', { class: 'toggle-row' },
    h('div', null, h('b', null, label), sub ? h('small', null, sub) : null),
    h('input', { type: 'checkbox', class: 'switch', checked: !!s[k], onchange: e => set(k, e.target.checked) }));

  // Écriture
  const sample = parse('私{わたし} は ^レオ です。');
  page.append(h('h3', { class: 'section-title' }, 'Affichage du japonais'));
  page.append(h('div', { class: 'choice-list' }, [
    ['romaji', 'Romaji', 'Notre alphabet. Idéal pour démarrer.'],
    ['both', 'Romaji + kana', 'Le romaji, avec les kana au-dessus pour s’habituer.'],
    ['kana', 'Kana', 'Hiragana et katakana. Touche le texte pour voir le romaji.'],
    ['kanji', 'Japonais réel', 'Kanji avec lecture (furigana). Touche pour le romaji.'],
  ].map(([k, l, d]) => {
    const prev = state.settings.script;
    state.settings.script = k;
    const node = jpNode(sample, { size: 's' });
    state.settings.script = prev;
    return h('button', { class: 'choice' + (s.script === k ? ' selected' : ''), onclick: () => set('script', k) },
      h('div', { class: 'choice-body' }, h('b', null, l), h('small', null, d), node));
  })));

  // Voix
  page.append(h('h3', { class: 'section-title' }, 'Voix japonaise'));
  refreshVoices();
  const vs = jaVoices();
  if (!ttsSupported || !vs.length) {
    page.append(h('div', { class: 'warn-card' }, h('b', null, '⚠️ Aucune voix japonaise trouvée'), h('p', null, audioHelp())));
  } else {
    const sel = h('select', { class: 'select', onchange: e => { set('voice', e.target.value); speak('こんにちは。よろしくお願いします。'); } },
      vs.map(v => h('option', { value: v.voiceURI, selected: (s.voice || vs[0].voiceURI) === v.voiceURI }, `${v.name}${voiceGender(v) === 'f' ? ' ♀' : voiceGender(v) === 'm' ? ' ♂' : ''}`)));
    page.append(h('div', { class: 'field' }, sel, h('button', { class: 'btn soft', onclick: () => speak('こんにちは。日本語を話しましょう！') }, icon('speaker'), ' Tester')));
    if (vs.length === 1) {
      const help = voiceChoiceHelp();
      page.append(h('details', { class: 'info-card voice-help', open: true },
        h('summary', null, h('b', null, 'Pourquoi une seule voix ?')),
        h('p', null, help.why),
        h('p', null, help.how),
        h('p', null, 'Pour que les dialogues restent vivants, Hanasō change un peu la hauteur de la voix pour distinguer les hommes et les femmes.')));
    }
  }
  const rate = h('input', { type: 'range', min: '0.6', max: '1.2', step: '0.05', value: s.rate, oninput: e => { rateLbl.textContent = Math.round(e.target.value * 100) + ' %'; }, onchange: e => { s.rate = +e.target.value; saveNow(); applySettings(); speak('ゆっくり話してください。'); } });
  const rateLbl = h('span', { class: 'range-val' }, Math.round(s.rate * 100) + ' %');
  page.append(h('label', { class: 'range-row' }, h('span', null, 'Vitesse normale'), rate, rateLbl));
  const slow = h('input', { type: 'range', min: '0.35', max: '0.85', step: '0.05', value: s.slowRate, oninput: e => { slowLbl.textContent = Math.round(e.target.value * 100) + ' %'; }, onchange: e => { s.slowRate = +e.target.value; saveNow(); applySettings(); speak('ゆっくり話してください。', { slow: true }); } });
  const slowLbl = h('span', { class: 'range-val' }, Math.round(s.slowRate * 100) + ' %');
  page.append(h('label', { class: 'range-row' }, h('span', null, '🐢 Vitesse lente'), slow, slowLbl));
  page.append(toggle('autoplay', 'Lecture automatique', 'Le japonais est lu dès qu’il apparaît'));

  // Oral
  page.append(h('h3', { class: 'section-title' }, 'Exercices oraux'));
  page.append(toggle('speaking', 'Exercices où je parle', 'Répéter, jeu de rôle, shadowing'));
  page.append(h('div', { class: 'choice-list compact' }, [
    ['auto', 'Score automatique', recognitionSupported ? 'La reconnaissance vocale note ta prononciation.' : 'Non disponible dans ce navigateur.'],
    ['record', 'Enregistrement', recordSupported ? 'Tu t’enregistres, tu compares, tu t’évalues.' : 'Non disponible dans ce navigateur.'],
  ].map(([k, l, d]) => h('button', { class: 'choice' + (s.speechMode === k ? ' selected' : ''), onclick: () => set('speechMode', k) }, h('div', { class: 'choice-body' }, h('b', null, l), h('small', null, d))))));
  if (state.speakOffUntil > Date.now()) page.append(h('button', { class: 'btn soft wide', onclick: () => { state.speakOffUntil = 0; saveNow(); render(); } }, 'Réactiver l’oral maintenant'));

  page.append(h('h3', { class: 'section-title' }, 'Confort'));
  page.append(toggle('translations', 'Traductions dans les dialogues', 'Tu peux toujours les masquer pendant l’écoute'));
  page.append(toggle('sfx', 'Effets sonores'));
  page.append(h('div', { class: 'field-label' }, 'Thème'));
  page.append(h('div', { class: 'chips' }, [['auto', 'Automatique'], ['light', 'Clair'], ['dark', 'Sombre']].map(([k, l]) => h('button', { class: 'chip' + (s.theme === k ? ' selected' : ''), onclick: () => set('theme', k) }, l))));
  page.append(toggle('unlockAll', 'Tout débloquer', 'Accéder à toutes les leçons sans suivre l’ordre'));

  page.append(h('h3', { class: 'section-title' }, 'Objectif'));
  page.append(h('button', { class: 'list-link', onclick: () => go('goal') }, h('span', null, '🎯'), h('div', null, h('b', null, `${state.goal.level} en ${state.goal.months} mois · ${state.goal.dailyXp} XP/jour`), h('small', null, 'Modifier mon objectif')), icon('chevron')));

  // Données
  page.append(h('h3', { class: 'section-title' }, 'Mes données'));
  page.append(h('p', { class: 'hint' }, 'Ta progression est enregistrée sur cet appareil. Sauvegarde-la de temps en temps (ou pour la transférer sur un autre appareil).'));
  const file = h('input', { type: 'file', accept: 'application/json', hidden: true, onchange: async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data || typeof data !== 'object' || !data.settings) throw new Error('format');
      replaceState(data); toast('Progression restaurée ✓'); render();
    } catch (err) { toast('Fichier invalide'); }
  } });
  page.append(h('div', { class: 'row-btns' },
    h('button', { class: 'btn soft', onclick: () => {
      const blob = new Blob([exportJson()], { type: 'application/json' });
      const a = h('a', { href: URL.createObjectURL(blob), download: `hanaso-${dayKey()}.json` });
      document.body.append(a); a.click(); a.remove();
    } }, 'Sauvegarder'),
    h('button', { class: 'btn soft', onclick: () => file.click() }, 'Restaurer'), file));
  page.append(h('button', { class: 'btn danger-ghost wide', onclick: async () => {
    if (await confirmBox('Tout effacer et recommencer depuis zéro ? Cette action est définitive.', 'Tout effacer')) { resetState(); location.hash = ''; render(); }
  } }, 'Réinitialiser l’appli'));
  page.append(h('p', { class: 'hint center' }, 'Hanasō · version 1.0 · fonctionne hors connexion une fois installée'));
  view.append(page);
}

// ---------- La méthode ----------
function viewAbout() {
  const page = h('div', { class: 'page about' }, subHeader('La méthode'));
  const sec = (t, body) => h('div', { class: 'about-card' }, h('h3', null, t), rich(body, inlineJp));
  page.append(
    sec('🗣️ L’oral d’abord', 'Hanasō vise une chose : **parler et comprendre le japonais à l’oral**. Chaque mot est prononcé par une voix japonaise, et tu répètes à voix haute dès la première leçon.\n\nLe japonais est une langue **facile à prononcer** pour un francophone : 5 voyelles, des syllabes régulières, pas de sons impossibles. La vraie difficulté est ailleurs : l’ordre des mots et la politesse. C’est ce que le parcours t’apprend pas à pas.'),
    sec('✍️ Et l’écriture ?', '**Tu n’as pas besoin des kanji pour parler.** Les Japonais apprennent à parler des années avant d’écrire !\n\nLe parcours fonctionne entièrement en **romaji** (notre alphabet). Mon conseil : quand tu te sens à l’aise (vers la fin de l’A1), passe en affichage « Romaji + kana ». Les kana montrent la vraie structure des sons (voyelles longues, consonnes doubles) et t’évitent de prononcer « à la française ». Les kanji restent facultatifs.'),
    sec('📖 Lire le romaji', '- **u** se prononce « ou » (lèvres peu arrondies) : `すし` = « soushi »\n- **e** se prononce « é » : `ねこ` = « néko »\n- **ō, ū** (avec un trait) : voyelle **longue**, on la tient deux fois plus longtemps\n- **r** : entre le « r » et le « l », la langue tape une fois le palais\n- **ch, sh, j, ts** : comme dans « tchèque », « chat », « djinn », « tsar »\n- **g** est toujours dur (« gué »), **s** jamais « z »\n- **n** seul vaut une syllabe entière : `ほん` = « ho-n »\n- une consonne **doublée** (kk, tt, pp, ss) = petite pause avant : `きって` = « ki-(pause)-té »'),
    sec('🧠 Comment progresser vite', '- **Un peu chaque jour** vaut mieux que beaucoup une fois par semaine : vise ta série !\n- **Parle à voix haute**, même seul. Ta bouche doit s’habituer.\n- **Fais tes révisions** : elles arrivent pile au moment où tu allais oublier.\n- **Le shadowing** (répéter en même temps que la voix) est l’exercice n°1 pour l’accent et la fluidité.\n- À partir de l’A2, ajoute de l’écoute réelle : séries et animés en VOSTFR, podcasts pour apprenants, YouTube en japonais.'),
    sec('📊 Les niveaux', 'Les niveaux suivent le **Cadre européen (CECRL)**, appliqué à l’oral :\n\n- **A1** : survivre — te présenter, commander, demander ton chemin\n- **A2** : raconter ta journée, parler entre amis, donner une raison\n- **B1** : tenir une conversation, voyager en autonomie, donner ton avis\n- **B2** : parler avec nuance, être poli au travail, comprendre le japonais naturel\n\nChaque unité se termine par un **bilan**, chaque niveau par un **examen** (70 % pour valider). Pour aller au-delà du B2, rien ne remplace la vraie conversation : échanges linguistiques, cours en ligne, voyage !'),
    sec('🎙️ Le micro', 'Avec Chrome (Android, ordinateur) ou Safari (iPhone), la **reconnaissance vocale** écoute ta phrase et te donne un score. Elle n’est pas parfaite : un score de 65 % et plus, c’est déjà bien ! Sinon, l’appli t’enregistre et tu compares ta voix au modèle.\n\nSur iPhone, si le son devient faible après avoir utilisé le micro, verrouille puis rallume l’écran.'),
  );
  view.append(page);
}

// ---------- Accueil (premier lancement) ----------
function onboarding() {
  app.classList.add('subpage');
  clear($('#topbar')); clear($('#tabbar'));
  clear(view);
  const g = { ...state.goal };
  let step = 0;
  const box = h('div', { class: 'onboard' });
  view.append(box);
  const nextBtn = (label, fn) => h('button', { class: 'btn btn-primary wide', onclick: fn }, label);
  const steps = [
    () => [
      mascot('happy', 140),
      h('h1', { class: 'ob-title' }, h('span', { lang: 'ja' }, '話そう！'), h('small', null, 'Hanasō — « Parlons ! »')),
      h('p', { class: 'ob-text' }, 'Apprends à **parler** japonais, en partant de zéro.'.replace(/\*\*/g, '')),
      h('ul', { class: 'ob-list' },
        h('li', null, '🎧 ', h('b', null, 'De l’audio partout'), ' : tu écoutes et tu répètes'),
        h('li', null, '🧩 ', h('b', null, 'Des phrases utiles'), ' dès la première leçon'),
        h('li', null, '🔁 ', h('b', null, 'Des révisions intelligentes'), ' pour ne rien oublier'),
        h('li', null, '📈 ', h('b', null, 'De A1 à B2'), ', avec bilans et examens')),
      nextBtn('Commencer', () => { unlockAudio(); step++; draw(); }),
    ],
    () => [
      h('div', { class: 'ob-emoji' }, '✍️'),
      h('h2', null, 'Pas besoin des kanji !'),
      h('p', { class: 'ob-text' }, 'Pour parler, tu n’as pas besoin de savoir écrire. Tout le parcours fonctionne en romaji (notre alphabet), avec une voix japonaise pour chaque mot.'),
      h('p', { class: 'ob-text' }, 'Choisis l’affichage (modifiable à tout moment) :'),
      scriptChoice(),
      nextBtn('Suivant', () => { step++; draw(); }),
    ],
    () => {
      const status = h('div', { class: 'ob-status' });
      const test = async () => {
        unlockAudio();
        const vs = jaVoices();
        status.replaceChildren(h('p', null, 'Lecture…'));
        const ok = await speak('こんにちは！');
        const v = jaVoices()[0];
        if (!ttsSupported || !vs.length) status.replaceChildren(h('div', { class: 'warn-card' }, h('b', null, '⚠️ Pas de voix japonaise sur cet appareil'), h('p', null, audioHelp()), h('p', null, 'Tu peux continuer, et installer la voix plus tard.')));
        else status.replaceChildren(h('p', null, ok ? `✅ Voix : ${v.name}. Tu as entendu « konnichiwa » ?` : 'Pas de son ? Vérifie le volume et le mode silencieux.'));
      };
      return [
        h('div', { class: 'ob-emoji' }, '🔊'),
        h('h2', null, 'On teste le son'),
        h('p', { class: 'ob-text' }, 'Monte le volume (et désactive le mode silencieux sur iPhone), puis appuie :'),
        h('button', { class: 'big-speaker center', onclick: test, 'aria-label': 'Tester le son' }, icon('speaker')),
        status,
        nextBtn('Suivant', () => { step++; draw(); }),
      ];
    },
    () => {
      const reco = h('div', { class: 'reco' });
      const drawReco = () => {
        const m = minutesFor(g);
        g.dailyXp = xpForMinutes(m);
        reco.replaceChildren(h('span', null, '⏱️'), h('div', null, h('b', null, `~${m} min par jour`), h('small', null, m > 40 ? 'Très ambitieux ! Tu peux allonger le délai.' : 'pour y arriver, révisions comprises')));
      };
      drawReco();
      return [
        h('h2', null, '🎯 Ton objectif'),
        h('p', { class: 'ob-text' }, 'Où veux-tu arriver, et en combien de temps ? Je calcule ton rythme.'),
        goalPicker(g, drawReco), reco,
        nextBtn('C’est parti !', () => {
          state.goal = { ...g, start: dayKey() };
          state.onboarded = true;
          saveNow();
          location.hash = 'path';
          render();
          setTimeout(() => openLesson(LESSONS[0]), 400);
        }),
      ];
    },
  ];
  function draw() {
    box.replaceChildren(h('div', { class: 'ob-dots' }, steps.map((_, i) => h('i', { class: i === step ? 'on' : '' }))), h('div', { class: 'ob-step ex-in' }, steps[step]()));
    window.scrollTo(0, 0);
  }
  function scriptChoice() {
    const wrap = h('div', { class: 'choice-list compact' });
    const sample = parse('こんにちは！');
    const drawC = () => wrap.replaceChildren(...[['romaji', 'Romaji'], ['both', 'Romaji + kana'], ['kana', 'Kana']].map(([k, l]) => {
      const prev = state.settings.script; state.settings.script = k;
      const node = jpNode(sample, { size: 's' });
      state.settings.script = prev;
      return h('button', { class: 'choice' + (state.settings.script === k ? ' selected' : ''), onclick: () => { state.settings.script = k; saveNow(); drawC(); speak(sample.text); } },
        h('div', { class: 'choice-body' }, h('b', null, l), node));
    }));
    drawC();
    return wrap;
  }
  draw();
}

// ---------- Démarrage ----------
onVoices(() => { if (location.hash === '#settings') render(); });
window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applySettings);
document.addEventListener('pointerdown', () => unlockAudio(), { once: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !document.body.classList.contains('in-player')) render(); });
render();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
