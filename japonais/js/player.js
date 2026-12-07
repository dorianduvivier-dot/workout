// Le lecteur d'exercices : affiche une série d'exercices, corrige, encourage, récapitule.
import { h, $, $$, icon, mascot, sfx, vibrate, shuffle, pick, rich, confirmBox, toast } from './ui.js';
import { jpNode, tokenNode, tokenSpeech, inlineJp, mode } from './display.js';
import { speak, stopSpeaking, listen, recognitionSupported, recordSupported, startRecording, playUrl, unlockAudio } from './audio.js';
import { speechScore, checkRomaji } from './jp.js';
import { state, save, introduce, answerItem, addSpeech, speakingAllowed } from './store.js';
import { CHARS } from './course.js';

const PRAISE = [
  ['すごい！', 'Sugoi !', 'Génial !'], ['いいね！', 'Ii ne !', 'Super !'], ['完璧！', 'Kanpeki !', 'Parfait !'],
  ['その調子！', 'Sono chōshi !', 'Continue comme ça !'], ['よくできました！', 'Yoku dekimashita !', 'Bien joué !'],
  ['さすが！', 'Sasuga !', 'Bravo, ça c’est toi !'], ['正解！', 'Seikai !', 'Bonne réponse !'],
];
const OOPS = ['Pas tout à fait…', 'Presque !', 'On la revoit plus tard', 'Ce n’est pas grave, on apprend !'];

let current = null;

export function isPlaying() { return !!current; }

