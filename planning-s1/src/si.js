/* Sciences de l'intervention : cours 1, 2 et 3 (notes de cours envoyées par l'étudiant) */
SUBJECTS.si = { name: "Sciences de l'intervention", ue: "Sciences de l'intervention", color: "si" };
const SI_SRC = "Tes notes de cours (Cours 1 SI, Cours 2 SI, Cours 2 et 3 SI), synthétisées et remises en forme.";

CHAPTERS.push(
  { id: "si_c1", subj: "si", title: "SI · Cours 1 : épidémiologie de l'AP et littératie physique", parts: 2, src: SI_SRC, files: [],
    notions: ["AP, inactivité physique, sédentarité : les 4 profils", "Chiffres et recommandations de l'OMS", "Catégories d'AP (Cloes) et bénéfices (Ding)", "Mesurer l'AP : outils objectifs et subjectifs, pas par jour", "Pourquoi les jeunes ne bougent pas", "Littératie physique : définition (IPLA), philosophies, 4 domaines"],
    cards: [
      ["Définis l'activité physique.", "Tout mouvement corporel produit par la contraction des muscles squelettiques qui entraîne une dépense énergétique supérieure à celle de repos."],
      ["Différence entre inactivité physique et sédentarité ?", "Inactivité : ne pas atteindre les recommandations d'AP. Sédentarité : comportement éveillé avec une dépense proche du repos (temps assis). On peut être actif ET sédentaire."],
      ["Quelles sont les recommandations de l'OMS pour les 5-17 ans ?", "Au moins 60 min par jour d'AP modérée à soutenue, dont des activités soutenues au moins 3 fois par semaine."],
      ["Quelles sont les recommandations de l'OMS pour les 18-64 ans ?", "150 à 300 min par semaine d'intensité modérée, ou 75 à 150 min d'intensité soutenue, + renforcement musculaire au moins 2 fois par semaine."],
      ["Cite les 5 catégories d'AP de Cloes (2016).", "Loisirs sportifs, loisirs non sportifs, déplacements, activités fonctionnelles (ménage, vaisselle), activités professionnelles."],
      ["Pourquoi mesurer l'AP (Commission européenne 2019) ?", "Connaître le niveau d'AP d'un groupe ou d'un pays, connaître les effets d'une intervention, surveiller la santé d'une population, proposer des politiques publiques cohérentes."],
      ["Donne la définition de la littératie physique de l'IPLA (2014).", "La motivation, la confiance, la compétence physique, les connaissances et la compréhension qui permettent à une personne de valoriser et de prendre en charge son engagement dans l'AP tout au long de sa vie."],
      ["Quelles sont les 5 raisons pour lesquelles les jeunes ne bougent pas (Gatouillat) ?", "L'école (priorité aux études), les relations sociales, la famille, le rapport au corps, le milieu sportif (tâches trop difficiles)."],
      ["Quels sont les 4 domaines de la littératie physique ?", "Physique, psychologique, social et cognitif."],
      ["Qu'a montré Griggs sur les adultes sédentaires ?", "Ils rapportent souvent une expérience négative en EPS (ou en club) : les expériences vécues jeunes pèsent sur la pratique toute la vie."],
      { t: "qcm", q: "Une personne qui fait 45 min de footing par jour mais reste assise 10 h au bureau est :", o: ["Inactive et sédentaire", "Active et sédentaire", "Active et non sédentaire", "Inactive et non sédentaire"], a: 1, e: "Elle atteint les recommandations (active) mais passe beaucoup de temps assise (sédentaire)." },
      { t: "qcm", q: "Promener son chien, c'est pour Cloes :", o: ["Un loisir sportif", "Un loisir non sportif", "Une activité professionnelle", "Ce n'est pas de l'AP"], a: 1, e: "Pour l'OMS (2020), « chaque mouvement compte »." },
      { t: "qcm", q: "Avec moins de 5000 pas par jour, on est considéré comme :", o: ["Actif", "Modérément actif", "Sédentaire", "Peu sédentaire"], a: 2, e: "5000-7500 peu sédentaire, 7500-10 000 modérément actif, plus de 10 000 actif." },
      { t: "qcm", q: "Lequel est un outil de mesure OBJECTIF de l'AP ?", o: ["Questionnaire", "Agenda", "Accéléromètre", "Observation"], a: 2, e: "Podomètre et accéléromètre donnent des valeurs chiffrées (pas, MET)." },
      { t: "qcm", q: "En France, quelle part des filles de 11-17 ans ne suit pas les recommandations de l'OMS (Guthold) ?", o: ["Environ 50 %", "Environ 70 %", "Plus de 90 %", "Moins de 30 %"], a: 2, e: "Et 80 à 85 % des garçons." },
      { t: "qcm", q: "Quelle philosophie considère l'individu comme un tout indivisible (corps et esprit) ?", o: ["Le monisme", "L'existentialisme", "La phénoménologie", "Le dualisme"], a: 0, e: "Whitehead rejette le dualisme ; existentialisme = interaction avec le milieu ; phénoménologie = chaque individu est unique." },
      { t: "qcm", q: "La confiance et la motivation appartiennent au domaine :", o: ["Physique", "Psychologique", "Social", "Cognitif"], a: 1, e: "Psychologique : plaisir, confiance, motivation, perception de soi, régulations émotionnelle et physique." },
      { t: "qcm", q: "La tactique et la planification appartiennent au domaine :", o: ["Physique", "Psychologique", "Social", "Cognitif"], a: 3, e: "Cognitif : connaissances, risque, règles, raisonnement, planification, tactique." },
      { t: "qcm", q: "Selon Varma et al. (2017), à quel moment la sédentarité est-elle la plus importante ?", o: ["Pendant la scolarité", "À l'entrée dans la vie active", "Pendant l'enfance avant l'école", "Elle est stable toute la vie"], a: 0, e: "Elle baisse à l'entrée dans la vie active puis réaugmente avec l'âge." },
      { t: "vf", q: "Une bonne condition physique suffit pour rester actif toute sa vie.", v: false, e: "Elle est nécessaire mais pas suffisante : le lien avec l'AP à long terme n'est pas significatif. D'où l'intérêt de la littératie physique." },
      { t: "vf", q: "Pour l'UNESCO (2003), la littératie ne se limite pas à lire et écrire.", v: true, e: "C'est comprendre et interpréter son environnement, tout au long de la vie." },
      { t: "vf", q: "Un quart des Français a au moins une maladie chronique, et trois quarts après 65 ans.", v: true, e: "Et la population vieillit : les 60 ans et plus passent de 1/4 (2015) à 1/3 (2050)." },
      { t: "vf", q: "Les plus favorisés socialement font moins d'AP.", v: false, e: "C'est l'inverse : plus le milieu est aisé, plus on pratique." },
      { t: "vf", q: "Un déménagement ou une naissance peuvent faire chuter le niveau d'AP.", v: true, e: "Changements de vie ordinaires (déménager, changer d'école) et extraordinaires (décès, naissance, séparation)." }
    ] },
  { id: "si_c2", subj: "si", title: "SI · Cours 2 : construire une situation d'apprentissage", parts: 1, src: SI_SRC, files: [],
    notions: ["Curriculum, cycle, séance, situation d'apprentissage", "Alignement pédagogique (Romainville)", "Les 8 déterminants d'une situation d'apprentissage", "Objectif SMART, but, consignes", "Dispositif humain, spatial, matériel, temporel", "Critères de réussite vs de réalisation, variables"],
    cards: [
      ["Qu'est-ce que l'alignement pédagogique ?", "La cohérence entre 3 éléments : les objectifs (selon le profil des apprenants), les activités pédagogiques et l'évaluation (y a-t-il eu apprentissage ?)."],
      ["Quels sont les 8 déterminants d'une situation d'apprentissage ?", "Population, objectifs, but, dispositif, consignes, critères de réussite, critères de réalisation, variables."],
      ["Que signifie SMART ?", "Spécifique, Mesurable, Atteignable, Réaliste, Temporel."],
      ["Différence entre objectif et but ?", "L'objectif est pour l'intervenant (ce que l'apprenant doit apprendre) ; le but est pour le pratiquant (ce qu'il doit faire), simple et compréhensible."],
      ["Quelles sont les 4 composantes du dispositif ?", "Humain (groupements), spatial (espace, déplacements), matériel (quoi et combien), temporel (temps de pratique, répétitions)."],
      ["Critère de réussite ou de réalisation : lequel dit « comment » ?", "Le critère de réalisation (qualitatif : comment réussir). Le critère de réussite dit « combien » (quantitatif : ai-je atteint le but ?)."],
      ["Pourquoi utilise-t-on des variables ?", "Pour simplifier ou complexifier la tâche et garder un décalage optimal entre contraintes, tâche et ressources (Guadagnoli et Lee, 2004)."],
      ["Que veut dire Sensevy quand il parle de l'enseignant « chrono-maître » ?", "L'intervenant gère le temps : il optimise le temps moteur et prévoit le temps nécessaire pour que l'apprentissage ait lieu (familiarisation, répétition, intégration)."],
      { t: "qcm", q: "« Marquer au moins 8 fois en 20 minutes » est :", o: ["Un critère de réalisation", "Un critère de réussite", "Une consigne", "Une variable"], a: 1, e: "C'est un repère quantitatif : combien." },
      { t: "qcm", q: "« Arme ton bras au-dessus de l'épaule et regarde ton partenaire » est :", o: ["Un critère de réalisation", "Un critère de réussite", "Un but", "Un dispositif"], a: 0, e: "C'est une procédure pour réussir : comment." },
      { t: "qcm", q: "Dans SMART, le A signifie :", o: ["Adapté", "Atteignable", "Ambitieux", "Analysable"], a: 1, e: "Ni trop simple, ni trop complexe." },
      { t: "qcm", q: "Organiser les groupes « par niveaux » ou « par affinités » relève du dispositif :", o: ["Spatial", "Matériel", "Humain", "Temporel"], a: 2, e: "Les formes de groupement se choisissent selon l'effet recherché (Rey, 2010) et les caractéristiques des pratiquants." },
      { t: "qcm", q: "Que ne doivent PAS être les consignes ?", o: ["Claires", "Concrètes", "Formulées avec des négations", "Évolutives"], a: 2, e: "Elles doivent être claires, constantes, concrètes, positives et évolutives." },
      { t: "qcm", q: "Pour construire un objectif, la taxonomie de Bloom fournit :", o: ["Des critères de réussite", "Des verbes classés par niveau de complexité", "Des formes de groupement", "Des variables d'action"], a: 1, e: "Un objectif commence toujours par un verbe." },
      { t: "qcm", q: "Ajouter un repère sonore pour déclencher l'action est une variable :", o: ["Générale", "De critère", "D'action", "Humaine"], a: 2, e: "Variables générales : dispositifs, groupements, consignes ; critères : réussite, réalisation, nombre de pratiquants." },
      { t: "vf", q: "Le dispositif doit assurer la sécurité physique ET affective des apprenants.", v: true, e: "Il met en action, sécurise et guide l'apprentissage." },
      { t: "vf", q: "Un intervenant novice pense d'abord à l'apprentissage, un expert d'abord à l'organisation.", v: false, e: "C'est l'inverse : le novice se préoccupe d'abord des consignes, du temps, du matériel, de la sécurité ; l'expert met l'apprentissage en premier." },
      { t: "vf", q: "Une situation d'apprentissage doit tenir compte de la logique interne de l'activité.", v: true, e: "Quels sont les problèmes fondamentaux posés par l'activité ? Ainsi que des textes officiels, du public et des contraintes." }
    ] },
  { id: "si_c3", subj: "si", title: "SI · Cours 3 : analyser une situation et évaluer", parts: 1, src: SI_SRC, files: [],
    notions: ["Étude de cas : la situation de Maria (handball, 6e)", "Évaluer la littératie physique : l'exemple ALFAC (natation)", "Définitions de l'évaluation (Scallon, Romainville)", "Observation, analyse, décision", "Qui évalue, quand, quoi"],
    cards: [
      ["Que manque-t-il à la situation de Maria (passe à une main en 6e) ?", "Un objectif complet (verbe + contexte + finalité), un but, un dispositif spatial et temporel, des critères de réussite et de réalisation, des variables."],
      ["Donne la définition de l'évaluation selon Scallon (2007).", "Un jugement porté par un ou plusieurs évaluateurs sur les apprentissages d'un apprenant, à partir d'informations sur des indicateurs précis, pour décider de la suite de l'apprentissage."],
      ["Quelles sont les 3 étapes de l'évaluation selon Romainville (2017) ?", "Observation, analyse, décision."],
      ["Quels sont les 3 moments de l'évaluation ?", "Avant (état des lieux, diagnostique), pendant (pour améliorer, formative), après (bilan, sommative)."],
      ["À quoi sert l'outil ALFAC ?", "Évaluer la littératie physique en natation chez les 6-10 ans pour donner des repères aux professionnels et définir les priorités et besoins des enfants."],
      ["Comment ALFAC évalue-t-il ?", "D'abord des tâches isolées par niveaux (1 à 5 : entrée et sortie d'eau, immersion, flottaison, respiration), puis l'enchaînement de tâches avec prise de décision et la qualité du parcours."],
      { t: "qcm", q: "Une évaluation faite par un camarade s'appelle :", o: ["Auto-évaluation", "Co-évaluation (par les pairs)", "Évaluation sommative", "Évaluation diagnostique"], a: 1, e: "L'évaluation peut être faite par l'intervenant, par l'apprenant lui-même ou par ses pairs." },
      { t: "qcm", q: "Une évaluation faite avant l'apprentissage sert à :", o: ["Faire un bilan", "Faire un état des lieux", "Donner une note finale", "Classer les élèves"], a: 1, e: "Pendant = améliorer ; après = bilan." },
      { t: "qcm", q: "« La passe à une main » est un objectif incomplet car :", o: ["Il est trop long", "Il ne commence pas par un verbe et n'a ni contexte ni finalité", "Il est trop mesurable", "Il concerne des 6e"], a: 1, e: "Ex. : « Réaliser une passe à une main précise vers un partenaire démarqué pour faire progresser la balle vers la cible »." },
      { t: "qcm", q: "Pour Romainville (2017), évaluer c'est :", o: ["Noter les élèves", "Mesurer puis apprécier, à l'aide de critères, l'atteinte des objectifs", "Comparer les élèves entre eux", "Observer sans décider"], a: 1, e: "En 3 étapes : observation, analyse, décision." },
      { t: "vf", q: "On peut évaluer des performances, des compétences, des attitudes et des gestes techniques.", v: true, e: "L'évaluation ne se limite pas à la performance." },
      { t: "vf", q: "Dans la situation de Maria, le dispositif humain (travail par 2) est déjà défini.", v: true, e: "Il manque surtout le but, le dispositif spatial et temporel, les critères et les variables." },
      { t: "vf", q: "ALFAC n'évalue que des tâches isolées.", v: false, e: "Il évalue aussi l'enchaînement des tâches, la prise de décision et la qualité du parcours." }
    ] }
);

