// Démarrage et réglages.
import { S, fresh, hydrate, replace, save } from './store.js';
import { EX, NIVEAUX, REPERES, BLOCS, TYPES, JOURS, MOMENTS, MUSCU, SEANCES } from './data.js';
import { key, add, monday, med } from './dates.js';
import * as M from './engine.js';
import { ball, net, ico } from './art.js';
import { route, act, go, head, seg, stepper, commit, render, theme, toast, sheet, close, $ } from './ui.js';

const { fmt, num } = M;

/* ---------- Démarrage ---------- */
let pas = 0; const ob = { bw: 75, level: 'inter', on: {}, start: null };
const nav = (txt, ok = true) => `<div class="foot"><button class="btn line" data-a="obback" aria-label="Retour">${ico('g')}</button><button class="btn" data-a="obnext" ${ok ? '' : 'disabled'}>${txt}</button></div>`;
route('bienvenue', () => {
  const t = key(), cur = monday(t); ob.start = ob.start || S.start;
  if (pas === 0) return { full: true, bar: '#1B3FD6', html: `<div class="ob one"><h1 class="big">Envol</h1><p style="font-size:19px;margin-top:14px;max-width:19em">Ton planning muscu et volley : trois séances full body par semaine, et de la détente à chaque fois.</p>${ball()}${net()}<div class="foot"><button class="btn y" data-a="obnext">Créer mon programme</button></div></div>` };
  if (pas === 1) return { full: true, html: `<div class="ob"><h1>Toi</h1><p class="dim" style="margin-top:8px">Pour estimer tes charges de départ et ton rythme de progression.</p>
    <div style="max-width:260px;margin:26px auto 20px">${stepper('obbw', 'obbw', fmt(ob.bw), 'kg, ton poids')}</div>
    ${Object.entries(NIVEAUX).map(([k, n]) => `<button class="opt" data-a="oblv" data-v="${k}" aria-pressed="${ob.level === k}"><h3>${n.name}</h3><span class="sm dim">${n.txt}</span></button>`).join('')}${nav('Continuer')}</div>` };
  if (pas === 2) return { full: true, html: `<div class="ob"><h1>Tes charges</h1><p class="dim" style="margin-top:8px">Active ceux que tu connais et entre ta charge avec ton maximum de répétitions. Pour les autres, l’appli propose un départ prudent que tu cales à la première séance.</p>
    <div style="margin-top:14px">${REPERES.map(id => { const o = ob.on[id]; return `<div class="lift"><button class="switch" role="switch" aria-checked="${!!o}" data-a="oblift" data-ex="${id}"><h3>${EX[id].name}</h3><span class="sw"></span></button>${o ? `<div class="two kr" style="margin:8px 0 4px">${stepper(`obkg-${id}`, 'k' + id, fmt(o.kg), 'kg')}${stepper(`obrp-${id}`, 'r' + id, o.reps, 'répétitions max', 'numeric')}</div><p class="sm" style="text-align:center">RM théorique ${fmt(Math.round(M.rm(o.kg, o.reps)))} kg</p>` : ''}</div>`; }).join('')}</div>${nav(Object.keys(ob.on).length ? 'Continuer' : 'Passer, je calerai en salle')}</div>` };
  const opts = [[cur, 'Cette semaine', `Semaine 1 depuis le ${med(cur)}`], [add(cur, 7), 'Lundi prochain', `Semaine 1 le ${med(add(cur, 7))}. D’ici là, tu peux faire une séance pour caler tes charges.`]];
  return { full: true, html: `<div class="ob"><h1>On commence quand ?</h1><p class="dim" style="margin-top:8px">Le programme dure 12 semaines, en trois blocs de 4. La dernière semaine de chaque bloc sert à récupérer ou à tester.</p>
    <div style="margin-top:16px">${opts.map(([d, n, x]) => `<button class="opt" data-a="obst" data-v="${d}" aria-pressed="${ob.start === d}"><h3>${n}</h3><span class="sm dim">${x}</span></button>`).join('')}</div>
    <ul class="list" style="margin-top:18px">${M.sortActs(S.plan).map(a => `<li class="row" style="min-height:46px"><span class="dot t-${a.type}"></span><strong class="grow">${TYPES[a.type].long}</strong><span class="dim">${JOURS[a.day]} ${MOMENTS[a.moment].toLowerCase()}</span></li>`).join('')}</ul><p class="sm dim" style="margin-top:8px">Tout se déplace ensuite dans le planning.</p>${nav('C’est parti')}</div>` };
});
act({
  obnext: () => {
    if (pas < 3) { pas++; render(); scrollTo(0, 0); return; }
    S.profile = { level: ob.level, bw: ob.bw }; S.start = ob.start;
    for (const [id, o] of Object.entries(ob.on)) M.addManual(S, id, o.kg, o.reps, key());
    S.ready = true; navigator.storage?.persist?.().catch(() => {}); commit(); go('#/');
  },
  obback: () => { pas--; render(); scrollTo(0, 0); },
  obbw: ({ d }, el) => { const v = el.tagName === 'INPUT' ? num(el.value) : ob.bw + +d; ob.bw = Math.max(30, Math.min(200, v ?? ob.bw)); render(); },
  oblv: ({ v }) => { ob.level = v; render(); },
  obst: ({ v }) => { ob.start = v; render(); },
  oblift: ({ ex }) => { if (ob.on[ex]) delete ob.on[ex]; else { S.profile = { level: ob.level, bw: ob.bw }; ob.on[ex] = { kg: M.chargeFor(S, EX[ex], M.refOf(S, ex).e1, 8), reps: 8 }; } render(); },
  ...Object.fromEntries(REPERES.flatMap(id => [
    [`obkg-${id}`, ({ d }, el) => { const o = ob.on[id], v = el.tagName === 'INPUT' ? num(el.value) : o.kg + d * EX[id].step; o.kg = Math.max(EX[id].step, Math.min(500, v ?? o.kg)); render(); }],
    [`obrp-${id}`, ({ d }, el) => { const o = ob.on[id], v = el.tagName === 'INPUT' ? num(el.value) : o.reps + +d; o.reps = Math.round(Math.max(1, Math.min(20, v ?? o.reps))); render(); }],
  ])),
});