// session : { kind, exercises, requeue }, opts : { title, onComplete(result) → { title, sub, nodes, mood }, onExit }
export function startSession(session, opts = {}) {
  unlockAudio();
  if (current) current.destroy(true);
  const P = {
    session, opts,
    queue: session.exercises.filter(Boolean).slice(),
    i: 0, graded: 0, correct: 0, xp: 0, combo: 0, maxCombo: 0,
    t0: Date.now(), speak: [], wrong: new Set(), lastBtn: null,
  };
  const root = h('div', { class: 'player', role: 'dialog', 'aria-label': opts.title || 'Exercices' });
  const bar = h('div', { class: 'pbar' }, h('div', { class: 'pbar-fill' }));
  const comboEl = h('div', { class: 'combo' });
  const header = h('header', { class: 'player-top' },
    h('button', { class: 'icon-btn', 'aria-label': 'Quitter', onclick: () => quit() }, icon('close')),
    bar, comboEl);
  const body = h('main', { class: 'player-body' });
  const foot = h('footer', { class: 'player-foot' });
  root.append(header, body, foot);
  document.body.append(root);
  document.body.classList.add('in-player');
  requestAnimationFrame(() => root.classList.add('open'));

  const onKey = e => {
    if (e.target.tagName === 'INPUT' && e.key !== 'Enter') return;
    if (e.key === 'Enter') {
      const btn = $('.feedback .btn-primary', root) || $('.player-foot .btn-primary:not([disabled])', root);
      if (btn) { e.preventDefault(); btn.click(); }
    } else if (/^[1-9]$/.test(e.key)) {
      const opt = $$('[data-key]', body).find(b => b.dataset.key === e.key && !b.disabled);
      if (opt) opt.click();
    } else if (e.key === ' ' && e.target === document.body) {
      const sp = $('.big-speaker', body);
      if (sp) { e.preventDefault(); sp.click(); }
    }
  };
  document.addEventListener('keydown', onKey);

  // Bouton « retour » du téléphone : demande avant de quitter au lieu de fermer la leçon en silence.
  if (history.state?.hanasoPlayer) history.replaceState({ hanasoPlayer: true }, '');
  else history.pushState({ hanasoPlayer: true }, '');
  const onPop = () => { history.pushState({ hanasoPlayer: true }, ''); quit(); };
  window.addEventListener('popstate', onPop);

  let quitting = false;
  async function quit() {
    if (quitting) return;
    quitting = true;
    try {
      if (P.i > 0 && P.i < P.queue.length) {
        const ok = await confirmBox('Quitter maintenant ? Ta progression dans cette activité ne sera pas enregistrée.', 'Quitter');
        if (!ok) return;
      }
      destroy();
      opts.onExit?.();
    } finally { quitting = false; }
  }
  function destroy(replaced = false) {
    window.removeEventListener('popstate', onPop);
    if (!replaced && history.state?.hanasoPlayer) history.back();
    stopSpeaking();
    document.removeEventListener('keydown', onKey);
    root.classList.remove('open');
    document.body.classList.remove('in-player');
    setTimeout(() => root.remove(), 250);
    current = null;
  }
  current = { destroy };

  function progress() {
    const pct = P.queue.length ? P.i / P.queue.length : 0;
    $('.pbar-fill', bar).style.width = Math.round(pct * 100) + '%';
    comboEl.textContent = P.combo >= 3 ? `🔥 ${P.combo}` : '';
    comboEl.classList.toggle('on', P.combo >= 3);
  }

  function setFoot(...nodes) { foot.replaceChildren(...nodes.filter(Boolean)); }

  // Enregistre une réponse (sans affichage).
  function grade(ex, ok, item) {
    if (!ex.graded) return;
    if (!ex.retry) { P.graded++; if (ok) P.correct++; }
    if (ok) { P.xp += ex.retry ? 1 : (ex.type === 'speak' ? 2 : 1); P.combo++; P.maxCombo = Math.max(P.maxCombo, P.combo); state.stats.correct++; }
    else { P.combo = 0; }
    state.stats.answers++;
    if (ok && (ex.type === 'listen-pick' || ex.type === 'dictation' || ex.type === 'minimal')) state.stats.listenOk++;
    const it = item || ex.item;
    if (it && it.id && !it.pron) {
      const fromReview = !!(ex.review || ex.test);
      if (ok && !fromReview) { /* première rencontre : rien à changer */ }
      else answerItem(it.id, ok, { fromReview });
      if (!ok) P.wrong.add(it.id);
    }
    save();
    progress();
  }

  // Affiche la correction en bas de l'écran.
  function feedback(ex, ok, { item = null, answer = null, msg = null, requeue = true } = {}) {
    grade(ex, ok, item);
    if (ok) { sfx('ok'); } else { sfx('ko'); vibrate(40); }
    if (!ok && requeue && P.session.requeue && !ex.retry && ex.graded) {
      const again = { ...ex, retry: true };
      if (again.options) again.options = shuffle(again.options);
      if (again.tiles && again.type !== 'gap') again.tiles = shuffle(again.tiles);
      P.queue.push(again);
    }
    const [pj, pr, pf] = pick(PRAISE);
    const panel = h('div', { class: 'feedback ' + (ok ? 'ok' : 'ko'), role: 'status' },
      h('div', { class: 'fb-head' },
        h('span', { class: 'fb-ico' }, ok ? icon('check') : '!'),
        h('div', null,
          h('strong', null, ok ? (msg || `${pr} ${pf}`) : (msg || pick(OOPS))),
          ok && !msg ? h('small', { lang: 'ja' }, ' ', pj) : null)),
      answer ? h('div', { class: 'fb-answer' }, answer) : null,
      h('button', { class: 'btn btn-primary wide ' + (ok ? 'ok' : 'ko'), onclick: () => next() }, 'Continuer'));
    setFoot(panel);
    requestAnimationFrame(() => panel.classList.add('in'));
    panel.querySelector('.btn-primary').focus({ preventScroll: true });
  }

  function answerBlock(item, { withFr = true } = {}) {
    if (!item) return null;
    return h('div', { class: 'answer-block' },
      h('button', { class: 'mini-speaker', 'aria-label': 'Écouter', onclick: () => speak(item.p.text) }, icon('speaker')),
      h('div', null, jpNode(item.p, { size: 's' }), withFr ? h('div', { class: 'fr-small' }, item.fr) : null));
  }

  function next() {
    stopSpeaking();
    P.i++;
    if (P.i >= P.queue.length) return finish();
    render();
  }

  function render() {
    progress();
    body.scrollTop = 0;
    const ex = P.queue[P.i];
    setFoot();
    body.replaceChildren();
    const r = RENDER[ex.type];
    if (!r) { next(); return; }
    const node = r(ex, api);
    body.append(node);
    node.classList.add('ex-in');
  }

  function finish() {
    const ms = Date.now() - P.t0;
    const acc = P.graded ? P.correct / P.graded : 1;
    const result = { acc, graded: P.graded, correct: P.correct, xp: P.xp, ms, speak: P.speak, maxCombo: P.maxCombo, wrong: [...P.wrong] };
    const end = opts.onComplete?.(result) || {};
    stopSpeaking();
    const mins = Math.floor(ms / 60000), secs = Math.round((ms % 60000) / 1000);
    const stat = (v, l, cls = '') => h('div', { class: 'stat ' + cls }, h('strong', null, v), h('span', null, l));
    const pass = end.pass !== false;
    body.replaceChildren(h('div', { class: 'end ex-in' },
      mascot(end.mood || (acc >= 0.95 ? 'wow' : pass ? 'happy' : 'think'), 120),
      h('h2', null, end.title || 'Terminé !'),
      end.sub ? h('p', { class: 'end-sub' }, end.sub) : null,
      h('div', { class: 'stats-row' },
        stat('+' + (end.xp ?? P.xp), 'XP', 'xp'),
        P.graded ? stat(Math.round(acc * 100) + ' %', 'réussite', 'acc') : null,
        stat(`${mins}:${String(secs).padStart(2, '0')}`, 'temps', 'time')),
      ...(end.nodes || [])));
    setFoot(h('button', { class: 'btn btn-primary wide', onclick: () => { destroy(); opts.onExit?.(end); } }, end.cta || 'Continuer'));
    if (pass) sfx(end.big ? 'level' : 'done');
  }

  // ---------- API commune aux exercices ----------
  const api = { setFoot, feedback, grade, next, answerBlock, P, root };

  render();
  return { destroy };
}

