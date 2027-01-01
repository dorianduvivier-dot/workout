/* Les gestes : pour chaque exercice, ses positions clés (voir corps.js), le matériel autour et les conseils.
   v  angle de vue (0 profil, 90 face, négatif = de dos)   haut  hauteur de la caméra   p  positions : [étirée, contractée]
   i  installation   a / b  ce qu'il faut voir dans chaque position   s  ce que tu dois sentir
   Sauts : t = [trajet pour arriver, pause] en secondes pour chaque position, ab = les deux positions à montrer, saut = on recommence sans transition. */
import { cap, boite, cyl, fil, mix } from './corps.js';

const pl = (a, x, y = 0, z = 0) => [a[0] + x, a[1] + y, a[2] + z];
const suivant = (O, d, k, n = [0, 0, 0], m = 0) => [0, 1, 2].map(i => O[i] + d[i] * k + n[i] * m);
const deg = v => Math.atan2(v[1], v[0]) * 180 / Math.PI;
const deux = f => [f('d', 1), f('g', -1)].flat();

/* ---------- Matériel ---------- */
const barre = (c, { l = 0.72, r = 0.19, e = 0.055 } = {}) => [
  cap(pl(c, 0, 0, -0.2), pl(c, 0, 0, 0.2), 0.013, 0.013, 'barre'),
  ...[1, -1].flatMap(z => [cap(pl(c, 0, 0, 0.2 * z), pl(c, 0, 0, l * z), 0.013, 0.013, 'barre'), cyl(pl(c, 0, 0, (l - 0.05 - e) * z), pl(c, 0, 0, (l - 0.05) * z), r, 'disq')])];
const halt = (M, ax = [0, 0, 1]) => [cap(suivant(M, ax, -0.1), suivant(M, ax, 0.1), 0.014, 0.014, 'fer'), cyl(suivant(M, ax, -0.13), suivant(M, ax, -0.065), 0.058, 'disq'), cyl(suivant(M, ax, 0.065), suivant(M, ax, 0.13), 0.058, 'disq')];
const lest = (J, k = 1) => { const c = suivant(J.H, J.f1, 0.13, J.t1, -0.34); return [fil([suivant(J.H, J.f1, 0.1), c], 'cable'), cyl(pl(c, 0, 0, -0.025), pl(c, 0, 0, 0.025), 0.1 * k, 'disq')]; };
const assise = (x, y, l = 0.42) => [boite([x, y, 0], [l, 0.07, 0.32], 0, 'mou'), boite([x, (y - 0.035) / 2, 0], [0.07, y - 0.035, 0.07], 0, 'fer')];
const dossier = (J, l = 0.62, m = 0.17, h = 0.3) => boite(suivant(J.H, J.t1, h, J.f1, -m), [l, 0.06, 0.27], deg(J.t1), 'mou');
const banc = (x, l = 1.15, y = 0.415) => [boite([x, y, 0], [l, 0.07, 0.28], 0, 'mou'), ...[-1, 1].map(s => boite([x + s * (l / 2 - 0.12), (y - 0.035) / 2, 0], [0.06, y - 0.035, 0.2], 0, 'fer'))];
const roue = (P, o) => cyl(pl(P, 0, 0, -0.018), pl(P, 0, 0, 0.018), 0.05, 'disq', o);
const cable = (P, ...ms) => [roue(P), ...ms.map(m => fil([P, m]))];
const corde = (P, J) => { const n = mix(P, J.mains, 1 - 0.16 / Math.hypot(...[0, 1, 2].map(i => P[i] - J.mains[i]))); return [roue(P), fil([P, n]), ...deux(k => [fil([n, J[k].M], 'tresse'), cap(J[k].M, J[k].M, 0.03, 0.03, 'fer')])]; };
const mat = (x, h, z = 0) => boite([x, h / 2, z], [0.06, h, 0.06], 0, 'fer');
// Bras de machine : de la poignée vers un axe sur le côté.
const levier = (J, x, y, z = 0.4) => deux((k, s) => [cap(pl(J[k].M, 0, -0.045), pl(J[k].M, 0, 0.045), 0.02, 0.02, 'disq'), fil([J[k].M, [J[k].M[0], J[k].M[1], z * s], [x, y, z * s]], 'tige')]);
// Bâti derrière le siège : un montant et la traverse qui porte les bras de la machine.
const bati = (x, y, z = 0.4, xb = x) => [boite([xb, y / 2, 0], [0.07, y, 0.07], 0, 'fer'), ...(xb !== x ? [fil([[xb, y, 0], [x, y, 0]], 'tige')] : []), cap([x, y, -z], [x, y, z], 0.018, 0.018, 'fer')];
const rouleau = (c, r = 0.05, l = 0.17) => cyl(pl(c, 0, 0, -l), pl(c, 0, 0, l), r, 'mou');
const plot = (x, y, l, h, p = 0.5) => boite([x, y, 0], [l, h, p], 0, 'mou');
// Machine assistée : le coussin qui porte les genoux monte et descend avec toi.
const coussin = (J, x = 0.62) => { const k = mix(J.d.K, J.g.K, 0.5), y = k[1] - 0.1; return [boite([k[0] - 0.13, y, 0], [0.42, 0.07, 0.34], 0, 'mou'), fil([[k[0] + 0.06, y, 0], [x, y, 0]], 'tige'), mat(x, 2.1)]; };
const main2 = { h: [0.02, 0.97, 0.25], e: [-0.6, 0.1, 1] };

const POSE = { f: [0, 0.08, 0.11], k: [1, 0, 0.15] }; // debout, pieds largeur de hanches
const ASSIS = { f: [0.5, 0.08, 0.17], k: [0.6, 1, 0.1] };
const FENTE = { jd: { f: [0.24, 0.08, 0.1], k: [1, 0, 0.1] }, jg: { o: [-0.2, 0.025, 0.1], p: -28, k: [1, 0, 0.1] } };