/* ---------- Réglages ---------- */
const sw = (k, t) => `<button class="switch" role="switch" aria-checked="${S.opt[k]}" data-a="sopt" data-k="${k}"><span>${t}</span><span class="sw"></span></button>`;
route('reglages', () => {
  const sws = MUSCU.flatMap(t => SEANCES[t].slots.filter(sl => EX[S.swaps[sl.id]]).map(sl => [sl, t]));
  return { tab: '', html: `${head('Réglages', '', true)}
    <section><h2>Toi</h2><div style="max-width:240px;margin:0 auto 14px">${stepper('sbw', 'sbw', fmt(S.profile.bw || 75), 'kg, ton poids')}</div>${Object.entries(NIVEAUX).map(([k, n]) => `<button class="opt" data-a="slv" data-v="${k}" aria-pressed="${S.profile.level === k}"><h3>${n.name}</h3><span class="sm dim">${n.txt}, environ +${fmt(Math.round(n.rate * 1000) / 10)} % de force par semaine</span></button>`).join('')}</section>
    <section><h2>Programme</h2><label class="f" for="sstart" style="margin-top:0">Semaine 1 du cycle</label><input class="in" id="sstart" type="date" data-c="sstart" value="${S.start}"><p class="sm dim" style="margin-top:6px">L’appli prend le lundi de la semaine choisie.</p>
      <label class="f">Hauteur de filet</label>${seg('mnet', S.jump.net, [[224, '2,24 m'], [235, '2,35 m'], [243, '2,43 m']])}
      ${sws.length ? `<label class="f">Exercices remplacés</label><ul class="list">${sws.map(([sl, t]) => `<li class="row" style="min-height:58px"><span class="grow">${EX[S.swaps[sl.id]].name}<br><span class="sm dim">${TYPES[t].court}, remplace ${EX[Array.isArray(sl.ex) ? sl.ex[0] : sl.ex].name.toLowerCase()}</span></span><button class="link" data-a="sunswap" data-k="${sl.id}">Rétablir</button></li>`).join('')}</ul>` : ''}</section>
    <section><h2>Comment ça marche</h2><div class="panel"><h3>Tout le corps, trois fois par semaine</h3><p class="dim" style="margin-top:4px">À nombre de séries égal, full body et séances séparées font prendre autant de muscle. L’avantage du full body : jamais plus de quatre séries d’affilée sur le même mouvement, donc des séries plus propres, et une séance ratée coûte moins cher.</p></div>
      <div class="panel"><h3>Chaque séance a sa priorité</h3><p class="dim" style="margin-top:4px">A : pecs et dos lourds. B : tractions, haut des pecs et épaules, avec des jambes légères entre tes deux volleys. C : squat et sauts, loin du prochain volley. Les mêmes muscles reviennent à chaque fois, avec un mouvement et un angle différents.</p></div>
      <div class="panel"><h3>Près de l’échec, pas n’importe où</h3><p class="dim" style="margin-top:4px">Sur les gros mouvements, en 6 à 8 répétitions, tu gardes 1 à 3 répétitions en réserve. Sur l’isolation, en 8 à 15, tu vas beaucoup plus près du maximum, sauf pour les jambes la veille du volley.</p></div>
      <div class="panel"><h3>Tractions et dips assistés</h3><p class="dim" style="margin-top:4px">La charge affichée est l’aide de la machine : moins il y en a, plus c’est dur. L’appli la baisse au fil des semaines, jusqu’à tes premières répétitions sans aide.</p></div>
      <div class="panel"><h3>Des supersets là où ça ne coûte rien</h3><p class="dim" style="margin-top:4px">Biceps et triceps, mollets et abdos : des muscles différents s’alternent. Tu gagnes du temps sans perdre de séries. Les gros mouvements gardent leur vrai repos.</p></div>
      <div class="panel"><h3>Un exercice de saut par séance, au début</h3><p class="dim" style="margin-top:4px">Un saut ne t’apprend à sauter haut qu’avec des jambes fraîches, donc toujours avant les charges. Saut vertical le lundi, petits rebonds le mercredi, squat jump le dimanche : 48 sauts par semaine au premier bloc, 85 au dernier.</p></div>
      ${BLOCS.map((b, i) => `<div class="panel"><h3>Semaines ${i * 4 + 1} à ${i * 4 + 4} : ${b.name}</h3><p class="dim" style="margin-top:4px">${b.txt}</p></div>`).join('')}
      <div class="panel"><h3>Des charges qui suivent ton niveau</h3><p class="dim" style="margin-top:4px">La RM théorique vient de la formule d’Epley : charge × (1 + répétitions ÷ 30). Après chaque séance, elle bouge selon tes séries et ton ressenti, de −3 % à +5 % au plus. Une perf que tu entres toi-même est prise telle quelle.</p></div>
      <div class="panel"><h3>Hors de la salle</h3><p class="dim" style="margin-top:4px">Dors 7 à 9 heures : c’est le premier levier après l’entraînement. Évite les sauts et le cardio en plus, le volley en apporte déjà beaucoup. Une semaine ratée ne change rien, trois mois réguliers changent tout.</p></div>
      <div class="panel"><h3>Écoute ton corps</h3><p class="dim" style="margin-top:4px">Une douleur vive au genou, à l’épaule ou au dos : arrête l’exercice, prends une variante, et vois un professionnel de santé si ça dure.</p></div></section>
    <section><h2>Appli</h2><label class="f" style="margin-top:0">Apparence</label>${seg('sth', S.opt.theme, [['auto', 'Auto'], ['light', 'Clair'], ['dark', 'Sombre']])}<div style="margin-top:8px">${sw('sound', 'Son en fin de repos')}${sw('vibrate', 'Vibration en fin de repos')}</div></section>
    <section><h2>Tes données</h2><p class="dim">Tout reste sur ce téléphone, rien n’est envoyé. Fais une sauvegarde de temps en temps, et avant de changer de téléphone.</p><div class="wrapr" style="margin-top:12px"><button class="btn soft sml" data-a="sexp">Sauvegarder</button><label class="btn soft sml" style="cursor:pointer">Restaurer<input type="file" accept="application/json,.json" data-c="simp" hidden></label><button class="btn soft sml bad" data-a="sreset">Tout effacer</button></div></section>` };
});
act({
  sbw: ({ d }, el) => { const v = el.tagName === 'INPUT' ? num(el.value) : (S.profile.bw || 75) + +d; S.profile.bw = Math.max(30, Math.min(200, v ?? 75)); commit(); },
  slv: ({ v }) => { S.profile.level = v; commit(); },
  sstart: (_, el) => { if (el.value) { S.start = monday(el.value); commit(); toast(`Semaine 1 : lundi ${med(S.start)}`); } },
  sunswap: ({ k }) => { delete S.swaps[k]; commit(); },
  sth: ({ v }) => { S.opt.theme = v; theme(); commit(); },
  sopt: ({ k }) => { S.opt[k] = !S.opt[k]; commit(); },
  sexp: async () => {
    const name = `envol-${key()}.json`, file = new File([JSON.stringify(S)], name, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
  simp: async (_, el) => {
    const old = S;
    try {
      const d = JSON.parse(await el.files[0].text()); if (d.v !== 1 || !Array.isArray(d.plan) || !Array.isArray(d.logs)) throw 0;
      replace(hydrate(d)); theme(); render(); toast('Données restaurées', 'Annuler', () => { replace(old); theme(); render(); });
    } catch { toast('Ce fichier n’est pas une sauvegarde Envol.'); }
  },
  sreset: () => sheet('Tout effacer ?', () => `<p class="dim">Charges, objectifs, séances et planning seront supprimés de ce téléphone. Sans sauvegarde, c’est définitif.</p><div style="display:grid;gap:10px;margin-top:16px"><button class="btn soft w" data-a="close">Garder mes données</button><button class="btn line bad w" data-a="sresetok">Tout effacer</button></div>`),
  sresetok: () => { close(); pas = 0; ob.on = {}; ob.start = null; replace(fresh()); theme(); go('#/'); render(); },
});