// ---------- Éléments réutilisables ----------

function speakers(text, { gender = null, auto = false, big = false } = {}) {
  const normal = h('button', {
    class: big ? 'big-speaker' : 'speaker', 'aria-label': 'Écouter',
    onclick: async () => { normal.classList.add('playing'); await speak(text, { gender }); normal.classList.remove('playing'); },
  }, icon('speaker'));
  const slow = h('button', {
    class: big ? 'big-turtle' : 'speaker slow', 'aria-label': 'Écouter lentement',
    onclick: async () => { slow.classList.add('playing'); await speak(text, { gender, slow: true }); slow.classList.remove('playing'); },
  }, icon('turtle'));
  if (auto && state.settings.autoplay) setTimeout(() => normal.click(), 250);
  return h('div', { class: big ? 'speakers big' : 'speakers' }, normal, slow);
}

function prompt(text, sub) {
  return h('div', { class: 'ex-prompt' }, h('h2', null, text), sub ? h('p', null, sub) : null);
}

function primary(label, onclick, disabled = false) {
  return h('button', { class: 'btn btn-primary wide', onclick, disabled }, label);
}

function exampleFor(item) {
  if (item.kind !== 'w' || !item.lesson) return null;
  const t = item.p.text;
  const s = (item.lesson.sents || []).find(x => x.p.text.includes(t) && x.p.text !== t);
  return s || null;
}

function bubble(line, { showFr = true, me = null } = {}) {
  const isMe = me && line.who === me;
  return h('div', { class: 'bubble' + (isMe ? ' me' : ''), dataset: { who: line.who } },
    h('div', { class: 'avatar', title: line.ch.n }, line.ch.e),
    h('div', { class: 'bubble-body' },
      h('div', { class: 'bubble-name' }, isMe ? 'Toi' : line.ch.n),
      jpNode(line.p, { size: 's' }),
      showFr ? h('div', { class: 'fr-small' }, line.fr) : null));
}

async function playLines(lines, container, { from = 0 } = {}) {
  for (let i = from; i < lines.length; i++) {
    if (!container.isConnected) return;
    const el = container.children[i];
    $$('.bubble', container).forEach(b => b.classList.remove('active'));
    el?.classList.add('active', 'heard');
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await speak(lines[i].p.text, { gender: lines[i].ch.g });
    if (!container.isConnected) return;
    await new Promise(r => setTimeout(r, 250));
  }
  $$('.bubble', container).forEach(b => b.classList.remove('active'));
}