REVIEWS.revSI = { title: "Révision sciences de l'intervention", type: "revision",
  chapters: ["si_c1", "si_c2", "si_c3"],
  notions: ["Refaire de mémoire le tableau des 8 déterminants et la grille SMART", "Construire une situation d'apprentissage complète sur une APSA de ton choix : objectif, but, dispositif (4 types), consignes, critères de réussite et de réalisation, variables", "Recommandations de l'OMS, catégories de Cloes, 4 domaines de la littératie physique", "Interro notée sur les 3 cours"] };

/* ---------- Cours au propre ---------- */
COURS.si_c1 = {
  hook: "Pourquoi les gens ne bougent pas assez, comment le mesurer, et comment donner envie de bouger **toute la vie** : c'est le point de départ de toute l'UE.",
  sections: [
    { t: "L'UE en un coup d'œil", b: [
      ["p", "**4 CM + 1 distantiel (12 h)**. Compétence visée : **planifier, animer et réguler une situation d'apprentissage** pour améliorer le niveau d'AP d'un groupe (en maison de santé, clinique, centre, école, club…)."],
      ["grid", [["1. Épidémiologie de l'AP", "Le constat sanitaire"], ["2. Littératie physique", "La clé d'un engagement durable"], ["3. Intervenir", "Les déterminants d'une situation"], ["4. Évaluer", "Juger les apprentissages"], ["5. Réguler", "Ajuster pendant l'action"]]],
      ["key", "**Houssaye (1988)** : intervenir met en jeu l'**intervenant** (prof, coach), l'**apprenant** (élève, patient, athlète) et les **compétences** à développer. Objectif commun : une **AP durable**."]
    ]},
    { t: "Les définitions de base", b: [
      ["p", "**Épidémiologie** : d'abord biomédicale (fin des années 70, maladies transmissibles), puis plus **holistique** avec **Frérot et al. (2018)** : étude des « phénomènes de santé » dans le **temps et l'espace** (maladies transmissibles et non transmissibles). Utile pour la **recherche, les politiques** (aménagement des villes) **et l'éducation**."],
      ["defs", [["Activité physique (AP)", "Tout mouvement corporel produit par la contraction des **muscles squelettiques**, avec une dépense énergétique **supérieure à celle de repos**"], ["Inactivité physique", "**Ne pas atteindre les recommandations** d'AP"], ["Sédentarité", "Comportement **éveillé** avec une dépense **proche du repos** (temps assis : travail, transport, écrans)"]]],
      ["tab", ["", "Non sédentaire", "Sédentaire"], [["**Actif**", "Actif et non sédentaire (idéal)", "Actif mais beaucoup assis"], ["**Inactif**", "Bouge peu mais peu assis", "Inactif et sédentaire (le plus à risque)"]]]
    ]},
    { t: "Le constat sanitaire", b: [
      ["stats", [["4e", "cause de décès (maladies chroniques, OMS 2009)"], ["5 M", "décès liés (Matthews et al., 2008)"], ["3 M", "décès évitables (OMS 2009)"], ["1/4", "des Français a ≥ 1 maladie chronique (3/4 après 65 ans)"], ["1/3", "de la population aura 60 ans et + en 2050 (1/4 en 2015)"]]],
      ["p", "L'inactivité est une « **maladie de civilisation** » (Welian-Polus et al., 2008). Réponses internationales : **objectifs de développement durable** (santé, éducation de qualité, infrastructures) et **plan d'action mondial de l'OMS 2018-2030** (sensibiliser, aménager les villes pour les **mobilités actives**, AP à tout âge, former les pros)."],
      ["key", "**OMS 2020 : « Chaque mouvement compte »** : marcher, faire du vélo, danser, jardiner, promener le chien, jouer avec ses enfants…"]
    ]},
    { t: "Types d'AP et bénéfices", b: [
      ["tab", ["Catégorie (Cloes, 2016)", "Exemples"], [["**Loisirs sportifs**", "Volley, course, natation"], ["**Loisirs non sportifs**", "Jardinage, bowling, promenade"], ["**Déplacements**", "Marche, vélo, escaliers, trottinette"], ["**Activités fonctionnelles**", "Ménage, vaisselle, laver la voiture, déménager"], ["**Activités professionnelles**", "Infirmier, facteur, prof d'EPS, mise en rayon"]]],
      ["cmp", [["Santé physique", ["IMC, fréquence cardiaque, pression artérielle, respiration", "Immédiat : **sommeil**, pression artérielle", "Long terme : cœur, poids, équilibre, prévention des maladies"]], ["Santé mentale", ["Moins d'**anxiété**", "Bien-être, accomplissement personnel"]], ["Santé sociale", ["Qualité des **liens sociaux**"]]]],
      ["p", "**Ding et al. (2020)** : bénéfices physiques, mentaux et sociaux. **Warburton et al. (2010)** : environ **60 min/j** d'AP atténuent le risque de maladies chroniques liées à la sédentarité. Plus d'AP = **meilleurs résultats scolaires** (Gandrieau et al.)."]
    ]},
    { t: "Les recommandations de l'OMS", b: [
      ["tab", ["Âge", "Endurance", "En plus"], [["**5-17 ans**", "**60 min par jour** d'intensité modérée à soutenue", "Intensité soutenue **3 fois par semaine**"], ["**18-64 ans**", "**150 à 300 min par semaine** modérée **ou 75 à 150 min** soutenue", "**Renforcement musculaire ≥ 2 fois par semaine**"]]],
      ["warn", "Dans tes notes, il est écrit « 150 à 300 min/j » : c'est **par semaine**."]
    ]},
    { t: "Mesurer l'AP", b: [
      ["cmp", [["Outils objectifs", ["**Podomètre**, **accéléromètre**", "Donnent des valeurs chiffrées (pas, MET)"]], ["Outils subjectifs", ["**Observation**, **agenda**, **questionnaire**", "Reposent sur ce que la personne déclare ou ce qu'on observe"]]]],
      ["tab", ["Pas par jour", "< 5000", "5000-7500", "7500-10 000", "> 10 000"], [["Niveau", "Sédentaire", "Peu sédentaire", "Modérément actif", "Actif"]]],
      ["p", "Pourquoi mesurer ? (**Commission européenne, 2019**) : connaître le niveau d'AP d'un groupe ou d'un pays, connaître les **effets d'une intervention**, surveiller la santé d'une population, proposer des **politiques publiques** cohérentes."]
    ]},
    { t: "Qui bouge, qui ne bouge pas ?", b: [
      ["stats", [["80-85 %", "des garçons de 11-17 ans ne suivent pas les recos (Guthold)"], ["> 90 %", "des filles de 11-17 ans"], ["4/5", "enfants inactifs ; 2/3 des ados ; 1/3 des seniors"], ["20 %", "ont changé de lieu de pratique (extérieur, autonomie)"]]],
      ["p", "De 2001 à 2016, les jeunes sont de **moins en moins actifs**. Le **milieu social** compte : plus aisé = plus d'AP. Activités les plus pratiquées : **course/marche**, musculation, vélo, natation, sports collectifs ; 1/3 des Français pratiquent 3 disciplines ou plus."],
      ["grid", [["1re raison", "Les enfants **n'aiment pas l'AP et l'EPS**"], ["Griggs", "Les adultes sédentaires racontent souvent une **expérience négative en EPS** ou en club"], ["Gatouillat : 5 raisons", "**École** (priorité aux études), **relations sociales**, **famille**, **rapport au corps**, **milieu sportif** (tâches trop difficiles)"], ["Varma et al. (2017)", "Sédentarité maximale pendant la **scolarité**, baisse à l'entrée dans la vie active, remonte avec l'âge"], ["Changements de vie", "Ordinaires (déménager, changer d'école) et extraordinaires (décès, naissance, séparation) : gros impact sur l'AP"]]],
      ["key", "**Leviers sur lesquels l'intervenant peut agir** : la **difficulté des tâches**, les **relations** et l'**école**."]
    ]},
    { t: "Pourquoi la littératie physique ?", b: [
      ["p", "**Enjeu** : comment engager les jeunes **sur le long terme** ? Développer la **condition physique** (endurance, force, souplesse, vitesse, coordination) est **nécessaire mais pas suffisant** : le lien avec l'AP à long terme n'est pas significatif. Et beaucoup d'adultes sont maladroits dans les **habiletés motrices fondamentales** (courir, sauter, lancer)."],
      ["p", "**UNESCO (2003)** : la littératie ne se limite pas à lire et écrire ; c'est **comprendre et interpréter son environnement**, tout au long de la vie. **Hanemann (2015)** : 4 piliers : développement de compétences **tout au long de la vie**, **connaissance et culture** (esprit critique), **communication**, **pratique sociale** (dans une communauté)."],
      ["tab", ["Philosophie (Whitehead rejette le dualisme corps / esprit)", "Idée"], [["**Monisme**", "L'individu est un **tout indivisible** : physique, social et engagement interagissent"], ["**Existentialisme**", "On se construit par l'**interaction avec son milieu** : créer des espaces pour interagir"], ["**Phénoménologie**", "**Chaque individu est unique** dans sa relation au monde"]]]
    ]},
    { t: "La littératie physique", b: [
      ["key", "**IPLA (2014)** : la littératie physique est **la motivation, la confiance, la compétence physique, les connaissances et la compréhension** qui permettent à une personne de **valoriser et prendre en charge son engagement dans l'AP tout au long de sa vie**."],
      ["steps", ["**Habileté fondamentale** : lancer une balle (tâche fermée)", "**Compétence motrice** : lancer en courant", "**Littératie physique** : mobiliser ses compétences dans un environnement **nouveau**, avec motivation et confiance → pratique toute la vie"]],
      ["stats", [["60 %", "des enfants prennent plus de plaisir en EP avec la littératie physique"], ["40 %", "d'AP après 1 an (contre 27 %)"], ["Canada", "plus de médailles olympiques grâce à la littératie physique"], ["APAS", "Thèse de C. Nezondet : patients en situation de handicap → moins de masse grasse, meilleure respiration"]]]
    ]},
    { t: "Les 4 domaines de la littératie physique", b: [
      ["defs", [["Physique", "**Coordination**, **endurance cardiovasculaire** (cœur et poumons apportent l'O2 aux muscles), **endurance musculaire** (force répétée longtemps), **manipulation d'objet**, **déplacement avec objet**, **souplesse** (amplitude), **vitesse**, **temps de réaction**, **force** (travail contre une résistance), **équilibre**, **agilité** (changer vite de direction)"], ["Psychologique", "**Plaisir**, **confiance** (croire en sa valeur et ses capacités), **motivation** (raisons internes ou externes), **perception de soi** (forces et faiblesses), **régulation émotionnelle**, **régulation physique** (douleur, fatigue, effort)"], ["Social", "**Relations** (liens respectueux), **collaboration** (communication, coopération, résolution de conflit), **éthique** (équité, justice, inclusion), **société et culture** (valeurs du groupe)"], ["Cognitif", "**Connaissances**, **risque** (gérer le danger), **règles**, **raisonnement** (donner du sens), **planification** (se fixer des objectifs), **tactique** (décisions prévues, utilisées au bon moment)"]]],
      ["warn", "Piège classique : la **motivation** et la **confiance** sont psychologiques ; la **planification** et la **tactique** sont cognitives ; l'**éthique** est sociale."]
    ]}
  ],
  retenir: ["AP ≠ inactivité (recommandations) ≠ sédentarité (temps assis) ; 4 profils", "OMS : 5-17 ans 60 min/j ; adultes 150-300 min/semaine (ou 75-150 soutenue) + renfo 2×/sem", "Cloes : loisirs sportifs, non sportifs, déplacements, fonctionnelles, professionnelles", "Pas/jour : < 5000 sédentaire … > 10 000 actif ; outils objectifs vs subjectifs", "Gatouillat : école, relations, famille, rapport au corps, milieu sportif", "IPLA 2014 : motivation, confiance, compétence physique, connaissances, compréhension", "4 domaines : physique, psychologique, social, cognitif"]
};

