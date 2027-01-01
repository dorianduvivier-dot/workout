// Le programme : exercices, séances, blocs. Aucun calcul ici, seulement du contenu.

// Types d'activité du planning.
// jambes : 2 = séance lourde pour les jambes, 1 = moyenne, 0 = légère.  ancien : anciennes séances, gardées pour l'historique.
export const TYPES = {
  fullA:  { name: 'Full body A', court: 'Full A', long: 'Full body A', sub: 'Tout le corps, pecs et dos en priorité', muscu: true, jambes: 1 },
  fullB:  { name: 'Full body B', court: 'Full B', long: 'Full body B', sub: 'Tout le corps, jambes légères', muscu: true, jambes: 0 },
  fullC:  { name: 'Full body C', court: 'Full C', long: 'Full body C', sub: 'Tout le corps, jambes en priorité', muscu: true, jambes: 2 },
  volley: { name: 'Volley', long: 'Volley', sub: 'Entraînement' },
  match:  { name: 'Match', long: 'Match', sub: 'Jour de match' },
  autre:  { name: 'Autre', long: 'Autre', sub: 'Activité libre' },
  hautA:  { name: 'Haut A', long: 'Haut du corps A', muscu: true, ancien: 'fullA' },
  hautB:  { name: 'Haut B', long: 'Haut du corps B', muscu: true, ancien: 'fullB' },
  legs:   { name: 'Jambes', long: 'Jambes + détente', muscu: true, ancien: 'fullC' },
};
export const MUSCU = ['fullA', 'fullB', 'fullC'];
export const estMuscu = t => !!TYPES[t]?.muscu;

export const MOMENTS = { matin: 'Matin', aprem: 'Après-midi', soir: 'Soir' };
export const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
export const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

// Semaine type. Trois full body ; les jambes lourdes le dimanche, loin du volley, et légères entre les deux volleys.
export const SEMAINE_TYPE = [
  { id: 'a1', type: 'fullA', day: 0, moment: 'soir' },
  { id: 'a2', type: 'volley', day: 1, moment: 'soir' },
  { id: 'a3', type: 'fullB', day: 2, moment: 'soir' },
  { id: 'a4', type: 'volley', day: 3, moment: 'soir' },
  { id: 'a5', type: 'fullC', day: 6, moment: 'matin' },
];

export const BLOCS = [
  { name: 'Fondations', txt: 'Tu cales ta technique et tes charges, tu apprends à bien te réceptionner.' },
  { name: 'Construction', txt: 'Plus de volume et plus de sauts : c’est le gros du travail.' },
  { name: 'Puissance', txt: 'Les charges les plus lourdes, les sauts les plus explosifs, puis la semaine de test.' },
];

// Niveaux : progression attendue de la force par semaine.
export const NIVEAUX = {
  deb:   { name: 'Débutant', txt: 'Moins d’un an de muscu régulière', rate: 0.0125 },
  inter: { name: 'Intermédiaire', txt: 'Un à trois ans, tu connais les mouvements', rate: 0.007 },
  conf:  { name: 'Confirmé', txt: 'Plus de trois ans, charges déjà lourdes', rate: 0.0035 },
};

export const MUSCLES = {
  chest: 'Pectoraux', delts: 'Épaules', rear: 'Arrière d’épaule', triceps: 'Triceps', biceps: 'Biceps', forearms: 'Avant-bras',
  traps: 'Trapèzes', lats: 'Dos', abs: 'Abdos', quads: 'Quadriceps', glutes: 'Fessiers',
  hamstrings: 'Ischios', calves: 'Mollets', lowerback: 'Lombaires', cuff: 'Coiffe des rotateurs',
};

/* Exercices chargés.
   mus / sec : muscles principaux / secondaires.  step : plus petit saut de charge (kg).
   range : fourchette de répétitions.             from : [exercice de référence, rapport] pour estimer une charge de départ.
   unit : ce que représente la charge.            bw : le poids du corps compte dans l'effort.
   aide : machine assistée, la charge notée est l'aide : moins il y en a, plus c'est dur.
   hors : gardé pour l'historique, plus proposé nulle part. */