// ---------- Rendu de chaque type d'exercice ----------
const RENDER = {
  learn(ex, api) {
    const it = ex.item;
    if (!it.pron) introduce(it.id);
    const exa = exampleFor(it);
    const node = h('div', { class: 'ex learn' },
      h('div', { class: 'tag' }, it.kind === 's' ? '✨ Nouvelle phrase' : '✨ Nouveau mot'),
      h('div', { class: 'learn-card' },
        jpNode(it.p, { size: it.kind === 's' ? 'l' : 'xl' }),
        speakers(it.p.text, { auto: true }),
        h('div', { class: 'fr-big' }, it.fr),
        it.note ? h('div', { class: 'note' }, rich(it.note, inlineJp)) : null),
      exa ? h('div', { class: 'example' },
        h('span', { class: 'example-label' }, 'Exemple'),
        h('div', { class: 'example-row', onclick: () => speak(exa.p.text) },
          h('button', { class: 'mini-speaker', 'aria-label': 'Écouter' }, icon('speaker')),
          h('div', null, jpNode(exa.p, { size: 's' }), h('div', { class: 'fr-small' }, exa.fr)))) : null);
    api.setFoot(primary('Continuer', () => api.next()));
    return node;
  },

  'listen-pick'(ex, api) {
    const it = ex.item;
    let answered = false;
    const opts = h('div', { class: 'options' });
    ex.options.forEach((o, i) => {
      const b = h('button', {
        class: 'option', dataset: { key: String(i + 1) },
        onclick: () => {
          if (answered) return;
          answered = true;
          const ok = o.id === it.id;
          b.classList.add(ok ? 'right' : 'wrong');
          $$('.option', opts).forEach((x, j) => { x.disabled = true; if (ex.options[j].id === it.id) x.classList.add('right'); });
          api.feedback(ex, ok, { answer: api.answerBlock(it) });
        },
      }, h('span', { class: 'key' }, i + 1), o.fr);
      opts.append(b);
    });
    return h('div', { class: 'ex' },
      prompt(it.kind === 's' ? 'Écoute : que signifie cette phrase ?' : 'Écoute : que signifie ce mot ?'),
      speakers(it.p.text, { auto: true, big: true }),
      opts);
  },

  'fr-pick'(ex, api) {
    const it = ex.item;
    let sel = null, answered = false;
    const check = primary('Vérifier', () => {
      if (answered || !sel) return;
      answered = true;
      const ok = sel.o.id === it.id;
      sel.b.classList.add(ok ? 'right' : 'wrong');
      $$('.option', opts).forEach((x, j) => { x.disabled = true; if (ex.options[j].id === it.id) x.classList.add('right'); });
      api.feedback(ex, ok, { answer: api.answerBlock(it) });
    }, true);
    const opts = h('div', { class: 'options jp-options' });
    ex.options.forEach((o, i) => {
      const b = h('button', {
        class: 'option', dataset: { key: String(i + 1) },
        onclick: () => {
          if (answered) return;
          $$('.option', opts).forEach(x => x.classList.remove('selected'));
          b.classList.add('selected'); sel = { o, b }; check.disabled = false;
          speak(o.p.text);
        },
      }, h('span', { class: 'key' }, i + 1), jpNode(o.p, { size: 's' }));
      opts.append(b);
    });
    api.setFoot(check);
    return h('div', { class: 'ex' }, prompt('Comment dit-on en japonais ?'), h('div', { class: 'fr-question' }, it.fr),
      h('p', { class: 'hint' }, 'Touche une réponse pour l’écouter, puis vérifie.'), opts);
  },

  pairs(ex, api) {
    const items = ex.items;
    let left = null, right = null, matched = 0, mistakes = 0;
    const L = h('div', { class: 'pairs-col' }), R = h('div', { class: 'pairs-col' });
    const tryMatch = () => {
      if (!left || !right) return;
      const a = left, b = right;
      left = right = null;
      if (a.dataset.id === b.dataset.id) {
        sfx('match');
        a.classList.remove('selected'); b.classList.remove('selected');
        a.classList.add('matched'); b.classList.add('matched');
        a.disabled = b.disabled = true;
        matched++;
        if (matched === items.length) {
          setTimeout(() => {
            const ok = mistakes <= 1;
            api.feedback(ex, ok, { msg: mistakes === 0 ? 'Sans faute !' : mistakes === 1 ? 'Une seule erreur, bien joué !' : `${mistakes} erreurs : on les reverra.`, requeue: false });
          }, 350);
        }
      } else {
        mistakes++;
        sfx('ko'); vibrate(30);
        a.classList.add('shake'); b.classList.add('shake');
        setTimeout(() => { a.classList.remove('shake', 'selected'); b.classList.remove('shake', 'selected'); }, 450);
      }
    };
    shuffle(items).forEach(it => {
      const b = h('button', { class: 'pair jp-pair', dataset: { id: it.id } }, jpNode(it.p, { size: 's' }));
      b.onclick = () => { if (b.disabled) return; $$('.selected', L).forEach(x => x.classList.remove('selected')); b.classList.add('selected'); left = b; speak(it.p.text); tryMatch(); };
      L.append(b);
    });
    shuffle(items).forEach(it => {
      const b = h('button', { class: 'pair', dataset: { id: it.id } }, it.fr);
      b.onclick = () => { if (b.disabled) return; $$('.selected', R).forEach(x => x.classList.remove('selected')); b.classList.add('selected'); right = b; sfx('tap'); tryMatch(); };
      R.append(b);
    });
    return h('div', { class: 'ex' }, prompt('Associe les paires'), h('div', { class: 'pairs' }, L, R));
  },

  build(ex, api) { return buildLike(ex, api, false); },
  dictation(ex, api) { return buildLike(ex, api, true); },

  gap(ex, api) {
    const it = ex.item;
    let answered = false;
    const line = h('div', { class: 'gap-line' });
    const blank = h('span', { class: 'blank' }, ' ');
    ex.tiles.forEach((t, i) => line.append(i === ex.blank ? blank : h('span', { class: 'gap-tok' }, tokenNode(t))));
    const opts = h('div', { class: 'chips' });
    ex.options.forEach((o, i) => {
      const b = h('button', {
        class: 'chip', dataset: { key: String(i + 1) },
        onclick: () => {
          if (answered) return;
          answered = true;
          const ok = o.clean === ex.answer;
          blank.replaceChildren(tokenNode(ok ? o : ex.tiles[ex.blank]));
          blank.classList.add(ok ? 'right' : 'wrong');
          b.classList.add(ok ? 'right' : 'wrong');
          $$('.chip', opts).forEach((x, j) => { x.disabled = true; if (ex.options[j].clean === ex.answer) x.classList.add('right'); });
          speak(it.p.text);
          api.feedback(ex, ok, { answer: api.answerBlock(it) });
        },
      }, tokenNode(o));
      opts.append(b);
    });
    return h('div', { class: 'ex' }, prompt('Complète la phrase'), line, h('div', { class: 'fr-question small' }, it.fr), opts);
  },

  type(ex, api) {
    const it = ex.item;
    let answered = false;
    const input = h('input', {
      class: 'type-input', type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false',
      placeholder: 'ex. : arigatō', 'aria-label': 'Ta réponse en romaji',
      oninput: () => { check.disabled = !input.value.trim(); },
    });
    const doCheck = (giveUp = false) => {
      if (answered) return;
      answered = true;
      input.disabled = true;
      const r = giveUp ? { ok: false } : checkRomaji(input.value, it.p);
      let msg = null;
      if (r.ok && r.dist) msg = 'Presque parfait ! (attention aux voyelles longues et aux doubles consonnes)';
      else if (!r.ok && r.close) msg = 'Très proche ! Compare bien :';
      api.feedback(ex, r.ok, { answer: api.answerBlock(it), msg });
    };
    const check = primary('Vérifier', () => doCheck(), true);
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && input.value.trim()) { e.preventDefault(); e.stopPropagation(); doCheck(); } });
    api.setFoot(h('div', { class: 'foot-row' },
      h('button', { class: 'btn ghost', onclick: () => doCheck(true) }, 'Je ne sais pas'), check));
    setTimeout(() => input.focus(), 300);
    return h('div', { class: 'ex' }, prompt('Écris en romaji ce que tu entends', 'Les accents (ā, ō…) sont facultatifs.'),
      speakers(it.p.text, { auto: true, big: true }), input);
  },

  tip(ex, api) {
    const t = ex.tip;
    const node = h('div', { class: 'ex tip' },
      h('div', { class: 'tag tip-tag' }, '💡 Le point clé'),
      h('h2', { class: 'tip-title' }, t.t),
      h('div', { class: 'tip-body' }, rich(t.b, inlineJp)),
      t.ex?.length ? h('div', { class: 'tip-examples' }, t.ex.map(x => h('div', { class: 'example-row', onclick: () => speak(x.p.text) },
        h('button', { class: 'mini-speaker', 'aria-label': 'Écouter' }, icon('speaker')),
        h('div', null, jpNode(x.p, { size: 's' }), h('div', { class: 'fr-small' }, x.fr))))) : null);
    api.setFoot(primary('J’ai compris !', () => api.next()));
    return node;
  },

  dialogue(ex, api) {
    const d = ex.d;
    let showFr = state.settings.translations;
    const list = h('div', { class: 'dialogue' });
    const draw = () => list.replaceChildren(...d.lines.map((ln, i) => {
      const b = bubble(ln, { showFr });
      b.onclick = () => { $$('.bubble', list).forEach(x => x.classList.remove('active')); b.classList.add('active', 'heard'); speak(ln.p.text, { gender: ln.ch.g }).then(() => b.classList.remove('active')); };
      return b;
    }));
    draw();
    const playAll = h('button', { class: 'btn soft', onclick: () => playLines(d.lines, list) }, icon('play'), ' Écouter tout');
    const toggle = h('button', { class: 'btn soft', onclick: () => { showFr = !showFr; toggle.classList.toggle('on', showFr); draw(); } }, icon('eye'), ' Traduction');
    toggle.classList.toggle('on', showFr);
    if (state.settings.autoplay) setTimeout(() => playLines(d.lines, list), 400);
    api.setFoot(primary('Continuer', () => api.next()));
    return h('div', { class: 'ex' },
      h('div', { class: 'tag' }, '💬 Dialogue'),
      d.ctx ? h('p', { class: 'context' }, '📍 ', d.ctx) : null,
      h('div', { class: 'row-btns tight' }, playAll, toggle),
      list);
  },

  question(ex, api) {
    const [q, right, ...wrong] = ex.q;
    const options = shuffle([right, ...wrong]);
    let answered = false;
    const hidden = h('div', { class: 'dialogue mini' }, ex.d.lines.map(ln => bubble(ln, { showFr: false })));
    const replay = h('button', { class: 'btn soft', onclick: () => playLines(ex.d.lines, hidden) }, icon('play'), ' Réécouter le dialogue');
    const opts = h('div', { class: 'options' });
    options.forEach((o, i) => {
      const b = h('button', {
        class: 'option', dataset: { key: String(i + 1) },
        onclick: () => {
          if (answered) return;
          answered = true;
          const ok = o === right;
          b.classList.add(ok ? 'right' : 'wrong');
          $$('.option', opts).forEach((x, j) => { x.disabled = true; if (options[j] === right) x.classList.add('right'); });
          api.feedback(ex, ok, { answer: ok ? null : h('div', { class: 'fr-small' }, 'Réponse : ', h('b', null, right)) });
        },
      }, h('span', { class: 'key' }, i + 1), o);
      opts.append(b);
    });
    return h('div', { class: 'ex' }, prompt('Compréhension'), h('div', { class: 'fr-question' }, q), replay,
      h('details', { class: 'peek' }, h('summary', null, 'Revoir le texte'), hidden), opts);
  },

  respond(ex, api) {
    let sel = null, answered = false;
    const check = primary('Vérifier', () => {
      if (answered || !sel) return;
      answered = true;
      const ok = sel.o === ex.answer;
      sel.b.classList.add(ok ? 'right' : 'wrong');
      $$('.option', opts).forEach((x, j) => { x.disabled = true; if (ex.options[j] === ex.answer) x.classList.add('right'); });
      api.feedback(ex, ok, {
        answer: h('div', { class: 'answer-block' },
          h('button', { class: 'mini-speaker', onclick: () => speak(ex.answer.p.text) }, icon('speaker')),
          h('div', null, jpNode(ex.answer.p, { size: 's' }), h('div', { class: 'fr-small' }, ex.answer.fr))),
      });
    }, true);
    const opts = h('div', { class: 'options jp-options' });
    ex.options.forEach((o, i) => {
      const b = h('button', {
        class: 'option', dataset: { key: String(i + 1) },
        onclick: () => {
          if (answered) return;
          $$('.option', opts).forEach(x => x.classList.remove('selected'));
          b.classList.add('selected'); sel = { o, b }; check.disabled = false;
          speak(o.p.text);
        },
      }, h('span', { class: 'key' }, i + 1), jpNode(o.p, { size: 's' }));
      opts.append(b);
    });
    const pb = bubble(ex.prompt, { showFr: true });
    pb.onclick = () => speak(ex.prompt.p.text, { gender: ex.prompt.ch.g });
    if (state.settings.autoplay) setTimeout(() => speak(ex.prompt.p.text, { gender: ex.prompt.ch.g }), 300);
    api.setFoot(check);
    return h('div', { class: 'ex' }, prompt('Que répondrais-tu ?'), h('div', { class: 'dialogue' }, pb), opts);
  },

  speak(ex, api) { return speakEx(ex, api); },
  roleplay(ex, api) { return roleplayEx(ex, api); },

  minimal(ex, api) {
    const { pair, target } = ex;
    const t = pair[target];
    let answered = false;
    const opts = h('div', { class: 'options minimal-opts' });
    ['a', 'b'].forEach((k, i) => {
      const o = pair[k];
      const b = h('button', {
        class: 'option big-option', dataset: { key: String(i + 1) },
        onclick: () => {
          if (answered) return;
          answered = true;
          const ok = k === target;
          b.classList.add(ok ? 'right' : 'wrong');
          $$('.option', opts).forEach((x, j) => { x.disabled = true; if (['a', 'b'][j] === target) x.classList.add('right'); });
          api.feedback(ex, ok, {
            answer: h('div', { class: 'row-btns tight' },
              h('button', { class: 'btn soft', onclick: () => speak(pair.a.p.text) }, icon('speaker'), ' ', pair.a.p.romaji),
              h('button', { class: 'btn soft', onclick: () => speak(pair.b.p.text) }, icon('speaker'), ' ', pair.b.p.romaji)),
          });
        },
      }, jpNode(o.p, { size: 'm' }), h('div', { class: 'fr-small' }, o.fr));
      opts.append(b);
    });
    return h('div', { class: 'ex' }, prompt('Quel mot entends-tu ?', 'Écoute bien la différence.'), speakers(t.p.text, { auto: true, big: true }), opts);
  },
};