const G = {
  /* ---------- Pecs ---------- */
  dc: { v: 48, haut: 17, sol: -0.1,
    i: 'Yeux sous la barre, mains un peu plus larges que les épaules, pouces autour de la barre. Serre les omoplates, pose bien les pieds.',
    a: 'Barre au contact du bas des pecs, avant-bras verticaux, coudes à 45° du buste.', b: 'Bras tendus, barre au-dessus des épaules, omoplates toujours serrées.', s: 'Les pecs qui s’étirent en bas, puis qui poussent. Pas l’avant de l’épaule.',
    p: [{ b: [0.2, 0.56], l: -88, n: 4, a: { h: [-0.13, 0.735, 0.31], e: [0.5, -1, 0.7] }, j: { f: [0.6, 0.08, 0.22], k: [0.3, 1, 0.2] } }, { b: [0.2, 0.56], l: -88, n: 4, a: { h: [-0.25, 1.12, 0.28], e: [0.5, -0.6, 0.9] }, j: { f: [0.6, 0.08, 0.22], k: [0.3, 1, 0.2] } }],
    eq: J => [banc(-0.16), barre(J.mains)] },
  dch: { v: 48, haut: 17, sol: -0.1,
    i: 'Assieds-toi, haltères sur les cuisses, puis bascule en arrière en les amenant avec toi. Omoplates serrées, pieds au sol.',
    a: 'Haltères au niveau des pecs, avant-bras verticaux, étirement net mais confortable.', b: 'Bras presque tendus, haltères proches l’un de l’autre au-dessus des épaules.', s: 'Un étirement plus profond qu’à la barre, et les pecs qui se rapprochent en haut.',
    p: [{ b: [0.2, 0.56], l: -88, n: 4, a: { h: [-0.17, 0.7, 0.37], e: [0.5, -1, 0.7] }, j: { f: [0.6, 0.08, 0.22], k: [0.3, 1, 0.2] } }, { b: [0.2, 0.56], l: -88, n: 4, a: { h: [-0.26, 1.12, 0.14], e: [0.5, -0.4, 0.9] }, j: { f: [0.6, 0.08, 0.22], k: [0.3, 1, 0.2] } }],
    eq: J => [banc(-0.16), deux(k => halt(J[k].M))] },
  chestp: { v: 42,
    i: 'Siège réglé pour avoir les poignées à hauteur du milieu des pecs. Dos et tête contre le dossier, pieds à plat.',
    a: 'Poignées à côté de la poitrine, coudes sous les épaules, épaules basses.', b: 'Bras presque tendus, poitrine toujours sortie, épaules contre le dossier.', s: 'Les pecs du début à la fin : la machine garde la tension tout du long.',
    p: [{ b: [0, 0.62], l: -8, n: 4, a: { h: [0.09, 1.0, 0.34], e: [-0.6, -0.7, 0.8] }, j: ASSIS }, { b: [0, 0.62], l: -8, n: 4, a: { h: [0.47, 1.05, 0.13], e: [-0.2, -0.6, 0.9] }, j: ASSIS }],
    eq: J => [assise(0.06, 0.48), dossier(J, 0.72, 0.17, 0.34), levier(J, -0.1, 1.62, 0.44), bati(-0.1, 1.62, 0.44, -0.36)] },
  dips: { v: 38,
    i: 'Monte bras tendus entre les barres, lest accroché à la ceinture. Chevilles derrière toi, regard un peu vers le bas.',
    a: 'Bras parallèles au sol, buste penché vers l’avant, coudes un peu ouverts.', b: 'Bras tendus sans claquer, épaules loin des oreilles.', s: 'Le bas des pecs et l’arrière du bras.',
    p: [{ b: [-0.1, 0.94], l: 32, n: -12, a: { h: [0, 1.12, 0.26], e: [-1, 0.5, 0.45] }, j: { u: [3, -80], f: [0, -165], p: -30 } }, { b: [-0.08, 1.23], l: 14, n: -4, a: { h: [0, 1.12, 0.26], e: [-1, 0, 0.3] }, j: { u: [3, -86], f: [0, -160], p: -30 } }],
    eq: J => [lest(J), [1, -1].flatMap(z => [cap([-0.38, 1.1, 0.26 * z], [0.36, 1.1, 0.26 * z], 0.02, 0.02, 'fer'), mat(-0.36, 1.1, 0.26 * z), mat(0.34, 1.1, 0.26 * z)])] },
  dipa: { v: 38,
    i: 'Règle l’aide, attrape les poignées, puis pose un genou après l’autre sur le coussin. Bras tendus, épaules basses, buste un peu penché.',
    a: 'Bras parallèles au sol, coudes derrière toi, épaules qui ne roulent pas vers l’avant.', b: 'Bras tendus sans claquer, poitrine sortie, épaules loin des oreilles.', s: 'Le bas des pecs et l’arrière du bras. Les genoux sont posés, ils ne poussent pas.',
    p: [{ b: [-0.1, 0.94], l: 26, n: -10, a: { h: [0, 1.12, 0.26], e: [-1, 0.5, 0.45] }, j: { u: [3, -80], f: [0, -176], p: -60 } }, { b: [-0.07, 1.235], l: 12, n: -4, a: { h: [0, 1.12, 0.26], e: [-1, 0, 0.3] }, j: { u: [3, -84], f: [0, -176], p: -60 } }],
    eq: J => [coussin(J, 0.66), [1, -1].flatMap(z => [cap([-0.2, 1.1, 0.26 * z], [0.66, 1.1, 0.26 * z], 0.02, 0.02, 'fer'), mat(0.6, 1.1, 0.26 * z)])] },
  inch: { v: 48, haut: 15, sol: 0,
    i: 'Banc à 30°. Cale les haltères sur les cuisses avant de t’allonger, omoplates serrées, pieds bien posés.',
    a: 'Haltères de chaque côté du haut des pecs, avant-bras verticaux.', b: 'Haltères au-dessus des clavicules, bras presque tendus.', s: 'Le haut des pecs, juste sous les clavicules.',
    p: [{ b: [0.12, 0.55], l: -58, n: 6, a: { h: [-0.13, 0.94, 0.36], e: [0.4, -1, 0.7] }, j: { f: [0.58, 0.08, 0.22], k: [0.4, 1, 0.2] } }, { b: [0.12, 0.55], l: -58, n: 6, a: { h: [-0.23, 1.38, 0.13], e: [0.5, -0.5, 0.9] }, j: { f: [0.58, 0.08, 0.22], k: [0.4, 1, 0.2] } }],
    eq: J => [assise(0.2, 0.42, 0.34), dossier(J, 0.78, 0.17, 0.38), deux(k => halt(J[k].M))] },
  incm: { v: 42,
    i: 'Règle le siège : poignées à hauteur du haut des pecs. Dos plaqué, poitrine sortie.',
    a: 'Poignées près du haut des pecs, coudes sous les poignets. Marque un court arrêt.', b: 'Bras presque tendus, vers le haut et l’avant, épaules basses.', s: 'Le haut des pecs qui pousse, pas les trapèzes.',
    p: [{ b: [0, 0.6], l: -28, n: 12, a: { h: [-0.04, 1.06, 0.34], e: [0, -1, 0.7] }, j: ASSIS }, { b: [0, 0.6], l: -28, n: 12, a: { h: [0.14, 1.46, 0.16], e: [0.2, -0.8, 0.8] }, j: ASSIS }],
    eq: J => [assise(0.07, 0.46), dossier(J, 0.76, 0.17, 0.36), levier(J, -0.5, 1.15, 0.46), bati(-0.5, 1.15, 0.46)] },
  incs: { v: 48, haut: 15,
    i: 'Banc à 30° sous la barre guidée, réglé pour qu’elle arrive juste sous les clavicules. Sécurités en place.',
    a: 'Barre qui effleure le haut des pecs, avant-bras verticaux.', b: 'Bras tendus sans claquer, omoplates serrées.', s: 'Le haut des pecs, sans avoir à stabiliser la barre.',
    p: [{ b: [0.12, 0.55], l: -58, n: 6, a: { h: [-0.17, 0.96, 0.31], e: [0.4, -1, 0.6] }, j: { f: [0.58, 0.08, 0.22], k: [0.4, 1, 0.2] } }, { b: [0.12, 0.55], l: -58, n: 6, a: { h: [-0.17, 1.37, 0.29], e: [0.5, -0.5, 0.9] }, j: { f: [0.58, 0.08, 0.22], k: [0.4, 1, 0.2] } }],
    eq: J => [assise(0.2, 0.42, 0.34), dossier(J, 0.78, 0.17, 0.38), barre(J.mains), [1, -1].map(z => mat(J.mains[0], 1.55, 0.56 * z))] },
  pec: { v: 62, haut: 22,
    i: 'Poignées à hauteur de la poitrine, dos contre le dossier, coudes légèrement fléchis.',
    a: 'Bras ouverts dans le plan des épaules, étirement des pecs sans tirer sur l’épaule.', b: 'Mains jointes devant la poitrine, tiens une seconde.', s: 'Les pecs qui se rapprochent au milieu. Les bras ne font que suivre.',
    p: [{ b: [0, 0.62], l: -5, a: { u: [86, -4], f: [66, -2] }, j: ASSIS }, { b: [0, 0.62], l: -5, a: { u: [12, -4], f: [-36, -2] }, j: ASSIS }],
    eq: J => [assise(0.06, 0.48), dossier(J, 0.72, 0.17, 0.34), deux((k, s) => [cap(pl(J[k].M, 0, -0.09), pl(J[k].M, 0, 0.1), 0.022, 0.022, 'disq'), fil([pl(J[k].M, 0, 0.1), pl(J[k].M, 0, 0.62), [-0.1, pl(J[k].M, 0, 0.62)[1], 0.16 * s]], 'tige')]), bati(-0.1, J.mains[1] + 0.62, 0.16, -0.36)] },
  vis: { v: 62, haut: 14,
    i: 'Poulies réglées un peu au-dessus des épaules. Un pied devant, buste légèrement penché, coudes souples.',
    a: 'Bras ouverts, mains à hauteur d’épaule, pecs étirés.', b: 'Mains qui se rejoignent devant le bas de la poitrine, pecs serrés.', s: 'Une tension continue sur les pecs, surtout quand les mains se touchent.',
    p: [{ b: [-0.02, 0.9], l: 12, n: -6, a: { u: [84, 4], f: [62, 6] }, ...FENTE }, { b: [-0.02, 0.9], l: 12, n: -6, a: { u: [20, -38], f: [-32, -32] }, ...FENTE }],
    eq: J => deux((k, s) => [cable([-0.12, 1.72, 0.92 * s], J[k].M), mat(-0.12, 1.78, 0.98 * s)]) },

  /* ---------- Épaules ---------- */
  epm: { v: 50,
    i: 'Siège réglé pour avoir les poignées à hauteur des oreilles. Dos plaqué, abdos serrés, pieds à plat.',
    a: 'Poignées à côté des oreilles, coudes sous les poignets.', b: 'Bras presque tendus au-dessus de la tête, trapèzes relâchés.', s: 'L’avant et le côté des épaules.',
    p: [{ b: [0, 0.62], l: -6, a: { h: [0.06, 1.25, 0.36], e: [0.2, -1, 0.5] }, j: ASSIS }, { b: [0, 0.62], l: -6, a: { h: [0.0, 1.65, 0.22], e: [0.2, -0.3, 1] }, j: ASSIS }],
    eq: J => [assise(0.06, 0.48), dossier(J, 0.78, 0.17, 0.36), levier(J, -0.42, 1.2, 0.46), bati(-0.42, 1.2, 0.46)] },
  mils: { v: 50,
    i: 'Banc presque droit sous la barre guidée, réglé pour qu’elle descende juste devant ton visage. Mains un peu plus larges que les épaules, dos plaqué, sécurités en place.',
    a: 'Barre à hauteur du menton, avant-bras verticaux, coudes sous la barre.', b: 'Bras presque tendus, barre juste devant le front, trapèzes relâchés.', s: 'L’avant et le côté des épaules. La barre est guidée : concentre-toi sur la poussée.',
    p: [{ b: [0, 0.62], l: -12, n: 6, a: { h: [0.06, 1.24, 0.31], e: [0.4, -1, 0.5] }, j: ASSIS }, { b: [0, 0.62], l: -12, n: 6, a: { h: [0.06, 1.63, 0.28], e: [0.4, -0.3, 1] }, j: ASSIS }],
    eq: J => [assise(0.06, 0.48), dossier(J, 0.74, 0.17, 0.35), barre(J.mains), [1, -1].map(z => mat(J.mains[0], 1.95, 0.56 * z))] },
  eph: { v: 52,
    i: 'Dossier presque droit. Amène les haltères aux épaules en t’aidant des genoux, gaine les abdos.',
    a: 'Haltères à hauteur des oreilles, coudes un peu devant le buste.', b: 'Haltères au-dessus de la tête, proches l’un de l’autre.', s: 'Les épaules. Si le bas du dos creuse, c’est trop lourd.',
    p: [{ b: [0, 0.62], l: -9, n: 4, a: { h: [0.0, 1.27, 0.38], e: [0.3, -1, 0.5] }, j: ASSIS }, { b: [0, 0.62], l: -9, n: 4, a: { h: [-0.06, 1.66, 0.14], e: [0.3, -0.2, 1] }, j: ASSIS }],
    eq: J => [assise(0.06, 0.48), dossier(J, 0.74, 0.17, 0.35), deux(k => halt(J[k].M))] },
  mil: { v: 48,
    i: 'Barre sur le haut des pecs, mains juste à l’extérieur des épaules. Pieds largeur de hanches, fessiers et abdos serrés.',
    a: 'Barre aux clavicules, coudes un peu devant la barre.', b: 'Bras tendus, barre au-dessus du milieu du pied, tête passée sous les bras.', s: 'Les épaules qui poussent et le ventre qui tient.',
    p: [{ b: [0, 0.925], l: -3, a: { h: [0.11, 1.44, 0.26], e: [0.5, -1, 0.25] }, j: POSE }, { b: [0, 0.925], l: 2, a: { h: [0.02, 1.96, 0.25], e: [0.3, -0.2, 1] }, j: POSE }],
    eq: J => barre(J.mains) },
  lat: { v: 68, haut: 9,
    i: 'Debout, un haltère dans chaque main le long des cuisses, buste à peine penché, genoux souples.',
    a: 'Bras le long du corps, garde un peu de tension.', b: 'Bras à l’horizontale, coudes légèrement fléchis, mains pas plus hautes que les coudes.', s: 'Le côté de l’épaule. Si ça brûle dans le cou, tu hausses les épaules.',
    p: [{ b: [-0.02, 0.925], l: 5, a: { u: [70, -80], f: [45, -77] }, j: POSE }, { b: [-0.02, 0.925], l: 5, a: { u: [74, -3], f: [56, -5] }, j: POSE }],
    eq: (J, u) => deux((k, s) => halt(J[k].M, [Math.cos((70 - 40 * u) * Math.PI / 180) * 0.35 + 0.65, 0, -0.3 * u * s].map((x, i, a) => x / Math.hypot(...a)))) },
  latp: { v: 66, haut: 10,
    i: 'Poulie tout en bas, côté opposé à la main qui travaille. L’autre main se tient à la machine ou sur la hanche.',
    a: 'Main devant la cuisse opposée, épaule étirée, câble déjà tendu.', b: 'Bras à l’horizontale, le coude mène, épaule basse.', s: 'Le côté de l’épaule, dès le premier centimètre.',
    p: [{ b: [0, 0.925], l: 3, ad: { u: [30, -80], f: [-50, -72] }, ag: main2, j: POSE }, { b: [0, 0.925], l: 3, ad: { u: [74, -3], f: [56, -4] }, ag: main2, j: POSE }],
    eq: J => [cable([0.14, 0.14, -0.72], J.d.M), mat(0.14, 1.3, -0.8)] },
  latm: { v: 58, haut: 12,
    i: 'Assis, axes de la machine en face des épaules, coudes contre les coussins, avant-bras vers l’avant.',
    a: 'Coudes près du corps, coussins au contact.', b: 'Coudes à hauteur d’épaule, poignets relâchés.', s: 'Le côté de l’épaule seul : tes mains ne servent à rien ici.',
    p: [{ b: [0, 0.62], l: 0, a: { u: [84, -68], f: [6, -6] }, j: ASSIS }, { b: [0, 0.62], l: 0, a: { u: [84, 0], f: [6, 0] }, j: ASSIS }],
    eq: J => [assise(0.06, 0.48), dossier(J, 0.7, 0.17, 0.33), deux((k, s) => { const A = J[k]; const ax = [0, 1, 2].map(i => A.E[i] - A.S[i]), n = [0, -ax[2] * s, ax[1] * s].map(x => x / 0.29), c = [0, 1, 2].map(i => A.E[i] - ax[i] * 0.16 - n[i] * 0.09); return [cap(pl(c, -0.03), pl(c, 0.17), 0.045, 0.045, 'mou'), fil([pl(c, -0.03), [-0.2, c[1], c[2]], [-0.2, A.S[1], A.S[2]]], 'tige')]; })] },
  ois: { v: -52, haut: 20,
    i: 'Face au dossier, poitrine collée, poignées à hauteur d’épaule, pouces vers le haut ou paumes vers le bas.',
    a: 'Bras devant toi, épaules relâchées vers l’avant.', b: 'Bras ouverts en croix, coudes souples, mains loin vers les murs.', s: 'L’arrière des épaules. Si c’est le milieu du dos, tu serres trop les omoplates.',
    p: [{ b: [-0.05, 0.62], l: 4, a: { u: [8, -3], f: [-10, -2] }, s: [0.03, 0], j: { f: [0.25, 0.08, 0.27], k: [1, 0.6, 0.6] } }, { b: [-0.05, 0.62], l: 4, a: { u: [88, -2], f: [70, -2] }, j: { f: [0.25, 0.08, 0.27], k: [1, 0.6, 0.6] } }],
    eq: J => [assise(-0.05, 0.48, 0.34), boite([0.17, 1.0, 0], [0.42, 0.06, 0.24], 86, 'mou'), deux((k, s) => [cap(pl(J[k].M, 0, -0.06), pl(J[k].M, 0, 0.09), 0.022, 0.022, 'disq'), fil([pl(J[k].M, 0, 0.09), pl(J[k].M, 0, 0.55), [0.22, J[k].M[1] + 0.55, 0.14 * s]], 'tige')]), bati(0.22, J.mains[1] + 0.55, 0.14)] },
  face: { v: -38, haut: 15,
    i: 'Poulie à hauteur du front, pouces vers toi sur la corde. Recule jusqu’à tendre le câble, un pied derrière.',
    a: 'Bras tendus devant toi, épaules qui partent un peu vers l’avant.', b: 'Corde de chaque côté du visage, mains plus hautes que les coudes.', s: 'L’arrière des épaules et entre les omoplates. Précieux pour ton bras de smash.',
    p: [{ b: [-0.02, 0.89], l: -3, s: [0.04, 0], a: { h: [0.5, 1.52, 0.06], e: [0, -1, 0.6] }, ...FENTE }, { b: [-0.02, 0.89], l: -5, s: [-0.02, 0], a: { h: [0.12, 1.6, 0.25], e: [-0.6, -0.25, 1] }, ...FENTE }],
    eq: J => [corde([1.05, 1.66, 0], J), mat(1.12, 1.85)] },
  rotex: { v: 66, haut: 20,
    i: 'Poulie à hauteur du coude, côté opposé au bras qui travaille. Coude collé au corps, plié à 90°, une serviette pliée dessous.',
    a: 'Avant-bras contre le ventre, coude toujours collé.', b: 'Avant-bras ouvert vers l’extérieur, sans tourner le buste.', s: 'Un travail léger, profond, derrière l’épaule. Jamais une douleur.',
    p: [{ b: [0, 0.925], l: 0, ad: { u: [60, -88], f: [-62, 0] }, ag: main2, j: POSE }, { b: [0, 0.925], l: 0, ad: { u: [60, -88], f: [52, 0] }, ag: main2, j: POSE }],
    eq: J => [cable([0.22, 1.1, -0.8], J.d.M), mat(0.22, 1.4, -0.88), cap(J.d.M, J.d.M, 0.03, 0.03, 'fer')] },

  /* ---------- Triceps ---------- */
  trih: { v: 24,
    i: 'Dos à la poulie, un pied devant, buste penché. Coudes près de la tête, qui pointent vers l’avant.',
    a: 'Mains derrière la tête, avant-bras pliés, triceps bien étirés.', b: 'Bras tendus dans le prolongement du buste, coudes immobiles.', s: 'L’arrière du bras, surtout étiré derrière la tête : c’est la partie qui donne du volume.',
    p: [{ b: [-0.02, 0.89], l: 24, n: -6, a: { u: [-9, 58], f: [-4, 188] }, ...FENTE }, { b: [-0.02, 0.89], l: 24, n: -6, a: { u: [-9, 54], f: [-7, 64] }, ...FENTE }],
    eq: J => [corde([-0.95, 1.62, 0], J), mat(-1.02, 1.8)] },
  trip: { v: -24,
    i: 'Face à la poulie haute, buste légèrement penché, épaules basses, coudes collés aux côtes.',
    a: 'Avant-bras à l’horizontale, coudes toujours au même endroit.', b: 'Bras tendus, corde écartée en bas, serre une seconde.', s: 'L’arrière du bras qui durcit en bas.',
    p: [{ b: [-0.06, 0.915], l: 10, n: -4, a: { u: [0, -92], f: [-14, 22] }, j: POSE }, { b: [-0.06, 0.915], l: 10, n: -4, a: { u: [0, -92], f: [6, -78] }, j: POSE }],
    eq: J => [corde([0.42, 1.98, 0], J), mat(0.55, 2.05)] },
  front: { v: 34, haut: 14, sol: -0.15,
    i: 'Allongé, barre EZ au-dessus du front, bras légèrement inclinés vers l’arrière, pieds au sol.',
    a: 'Barre derrière le sommet du crâne, coudes serrés.', b: 'Bras tendus, toujours inclinés vers l’arrière.', s: 'Les triceps étirés puis contractés. Rien dans les épaules.',
    p: [{ b: [0.2, 0.56], l: -88, n: 2, a: { u: [0, 112], f: [-3, 212] }, j: { f: [0.6, 0.08, 0.2], k: [0.3, 1, 0.2] } }, { b: [0.2, 0.56], l: -88, n: 2, a: { u: [0, 108], f: [-3, 117] }, j: { f: [0.6, 0.08, 0.2], k: [0.3, 1, 0.2] } }],
    eq: J => [banc(-0.16), barre(J.mains, { l: 0.5, r: 0.11 })] },

  /* ---------- Dos ---------- */
  tir: { v: -40, haut: 9,
    i: 'Cuisses bloquées sous les coussins, mains plus larges que les épaules, poitrine sortie.',
    a: 'Bras presque tendus, épaules qui montent un peu, dos étiré.', b: 'Barre en haut de la poitrine, coudes vers les poches arrière, omoplates basses.', s: 'Les côtés du dos, sous les aisselles. Imagine que tes mains sont des crochets.',
    p: [{ b: [0, 0.62], l: -4, s: [0, 0.035], a: { h: [0.1, 1.62, 0.37], e: [0.1, -1, 0.9] }, j: { f: [0.36, 0.08, 0.17], k: [1, 0.6, 0.1] } }, { b: [0, 0.62], l: -12, n: -4, a: { h: [0.1, 1.2, 0.37], e: [-0.5, -1, 0.3] }, j: { f: [0.36, 0.08, 0.17], k: [1, 0.6, 0.1] } }],
    eq: J => [assise(0, 0.48, 0.36), rouleau([0.27, 0.8, 0], 0.055, 0.2), mat(0.46, 2.1), cable([0.12, 2.08, 0], J.mains), cap(pl(J.mains, 0, 0, -0.38), pl(J.mains, 0, 0, 0.38), 0.014, 0.014, 'fer'), [1, -1].map(z => cap(pl(J.mains, 0, 0, 0.38 * z), pl(J.mains, 0.01, -0.07, 0.5 * z), 0.014, 0.014, 'fer'))] },
  trac: { v: -40, haut: 7,
    i: 'Suspends-toi, mains plus larges que les épaules. Chevilles croisées derrière, corps gainé, lest à la ceinture.',
    a: 'Bras tendus, épaules actives : ne te laisse pas pendre mou.', b: 'Menton au-dessus de la barre, poitrine vers elle, coudes vers le bas.', s: 'Les côtés du dos qui te hissent, puis qui freinent la descente.',
    p: [{ b: [-0.03, 1.02], l: 3, s: [0, 0.02], a: { h: [0, 2.05, 0.33], e: [0.1, -1, 0.9] }, j: { u: [3, -86], f: [0, -150], p: -30 } }, { b: [0, 1.44], l: -12, n: -6, a: { h: [0, 2.05, 0.33], e: [-0.4, -1, 0.4] }, j: { u: [3, -84], f: [0, -150], p: -30 } }],
    eq: J => [lest(J), cap([0, 2.05, -0.55], [0, 2.05, 0.55], 0.018, 0.018, 'fer'), [1, -1].map(z => mat(0, 2.05, 0.58 * z))] },
  traca: { v: -40, haut: 7,
    i: 'Règle l’aide, attrape la barre un peu plus large que les épaules, puis pose un genou après l’autre sur le coussin. Corps gainé, regard devant.',
    a: 'Bras tendus, épaules basses et actives, dos étiré.', b: 'Menton au-dessus des mains, poitrine vers la barre, coudes vers les côtes.', s: 'Les côtés du dos, sous les aisselles. Si tes bras brûlent en premier, pense à tirer avec les coudes.',
    p: [{ b: [-0.03, 1.02], l: 3, s: [0, 0.02], a: { h: [0, 2.05, 0.33], e: [0.1, -1, 0.9] }, j: { u: [3, -87], f: [0, -176], p: -60 } }, { b: [0, 1.44], l: -12, n: -6, a: { h: [0, 2.05, 0.33], e: [-0.4, -1, 0.4] }, j: { u: [3, -86], f: [0, -176], p: -60 } }],
    eq: J => [coussin(J, 0.66), cap([0, 2.05, -0.5], [0, 2.05, 0.5], 0.018, 0.018, 'fer'), [1, -1].map(z => fil([[0, 2.05, 0.42 * z], [0.66, 2.09, 0.05 * z]], 'tige'))] },
  tirn: { v: -32, haut: 9,
    i: 'Poignée serrée, paumes face à face. Cuisses bloquées, buste droit.',
    a: 'Bras presque tendus, épaules vers le haut, grand étirement.', b: 'Poignée en haut de la poitrine, coudes le long du corps.', s: 'Le bas et les côtés du dos, avec un peu de biceps.',
    p: [{ b: [0, 0.62], l: -4, s: [0, 0.035], a: { h: [0.13, 1.63, 0.06], e: [0.4, -1, 0.5] }, j: { f: [0.36, 0.08, 0.17], k: [1, 0.6, 0.1] } }, { b: [0, 0.62], l: -12, n: -4, a: { h: [0.13, 1.19, 0.06], e: [-0.5, -1, 0.45] }, j: { f: [0.36, 0.08, 0.17], k: [1, 0.6, 0.1] } }],
    eq: J => [assise(0, 0.48, 0.36), rouleau([0.27, 0.8, 0], 0.055, 0.2), mat(0.46, 2.1), cable([0.13, 2.08, 0], pl(J.mains, 0, 0.12)), deux(k => [cap(pl(J[k].M, -0.05), pl(J[k].M, 0.05), 0.016, 0.016, 'fer'), fil([J[k].M, pl(J.mains, 0, 0.12)], 'tige')])] },
  rowm: { v: -36, haut: 13,
    i: 'Appui réglé contre le bas de la poitrine, pieds à plat. Tu dois juste atteindre les poignées bras tendus.',
    a: 'Bras tendus, épaules qui partent vers l’avant, dos étiré, poitrine collée.', b: 'Coudes loin derrière, omoplates serrées, une seconde.', s: 'Le milieu du dos et les omoplates qui se rapprochent.',
    p: [{ b: [-0.02, 0.62], l: 6, s: [0.05, 0], a: { h: [0.53, 1.0, 0.3], e: [-0.2, -1, 0.6] }, j: { f: [0.22, 0.08, 0.27], k: [1, 0.6, 0.6] } }, { b: [-0.02, 0.62], l: 6, s: [-0.03, 0], a: { h: [0.13, 0.99, 0.36], e: [-1, -0.1, 0.7] }, j: { f: [0.22, 0.08, 0.27], k: [1, 0.6, 0.6] } }],
    eq: J => [assise(-0.02, 0.48, 0.34), boite([0.2, 0.96, 0], [0.34, 0.06, 0.22], 84, 'mou'), mat(0.28, 1.0), levier(J, 0.62, 0.12, 0.46), cap([0.62, 0.12, -0.46], [0.62, 0.12, 0.46], 0.018, 0.018, 'fer')] },
  rowh: { v: 24, haut: 15,
    i: 'Un genou et la main du même côté sur le banc, l’autre pied au sol. Dos plat comme une table, regard vers le sol.',
    a: 'Bras tendu sous l’épaule, laisse l’omoplate s’ouvrir.', b: 'Haltère contre la hanche, coude vers le plafond, buste immobile.', s: 'Le côté du dos. Tire avec le coude, pas avec la main.',
    p: [{ b: [-0.2, 0.9], l: 80, n: -14, ad: { h: [0.3, 0.42, 0.21], e: [-0.4, 0.2, 0.4] }, ag: { h: [0.32, 0.5, 0.2], e: [-0.3, 0, 1] }, jd: { f: [-0.24, 0.08, 0.28], k: [1, 0, 0.3] }, jg: { u: [0, -91], f: [0, 180], p: -82 } }, { b: [-0.2, 0.9], l: 80, n: -14, ad: { h: [0.02, 0.83, 0.23], e: [-0.45, 1, 0.1] }, ag: { h: [0.32, 0.5, 0.2], e: [-0.3, 0, 1] }, jd: { f: [-0.24, 0.08, 0.28], k: [1, 0, 0.3] }, jg: { u: [0, -91], f: [0, 180], p: -82 } }],
    eq: J => [boite([-0.12, 0.395, -0.13], [1.1, 0.07, 0.27], 0, 'mou'), [-0.5, 0.28].map(x => boite([x, 0.18, -0.13], [0.06, 0.36, 0.2], 0, 'fer')), halt(J.d.M, [1, 0, 0])] },
  rowb: { v: 32,
    i: 'Pieds largeur de hanches, genoux souples, buste penché à 45°, dos verrouillé, ventre gainé.',
    a: 'Bras tendus, barre sous les épaules, dos plat.', b: 'Barre au nombril, coudes derrière toi, omoplates serrées.', s: 'Le milieu du dos. Le bas du dos tient, il ne bouge pas.',
    p: [{ b: [-0.2, 0.84], l: 52, n: -22, a: { h: [0.15, 0.58, 0.25], e: [-0.5, 0, 0.6] }, j: POSE }, { b: [-0.2, 0.84], l: 52, n: -22, a: { h: [0.08, 0.86, 0.25], e: [-1, 0.9, 0.35] }, j: POSE }],
    eq: J => barre(J.mains) },
  tbas: { v: -28, haut: 14,
    i: 'Pieds contre les appuis, genoux souples, buste droit. Attrape la poignée en gardant le dos plat.',
    a: 'Bras tendus, épaules vers l’avant, buste à peine incliné.', b: 'Poignée au nombril, poitrine sortie, omoplates serrées une seconde.', s: 'Le milieu du dos, entre les omoplates.',
    p: [{ b: [0, 0.44], l: 12, n: -6, s: [0.04, 0], a: { h: [0.63, 0.76, 0.06], e: [-0.2, -1, 0.4] }, j: { f: [0.72, 0.34, 0.12], k: [0, 1, 0.1], p: 62 } }, { b: [0, 0.44], l: -3, s: [-0.03, 0], a: { h: [0.17, 0.68, 0.07], e: [-1, -0.2, 0.4] }, j: { f: [0.72, 0.34, 0.12], k: [0, 1, 0.1], p: 62 } }],
    eq: J => [boite([0.02, 0.3, 0], [0.6, 0.07, 0.3], 0, 'mou'), boite([0.02, 0.13, 0], [0.4, 0.26, 0.07], 0, 'fer'), boite([0.83, 0.37, 0], [0.34, 0.05, 0.46], 62, 'mou'), cable([1.2, 0.6, 0], J.mains), deux(k => cap(pl(J[k].M, 0, -0.05), pl(J[k].M, 0, 0.05), 0.016, 0.016, 'fer')), mat(1.26, 1.2)] },
  tbarre: { v: -34, haut: 15,
    i: 'Pieds contre les appuis, genoux souples, buste droit. Prends la barre longue, mains plus larges que les épaules, paumes vers le sol.',
    a: 'Bras tendus, omoplates qui s’écartent, buste à peine incliné, dos plat.', b: 'Barre contre le bas des côtes, coudes ouverts derrière toi, omoplates serrées une seconde.', s: 'Le haut et le milieu du dos, plus l’arrière des épaules : la prise large les fait travailler davantage que la prise serrée.',
    p: [{ b: [0, 0.44], l: 12, n: -6, s: [0.04, 0], a: { h: [0.55, 0.82, 0.33], e: [-0.2, -1, 0.7] }, j: { f: [0.72, 0.34, 0.12], k: [0, 1, 0.1], p: 62 } }, { b: [0, 0.44], l: -4, s: [-0.03, 0], a: { h: [0.15, 0.79, 0.34], e: [-1, 0.1, 0.55] }, j: { f: [0.72, 0.34, 0.12], k: [0, 1, 0.1], p: 62 } }],
    eq: J => [boite([0.02, 0.3, 0], [0.6, 0.07, 0.3], 0, 'mou'), boite([0.02, 0.13, 0], [0.4, 0.26, 0.07], 0, 'fer'), boite([0.83, 0.37, 0], [0.34, 0.05, 0.46], 62, 'mou'), cable([1.2, 0.6, 0], J.mains), cap(pl(J.mains, 0, 0, -0.47), pl(J.mains, 0, 0, 0.47), 0.015, 0.015, 'fer'), mat(1.26, 1.2)] },
  pullo: { v: 22,
    i: 'Face à la poulie haute, un pas en arrière, buste penché, bras presque tendus et qui le restent.',
    a: 'Mains à hauteur du front, dos étiré sous les aisselles.', b: 'Corde contre les cuisses, poitrine sortie.', s: 'Les côtés du dos, sans les biceps.',
    p: [{ b: [-0.16, 0.9], l: 30, n: -14, a: { u: [-5, 26], f: [-9, 38] }, j: POSE }, { b: [-0.12, 0.915], l: 16, n: -6, a: { u: [0, -96], f: [-2, -80] }, j: POSE }],
    eq: J => [corde([0.85, 2.0, 0], J), mat(0.95, 2.05)] },

  /* ---------- Biceps ---------- */
  curl: { v: 46,
    i: 'Debout, prise largeur d’épaules sur la partie coudée de la barre, coudes contre les côtes, abdos serrés.',
    a: 'Bras tendus, barre devant les cuisses, épaules en arrière.', b: 'Barre à hauteur des pecs, coudes restés au même endroit.', s: 'Les biceps. Si ton dos travaille, baisse la charge.',
    p: [{ b: [0, 0.925], l: 0, a: { u: [0, -88], f: [0, -72] }, j: POSE }, { b: [0, 0.925], l: 0, a: { u: [0, -82], f: [0, 58] }, j: POSE }],
    eq: J => barre(J.mains, { l: 0.48, r: 0.085 }) },
  curlh: { v: 44,
    i: 'Debout, un haltère dans chaque main, paumes vers l’avant, coudes contre les côtes, abdos serrés.',
    a: 'Bras tendus le long du corps, biceps étirés, épaules en arrière.', b: 'Haltères devant les épaules, paumes vers toi, coudes restés au même endroit.', s: 'Les biceps, du début à la fin. Si tes épaules avancent, allège.',
    p: [{ b: [0, 0.925], l: 0, a: { u: [4, -90], f: [4, -76] }, j: POSE }, { b: [0, 0.925], l: 0, a: { u: [4, -84], f: [2, 54] }, j: POSE }],
    eq: J => deux(k => halt(J[k].M)) },
  curli: { v: 40,
    i: 'Banc à 60°, dos et tête contre le dossier. Laisse les bras pendre à la verticale, derrière le buste.',
    a: 'Bras tendus vers le sol, biceps très étirés.', b: 'Haltères devant les épaules, paumes vers toi, coudes restés en arrière.', s: 'Le haut du biceps en position étirée : le moment le plus utile du mouvement.',
    p: [{ b: [0.02, 0.6], l: -32, n: 10, a: { u: [0, -94], f: [0, -80] }, j: { f: [0.48, 0.08, 0.2], k: [0.6, 1, 0.1] } }, { b: [0.02, 0.6], l: -32, n: 10, a: { u: [0, -88], f: [0, 48] }, j: { f: [0.48, 0.08, 0.2], k: [0.6, 1, 0.1] } }],
    eq: (J, u) => [assise(0.1, 0.46, 0.36), dossier(J, 0.74, 0.17, 0.36), deux((k, s) => halt(J[k].M, [1 - u, 0, u * s].map(x => x / Math.hypot(1 - u, u))))] },
  curlp: { v: 32, haut: 13,
    i: 'Siège réglé pour caler les aisselles en haut du pupitre. Bras posés de tout leur long, poitrine contre l’appui.',
    a: 'Bras presque tendus, tension gardée.', b: 'Avant-bras à la verticale, biceps serrés une seconde.', s: 'Les biceps et rien d’autre : impossible de tricher ici.',
    p: [{ b: [-0.06, 0.62], l: 14, a: { u: [0, -44], f: [0, -28] }, j: { f: [0.32, 0.08, 0.25], k: [1, 0.7, 0.4] } }, { b: [-0.06, 0.62], l: 14, a: { u: [0, -44], f: [0, 92] }, j: { f: [0.32, 0.08, 0.25], k: [1, 0.7, 0.4] } }],
    eq: J => [assise(-0.06, 0.48, 0.34), boite([0.235, 0.88, 0], [0.42, 0.07, 0.54], -44, 'mou'), mat(0.3, 0.78), cap(pl(J.mains, 0, 0, -0.26), pl(J.mains, 0, 0, 0.26), 0.016, 0.016, 'fer'), [1, -1].map(z => fil([pl(J.mains, 0, 0, 0.26 * z), pl(J.mains, 0, 0, 0.34 * z), [J.d.E[0], J.d.E[1], 0.34 * z]], 'tige'))] },
  mart: { v: 42,
    i: 'Debout, haltères le long du corps, paumes face à face, épaules basses.',
    a: 'Bras tendus le long du corps.', b: 'Haltères devant les épaules, pouces vers le haut, coudes fixes.', s: 'Le côté du bras et l’avant-bras : ça épaissit le bras.',
    p: [{ b: [0, 0.925], l: 0, a: { u: [0, -90], f: [0, -76] }, j: POSE }, { b: [0, 0.925], l: 0, a: { u: [0, -84], f: [0, 52] }, j: POSE }],
    eq: J => deux(k => { const v = [J[k].M[0] - J[k].E[0], J[k].M[1] - J[k].E[1]], n = Math.hypot(...v); return halt(J[k].M, [-v[1] / n, v[0] / n, 0]); }) },

  /* ---------- Jambes ---------- */
  sq: { v: 34,
    i: 'Barre sur le haut du dos, pas sur la nuque. Pieds largeur d’épaules, pointes un peu ouvertes. Inspire et gaine avant de descendre.',
    a: 'Cuisses au moins parallèles, dos plat, genoux dans l’axe des pieds, talons au sol.', b: 'Debout, hanches et genoux tendus, fessiers serrés.', s: 'Les cuisses et les fessiers, le poids réparti sur tout le pied.',
    p: [{ b: [-0.25, 0.5], l: 36, n: -18, a: { ht: [-0.1, -0.01, 0.34], e: [-0.4, -1, 0] }, j: { f: [0, 0.08, 0.17], k: [1, 0.35, 0.45] } }, { b: [-0.01, 0.925], l: 5, n: -2, a: { ht: [-0.1, -0.01, 0.34], e: [-0.4, -1, 0] }, j: { f: [0, 0.08, 0.17], k: [1, 0, 0.3] } }],
    eq: J => barre(J.mains, { r: 0.2 }) },
  hack: { v: 30,
    i: 'Dos et bassin plaqués contre le chariot, épaules sous les coussins, pieds au milieu de la plateforme.',
    a: 'Descente profonde, bas du dos collé, genoux dans l’axe des pieds.', b: 'Jambes presque tendues, genoux déverrouillés.', s: 'Les cuisses, surtout en bas.',
    p: [{ b: [0.15, 0.6], l: -38, n: 12, a: { ht: [0.14, 0.04, 0.23], e: [0.3, -1, 0.5] }, j: { f: [0.46, 0.27, 0.15], k: [0.8, 0.7, 0.35], p: 24 } }, { b: [-0.06, 0.875], l: -38, n: 12, a: { ht: [0.14, 0.04, 0.23], e: [0.3, -1, 0.5] }, j: { f: [0.46, 0.27, 0.15], k: [0.8, 0.7, 0.25], p: 24 } }],
    eq: J => [dossier(J, 0.84, 0.17, 0.32), boite([0.53, 0.155, 0], [0.5, 0.06, 0.62], 24, 'mou'), [1, -1].map(z => fil([[0.3, 0.16, 0.3 * z], [-0.62, 1.34, 0.3 * z]], 'tige')), deux(k => cap(pl(J[k].S, -0.05, 0.09), pl(J[k].S, 0.07, 0.1), 0.04, 0.04, 'mou'))] },
  presse: { v: 24, haut: 13, sol: 0,
    i: 'Bassin au fond du siège, pieds largeur d’épaules au milieu du plateau, mains sur les poignées.',
    a: 'Genoux vers la poitrine, bas du dos toujours collé au siège.', b: 'Jambes presque tendues, sans verrouiller les genoux.', s: 'Les cuisses et les fessiers. Si le bassin décolle, tu descends trop.',
    p: [{ b: [0, 0.34], l: -52, n: 14, a: { h: [0.02, 0.3, 0.3], e: [-0.6, 0.3, 0.8] }, j: { f: [0.36, 0.71, 0.14], k: [-0.6, 1, 0.4], p: 133 } }, { b: [0, 0.34], l: -52, n: 14, a: { h: [0.02, 0.3, 0.3], e: [-0.6, 0.3, 0.8] }, j: { f: [0.59, 0.92, 0.14], k: [-0.6, 1, 0.2], p: 133 } }],
    eq: J => [dossier(J, 0.8, 0.17, 0.3), boite([0.06, 0.2, 0], [0.34, 0.06, 0.3], 12, 'mou'), boite([J.pieds[0] + 0.03, J.pieds[1] + 0.115, 0], [0.48, 0.05, 0.58], 133, 'disq'), [1, -1].map(z => fil([[0.18, 0.08, 0.31 * z], [1.0, 0.95, 0.31 * z]], 'tige'))] },
  rdl: { v: -26,
    i: 'Debout, barre contre les cuisses, mains juste à l’extérieur des jambes, genoux déverrouillés, omoplates serrées.',
    a: 'Fesses loin derrière, dos plat, barre contre les tibias, ischios tendus.', b: 'Debout, hanches vers l’avant, fessiers serrés, sans te cambrer.', s: 'L’arrière des cuisses qui s’étire, puis les fessiers qui te redressent.',
    p: [{ b: [-0.25, 0.84], l: 70, n: -22, a: { h: [0.13, 0.47, 0.24], e: [-0.6, 0, 0.6] }, j: POSE }, { b: [-0.01, 0.925], l: 2, a: { h: [0.1, 0.83, 0.24], e: [-0.8, 0, 0.6] }, j: POSE }],
    eq: J => barre(J.mains) },
  rdlh: { v: -28,
    i: 'Debout, un haltère devant chaque cuisse, genoux déverrouillés, omoplates serrées.',
    a: 'Fesses loin derrière, dos plat, haltères près des tibias.', b: 'Debout, hanches vers l’avant, fessiers serrés.', s: 'L’arrière des cuisses qui s’étire, puis les fessiers.',
    p: [{ b: [-0.25, 0.84], l: 70, n: -22, a: { h: [0.13, 0.47, 0.17], e: [-0.6, 0, 0.6] }, j: POSE }, { b: [-0.01, 0.925], l: 2, a: { h: [0.11, 0.83, 0.2], e: [-0.8, 0, 0.6] }, j: POSE }],
    eq: J => deux(k => halt(J[k].M)) },
  hip: { v: 24, haut: 13, sol: 0,
    i: 'Bas des omoplates sur l’appui, barre protégée au pli des hanches, pieds à plat largeur de hanches.',
    a: 'Fesses basses, dos droit, regard devant toi.', b: 'Épaules, hanches et genoux alignés, tibias verticaux, côtes basses.', s: 'Les fessiers. Si tu sens les cuisses, recule un peu les pieds.',
    p: [{ b: [-0.07, 0.3], l: -52, n: 26, a: { h: [0.06, 0.42, 0.28], e: [-0.6, -0.4, 0.7] }, j: { f: [0.44, 0.08, 0.15], k: [0, 1, 0.2] } }, { b: [0.02, 0.5], l: -86, n: 40, a: { h: [0.03, 0.645, 0.28], e: [-0.6, -0.4, 0.7] }, j: { f: [0.44, 0.08, 0.15], k: [0, 1, 0.2] } }],
    eq: J => [boite([-0.56, 0.2, 0], [0.34, 0.4, 0.9], 0, 'mou'), barre([J.mains[0], J.mains[1], 0], { r: 0.17 })] },
  lext: { v: 28,
    i: 'Dos contre le dossier, genoux au bord du siège en face de l’axe de la machine, boudin juste au-dessus des chevilles.',
    a: 'Jambes pliées sous le siège, cuisses étirées.', b: 'Jambes tendues, pointes vers toi, tiens une seconde.', s: 'Le devant des cuisses, juste au-dessus du genou.',
    p: [{ b: [0, 0.64], l: -12, n: 8, a: { h: [0.03, 0.55, 0.24], e: [-1, 0, 0.3] }, j: { u: [3, -2], f: [0, -108], p: 6 } }, { b: [0, 0.64], l: -12, n: 8, a: { h: [0.03, 0.55, 0.24], e: [-1, 0, 0.3] }, j: { u: [3, 0], f: [0, -6], p: 6 } }],
    eq: J => { const r = suivant(mix(J.d.K, J.d.c, 0.92), J.d.dv, 0.075); r[2] = 0; return [assise(0.14, 0.51, 0.52), dossier(J, 0.68, 0.17, 0.34), rouleau(r), fil([[J.d.K[0], J.d.K[1], 0.25], [r[0], r[1], 0.25], [r[0], r[1], 0.12]], 'tige')]; } },
  bulg: { v: 30,
    i: 'Cou-de-pied arrière posé sur le banc, grand pas devant. Un haltère dans chaque main, buste légèrement penché.',
    a: 'Cuisse avant parallèle au sol, genou arrière près du sol, talon avant posé.', b: 'Jambe avant presque tendue, bassin de face.', s: 'La cuisse et le fessier de la jambe avant. L’arrière ne sert qu’à l’équilibre.',
    p: [{ b: [-0.02, 0.5], l: 20, n: -8, a: { h: [0.17, 0.42, 0.25], e: [-1, 0, 0.3] }, jd: { f: [0.3, 0.08, 0.1], k: [1, 0.5, 0.15] }, jg: { f: [-0.56, 0.5, 0.1], k: [0.5, -1, 0], p: 192 } }, { b: [0.06, 0.84], l: 12, n: -6, a: { h: [0.18, 0.74, 0.25], e: [-1, 0, 0.3] }, jd: { f: [0.3, 0.08, 0.1], k: [1, 0.3, 0.15] }, jg: { f: [-0.56, 0.5, 0.1], k: [0.5, -1, 0], p: 192 } }],
    eq: J => [boite([-0.68, 0.4, 0], [0.34, 0.07, 0.8], 0, 'mou'), [1, -1].map(z => boite([-0.68, 0.18, 0.3 * z], [0.2, 0.36, 0.06], 0, 'fer')), deux(k => halt(J[k].M, [1, 0, 0]))] },
  lcurl: { v: 26,
    i: 'Genoux en face de l’axe, coussin serré sur les cuisses, boudin derrière les chevilles. Penche-toi un peu vers l’avant.',
    a: 'Jambes presque tendues, arrière des cuisses étiré.', b: 'Talons loin sous le siège, tiens une seconde.', s: 'L’arrière des cuisses, des fesses jusqu’aux genoux.',
    p: [{ b: [0, 0.66], l: 8, n: -4, a: { h: [0.33, 0.92, 0.13], e: [-0.6, -0.5, 0.8] }, j: { u: [3, -2], f: [0, -12], p: -4 } }, { b: [0, 0.66], l: 8, n: -4, a: { h: [0.33, 0.92, 0.13], e: [-0.6, -0.5, 0.8] }, j: { u: [3, -2], f: [0, -122], p: -4 } }],
    eq: J => { const r = suivant(mix(J.d.K, J.d.c, 0.92), J.d.dv, -0.075); r[2] = 0; return [assise(0.1, 0.53, 0.44), boite([-0.17, 0.98, 0], [0.6, 0.06, 0.28], 90, 'mou'), rouleau([0.34, 0.81, 0], 0.045, 0.2), fil([[0.34, 0.81, 0.2], [0.34, 0.92, 0.17], [0.34, 0.92, 0.1]], 'tige'), rouleau(r), fil([[J.d.K[0], J.d.K[1], 0.25], [r[0], r[1], 0.25], [r[0], r[1], 0.12]], 'tige')]; } },
  lcurla: { v: 28, haut: 15, sol: 0,
    i: 'À plat ventre, genoux juste au bord du banc, boudin au-dessus des talons, mains sur les poignées.',
    a: 'Jambes presque tendues, bassin collé au banc.', b: 'Talons près des fessiers, hanches qui ne décollent pas.', s: 'L’arrière des cuisses. Si le bas du dos creuse, allège.',
    p: [{ b: [-0.02, 0.63], l: 90, n: -14, a: { h: [0.62, 0.42, 0.2], e: [0, -0.3, 1] }, j: { u: [3, 181], f: [0, 174], p: -12 } }, { b: [-0.02, 0.63], l: 90, n: -14, a: { h: [0.62, 0.42, 0.2], e: [0, -0.3, 1] }, j: { u: [3, 181], f: [0, 66], p: -12 } }],
    eq: J => { const r = suivant(mix(J.d.K, J.d.c, 0.92), J.d.dv, -0.075); r[2] = 0; return [boite([0.13, 0.475, 0], [1.1, 0.07, 0.32], 0, 'mou'), [-0.3, 0.55].map(x => boite([x, 0.22, 0], [0.07, 0.44, 0.2], 0, 'fer')), rouleau(r), fil([[J.d.K[0], J.d.K[1], 0.25], [r[0], r[1], 0.25], [r[0], r[1], 0.12]], 'tige')]; } },
  mol: { v: -30,
    i: 'Avant du pied sur la marche, talons dans le vide, coussins sur les épaules, corps droit.',
    a: 'Talons sous la marche, mollets étirés, tiens une seconde.', b: 'Le plus haut possible sur la pointe, tiens une seconde.', s: 'Les mollets. Amplitude complète plutôt que charge lourde.',
    p: [{ b: [-0.02, 1.015], l: 1, a: { ht: [0.2, 0.06, 0.23], e: [0.2, -1, 0.4] }, j: { o: [0.1, 0.165, 0.11], p: 20, k: [1, 0, 0.1] } }, { b: [0.04, 1.145], l: 1, a: { ht: [0.2, 0.06, 0.23], e: [0.2, -1, 0.4] }, j: { o: [0.1, 0.165, 0.11], p: -42, k: [1, 0, 0.1] } }],
    eq: J => [boite([0.17, 0.07, 0], [0.24, 0.14, 0.5], 0, 'mou'), deux(k => [cap(pl(J[k].S, -0.05, 0.095), pl(J[k].S, 0.12, 0.095), 0.04, 0.04, 'mou'), fil([pl(J[k].S, 0.12, 0.095), [0.42, J[k].S[1] + 0.095, J[k].S[2]]], 'tige')]), mat(0.45, 1.7)] },
  molp: { v: 24, haut: 13, sol: 0,
    i: 'Assis au fond, jambes presque tendues, avant des pieds sur le bord bas du plateau, talons dans le vide.',
    a: 'Pointes vers toi, mollets bien étirés.', b: 'Pousse sur les orteils jusqu’au bout, genoux immobiles.', s: 'Les mollets seuls. Les cuisses ne bougent pas.',
    p: [{ b: [0, 0.34], l: -52, n: 14, a: { h: [0.02, 0.3, 0.3], e: [-0.6, 0.3, 0.8] }, j: { f: [0.59, 0.92, 0.12], k: [-0.6, 1, 0.2], p: 152 } }, { b: [0, 0.34], l: -52, n: 14, a: { h: [0.02, 0.3, 0.3], e: [-0.6, 0.3, 0.8] }, j: { f: [0.59, 0.92, 0.12], k: [-0.6, 1, 0.2], p: 98 } }],
    eq: J => { const o = mix(J.d.orteil, J.g.orteil, 0.5); return [dossier(J, 0.8, 0.17, 0.3), boite([0.06, 0.2, 0], [0.34, 0.06, 0.3], 12, 'mou'), boite([o[0] - 0.1, o[1] + 0.155, 0], [0.4, 0.05, 0.58], 133, 'disq'), [1, -1].map(z => fil([[0.18, 0.08, 0.31 * z], [1.0, 0.95, 0.31 * z]], 'tige'))]; } },

  /* ---------- Abdos ---------- */
  crunch: { v: 24, sol: 0.1,
    i: 'À genoux face à la poulie, corde tenue de chaque côté de la tête, hanches fixes au-dessus des genoux.',
    a: 'Dos long, ventre étiré, mains près de la tête.', b: 'Dos enroulé, coudes vers les cuisses, tout l’air soufflé.', s: 'Le ventre qui se raccourcit. Ce n’est pas un salut : c’est le dos qui s’enroule.',
    p: [{ b: [-0.1, 0.48], l: 8, c: 2, n: -2, a: { ht: [0.15, 0.17, 0.1], e: [1, -1, 0.3] }, j: { u: [3, -76], f: [0, -179], p: -82 } }, { b: [-0.12, 0.475], l: 38, c: 52, n: 18, a: { ht: [0.15, 0.17, 0.1], e: [1, -0.4, 0.3] }, j: { u: [3, -78], f: [0, -179], p: -82 } }],
    eq: J => [corde([0.62, 1.85, 0], J), mat(0.74, 1.95)] },
  crunchm: { v: 28,
    i: 'Assis au fond, pieds calés, poignées tenues de chaque côté de la tête.',
    a: 'Dos contre le dossier, ventre étiré.', b: 'Côtes vers le bassin, dos enroulé, une seconde.', s: 'Le ventre. Les bras et les jambes accompagnent, sans tirer.',
    p: [{ b: [0, 0.62], l: -8, c: 0, a: { ht: [0.14, 0.16, 0.2], e: [0.7, -1, 0.4] }, j: { f: [0.42, 0.12, 0.13], k: [0.6, 1, 0.1] } }, { b: [0, 0.62], l: 12, c: 42, n: 12, a: { ht: [0.14, 0.16, 0.2], e: [0.7, -0.8, 0.4] }, j: { f: [0.42, 0.12, 0.13], k: [0.6, 1, 0.1] } }],
    eq: J => [assise(0.06, 0.48), boite([-0.22, 0.86, 0], [0.5, 0.06, 0.28], 96, 'mou'), rouleau([0.47, 0.22, 0], 0.04, 0.2), deux((k, s) => [cap(pl(J[k].M, 0, -0.05), pl(J[k].M, 0, 0.05), 0.02, 0.02, 'disq'), fil([J[k].M, [J[k].M[0], J[k].M[1], 0.36 * s], [-0.05, 0.8, 0.36 * s]], 'tige')])] },

  /* ---------- Sauts ---------- */
  pogo: { v: 30, noms: ['Appui', 'Envol'], t: [[0.24, 0.05], [0.24, 0.02]],
    i: 'Debout, corps droit et gainé, coudes pliés. Regarde loin devant.',
    a: 'Sur l’avant du pied, genoux presque tendus, cheville dure comme un ressort.', b: 'Corps droit en l’air, pointes déjà relevées pour le prochain rebond.', s: 'Les mollets et le tendon d’Achille qui renvoient. Jamais un écrasement.',
    p: [{ b: [0, 0.965], l: 2, a: { u: [10, -98], f: [0, -8] }, j: { o: [0.1, 0.02, 0.09], p: -22, k: [1, 0, 0.1] } }, { b: [0, 1.11], l: 1, a: { u: [10, -84], f: [0, 12] }, j: { f: [0.0, 0.26, 0.09], k: [1, 0, 0.1], p: -12 } }] },
  corde: { v: 40, noms: ['Appui', 'Envol'], t: [[0.26, 0.02], [0.26, 0.02]],
    i: 'Coudes près du corps, ce sont les poignets qui tournent. Corde réglée : poignées sous les aisselles quand tu marches dessus.',
    a: 'Appui bref sur l’avant du pied, la corde passe au-dessus de la tête.', b: 'Deux ou trois centimètres suffisent, la corde passe sous les pieds.', s: 'Les mollets, dans un rythme vif et régulier.',
    p: [{ b: [0, 0.965], l: 2, a: { u: [40, -98], f: [52, -28] }, j: { o: [0.1, 0.02, 0.07], p: -20, k: [1, 0, 0.1] } }, { b: [0, 1.08], l: 2, a: { u: [40, -96], f: [52, -32] }, j: { f: [0.0, 0.25, 0.07], k: [1, 0, 0.1], p: -28 } }],
    eq: (J, u, q) => { const w = (90 - 360 * q) * Math.PI / 180, c = J.mains, R = c[1] - 0.06, pts = []; for (let i = 0; i <= 16; i++) { const k = i / 16, r = Math.sin(k * Math.PI) ** 0.7, m = mix(J.d.M, J.g.M, k); pts.push([m[0] + Math.cos(w) * R * r, m[1] + Math.sin(w) * R * r, m[2] * (1 + 0.5 * r)]); } const d = Math.cos(w); return [fil(pts, 'tresse', { z: d > 0 ? 0.3 : -0.3 })]; } },
  sqj: { v: 34, noms: ['Impulsion', 'Envol'], t: [[0.16, 1], [0.24, 0], [0.24, 0.12], [0.2, 0]], ab: [0, 2],
    i: 'Pieds largeur d’épaules, pointes un peu ouvertes, mains prêtes à partir derrière toi.',
    a: 'Mi-squat tenu une seconde, dos plat, talons au sol. C’est aussi ta position de réception.', b: 'Corps complètement étendu, bras vers le haut.', s: 'Les cuisses et les fessiers qui explosent, puis qui amortissent sans bruit.',
    p: [{ b: [-0.24, 0.6], l: 38, n: -16, a: { u: [14, -140], f: [8, -115] }, j: { f: [0, 0.08, 0.15], k: [1, 0.3, 0.3] } }, { b: [0.03, 0.995], l: 4, a: { u: [12, 30], f: [6, 55] }, j: { o: [0.1, 0.02, 0.14], p: -52, k: [1, 0, 0.1] } }, { b: [0, 1.36], l: 0, n: -6, a: { u: [14, 78], f: [4, 88] }, j: { f: [-0.02, 0.52, 0.12], k: [1, 0, 0.1], p: -48 } }, { b: [0.02, 0.98], l: 6, a: { u: [14, 10], f: [6, 25] }, j: { o: [0.1, 0.02, 0.14], p: -36, k: [1, 0, 0.1] } }] },
  box: { v: 30, sol: 0.3, noms: ['Impulsion', 'Réception'], t: [[0, 0.5], [0.2, 0], [0.28, 0.02], [0.24, 1]], ab: [0, 3], saut: 1,
    i: 'À un demi-pas de la caisse, pieds largeur de hanches. Vise le milieu du plateau.',
    a: 'Flexion rapide, bras loin derrière, dos plat.', b: 'Pieds à plat sur la caisse, genoux souples, presque debout. Redescends en marchant.', s: 'Une poussée explosive, puis une arrivée silencieuse.',
    p: [{ b: [-0.3, 0.64], l: 42, n: -18, a: { u: [14, -150], f: [8, -130] }, j: { f: [-0.08, 0.08, 0.12], k: [1, 0.3, 0.2] } }, { b: [-0.02, 0.995], l: 8, a: { u: [12, 40], f: [6, 60] }, j: { o: [0.03, 0.02, 0.12], p: -52, k: [1, 0, 0.1] } }, { b: [0.38, 1.36], l: 22, a: { u: [14, 30], f: [6, 40] }, j: { f: [0.52, 0.76, 0.13], k: [1, 0.6, 0.2], p: 6 } }, { b: [0.5, 1.16], l: 26, n: -12, a: { u: [14, -40], f: [6, -10] }, j: { f: [0.68, 0.58, 0.13], k: [1, 0.3, 0.2] } }],
    eq: () => [boite([0.76, 0.25, 0], [0.56, 0.5, 0.66], 0, 'mou')] },
  drop: { v: 30, sol: 0, noms: ['Contact', 'Rebond'], t: [[0, 0.7], [0.28, 0], [0.16, 0.06], [0.3, 0.12], [0.32, 0.6]], ab: [2, 3], saut: 1,
    i: 'Debout au bord de la caisse, un pied dans le vide. Laisse-toi tomber, ne saute pas.',
    a: 'Contact bref sur l’avant du pied, genoux peu fléchis, chevilles fermes.', b: 'Rebond immédiat, le plus haut possible, bras vers le haut.', s: 'Un ressort. Si le contact devient long ou bruyant, la caisse est trop haute.',
    p: [{ b: [-0.55, 1.27], l: 2, a: { u: [10, -92], f: [6, -75] }, jd: { f: [-0.26, 0.5, 0.1], k: [1, 0.1, 0.1], p: 0 }, jg: { f: [-0.56, 0.43, 0.1], k: [1, 0, 0.1] } }, { b: [-0.14, 1.05], l: 6, a: { u: [14, -60], f: [8, -30] }, j: { f: [-0.08, 0.24, 0.12], k: [1, 0.1, 0.15], p: -20 } }, { b: [-0.06, 0.8], l: 20, n: -8, a: { u: [14, -125], f: [8, -95] }, j: { o: [0.1, 0.02, 0.13], p: -10, k: [1, 0.2, 0.2] } }, { b: [0.02, 1.4], l: 0, n: -6, a: { u: [14, 78], f: [4, 88] }, j: { f: [0, 0.56, 0.11], k: [1, 0, 0.1], p: -48 } }, { b: [-0.14, 0.72], l: 28, n: -12, a: { u: [14, -50], f: [6, -15] }, j: { f: [0.02, 0.08, 0.13], k: [1, 0.3, 0.2] } }],
    eq: () => [boite([-0.68, 0.175, 0], [0.5, 0.35, 0.6], 0, 'mou')] },
  appr: { v: 30, sol: 0, noms: ['Appui', 'Frappe'], t: [[0, 0.3], [0.24, 0.06], [0.3, 0.14], [0.3, 0.7]], ab: [1, 2], saut: 1,
    i: 'Ton élan habituel : trois pas qui accélèrent, le dernier long et rasant. Laisse-toi de la place pour retomber.',
    a: 'Deux pieds qui bloquent l’élan, talons d’abord, bras loin derrière.', b: 'Corps gainé, bras de frappe armé haut, l’autre main vers le ballon.', s: 'L’élan qui se transforme en hauteur, pas en longueur.',
    p: [{ b: [-0.55, 0.9], l: 14, a: { u: [10, -120], f: [6, -80] }, jd: { o: [-0.82, 0.03, 0.09], p: -40, k: [1, 0, 0] }, jg: { f: [-0.22, 0.14, 0.09], k: [1, 0.2, 0], p: 18 } }, { b: [-0.2, 0.68], l: 26, n: -12, a: { u: [16, -165], f: [10, -150] }, jd: { f: [-0.06, 0.08, 0.13], k: [1, 0.3, 0.2] }, jg: { f: [0.14, 0.08, 0.13], k: [1, 0.3, 0.2], p: 6 } }, { b: [0.06, 1.34], l: -10, n: 4, ad: { u: [40, 62], f: [20, 128] }, ag: { u: [10, 58], f: [4, 66] }, jd: { f: [-0.16, 0.56, 0.1], k: [1, 0, 0.1], p: -70 }, jg: { f: [-0.06, 0.52, 0.1], k: [1, 0, 0.1], p: -55 } }, { b: [0.18, 0.8], l: 20, a: { u: [14, -60], f: [6, -20] }, j: { f: [0.24, 0.08, 0.14], k: [1, 0.3, 0.2] } }] },
  cmj: { v: 34, noms: ['Impulsion', 'Envol'], t: [[0.34, 0], [0.16, 0], [0.26, 0.12], [0.26, 0], [0.4, 0.5]], ab: [0, 2],
    i: 'Debout, pieds largeur de hanches, regard vers ta cible. Aucun pas d’élan.',
    a: 'Flexion vive jusqu’au quart de squat, bras loin derrière, dos plat.', b: 'Chevilles, genoux et hanches tendus, bras au plus haut.', s: 'Un seul geste continu, sans pause en bas : la descente lance la montée.',
    p: [{ b: [-0.2, 0.68], l: 36, n: -16, a: { u: [14, -155], f: [8, -135] }, j: { f: [0, 0.08, 0.12], k: [1, 0.3, 0.2] } }, { b: [0.03, 0.995], l: 4, a: { u: [12, 35], f: [6, 60] }, j: { o: [0.1, 0.02, 0.12], p: -52, k: [1, 0, 0.1] } }, { b: [0, 1.42], l: 0, n: -6, a: { u: [14, 80], f: [4, 89] }, j: { f: [-0.02, 0.58, 0.11], k: [1, 0, 0.1], p: -48 } }, { b: [-0.06, 0.84], l: 16, a: { u: [14, -40], f: [6, -10] }, j: { f: [0, 0.08, 0.12], k: [1, 0.2, 0.2] } }, { b: [0, 0.925], l: 1, a: { u: [10, -92], f: [6, -76] }, j: POSE }] },
};