const E = {
  // ---------- Pousser ----------
  dc: { name: 'Développé couché', eq: 'Barre', mus: ['chest'], sec: ['triceps', 'delts'], step: 2.5, range: [6, 8], coef: [0.65, 0.95, 1.25],
    cues: ['Omoplates serrées et basses, pieds ancrés au sol.', 'Descends la barre en 2 secondes vers le bas des pecs, coudes à environ 45° du buste.', 'Pousse fort, sans décoller les fesses du banc.'],
    avoid: 'Faire rebondir la barre sur la poitrine.', alt: ['chestp', 'dch', 'dips'] },
  dch: { name: 'Développé couché haltères', eq: 'Haltères', unit: 'par haltère', mus: ['chest'], sec: ['triceps', 'delts'], step: 2, range: [6, 8], from: ['dc', 0.4],
    cues: ['Haltères au niveau du milieu des pecs, poignets droits.', 'Descends jusqu’à sentir l’étirement, sans forcer sur l’épaule.', 'Remonte en rapprochant les haltères sans les cogner.'],
    avoid: 'Écarter les coudes à 90° du buste.', alt: ['dc', 'chestp'] },
  chestp: { name: 'Développé machine convergente', eq: 'Machine', mus: ['chest'], sec: ['triceps', 'delts'], step: 5, range: [6, 8], from: ['dc', 0.95],
    cues: ['Règle le siège : poignées à hauteur du milieu des pecs.', 'Omoplates collées au dossier tout du long.', 'Contrôle le retour sur 2 secondes.'],
    avoid: 'Laisser les épaules rouler vers l’avant en fin de poussée.', alt: ['dc', 'dch'] },
  dips: { name: 'Dips lestés', eq: 'Barres parallèles', unit: 'de lest', bw: true, mus: ['chest', 'triceps'], sec: ['delts'], step: 2.5, range: [6, 8], from: ['dc', 1.15],
    cues: ['Buste légèrement penché vers l’avant pour viser les pecs.', 'Descends jusqu’à avoir le bras parallèle au sol.', 'Remonte sans verrouiller sèchement les coudes.'],
    avoid: 'Descendre trop bas si l’épaule tire.', alt: ['dc', 'chestp'] },
  dipa: { name: 'Dips assistés', eq: 'Machine assistée', unit: 'd’aide', bw: true, aide: true, mus: ['chest', 'triceps'], sec: ['delts'], step: 5, range: [6, 8], from: ['dc', 1.1],
    cues: ['Buste un peu penché vers l’avant pour viser les pecs.', 'Descends en 2 secondes, jusqu’à avoir les bras parallèles au sol.', 'Remonte sans claquer les coudes, épaules loin des oreilles.'],
    avoid: 'Te laisser tomber en bas et rebondir sur le coussin.', alt: ['dips', 'chestp', 'dc'] },
  inch: { name: 'Développé incliné haltères', eq: 'Haltères', unit: 'par haltère', mus: ['chest'], sec: ['delts', 'triceps'], step: 2, range: [6, 8], from: ['dc', 0.34],
    cues: ['Banc à 30°, pas plus : au-delà, ce sont les épaules qui prennent.', 'Coudes légèrement rentrés, avant-bras verticaux.', 'Pousse vers le haut et un peu vers l’intérieur.'],
    avoid: 'Cambrer au point de transformer l’incliné en couché.', alt: ['incm', 'incs'] },
  incm: { name: 'Développé incliné machine', eq: 'Machine', mus: ['chest'], sec: ['delts', 'triceps'], step: 5, range: [6, 8], from: ['dc', 0.8],
    cues: ['Poignées à hauteur du haut des pecs.', 'Poitrine sortie, omoplates serrées.', 'Marque un court arrêt en bas, sans poser la charge.'],
    avoid: 'Hausser les épaules vers les oreilles.', alt: ['inch', 'incs'] },
  incs: { name: 'Développé incliné Smith', eq: 'Smith machine', mus: ['chest'], sec: ['delts', 'triceps'], step: 2.5, range: [6, 8], from: ['dc', 0.8],
    cues: ['Banc à 30°, barre qui arrive juste sous les clavicules.', 'Descente contrôlée sur 2 secondes.', 'Pousse jusqu’en haut sans claquer les coudes.'],
    avoid: 'Placer le banc trop en arrière sous la barre.', alt: ['inch', 'incm'] },
  epm: { name: 'Développé épaules machine', eq: 'Machine', mus: ['delts'], sec: ['triceps'], step: 5, range: [6, 8], from: ['dc', 0.6],
    cues: ['Poignées à hauteur des oreilles au départ.', 'Dos plaqué, abdos serrés.', 'Pousse sans hausser les trapèzes.'],
    avoid: 'Creuser le bas du dos pour finir la répétition.', alt: ['eph', 'mil'] },
  mils: { name: 'Développé militaire Smith', eq: 'Smith machine, assis', mus: ['delts'], sec: ['triceps'], step: 2.5, range: [6, 8], from: ['dc', 0.6],
    cues: ['Dossier presque droit, barre qui descend juste devant le visage.', 'Descends jusqu’au menton, coudes sous la barre.', 'Pousse jusqu’en haut sans hausser les trapèzes.'],
    avoid: 'Décoller le bas du dos du dossier pour finir.', alt: ['epm', 'eph', 'mil'] },
  eph: { name: 'Développé épaules haltères', eq: 'Haltères, assis', unit: 'par haltère', mus: ['delts'], sec: ['triceps'], step: 2, range: [6, 8], from: ['dc', 0.27],
    cues: ['Dossier presque droit, coudes légèrement devant le buste.', 'Descends jusqu’à la hauteur des oreilles.', 'Pousse en rapprochant les haltères au-dessus de la tête.'],
    avoid: 'Partir coudes complètement derrière soi.', alt: ['epm', 'mil'] },
  mil: { name: 'Développé militaire', eq: 'Barre, debout', mus: ['delts'], sec: ['triceps', 'abs'], step: 2.5, range: [6, 8], from: ['dc', 0.58],
    cues: ['Fessiers et abdos serrés, pieds largeur de hanches.', 'La barre passe près du visage, la tête avance une fois la barre passée.', 'Finis bras tendus, barre au-dessus du milieu du pied.'],
    avoid: 'Se pencher en arrière.', alt: ['epm', 'eph'] },
  pec: { name: 'Écarté machine (pec deck)', eq: 'Machine', mus: ['chest'], sec: [], step: 5, range: [10, 12], from: ['dc', 0.65],
    cues: ['Coudes légèrement fléchis, angle fixe.', 'Serre les pecs une seconde mains jointes.', 'Ouvre lentement jusqu’à l’étirement.'],
    avoid: 'Aller chercher l’étirement au-delà du confort de l’épaule.', alt: ['vis'] },
  vis: { name: 'Écarté poulie vis-à-vis', eq: 'Poulies', unit: 'par côté', mus: ['chest'], sec: [], step: 2.5, range: [10, 12], from: ['dc', 0.2],
    cues: ['Un pied devant, buste légèrement penché.', 'Amène les mains devant toi comme pour enlacer un arbre.', 'Retour lent sur 2 à 3 secondes.'],
    avoid: 'Plier les coudes et finir en développé.', alt: ['pec'] },
  lat: { name: 'Élévations latérales haltères', eq: 'Haltères', unit: 'par haltère', mus: ['delts'], sec: [], step: 1, range: [10, 15], from: ['dc', 0.13],
    cues: ['Monte sur les côtés, légèrement vers l’avant, coudes souples.', 'Arrête-toi à hauteur d’épaule.', 'Redescends en freinant sur 2 secondes.'],
    avoid: 'Lancer avec le buste.', alt: ['latp', 'latm'] },
  latp: { name: 'Élévations latérales poulie', eq: 'Poulie basse', unit: 'par côté', mus: ['delts'], sec: [], step: 1.25, range: [10, 15], from: ['dc', 0.1],
    cues: ['Câble qui passe derrière ou devant toi, main opposée à la poulie.', 'Mène le mouvement avec le coude.', 'Garde la tension en bas.'],
    avoid: 'Hausser l’épaule.', alt: ['lat', 'latm'] },
  latm: { name: 'Élévations latérales machine', eq: 'Machine', mus: ['delts'], sec: [], step: 5, range: [10, 15], from: ['dc', 0.45],
    cues: ['Axe de la machine aligné avec l’épaule.', 'Pousse avec les coudes, pas avec les mains.', 'Contrôle la descente.'],
    avoid: 'Décoller les épaules vers les oreilles.', alt: ['lat', 'latp'] },
  trih: { name: 'Extension triceps au-dessus de la tête', eq: 'Poulie, corde', mus: ['triceps'], sec: [], step: 2.5, range: [8, 12], from: ['dc', 0.3],
    cues: ['Dos à la poulie, coudes qui pointent vers l’avant.', 'Étire bien derrière la tête.', 'Tends les bras sans bouger les coudes.'],
    avoid: 'Écarter les coudes au fil des répétitions.', alt: ['trip', 'front'] },
  trip: { name: 'Extension triceps poulie haute', eq: 'Poulie, corde', mus: ['triceps'], sec: [], step: 2.5, range: [8, 12], from: ['dc', 0.36],
    cues: ['Coudes collés au corps.', 'Écarte la corde en bas et serre une seconde.', 'Remonte jusqu’à l’angle droit.'],
    avoid: 'Pousser avec les épaules.', alt: ['trih', 'front'] },
  front: { name: 'Barre au front', eq: 'Barre EZ', mus: ['triceps'], sec: [], step: 2.5, range: [8, 12], from: ['dc', 0.4],
    cues: ['Bras légèrement inclinés vers l’arrière.', 'Descends la barre derrière le sommet du crâne.', 'Seuls les avant-bras bougent.'],
    avoid: 'Charger trop lourd si les coudes tirent.', alt: ['trih', 'trip'] },

  // ---------- Tirer ----------
  tir: { name: 'Tirage vertical à la barre', eq: 'Poulie haute, barre longue', mus: ['lats'], sec: ['biceps'], step: 5, range: [6, 8], coef: [0.65, 0.9, 1.1],
    cues: ['Cuisses bien calées, poitrine vers la barre.', 'Tire les coudes vers les poches arrière.', 'Laisse remonter en gardant la tension, bras presque tendus.'],
    avoid: 'Se balancer vers l’arrière.', alt: ['traca', 'tirn'] },
  trac: { name: 'Tractions lestées', eq: 'Barre fixe', unit: 'de lest', bw: true, mus: ['lats'], sec: ['biceps'], step: 2.5, range: [6, 8], from: ['tir', 1.12],
    cues: ['Pars bras tendus, épaules basses.', 'Monte jusqu’à passer le menton.', 'Redescends sur 2 secondes.'],
    avoid: 'Prendre de l’élan avec les jambes.', alt: ['tir', 'tirn'] },
  traca: { name: 'Tractions assistées', eq: 'Machine assistée', unit: 'd’aide', bw: true, aide: true, mus: ['lats'], sec: ['biceps'], step: 5, range: [6, 8], from: ['tir', 1.08],
    cues: ['Pars bras tendus, épaules basses.', 'Tire les coudes vers les côtes jusqu’à passer le menton au-dessus des mains.', 'Redescends en 2 secondes : c’est la descente qui t’amènera aux vraies tractions.'],
    avoid: 'Pousser avec les genoux sur le coussin pour monter.', alt: ['tir', 'tirn', 'trac'] },
  tirn: { name: 'Tirage vertical prise neutre', eq: 'Poulie haute', mus: ['lats'], sec: ['biceps'], step: 5, range: [6, 8], from: ['tir', 1],
    cues: ['Poignée serrée, paumes face à face.', 'Amène la poignée en haut de la poitrine.', 'Garde le buste fixe.'],
    avoid: 'Arrondir le haut du dos en bas du mouvement.', alt: ['tir', 'trac'] },
  rowm: { name: 'Tirage horizontal machine', eq: 'Machine, deux prises écartées', mus: ['lats', 'traps'], sec: ['biceps', 'rear'], step: 5, range: [6, 8], from: ['tir', 0.95],
    cues: ['Poitrine collée à l’appui, lombaires au repos.', 'Tire les coudes loin derrière et serre les omoplates.', 'Laisse les épaules partir vers l’avant au retour.'],
    avoid: 'Décoller la poitrine pour tricher.', alt: ['tbas', 'tbarre', 'rowh'] },
  rowh: { name: 'Rowing haltère à un bras', eq: 'Haltère, sur banc', unit: 'par haltère', mus: ['lats', 'traps'], sec: ['biceps', 'rear'], step: 2, range: [6, 8], from: ['tir', 0.45],
    cues: ['Un genou et une main sur le banc, dos plat.', 'Tire vers la hanche, pas vers l’épaule.', 'Étire bien en bas.'],
    avoid: 'Tourner le buste pour monter la charge.', alt: ['rowm', 'tbas'] },
  rowb: { name: 'Rowing barre buste penché', eq: 'Barre', mus: ['lats', 'traps'], sec: ['biceps', 'lowerback'], step: 2.5, range: [6, 8], from: ['tir', 0.95],
    cues: ['Buste penché vers 45°, dos verrouillé.', 'Tire la barre vers le nombril.', 'Contrôle la descente.'],
    avoid: 'Arrondir le dos. S’il fatigue, prends une version assise.', alt: [] },
  tbas: { name: 'Tirage horizontal prise serrée', eq: 'Poulie basse', mus: ['lats', 'traps'], sec: ['biceps', 'rear'], step: 5, range: [8, 10], from: ['tir', 0.95],
    cues: ['Genoux souples, buste droit.', 'Tire vers le nombril, omoplates serrées une seconde.', 'Laisse-toi étirer sans arrondir le bas du dos.'],
    avoid: 'Utiliser le buste comme un levier.', alt: ['tbarre', 'rowm', 'rowh'] },
  tbarre: { name: 'Tirage horizontal à la barre', eq: 'Poulie basse, barre longue', mus: ['lats', 'traps'], sec: ['biceps', 'rear'], step: 5, range: [8, 10], from: ['tir', 0.85],
    cues: ['Mains plus larges que les épaules, paumes vers le sol, buste droit.', 'Tire la barre vers le bas des côtes, coudes ouverts à 45°.', 'Serre les omoplates une seconde, puis laisse-toi étirer.'],
    avoid: 'Te balancer d’avant en arrière pour lancer la barre.', alt: ['tbas', 'rowm', 'rowh'] },
  pullo: { name: 'Pull-over poulie haute', eq: 'Poulie, corde', mus: ['lats'], sec: ['abs'], step: 2.5, range: [8, 12], from: ['tir', 0.42],
    cues: ['Bras presque tendus, buste légèrement penché.', 'Amène la corde vers les cuisses : c’est le geste du smash, au ralenti.', 'Remonte jusqu’à l’étirement du dos.'],
    avoid: 'Plier les coudes et finir aux triceps.', alt: ['tbas'] },
  ois: { name: 'Oiseau machine', eq: 'Pec deck inversé', mus: ['rear'], sec: ['traps'], step: 5, range: [10, 15], from: ['tir', 0.45],
    cues: ['Poitrine contre le dossier, bras à hauteur d’épaule.', 'Ouvre large en gardant les coudes souples.', 'Retour lent.'],
    avoid: 'Serrer les omoplates trop tôt : pense « mains vers les murs ».', alt: ['face'] },
  face: { name: 'Face pull', eq: 'Poulie, corde', mus: ['rear'], sec: ['traps', 'cuff'], step: 2.5, range: [10, 15], from: ['tir', 0.35],
    cues: ['Poulie à hauteur du front.', 'Tire la corde vers le visage, mains qui finissent au-dessus des coudes.', 'Tiens une seconde.'],
    avoid: 'Charger trop lourd et se pencher en arrière.', alt: ['ois'] },
  curl: { name: 'Curl barre EZ', eq: 'Barre EZ', mus: ['biceps'], sec: ['forearms'], step: 2.5, range: [8, 10], from: ['tir', 0.42],
    cues: ['Coudes fixes le long du corps.', 'Monte sans bouger les épaules.', 'Descends sur 2 secondes jusqu’en bas.'],
    avoid: 'Donner un coup de reins.', alt: ['curli', 'curlp'] },
  curlh: { name: 'Curl biceps', eq: 'Haltères', unit: 'par haltère', mus: ['biceps'], sec: ['forearms'], step: 1, range: [8, 10], from: ['tir', 0.17],
    cues: ['Coudes fixes le long du corps, paumes vers l’avant.', 'Monte sans bouger les épaules, serre en haut.', 'Redescends en 2 secondes jusqu’aux bras tendus.'],
    avoid: 'Donner un coup de reins pour lancer l’haltère.', alt: ['curl', 'curli', 'curlp'] },
  curli: { name: 'Curl incliné haltères', eq: 'Haltères, banc 60°', unit: 'par haltère', mus: ['biceps'], sec: ['forearms'], step: 1, range: [8, 10], from: ['tir', 0.15],
    cues: ['Bras qui pendent derrière le buste.', 'Tourne la paume vers le haut en montant.', 'Cherche l’étirement en bas.'],
    avoid: 'Avancer les coudes pour aider.', alt: ['curl', 'curlp'] },
  curlp: { name: 'Curl pupitre machine', eq: 'Machine', mus: ['biceps'], sec: ['forearms'], step: 2.5, range: [8, 10], from: ['tir', 0.4],
    cues: ['Aisselles calées en haut du pupitre.', 'Monte jusqu’à serrer le biceps.', 'Freine bien la descente.'],
    avoid: 'Tendre les bras d’un coup en bas.', alt: ['curl', 'curli'] },
  mart: { name: 'Curl marteau', eq: 'Haltères', unit: 'par haltère', mus: ['biceps', 'forearms'], sec: [], step: 1, range: [8, 12], from: ['tir', 0.18],
    cues: ['Paumes face à face.', 'Coudes immobiles.', 'Alterne les bras ou monte les deux ensemble.'],
    avoid: 'Balancer le buste.', alt: ['curlh', 'curlp'] },
  rotex: { name: 'Rotation externe poulie', eq: 'Poulie à hauteur de coude', unit: 'par côté', mus: ['cuff'], sec: ['rear'], step: 1.25, range: [12, 15], from: ['tir', 0.08],
    cues: ['Coude collé au corps, à 90° (une serviette pliée sous le bras aide).', 'Ouvre vers l’extérieur sans forcer.', 'Léger et propre : c’est l’assurance de ton épaule de smasheur.'],
    avoid: 'Chercher à charger lourd.', alt: ['face'] },

  // ---------- Jambes ----------
  sq: { name: 'Squat', eq: 'Barre', mus: ['quads', 'glutes'], sec: ['lowerback', 'abs'], step: 2.5, range: [6, 8], coef: [0.8, 1.2, 1.6],
    cues: ['Inspire, gaine, puis descends entre tes hanches.', 'Cuisses au moins parallèles, genoux dans l’axe des pieds.', 'Remonte vite : l’intention d’exploser compte pour la détente.'],
    avoid: 'Laisser les genoux rentrer.', alt: ['hack', 'presse'] },
  hack: { name: 'Hack squat', eq: 'Machine', mus: ['quads', 'glutes'], sec: [], step: 5, range: [6, 8], from: ['sq', 1],
    cues: ['Dos plaqué, pieds au milieu de la plateforme.', 'Descends le plus bas possible sans décoller les fesses.', 'Pousse avec tout le pied.'],
    avoid: 'Verrouiller les genoux en haut.', alt: ['sq', 'presse'] },
  presse: { name: 'Presse à jambes', eq: 'Machine', mus: ['quads', 'glutes'], sec: ['hamstrings'], step: 10, range: [6, 8], from: ['sq', 1.9],
    cues: ['Pieds largeur d’épaules.', 'Descends tant que le bas du dos reste collé.', 'Remonte sans claquer les genoux.'],
    avoid: 'Arrondir le bas du dos en bas.', alt: ['sq', 'hack'] },
  rdl: { hors: true, name: 'Soulevé de terre roumain', eq: 'Barre', mus: ['hamstrings', 'glutes'], sec: ['lowerback'], step: 2.5, range: [6, 8], coef: [0.75, 1.15, 1.5],
    cues: ['Recule les fesses, genoux à peine fléchis.', 'La barre glisse le long des cuisses, dos plat.', 'Arrête-toi à l’étirement des ischios, puis pousse les hanches vers l’avant.'],
    avoid: 'Arrondir le dos pour descendre plus bas.', alt: [] },
  rdlh: { hors: true, name: 'Soulevé roumain haltères', eq: 'Haltères', unit: 'par haltère', mus: ['hamstrings', 'glutes'], sec: ['lowerback'], step: 2, range: [6, 8], from: ['rdl', 0.4],
    cues: ['Haltères devant les cuisses.', 'Hanches loin en arrière, dos plat.', 'Remonte en serrant les fessiers.'],
    avoid: 'Transformer le mouvement en squat.', alt: [] },
  hip: { name: 'Hip thrust', eq: 'Machine ou barre', mus: ['glutes'], sec: ['hamstrings'], step: 5, range: [6, 8], from: ['sq', 1.15],
    cues: ['Haut du dos sur l’appui, menton rentré.', 'Monte jusqu’à aligner épaules, hanches et genoux.', 'Serre les fessiers une seconde en haut.'],
    avoid: 'Cambrer les lombaires en haut.', alt: ['presse'] },
  lext: { name: 'Leg extension', eq: 'Machine', mus: ['quads'], sec: [], step: 5, range: [10, 12], from: ['sq', 0.55],
    cues: ['Genoux alignés avec l’axe de la machine.', 'Tends complètement et tiens une seconde.', 'Redescends sur 3 secondes : excellent pour les tendons du genou.'],
    avoid: 'Décoller les fesses du siège.', alt: ['bulg'] },
  bulg: { name: 'Fente bulgare', eq: 'Haltères', unit: 'par haltère', mus: ['quads', 'glutes'], sec: ['hamstrings'], step: 2, range: [8, 10], from: ['sq', 0.17],
    cues: ['Pied arrière sur le banc, grand pas devant.', 'Descends à la verticale.', 'Toutes les répétitions d’une jambe, puis l’autre.'],
    avoid: 'Pousser avec la jambe arrière.', alt: ['lext'] },
  lcurl: { name: 'Leg curl assis', eq: 'Machine', mus: ['hamstrings'], sec: [], step: 5, range: [8, 12], from: ['sq', 0.45],
    cues: ['Cuisses bien bloquées, buste légèrement penché vers l’avant.', 'Ramène les talons le plus loin possible.', 'Retour lent sur 3 secondes.'],
    avoid: 'Laisser la charge remonter d’un coup.', alt: ['lcurla'] },
  lcurla: { name: 'Leg curl allongé', eq: 'Machine', mus: ['hamstrings'], sec: [], step: 5, range: [8, 12], from: ['sq', 0.38],
    cues: ['Hanches collées au banc.', 'Ramène les talons vers les fessiers.', 'Freine le retour.'],
    avoid: 'Cambrer pour finir.', alt: ['lcurl'] },
  mol: { name: 'Mollets debout', eq: 'Machine', mus: ['calves'], sec: [], step: 5, range: [8, 12], from: ['sq', 0.85],
    cues: ['Descends talon sous la plateforme, tiens 1 seconde étiré.', 'Monte le plus haut possible.', 'Genoux tendus mais pas verrouillés.'],
    avoid: 'Rebondir en bas.', alt: ['molp'] },
  molp: { name: 'Mollets à la presse', eq: 'Machine', mus: ['calves'], sec: [], step: 10, range: [8, 12], from: ['sq', 1.3],
    cues: ['Avant du pied sur le bord de la plateforme.', 'Étirement complet en bas.', 'Pousse jusqu’à la pointe.'],
    avoid: 'Plier les genoux pour pousser.', alt: ['mol'] },
  crunch: { name: 'Crunch à la poulie', eq: 'Poulie haute, corde', mus: ['abs'], sec: [], step: 2.5, range: [10, 12], from: ['tir', 0.5],
    cues: ['À genoux, hanches fixes.', 'Enroule la colonne, coudes vers les cuisses.', 'Souffle en bas.'],
    avoid: 'Tirer avec les bras.', alt: ['crunchm'] },
  crunchm: { name: 'Abdos à la machine', eq: 'Machine', mus: ['abs'], sec: [], step: 5, range: [10, 12], from: ['tir', 0.5],
    cues: ['Enroule le buste vertèbre par vertèbre.', 'Serre une seconde.', 'Reviens lentement.'],
    avoid: 'Pousser avec les jambes.', alt: ['crunch'] },

  // ---------- Pliométrie (sans charge à suivre) ----------
  pogo: { kind: 'plyo', name: 'Pogos', eq: 'Poids du corps', mus: ['calves'], sec: [], alt: ['corde'],
    cues: ['Petits rebonds sur l’avant du pied, genoux presque tendus.', 'Le sol brûle : contact le plus bref possible.', 'Construit le « ressort » de la cheville.'], avoid: 'Plier les genoux.' },
  corde: { kind: 'plyo', name: 'Corde à sauter', eq: 'Corde', mus: ['calves'], sec: [], alt: ['pogo'],
    cues: ['Rebonds courts sur l’avant du pied.', 'Chevilles fermes.', 'Rythme vif et régulier.'], avoid: 'Sauter trop haut.' },
  sqj: { kind: 'plyo', name: 'Squat jump, réception tenue', eq: 'Poids du corps', mus: ['quads', 'glutes'], sec: ['calves'], alt: ['box', 'cmj'],
    cues: ['Descends à mi-squat, marque 1 seconde, saute au maximum.', 'Réception silencieuse, genoux dans l’axe, tiens 2 secondes.', 'Apprendre à freiner, c’est protéger tes genoux.'], avoid: 'Atterrir jambes tendues.' },
  box: { kind: 'plyo', name: 'Saut sur caisse', eq: 'Caisse 50 à 75 cm', mus: ['quads', 'glutes'], sec: ['calves'], alt: ['sqj'],
    cues: ['Élan des bras, saute le plus haut possible.', 'Arrive souple, presque debout sur la caisse.', 'Redescends en marchant.'], avoid: 'Prendre une caisse si haute qu’il faut ramener les genoux au menton.' },
  drop: { kind: 'plyo', name: 'Saut en contrebas', eq: 'Caisse 30 à 40 cm', mus: ['quads', 'calves'], sec: ['glutes'], alt: ['box'],
    cues: ['Laisse-toi tomber de la caisse, sans sauter.', 'Dès que tu touches le sol, rebondis le plus haut possible.', 'Si tes talons s’écrasent, baisse la caisse.'], avoid: 'Rester longtemps au sol entre la chute et le saut.' },
  appr: { kind: 'plyo', name: 'Saut d’attaque avec élan', eq: 'Élan de 3 pas, à côté d’un mur ou d’une cible', mus: ['quads', 'glutes'], sec: ['calves'], alt: ['cmj'],
    cues: ['Ton élan de smash, à fond, bras compris.', 'Vise un repère et essaie de le dépasser.', 'Récupère complètement : seule la qualité compte.'], avoid: 'Enchaîner fatigué.' },
  cmj: { kind: 'plyo', name: 'Saut vertical sur place', eq: 'Poids du corps', mus: ['quads', 'glutes'], sec: ['calves'], alt: ['appr'],
    cues: ['C’est ta détente sèche : flexion rapide, bras qui lancent vers le haut.', 'Cherche la hauteur maximale à chaque saut.', 'Réception souple, on se replace.'], avoid: 'Descendre trop bas avant de sauter.' },
};
for (const [id, e] of Object.entries(E)) { e.id = id; e.kind = e.kind || 'load'; e.sec = e.sec || []; }
export const EX = E;