// Reconstituer une phrase (traduction) ou une dictée (audio seulement).
function buildLike(ex, api, dictation) {
  const it = ex.item;
  const placed = [];
  let answered = false;
  const answerZone = h('div', { class: 'build-answer' });
  const bank = h('div', { class: 'bank' });
  const check = primary('Vérifier', () => doCheck(), true);
  const tileBtns = ex.tiles.map((t, i) => {
    const b = h('button', { class: 'tile', dataset: { i: String(i) } }, tokenNode(t));
    b.onclick = () => {
      if (answered || b.classList.contains('used')) return;
      b.classList.add('used');
      placed.push(i);
      speak(tokenSpeech(t), { rate: 1 });
      draw();
    };
    return b;
  });
  tileBtns.forEach(b => bank.append(b));
  function draw() {
    answerZone.replaceChildren(...placed.map((i, pos) => {
      const t = ex.tiles[i];
      return h('button', {
        class: 'tile placed',
        onclick: () => { if (answered) return; placed.splice(pos, 1); tileBtns[i].classList.remove('used'); draw(); },
      }, tokenNode(t));
    }));
    if (!placed.length) answerZone.append(h('span', { class: 'build-placeholder' }, 'Touche les mots dans l’ordre'));
    check.disabled = !placed.length;
  }
  function doCheck() {
    if (answered || !placed.length) return;
    answered = true;
    const got = placed.map(i => ex.tiles[i].clean);
    const ok = got.join('') === ex.answer.join('');
    answerZone.classList.add(ok ? 'right' : 'wrong');
    speak(it.p.text);
    api.feedback(ex, ok, { answer: api.answerBlock(it) });
  }
  draw();
  api.setFoot(check);
  return h('div', { class: 'ex' },
    dictation ? prompt('Écoute et reconstitue la phrase') : prompt('Traduis en japonais'),
    dictation ? speakers(it.p.text, { auto: true, big: true }) : h('div', { class: 'fr-question' }, it.fr),
    answerZone, bank);
}