COURS.si_c2 = {
  hook: "Une bonne séance, ça se **construit** : 8 déterminants, un objectif SMART, des consignes claires et des critères. C'est **la boîte à outils** de l'intervenant.",
  sections: [
    { t: "Du curriculum à la situation", b: [
      ["steps", ["**Curriculum** : toutes les expériences motrices vécues au long de la vie", "**Cycle / séquence / programme** : une année ou une période", "**Séance / leçon**", "**Situation d'apprentissage** (SA)"]],
      ["key", "**Alignement pédagogique (Romainville, 2024)** : 1) des **objectifs** adaptés au profil des apprenants → 2) des **activités** pédagogiques → 3) une **évaluation** : y a-t-il eu apprentissage ?"],
      ["p", "Savoirs professionnels : **planifier** ses séances, **agir** avec le groupe (dispositifs, régulation, interactions), puis **évaluer**."]
    ]},
    { t: "Ce dont une SA doit tenir compte", b: [
      ["grid", [["Les pratiquants", "Leurs **caractéristiques** et besoins → priorités d'apprentissage"], ["L'institution", "Textes officiels, cadre fédéral ou associatif (selon où on intervient)"], ["L'activité", "Sa **logique interne** : quels problèmes fondamentaux pose-t-elle ?"], ["Le contexte", "Contraintes **matérielles et temporelles**, nos **valeurs**, notre posture"]]]
    ]},
    { t: "Les 8 déterminants", b: [
      ["tab", ["Déterminant", "Pour qui ?", "Question à se poser"], [["**Population**", "Intervenant", "Qui sont mes pratiquants ?"], ["**Objectif**", "Intervenant", "Qu'est-ce qu'ils doivent **apprendre** ?"], ["**But**", "Pratiquant", "Qu'est-ce qu'ils doivent **faire** ? (simple, ciblé)"], ["**Dispositif**", "Les deux", "Qui, où, avec quoi, combien de temps ?"], ["**Consignes**", "Pratiquant", "Quelle est la « recette » ?"], ["**Critères de réussite**", "Pratiquant", "**Combien** ? Ai-je réussi ?"], ["**Critères de réalisation**", "Pratiquant", "**Comment** réussir ?"], ["**Variables**", "Intervenant", "Comment simplifier ou complexifier ?"]]]
    ]},
    { t: "Objectif, but, consignes", b: [
      ["tab", ["S", "M", "A", "R", "T"], [["**Spécifique**", "**Mesurable** (indicateurs)", "**Atteignable** (ni trop simple, ni trop dur)", "**Réaliste** (adapté au public)", "**Temporel** (pour quand)"]]],
      ["formula", "Objectif = verbe d'action + finalité + situation + comportement", "Ex. : marquer (finalité) sur ½ terrain en 3 contre 2 (situation) en jouant en équipe (comportement). Verbes classés par complexité : taxonomie de **Bloom**."],
      ["cmp", [["Le but", ["Pour le **pratiquant**", "**Ciblé, simple, compréhensible**"]], ["Les consignes", ["La **recette** de la situation", "**Claires, constantes, concrètes, positives** (pas de négation), **évolutives**"]]]]
    ]},
    { t: "Le dispositif", b: [
      ["p", "Il met les apprenants **en action**, les met en **sécurité physique et affective**, et les **guide** dans l'apprentissage."],
      ["grid", [["Humain", "Nombre et répartition = **formes de groupement** : par besoins, aléatoires, affinitaires, par niveaux, mixtes, hétérogènes. Selon l'**effet recherché** (Rey, 2010) et le public (caractère, morphologie). Anticiper absences et besoins"], ["Spatial", "Délimiter la zone et les déplacements permis ou interdits : **optimiser** la pratique et les déplacements, **sécuriser**"], ["Matériel", "De quoi ai-je besoin, et **en quelle quantité** ?"], ["Temporel", "L'intervenant « **chrono-maître** » (Sensevy, 2019) : optimiser le **temps moteur**, prévoir familiarisation → répétition → intégration, les retours, le nombre de répétitions par apprenant"]]]
    ]},
    { t: "Réussite ou réalisation ?", b: [
      ["cmp", [["Critère de réussite", ["Dit à l'apprenant **s'il a atteint le but**", "Résultat attendu, donné au départ", "**Quantitatif : COMBIEN ?**", "Ex. : marquer au moins **8 fois en 20 min**"]], ["Critère de réalisation", ["Dit à l'apprenant **comment réussir**", "Procédure, conseils, connaissances", "**Qualitatif : COMMENT ?**", "Ex. : bras armé au-dessus de l'épaule, regarder le partenaire"]]]]
    ]},
    { t: "Les variables", b: [
      ["p", "Elles **simplifient** ou **complexifient** la tâche pour garder un **décalage optimal** entre contraintes, tâche et ressources : le bon niveau de défi (**Guadagnoli et Lee, 2004**)."],
      ["tab", ["Type", "On peut modifier…"], [["**Générales**", "Dispositif spatial, temporel, matériel, forme de groupement, consignes"], ["**Critères**", "Critères de réussite, de réalisation, nombre de pratiquants"], ["**D'action**", "Ajouter un **repère visuel** ou **sonore**"]]],
      ["cmp", [["Intervenant novice pense d'abord à…", ["Consignes", "Temps", "Matériel", "Sécurité", "… et l'apprentissage en dernier"]], ["Intervenant expert pense d'abord à…", ["**L'apprentissage**", "Le dispositif", "Les consignes"]]]]
    ]}
  ],
  retenir: ["Alignement pédagogique : objectifs → activités → évaluation (Romainville)", "8 déterminants : population, objectif, but, dispositif, consignes, réussite, réalisation, variables", "SMART ; objectif = verbe + finalité + situation + comportement (Bloom)", "Dispositif humain, spatial, matériel, temporel ; sécurité physique et affective", "Réussite = combien (quantitatif) ; réalisation = comment (qualitatif)", "Variables : générales, critères, d'action ; défi optimal (Guadagnoli et Lee)"]
};