/* Séances. Chaque ligne est un emplacement :
   ex : exercice (ou un par bloc).  sets : séries par bloc.  rest : repos en secondes.
   ss : superset (les lignes qui partagent la même lettre s'alternent).  main : mouvement principal, suivi dans les objectifs.
   doux : jambes la veille du volley, toujours 2 répétitions en réserve au moins.
   plyo : [séries, répétitions] par bloc. */
export const SEANCES = {
  fullA: {
    why: 'Le couché et le tirage passent en premier, quand tu es frais : c’est la grosse dose de pecs et de dos de la semaine. Les jambes travaillent aussi, mais tu gardes de la réserve, parce que tu joues le lendemain.',
    warm: ['5 min de vélo ou de rameur, tranquille', 'Élastique : 15 rotations externes et 15 écartés', '10 squats sans charge et 10 pompes lentes', '3 sauts progressifs : 50 %, 70 %, 90 %'],
    slots: [
      { id: 'fa1', ex: 'cmj', plyo: [[3, 4], [4, 4], [5, 4]], rest: 75 },
      { id: 'fa2', ex: 'dc', sets: [4, 4, 4], rest: 150, main: true },
      { id: 'fa3', ex: 'rowm', sets: [3, 4, 4], rest: 120, main: true },
      { id: 'fa4', ex: 'presse', sets: [3, 3, 3], rest: 120, doux: true },
      { id: 'fa5', ex: 'lat', sets: [3, 3, 4], rest: 60, ss: 'A' },
      { id: 'fa6', ex: 'curlh', sets: [3, 3, 4], rest: 60, ss: 'A' },
      { id: 'fa7', ex: 'mol', sets: [3, 3, 3], rest: 45, ss: 'B', doux: true },
      { id: 'fa8', ex: 'crunchm', sets: [3, 3, 3], rest: 45, ss: 'B' },
    ],
  },
  fullB: {
    why: 'Tu es entre deux volleys : pour les jambes, deux machines légères et quelques rebonds, rien de plus. Toute l’énergie va aux tractions, au haut des pecs, aux épaules et aux bras.',
    warm: ['5 min de rameur', 'Élastique : 15 rotations externes et 15 écartés', '10 tirages légers à la poulie haute', '10 montées sur la pointe des pieds'],
    slots: [
      { id: 'fb1', ex: 'pogo', plyo: [[2, 12], [3, 12], [3, 15]], rest: 60 },
      { id: 'fb2', ex: 'traca', sets: [4, 4, 4], rest: 120, main: true },
      { id: 'fb3', ex: 'inch', sets: [3, 4, 4], rest: 120, main: true },
      { id: 'fb4', ex: 'tbas', sets: [2, 2, 3], rest: 90 },
      { id: 'fb5', ex: 'mils', sets: [3, 3, 3], rest: 120, main: true },
      { id: 'fb6', ex: 'lext', sets: [2, 2, 2], rest: 60, ss: 'A', doux: true },
      { id: 'fb7', ex: 'lcurl', sets: [2, 2, 2], rest: 60, ss: 'A', doux: true },
      { id: 'fb8', ex: 'mart', sets: [3, 3, 3], rest: 60, ss: 'B' },
      { id: 'fb9', ex: 'trip', sets: [3, 3, 3], rest: 60, ss: 'B' },
    ],
  },
  fullC: {
    why: 'C’est la séance la plus loin du prochain volley : le bon moment pour les sauts les plus exigeants et le squat lourd. Le tirage vertical prend le relais parce qu’il laisse le bas du dos tranquille après le squat. Le haut du corps a un peu moins de séries, pour arriver frais au couché du lundi.',
    warm: ['5 min de vélo', 'Mobilité chevilles et hanches, 1 min de chaque côté', '10 squats, 10 fentes, 10 montées de genoux', '3 sauts progressifs : 50 %, 70 %, 90 %'],
    slots: [
      { id: 'fc1', ex: 'sqj', plyo: [[3, 4], [4, 4], [5, 4]], rest: 90 },
      { id: 'fc2', ex: 'sq', sets: [4, 4, 4], rest: 180, main: true },
      { id: 'fc3', ex: 'tir', sets: [3, 3, 4], rest: 120, main: true },
      { id: 'fc4', ex: 'dipa', sets: [3, 3, 3], rest: 120, main: true },
      { id: 'fc5', ex: 'lcurl', sets: [3, 3, 4], rest: 60, ss: 'A' },
      { id: 'fc6', ex: 'lat', sets: [3, 3, 3], rest: 60, ss: 'A' },
      { id: 'fc7', ex: 'mol', sets: [4, 4, 4], rest: 45, ss: 'B' },
      { id: 'fc8', ex: 'crunchm', sets: [3, 3, 3], rest: 45, ss: 'B' },
    ],
  },
};