// ---------- Oral : répéter une phrase ----------
function scoreLabel(s) {
  if (s >= 0.85) return ['Excellent !', 'great', '🤩'];
  if (s >= 0.65) return ['Bien dit !', 'good', '🙂'];
  if (s >= 0.45) return ['Presque…', 'meh', '🤔'];
  return ['On réessaie ?', 'bad', '😅'];
}

function useRecognition() {
  return recognitionSupported && state.settings.speechMode !== 'record' && !sessionNoRecog;
}
let sessionNoRecog = false;

function speakEx(ex, api) {
  const it = ex.item;
  let best = null, tries = 0, rec = null, recording = null, myUrl = null, selfRated = null;
  const status = h('div', { class: 'speak-status' }, useRecognition() ? 'Écoute, puis appuie sur le micro et répète.' : 'Écoute, enregistre-toi, puis compare.');
  const result = h('div', { class: 'speak-result' });
  const mic = h('button', { class: 'mic', 'aria-label': 'Parler' }, icon('mic'));
  const cont = primary('Continuer', () => finishSpeak(), true);
  const skip = h('button', { class: 'btn ghost', onclick: () => skipSpeaking() }, 'Je ne peux pas parler');

  function finishSpeak() {
    let ok;
    if (best != null) ok = best >= 0.6;
    else ok = selfRated == null ? true : selfRated >= 1;
    api.grade(ex, ok);
    if (best != null) api.P.speak.push(best);
    if (ok) sfx('ok');
    api.next();
  }
  function skipSpeaking() {
    state.speakOffUntil = Date.now() + 60 * 60000;
    save();
    toast('Exercices oraux en pause pendant 1 h');
    // retire les exercices oraux restants
    const q = api.P.queue;
    for (let k = q.length - 1; k > api.P.i; k--) if (q[k].speaking) q.splice(k, 1);
    api.next();
  }

  mic.onclick = async () => {
    unlockAudio();
    if (useRecognition()) {
      if (rec) { rec.stop(); return; }
      stopSpeaking();
      mic.classList.add('listening');
      status.textContent = 'Je t’écoute… parle maintenant 🎙️';
      rec = listen();
      const r = await rec.promise;
      rec = null;
      mic.classList.remove('listening');
      if (r.error && !r.alts.length) {
        if (r.error === 'not-allowed' || r.error === 'service-not-allowed' || r.error === 'network' || r.error === 'start' || r.error === 'audio-capture') {
          sessionNoRecog = true;
          status.textContent = r.error === 'network'
            ? 'La reconnaissance vocale n’est pas disponible (connexion ?). Passe en mode enregistrement : appuie à nouveau sur le micro.'
            : 'Micro ou reconnaissance vocale refusés. Mode enregistrement activé : appuie à nouveau sur le micro.';
          return;
        }
        status.textContent = 'Je n’ai rien entendu. Rapproche-toi du micro et réessaie.';
        return;
      }
      tries++;
      const { score, heard } = speechScore(r.alts, it.p);
      if (best == null || score > best) best = score;
      addSpeech(score);
      const [label, cls, emo] = scoreLabel(score);
      if (score >= 0.6) sfx('ok'); else sfx('ko');
      result.replaceChildren(
        h('div', { class: 'meter ' + cls }, h('div', { class: 'meter-fill', style: { width: Math.round(score * 100) + '%' } })),
        h('div', { class: 'speak-score ' + cls }, `${emo} ${label} `, h('b', null, Math.round(score * 100) + ' %')),
        h('div', { class: 'heard-text' }, 'J’ai compris : ', h('span', { lang: 'ja' }, heard || '—')));
      status.textContent = score >= 0.85 ? 'Parfait, tu peux continuer.' : 'Tu peux réessayer autant que tu veux.';
      cont.disabled = false;
    } else if (recordSupported) {
      if (recording) {
        const rcd = recording; recording = null;
        mic.classList.remove('listening');
        myUrl = await rcd.stop();
        status.textContent = 'Compare ta voix avec le modèle, puis évalue-toi.';
        showCompare();
        return;
      }
      try {
        stopSpeaking();
        recording = await startRecording();
        mic.classList.add('listening');
        status.textContent = 'Enregistrement… appuie à nouveau pour arrêter.';
        setTimeout(() => { if (recording) mic.click(); }, 10000);
      } catch (e) {
        status.textContent = 'Impossible d’accéder au micro. Répète simplement à voix haute, puis continue.';
        cont.disabled = false;
      }
    } else {
      status.textContent = 'Ton navigateur ne peut pas t’écouter : répète à voix haute en imitant le modèle, puis continue.';
      cont.disabled = false;
    }
  };

  function showCompare() {
    const rate = (v, label) => h('button', {
      class: 'chip' + (selfRated === v ? ' right' : ''),
      onclick: () => { selfRated = v; state.selfSpeech = (state.selfSpeech || 0) + 1; save(); showCompare(); cont.disabled = false; },
    }, label);
    result.replaceChildren(
      h('div', { class: 'row-btns tight' },
        h('button', { class: 'btn soft', onclick: () => myUrl && playUrl(myUrl) }, icon('play'), ' Ma voix'),
        h('button', { class: 'btn soft', onclick: () => speak(it.p.text) }, icon('speaker'), ' Modèle')),
      h('div', { class: 'chips center' }, rate(0, '😕 À revoir'), rate(1, '🙂 Bien'), rate(2, '🤩 Parfait')));
  }

  api.setFoot(h('div', { class: 'foot-row' }, skip, cont));
  return h('div', { class: 'ex speak' },
    prompt(ex.shadow ? 'Shadowing : imite la voix' : 'À toi de parler !', ex.shadow ? 'Écoute, puis répète en copiant le rythme et la mélodie.' : 'Répète à voix haute.'),
    h('div', { class: 'speak-card' }, jpNode(it.p, { size: it.kind === 's' ? 'l' : 'xl' }), h('div', { class: 'fr-small' }, it.fr), speakers(it.p.text, { auto: true })),
    h('div', { class: 'mic-wrap' }, mic), status, result);
}