/* Rythme des exercices de musculation : on force vite, on freine lentement.
   Chaque étape = [durée du trajet vers cette position, pause une fois arrivé]. */
const MUSCU = [[2.1, 0.35], [0.95, 0.6]];
for (const g of Object.values(G)) { g.charge = !g.t; g.t = g.t || MUSCU; g.ab = g.ab || [0, 1]; g.noms = g.noms || ['Étirement', 'Contraction']; }
export const GESTES = G;
export const cycle = g => g.t.reduce((a, [t, h]) => a + t + h, 0);

const doux = x => x * x * (3 - 2 * x);
// Où en est le mouvement à l'instant s ? { de, vers, u } et l'étape en cours.
export function instant(g, s) {
  const n = g.p.length; let x = ((s % cycle(g)) + cycle(g)) % cycle(g);
  for (let i = 0; i < n; i++) { // on part de la position i, pause, puis trajet vers la suivante
    const k = i, v = (k + 1) % n, pause = g.t[k][1], tr = g.t[v][0];
    if (x < pause) return { de: k, vers: v, u: 0 };
    x -= pause;
    if (x < tr) return { de: k, vers: v, u: g.charge ? doux(x / tr) : x / tr };
    x -= tr;
  }
  return { de: 0, vers: 1, u: 0 };
}
// L'instant où l'on tient la position demandée (0 étirée, 1 contractée).
export function arret(g, q) {
  const n = g.p.length, but = g.ab[q]; let x = 0;
  for (let i = 0; i < n; i++) { const k = i; if (k === but) return x; x += g.t[k][1] + g.t[(k + 1) % n][0]; }
  return 0;
}