// Mouvements qu'on propose de renseigner au démarrage : ils servent à estimer tous les autres.
export const REPERES = ['dc', 'tir', 'sq', 'presse'];

// Points : niveaux aux noms de volley.
export const RANGS = [
  [0, 'Échauffement'], [800, 'Manchette'], [2000, 'Passe'], [4000, 'Service flottant'], [7000, 'Attaque'],
  [11000, 'Bloc'], [16000, 'Smash'], [22000, 'Ace'], [30000, 'Pipe'], [40000, 'Balle de match'],
];

export const BADGES = [
  { id: 'first', name: 'Première touche', txt: 'Terminer ta première séance' },
  { id: 'week', name: 'Semaine parfaite', txt: 'Faire toutes les activités d’une semaine' },
  { id: 'pr1', name: 'Nouveau record', txt: 'Battre une de tes charges' },
  { id: 'ten', name: 'Dix séances', txt: 'Terminer 10 séances de muscu' },
  { id: 'streak4', name: 'Un mois solide', txt: '4 semaines d’affilée avec les 3 séances' },
  { id: 'ton10', name: 'Dix tonnes', txt: 'Soulever 10 000 kg en une séance' },
  { id: 'jump1', name: 'Première mesure', txt: 'Mesurer ta détente' },
  { id: 'jump3', name: '+3 cm', txt: 'Gagner 3 cm de détente' },
  { id: 'jump6', name: '+6 cm', txt: 'Gagner 6 cm de détente' },
  { id: 'dcbw', name: 'Poids du corps', txt: 'RM théorique au couché égale à ton poids' },
  { id: 'goal', name: 'Objectif atteint', txt: 'Valider un de tes objectifs' },
  { id: 'cycle', name: 'Cycle bouclé', txt: 'Aller au bout des 12 semaines' },
];