// ---------- Jeu de rôle : l'utilisateur joue un personnage du dialogue ----------
function roleplayEx(ex, api) {
  const d = ex.d;
  const me = d.me;
  const ch = CHARS[me] || { n: me };
  const list = h('div', { class: 'dialogue roleplay' });
  const status = h('div', { class: 'speak-status' });
  const mic = h('button', { class: 'mic small', 'aria-label': 'Parler' }, icon('mic'));
  const cont = primary('Continuer', () => { api.next(); }, true);
  const skipBtn = h('button', { class: 'btn ghost', onclick: () => advance(true) }, 'Passer');
  let idx = -1, waiting = false, rec = null, recording = null, gen = 0;
  const scores = [];
  const lines = d.lines;

  lines.forEach(ln => {
    const b = bubble(ln, { showFr: true, me });
    b.classList.add('hidden-line');
    list.append(b);
  });

  async function advance(skipped = false) {
    if (waiting && !skipped) return;
    const my = ++gen;
    waiting = false;
    mic.disabled = true;
    idx++;
    if (idx >= lines.length) {
      const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
      status.textContent = avg != null ? `Bravo ! Score moyen : ${Math.round(avg * 100)} %` : 'Bravo, dialogue terminé !';
      if (avg != null) api.P.speak.push(avg);
      sfx('done');
      cont.disabled = false;
      skipBtn.disabled = true;
      return;
    }
    const ln = lines[idx];
    const el = list.children[idx];
    el.classList.remove('hidden-line');
    $$('.bubble', list).forEach(b => b.classList.remove('active'));
    el.classList.add('active');
    el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (ln.who !== me) {
      status.textContent = `${ln.ch.n} parle…`;
      await speak(ln.p.text, { gender: ln.ch.g });
      // « Passer » a pu être touché pendant la réplique : ne pas avancer deux fois
      if (!list.isConnected || my !== gen) return;
      setTimeout(() => { if (my === gen) advance(); }, 300);
    } else {
      waiting = true;
      mic.disabled = false;
      status.textContent = 'À toi ! Appuie sur le micro et dis ta réplique.';
    }
  }

  mic.onclick = async () => {
    if (!waiting) return;
    const ln = lines[idx];
    const el = list.children[idx];
    if (useRecognition()) {
      if (rec) { rec.stop(); return; }
      mic.classList.add('listening');
      status.textContent = 'Je t’écoute…';
      rec = listen();
      const r = await rec.promise;
      rec = null;
      mic.classList.remove('listening');
      if (!r.alts.length) {
        if (['not-allowed', 'service-not-allowed', 'network', 'start', 'audio-capture'].includes(r.error)) sessionNoRecog = true;
        status.textContent = 'Je n’ai rien entendu… réessaie, ou « Passer ».';
        return;
      }
      const { score } = speechScore(r.alts, ln.p);
      scores.push(score);
      addSpeech(score);
      const [label, cls, emo] = scoreLabel(score);
      el.querySelector('.bubble-body').append(h('div', { class: 'speak-score small ' + cls }, `${emo} ${label} ${Math.round(score * 100)} %`));
      if (score >= 0.6) sfx('ok');
      setTimeout(() => advance(true), 700);
    } else if (recordSupported) {
      if (recording) {
        const rcd = recording; recording = null;
        mic.classList.remove('listening');
        const url = await rcd.stop();
        status.textContent = 'Écoute ta voix, puis le modèle.';
        if (url) await playUrl(url);
        await speak(ln.p.text, { gender: ch.g });
        advance(true);
        return;
      }
      try {
        recording = await startRecording();
        mic.classList.add('listening');
        status.textContent = 'Enregistrement… appuie pour arrêter.';
      } catch (e) {
        status.textContent = 'Micro indisponible : dis ta réplique à voix haute puis « Passer ».';
      }
    } else {
      status.textContent = 'Dis ta réplique à voix haute, puis « Passer ».';
    }
  };

  api.setFoot(h('div', { class: 'foot-row' }, skipBtn, cont));
  setTimeout(() => advance(), 500);
  return h('div', { class: 'ex' },
    prompt('Jeu de rôle', `Tu joues ${ch.n}. Les autres répliques sont dites pour toi.`),
    list, h('div', { class: 'mic-wrap row' }, mic, status));
}