COURS.si_c3 = {
  hook: "On met en pratique : **corriger une situation mal construite**, puis **évaluer** les apprentissages (et la littératie physique).",
  sections: [
    { t: "Étude de cas : la situation de Maria", b: [
      ["p", "Maria, professeure d'EPS, enseigne le **handball en 6e**. Sa leçon porte sur la **passe à une main** : « faites 10 passes », par 2, balles dans le caddie."],
      ["tab", ["Déterminant", "Chez Maria", "Problème", "Proposition de correction"], [["Population", "Élèves de 6e", "OK", "—"], ["Objectif", "« La passe à une main »", "Pas de **verbe**, pas de **contexte**, pas de **finalité**", "Réaliser une passe à une main précise vers un partenaire démarqué pour faire avancer la balle vers la cible"], ["But", "Aucun", "**Manquant**", "Réussir 10 passes sans faire tomber la balle"], ["Consignes", "« Faites 10 passes »", "Trop pauvres", "Claires, positives, évolutives"], ["Dispositif humain", "Par 2", "OK", "Puis 2 contre 1 pour complexifier"], ["Dispositif spatial / temporel", "—", "**Manquants**", "Couloirs de 8-10 m ; 3 séries de 4 min avec retours"], ["Matériel", "Balles dans le caddie", "Incomplet", "1 ballon adapté par binôme, plots"], ["Critères", "—", "**Manquants**", "Réussite : 8 passes sur 10. Réalisation : bras armé, pied opposé devant, regarder le partenaire"], ["Variables", "—", "**Manquantes**", "Distance, défenseur, taille du ballon"]]],
      ["p", "La colonne « Proposition » est un exemple de correction : en examen, l'important est de **repérer les déterminants manquants** et de les compléter de façon cohérente."]
    ]},
    { t: "Évaluer la littératie physique : ALFAC", b: [
      ["p", "**ALFAC** : quand la recherche inspire la pratique. But : évaluer le **niveau en natation des 6-10 ans** pour donner de **meilleurs repères aux professionnels** et définir les **priorités et besoins** des enfants. Il prend en compte des compétences **psychosociales et motrices** (temps, distance)."],
      ["steps", ["**Tâches isolées**, par niveaux de 1 à 5 : entrée et sortie de l'eau, aller sous l'eau, flotter, respirer", "**Enchaînement** de tâches avec **prise de décision**", "Évaluation de la **qualité du parcours**"]]
    ]},
    { t: "Qu'est-ce qu'évaluer ?", b: [
      ["defs", [["Scallon (2007)", "Un **jugement** porté par un ou plusieurs évaluateurs sur les apprentissages d'un apprenant, à partir d'**informations sur des indicateurs précis**, pour **prendre des décisions** sur la suite de l'apprentissage"], ["Romainville (2017)", "**Mesurer puis apprécier**, à l'aide de **critères**, l'atteinte des objectifs d'enseignement"]]],
      ["steps", ["**Observation**", "**Analyse**", "**Décision**"]]
    ]},
    { t: "Qui, quand, quoi ?", b: [
      ["tab", ["Question", "Réponses"], [["**Qui** évalue ?", "L'enseignant ou l'entraîneur ; le sportif lui-même (**auto-évaluation**) ; les pairs (**co-évaluation**)"], ["**Quand** ?", "**Avant** : état des lieux (diagnostique) · **Pendant** : pour améliorer (formative) · **Après** : bilan (sommative)"], ["**Quoi** ?", "Des **performances**, des **compétences**, des **attitudes**, des **gestes techniques**"], ["**Comment** ?", "Directement (chrono, mesure), en auto- ou co-évaluation, avec des critères connus"]]],
      ["key", "Une évaluation sert toujours à **décider** de la suite : c'est le 3e temps de l'alignement pédagogique."]
    ]}
  ],
  retenir: ["Maria : il manque un objectif complet, un but, l'espace, le temps, les critères et les variables", "ALFAC : natation 6-10 ans, tâches isolées (niveaux 1-5) puis enchaînement et décision", "Scallon 2007 : jugement sur des indicateurs pour décider", "Romainville 2017 : mesurer puis apprécier ; observation → analyse → décision", "Avant (diagnostique), pendant (formative), après (sommative) ; auto- et co-évaluation"]
};
