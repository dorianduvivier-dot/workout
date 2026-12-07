/* Découverte des Médicaments et Produits de santé (Moodle S1 2026-2027)
   Sources : MAPS › Fiches de cours › 2022-2023 › Supmed (+ Entrainement › 2022-2023 › Supmed) */
const MOODLE_MAPS = "https://moodle.univ-lille.fr/course/view.php?id=35007";
const SUP_FC = F("1x7kRyvmHxYscY5lL9SY8Xl5opRHrXeKc");
const SUP_QCM = F("1_QKO-2yFZkSLWHnkcuFP0OW6Y0PPVXBC");
const SUP_ACC = F("1LfBXrABPBpgAYLfK39dwQrUTgEBxK6-I");
const SUP_CB = F("1ktTQEHgKTmc4VFF4fhkMUnk6gQBSOEWd");
const NO_SUP = "Pas de fiche Supmed 2022-2023 pour ce cours (il n'existait pas sous cette forme). Fiche rédigée à partir du programme et des fiches voisines : vérifie-la et complète-la avec le CM vidéo sur Moodle.";

const PHARMA = [
  /* ---------- 1. Réglementation (H. Lehmann) ---------- */
  { id: "p_regl", subj: "maps", title: "Réglementation du médicament (H. Lehmann)", parts: 2,
    src: "Fiche Supmed 2022-2023 n°2 « Introduction à la législation relative aux médicaments », parties 1 et 2.",
    files: [["Fiche Supmed partie 1", D("1_wh3KI0qqkwFngv4K7umVJI8_RWEnb52")], ["Fiche Supmed partie 2", D("1Tf6OgRoirLc0WANQX3b23eln-xuCewyc")], ["QCM sujet", D("11LpKbOl7MTpmm3-o8JoMQOk_Q_9fAbsJ")], ["QCM corrigé", D("1oaWrxly_BiMswMQaesmYXmTZ-3o0i7UD")], ["Annales classées (sujet)", D("1AkS3TNjvXmamW_xpCOCBMx2Itxih8MEq")], ["Annales classées (corrigé)", D("1vQ5-4rK8DmygjJ_tp1zFu0k5lr4mMvC2")], ["CM vidéo + tests (Moodle)", MOODLE_MAPS]],
    notions: ["Définition du médicament : article L.5111-1 du CSP et directive 2001/83/CE", "Monopole pharmaceutique", "Prescription facultative, médication officinale, listes I et II", "Stupéfiants, assimilés stupéfiants, médicaments d'exception", "Prescription restreinte : RH, PH, PIH, PRS, surveillance particulière", "Spécialités, préparations magistrales, officinales, hospitalières", "AMM nationale (ANSM) ou européenne (EMA), SMR, ASMR, prix et remboursement"],
    cards: [
      ["Quel article du CSP définit le médicament ?", "L'article L.5111-1 du Code de la santé publique."],
      ["Quelles sont les deux grandes façons d'être un médicament selon la définition légale ?", "Par présentation (présenté comme curatif ou préventif) et par fonction (diagnostic, ou restaurer/corriger/modifier des fonctions physiologiques par action pharmacologique, immunologique ou métabolique)."],
      ["Règlement et directive européens : quelle différence ?", "Le règlement s'applique directement et obligatoirement dans les 27 États ; la directive fixe des objectifs et laisse chaque État choisir ses moyens."],
      ["Quels sont les délais à retenir pour un stupéfiant ?", "Prescription 28 jours max (parfois 14 ou 7), délai de carence de 3 jours, ordonnances conservées 3 ans."],
      ["Que vérifie la HAS après l'AMM et à qui transmet-elle ses avis ?", "Le SMR, transmis à l'UNCAM (taux de remboursement), et l'ASMR, transmise au CEPS (négociation du prix)."],
      ["Qu'est-ce qu'une préparation magistrale ?", "Un médicament préparé en pharmacie selon une prescription médicale pour un malade déterminé."],
      ["Qu'est-ce qu'un médicament à prescription initiale hospitalière ?", "La première ordonnance doit venir d'un médecin hospitalier ; les renouvellements peuvent être faits par un médecin de ville."],
      { t: "qcm", q: "Une boîte avec un rectangle rouge « Uniquement sur ordonnance » contient un médicament :", o: ["De liste I", "De liste II", "D'exception", "Hors liste"], a: 0, e: "Liste II = liseré vert. Médicament d'exception = vignette blanche à liseré vert (ancienne présentation)." },
      { t: "qcm", q: "Durée maximale de prescription d'un hypnotique (ex. Imovane®) ?", o: ["4 semaines", "12 semaines", "28 jours renouvelables 11 fois", "1 an"], a: 0, e: "Anxiolytiques : 12 semaines. Liste I classique : 1 an." },
      { t: "qcm", q: "Lequel n'est PAS une obligation pour un assimilé stupéfiant ?", o: ["Ordonnance sécurisée", "Nombre de spécialités dans le carré", "Stockage au coffre", "Conservation de la copie 3 ans"], a: 2, e: "Pas de coffre, pas de registre, pas de délai de carence de 3 jours pour les assimilés." },
      { t: "qcm", q: "Les sétrons (ex. Zophren®) sont un exemple de :", o: ["Stupéfiants", "Médicaments d'exception", "Médicaments réservés à l'hôpital", "Médication officinale"], a: 1, e: "Remboursés uniquement pour les nausées et vomissements des chimio- et radiothérapies anticancéreuses (ordonnance bleue Cerfa 12708)." },
      { t: "qcm", q: "Qui délivre une AMM européenne par procédure centralisée ?", o: ["L'ANSM", "La HAS", "L'EMA", "Le CEPS"], a: 2, e: "L'EMA siège à Amsterdam depuis le Brexit (avant à Londres)." },
      { t: "qcm", q: "Quel taux de remboursement n'existe PAS ?", o: ["15 %", "30 %", "50 %", "65 %"], a: 2, e: "Taux possibles : 0, 15, 30, 65 et 100 %." },
      { t: "qcm", q: "Le Roaccutane® (isotrétinoïne) est classé :", o: ["Réservé à l'usage hospitalier", "Sous surveillance particulière pendant le traitement", "Stupéfiant", "Hors liste"], a: 1, e: "Test de grossesse sanguin chaque mois et carnet de suivi, car la molécule est très tératogène." },
      { t: "vf", q: "Un produit de désinfection des prothèses dentaires est un médicament.", v: false, e: "Exclu par la définition, comme les désinfectants des locaux. Un bain de bouche, en contact avec la muqueuse, est un médicament." },
      { t: "vf", q: "En cas de doute entre médicament et complément alimentaire, on applique le statut de médicament.", v: true, e: "C'est la législation la plus stricte qui l'emporte." },
      { t: "vf", q: "Une AMM est valable 5 ans puis, après renouvellement, pour une durée illimitée.", v: true, e: "Sauf données négatives de pharmacovigilance pouvant conduire à son retrait." },
      { t: "vf", q: "Les préparations magistrales doivent obtenir une AMM.", v: false, e: "Seules les spécialités pharmaceutiques ont besoin d'une AMM." },
      { t: "vf", q: "Pour la méthadone ou la Ritaline®, le nom de la pharmacie doit figurer sur l'ordonnance.", v: true, e: "Mesure contre le nomadisme pharmaceutique ; le patient reste libre de choisir sa pharmacie." },
      { t: "vf", q: "L'ANSM a été créée en 2012 après la loi Bertrand.", v: true, e: "Elle a remplacé l'AFSSAPS (après le scandale du Mediator®)." }
    ] },

  /* ---------- 2. Dispositifs médicaux (B. Decaudin) ---------- */
  { id: "p_dm", subj: "maps", title: "Dispositifs médicaux : définitions et mise sur le marché (B. Decaudin)", parts: 1,
    src: NO_SUP,
    files: [["CM vidéo (Moodle)", MOODLE_MAPS], ["Dossier Supmed 2022-2023", SUP_FC]],
    notions: ["Définition du dispositif médical (DM) et différence avec le médicament", "Règlements européens 2017/745 (DM) et 2017/746 (DM de diagnostic in vitro)", "Classes de risque I, IIa, IIb, III", "Marquage CE et organisme notifié (pas d'AMM)", "Matériovigilance (ANSM), remboursement (LPP, CNEDiMTS de la HAS)"],
    cards: [
      ["Qu'est-ce qui distingue un DM d'un médicament ?", "Le mode d'action principal : le DM agit par des moyens physiques ou mécaniques, pas pharmacologiques, immunologiques ou métaboliques."],
      ["Quels règlements européens encadrent les DM et les DMDIV ?", "Règlement (UE) 2017/745 pour les DM (applicable depuis mai 2021) et 2017/746 pour les DM de diagnostic in vitro (mai 2022)."],
      ["Quelles sont les 4 classes de risque des DM ?", "I (faible), IIa (modéré), IIb (élevé), III (le plus élevé)."],
      ["Quel est le rôle d'un organisme notifié ?", "Évaluer la conformité des DM à risque (Is, Im, IIa, IIb, III) avant le marquage CE ; en France, le GMED."],
      ["Comment s'appelle la vigilance des DM ?", "La matériovigilance (réactovigilance pour les DM de diagnostic in vitro), gérée par l'ANSM."],
      ["Quelle commission de la HAS évalue les DM en vue du remboursement ?", "La CNEDiMTS, qui donne un avis sur le service attendu (SA) et l'amélioration du service attendu (ASA) pour l'inscription sur la LPP."],
      { t: "qcm", q: "Un DM est mis sur le marché grâce à :", o: ["Une AMM de l'ANSM", "Un marquage CE", "Un avis de la HAS", "Un enregistrement à l'EMA"], a: 1, e: "Les DM n'ont pas d'AMM ; le marquage CE atteste leur conformité." },
      { t: "qcm", q: "Quel DM est de classe III ?", o: ["Compresse", "Lentille de contact", "Valve cardiaque", "Fauteuil roulant"], a: 2, e: "Les implants en contact avec le cœur sont dans la classe de risque la plus élevée." },
      { t: "qcm", q: "Un cathéter imprégné d'héparine (action accessoire) est :", o: ["Un médicament", "Un DM de classe I", "Un DM de classe III", "Un complément alimentaire"], a: 2, e: "DM incorporant une substance médicamenteuse à action accessoire : classe III." },
      { t: "qcm", q: "Pour quel DM le fabricant peut-il s'auto-certifier ?", o: ["Classe I non stérile sans fonction de mesure", "Classe IIa", "Classe IIb", "Classe III"], a: 0, e: "Toutes les autres classes nécessitent un organisme notifié." },
      { t: "vf", q: "Un test de grossesse est un DM de diagnostic in vitro.", v: true, e: "Il relève du règlement (UE) 2017/746." },
      { t: "vf", q: "Un logiciel peut être un dispositif médical.", v: true, e: "S'il a une finalité médicale définie par le fabricant (ex. aide au diagnostic)." },
      { t: "vf", q: "La durée d'utilisation « court terme » d'un DM correspond à moins de 60 minutes.", v: false, e: "< 60 min = temporaire ; court terme = jusqu'à 30 jours ; long terme = plus de 30 jours." },
      { t: "vf", q: "Les incidents graves liés à un DM se déclarent à l'ANSM.", v: true, e: "C'est la matériovigilance." }
    ] },

  /* ---------- 3. DM de la perfusion (M. Masse) ---------- */
  { id: "p_perf", subj: "maps", title: "Les dispositifs médicaux de la perfusion (M. Masse)", parts: 1,
    src: NO_SUP + " Le passage sur la perfusion intraveineuse vient de la fiche Supmed n°4 (voies parentérales).",
    files: [["CM vidéo (Moodle)", MOODLE_MAPS], ["Fiche Supmed voies parentérales (perfusion IV)", D("17oa7rJXzoQ5pMqIPjE54n2C_SnhvxY39")]],
    notions: ["Perfusion par gravité : perfuseur, compte-gouttes, régulateur", "Calcul du débit en gouttes/min (20 gouttes = 1 mL)", "Systèmes actifs : pousse-seringue électrique, pompe volumétrique, PCA", "Diffuseurs portables (élastomériques)", "Accès veineux : cathéter périphérique, PICC, cathéter central, chambre implantable", "Matériaux, interactions contenant-contenu et risques"],
    cards: [
      ["Combien de gouttes font 1 mL avec un perfuseur standard ?", "20 gouttes (60 avec un perfuseur pédiatrique à micro-gouttes)."],
      ["Calcule le débit pour 500 mL en 4 heures avec un perfuseur standard.", "500 × 20 / 240 ≈ 42 gouttes par minute."],
      ["Calcule le débit pour 1 L en 24 heures (perfuseur standard).", "1000 × 20 / 1440 ≈ 14 gouttes par minute."],
      ["De quoi est composé un perfuseur ?", "Perforateur, prise d'air (flacons rigides), chambre compte-gouttes, filtre, tubulure, régulateur à roulette, site d'injection, raccord Luer-lock."],
      ["Quand préfère-t-on un pousse-seringue électrique ?", "Pour de petits volumes à débit faible et très précis : médicaments puissants (catécholamines, anesthésiques, insuline IV, morphine)."],
      ["Qu'est-ce qu'un diffuseur élastomérique ?", "Un ballon élastique qui se rétracte et pousse la solution à débit fixe (capillaire calibré), sans électricité : perfusions à domicile."],
      ["Qu'est-ce qu'une chambre à cathéter implantable ?", "Un boîtier placé sous la peau, relié à un cathéter central, que l'on pique avec une aiguille de Huber ; pour les traitements longs comme la chimiothérapie."],
      { t: "qcm", q: "Quel facteur ne modifie PAS le débit d'une perfusion par gravité ?", o: ["La hauteur de la poche", "La viscosité du soluté", "Le calibre du cathéter", "La couleur de la tubulure"], a: 3, e: "Une tubulure opaque protège seulement les médicaments photosensibles." },
      { t: "qcm", q: "Quel cathéter périphérique est le plus fin ?", o: ["14G", "18G", "20G", "24G"], a: 3, e: "Plus le nombre de gauge est élevé, plus le cathéter est fin." },
      { t: "qcm", q: "Quel matériau peut adsorber l'insuline ou les dérivés nitrés ?", o: ["Le PVC", "Le verre de type I", "Le titane", "Le silicone médical"], a: 0, e: "D'où le choix de tubulures adaptées pour ces médicaments." },
      { t: "qcm", q: "Une pompe PCA sert à :", o: ["Perfuser des grands volumes de soluté", "Laisser le patient s'administrer des bolus d'antalgique", "Filtrer les bactéries", "Mesurer la pression veineuse"], a: 1, e: "PCA = analgésie contrôlée par le patient, dans des limites programmées." },
      { t: "vf", q: "On peut perfuser une solution huileuse par voie intraveineuse.", v: false, e: "Jamais de solution huileuse en IV ; seulement des émulsions huile dans eau." },
      { t: "vf", q: "Une pompe volumétrique possède des alarmes d'occlusion et d'air dans la ligne.", v: true, e: "C'est un de ses avantages par rapport à la gravité." },
      { t: "vf", q: "Le débit d'une perfusion par gravité est très précis.", v: false, e: "Il varie avec la hauteur, la position du patient, la viscosité… d'où les pompes pour les médicaments à risque." }
    ] },

  /* ---------- 4. Sources du médicament 1 (S. Sahpaz) ---------- */
  { id: "p_nat1", subj: "maps", title: "Sources du médicament : produits de santé naturels 1 (S. Sahpaz)", parts: 1,
    src: "Fiche Supmed 2022-2023 n°3 « Médicaments et produits de santé naturels », parties 1 et 2 (pages 1 à 19).",
    files: [["Fiche Supmed partie 1", D("1xF32JbedRUIUPtmmtOvqWSRlbWxJFZXp")], ["Fiche Supmed partie 2", D("1OcN-lrOr8XF3iv0GdihYC8EcqPw7HMIf")], ["QCM sujet", D("1vZr4n9kCIsCu61Qs9vCgyCu8slLpdQF2")], ["QCM corrigé", D("1KOSOcXznUMA5Z4NglxnayvrovR3H-Nbn")], ["CM vidéo (Moodle)", MOODLE_MAPS]],
    notions: ["Pharmacognosie : définition et histoire (Hippocrate, Dioscoride)", "Aspirine, dicoumarol, morphine : médicaments d'origine naturelle", "Statuts : médicament à base de plantes, complément alimentaire, DM", "Les 4 sources : végétaux, animaux, micro-organismes, organismes marins", "Stratégies de sélection : criblage, ethnopharmacologie, chimiotaxonomie, criblage écologique", "Production : extraction, hémisynthèse, biotechnologies ; classification des PA"],
    cards: [
      ["Que signifie « pharmacognosie » ?", "Pharmakon (remède/poison) + gnosis (connaissance) : l'étude des substances naturelles utilisées en thérapeutique."],
      ["Qui est considéré comme le père de la pharmacognosie et quelle est son œuvre ?", "Dioscoride, médecin grec du Ier siècle, auteur de De Materia Medica (plus de 500 plantes)."],
      ["Comment le dicoumarol a-t-il été découvert ?", "Par des hémorragies chez le bétail nourri de mélilot mal séché et moisi : la coumarine s'y dégrade en dicoumarol, un anti-vitamine K."],
      ["Donne les 3 statuts possibles d'un produit à base de plantes.", "Médicament à base de plantes (AMM, pharmacie), complément alimentaire (déclaration DGCCRF, vente libre), dispositif médical (action physique)."],
      ["Quelles sont les 4 grandes sources naturelles de principes actifs ?", "Végétaux, animaux, micro-organismes (bactéries, champignons) et organismes marins."],
      ["Qu'est-ce que la méthode ethnopharmacologique ?", "Partir de l'usage traditionnel d'une source naturelle par une population pour chercher la molécule active."],
      ["Qu'est-ce que l'hémisynthèse ?", "La modification chimique d'une molécule naturelle extraite pour obtenir un PA (ex. codéine à partir de la morphine)."],
      ["Quelles sont les 4 phases des essais cliniques ?", "I : sécurité chez des volontaires sains ; II : dose optimale chez des malades ; III : efficacité contre référence ou placebo ; IV : surveillance après l'AMM."],
      { t: "qcm", q: "Quelle proportion des principes actifs vient de sources naturelles ?", o: ["Environ 25 %", "Environ 54 %", "Environ 80 %", "Environ 95 %"], a: 1, e: "75 % si on compte aussi les excipients ; plus de 60 % des anticancéreux." },
      { t: "qcm", q: "Les héparines sont obtenues :", o: ["Par synthèse totale", "Par extraction à partir d'organes animaux", "Par fermentation de champignons", "À partir d'algues brunes"], a: 1, e: "Intestin de porc, poumon de bœuf : pas d'autre méthode d'obtention." },
      { t: "qcm", q: "Qui contrôle les compléments alimentaires à base de plantes ?", o: ["L'ANSM (AMM)", "La DGCCRF (déclaration) et l'ANSES (nutrivigilance)", "L'EMA", "La HAS"], a: 1, e: "Les médicaments à base de plantes, eux, ont une AMM de l'ANSM et sont vendus en pharmacie." },
      { t: "qcm", q: "La lidocaïne est :", o: ["Un produit naturel non modifié", "Un dérivé hémisynthétique", "Une molécule de synthèse totale inspirée de la cocaïne", "Une molécule produite par biotechnologie"], a: 2, e: "La warfarine, inspirée du dicoumarol, est dans la même catégorie." },
      { t: "qcm", q: "La streptomycine est produite par :", o: ["Une plante", "Une bactérie du sol (Streptomyces)", "Un mollusque marin", "Le pancréas de porc"], a: 1, e: "C'est un antituberculeux de la famille des aminosides." },
      { t: "qcm", q: "La biotechnologie « rouge » concerne :", o: ["L'agriculture", "La santé (médicaments par micro-organismes modifiés)", "La mer", "La dépollution"], a: 1, e: "Verte = agriculture, blanche = industrie, bleue = mer, jaune = environnement." },
      { t: "vf", q: "Un complément alimentaire peut être injecté.", v: false, e: "Voie orale uniquement (voie cutanée pour les cosmétiques)." },
      { t: "vf", q: "La morphine est aujourd'hui produite par synthèse chimique totale.", v: false, e: "Elle est toujours extraite du pavot somnifère." },
      { t: "vf", q: "La méthode chimiotaxonomique est la moins utilisée actuellement.", v: true, e: "On lui préfère le criblage biologique, souvent après une sélection ethnopharmacologique." },
      { t: "vf", q: "Le marc est la drogue végétale épuisée par le solvant.", v: true, e: "On le jette après la filtration." }
    ] },

  /* ---------- 5. Sources du médicament 2 (S. Sahpaz) ---------- */
  { id: "p_nat2", subj: "maps", title: "Sources du médicament : produits de santé naturels 2 (S. Sahpaz)", parts: 1,
    src: "Fiche Supmed 2022-2023 n°3 « Médicaments et produits de santé naturels », partie 3 (pages 20 à 36).",
    files: [["Fiche Supmed partie 3", D("1mGr76jV-rh91HTRvNFF-8-Oj3JX8GGun")], ["Annales classées (sujet)", D("1uEV7RWEvQ41r8esnQWcdbk0cp3jlUrTB")], ["Annales classées (corrigé)", D("1bG-p-O-Jgs2O8DcrLCWcUcAtPv8Evxlz")], ["CM vidéo (Moodle)", MOODLE_MAPS]],
    notions: ["Métabolites primaires et métabolites spécialisés (secondaires)", "Lipides, dérivés d'acides aminés, glucides (glucosamine, alginates)", "Terpènes : artémisinine, paclitaxel, glycyrrhizine", "Polyphénols : diosmine", "Alcaloïdes : morphine, codéine, vinblastine", "Phytothérapie, aromathérapie, homéopathie : principes et limites"],
    cards: [
      ["Différence entre métabolites primaires et spécialisés ?", "Primaires : vitaux, chez toutes les espèces, en grande quantité. Spécialisés : défense et adaptation, propres à une espèce, souvent peu abondants, principale source de médicaments."],
      ["D'où vient la glucosamine et à quoi sert-elle ?", "De la chitine de l'exosquelette des crustacés ; arthrose légère à modérée du genou."],
      ["Indications des alginates ?", "Par voie orale : reflux gastro-œsophagien (film protecteur). Par voie externe : hémostatiques et cicatrisants."],
      ["Comment sont classés les terpènes ?", "Selon le nombre d'unités isoprène (C5) : mono C10, sesqui C15, di C20, sester C25, tri C30, tétra C40."],
      ["Pourquoi Pierre Potier a-t-il utilisé l'if européen ?", "L'if du Pacifique donnait très peu de taxol et mourait ; les feuilles de l'if européen fournissent un précurseur qui donne par hémisynthèse le docétaxel (et le paclitaxel)."],
      ["Quels sont les 3 principes de l'homéopathie ?", "Similitude, infinitésimalité, globalité."],
      ["Qu'est-ce qu'une huile essentielle ?", "Un mélange de substances odorantes volatiles obtenu par entraînement à la vapeur d'eau, surtout des monoterpènes."],
      ["Comment a été découverte la vinblastine ?", "Par hasard en 1958, en cherchant un antidiabétique dans la pervenche de Madagascar : les extraits faisaient chuter les globules blancs."],
      { t: "qcm", q: "L'artémisinine est :", o: ["Un alcaloïde", "Un sesquiterpène", "Un polyphénol", "Un polysaccharide"], a: 1, e: "Issue de l'armoise annuelle, elle a valu le prix Nobel 2015 ; antipaludique." },
      { t: "qcm", q: "Le paclitaxel est un :", o: ["Monoterpène", "Diterpène", "Triterpène", "Alcaloïde indolique"], a: 1, e: "Diterpène à squelette taxane, poison du fuseau." },
      { t: "qcm", q: "La diosmine est utilisée pour :", o: ["Le paludisme", "L'insuffisance veineuse", "La toux sèche", "L'arthrose"], a: 1, e: "Flavonoïde des agrumes, veinotonique et vasculoprotecteur." },
      { t: "qcm", q: "Quelle plante interagit avec de nombreux médicaments en diminuant leur efficacité ?", o: ["Le millepertuis", "Le fenouil", "Le gingembre", "La lavande vraie"], a: 0, e: "Le millepertuis est utilisé dans la dépression mineure." },
      { t: "qcm", q: "La codéine est :", o: ["Un antalgique de palier III", "Un antalgique de palier II et un antitussif", "Un anticancéreux", "Un anticoagulant"], a: 1, e: "La morphine est de palier III ; l'héroïne est un dérivé illicite." },
      { t: "qcm", q: "L'énoxolone (génine de la glycyrrhizine) s'utilise :", o: ["Par voie orale au long cours", "Uniquement par voie locale", "En injection", "Comme antipaludique"], a: 1, e: "Anti-inflammatoire pour la gorge, les gencives, les hémorroïdes ; toxique par voie orale prolongée." },
      { t: "vf", q: "Les alcaloïdes sont des composés azotés plutôt basiques.", v: true, e: "Sous forme de sels ils sont solubles dans l'eau ; sous forme de bases, dans les solvants apolaires." },
      { t: "vf", q: "L'artémisinine s'utilise seule pour éviter les résistances.", v: false, e: "Toujours en association avec un antipaludique au mécanisme différent (ex. pipéraquine)." },
      { t: "vf", q: "Une huile fixe et une huile essentielle, c'est la même chose.", v: false, e: "Huile fixe = triglycérides (pression à froid) ; huile essentielle = substances volatiles (entraînement à la vapeur)." },
      { t: "vf", q: "La phytothérapie peut soigner une maladie grave en France.", v: false, e: "Elle est réservée aux troubles bénins et fonctionnels." }
    ] },

  /* ---------- 6. Formes galéniques : les ingrédients (P. Odou) ---------- */
  { id: "p_ingr", subj: "maps", title: "Formes galéniques : les ingrédients (P. Odou)", parts: 1,
    src: NO_SUP + " La partie sur les excipients des comprimés vient de la fiche Supmed n°5 (granulation et compression).",
    files: [["CM vidéo (Moodle)", MOODLE_MAPS], ["Fiche Supmed granulation (excipients)", D("1sLQL_YrPnvkQqfk7cOGO4gxdtAdkzGae")]],
    notions: ["Médicament = substance(s) active(s) + excipients, mis en forme galénique", "Principe actif : DCI, propriétés à connaître", "Excipient : définition, qualité pharmaceutique, excipients à effet notoire", "Rôles des excipients des formes solides : diluants, liants, désagrégeants, lubrifiants", "Excipients des formes liquides, semi-solides, stériles"],
    cards: [
      ["De quoi est composé un médicament ?", "D'une ou plusieurs substances actives et d'excipients, présentés sous une forme galénique."],
      ["Qu'est-ce qu'un excipient ?", "Tout composant du médicament autre que la substance active : il aide à fabriquer, administrer, conserver ou libérer le PA sans effet thérapeutique propre."],
      ["Qu'est-ce qu'un excipient à effet notoire ? Donne 3 exemples.", "Un excipient qui impose des précautions chez certains patients et doit être signalé : lactose, éthanol, aspartame, parabènes, saccharose, gluten…"],
      ["Rôle d'un désagrégeant ?", "Gonfler au contact de l'eau pour faire éclater le comprimé et libérer le PA (amidon, carboxyméthylcellulose)."],
      ["Pourquoi ajoute-t-on le lubrifiant juste avant la compression ?", "Il doit rester en fine couche à la surface des grains pour faciliter l'écoulement et le démoulage, sans gêner la cohésion."],
      ["Que veut dire DCI ?", "Dénomination commune internationale : nom officiel du principe actif, fixé par l'OMS."],
      { t: "qcm", q: "Quel excipient est un lubrifiant ?", o: ["Lactose", "Stéarate de magnésium", "Polyvinylpyrrolidone", "Carboxyméthylcellulose"], a: 1, e: "Lactose = diluant, PVP = liant, carboxyméthylcellulose = désagrégeant." },
      { t: "qcm", q: "Pourquoi l'aspartame est-il un excipient à effet notoire ?", o: ["Il contient du gluten", "C'est une source de phénylalanine", "Il est alcoolisé", "Il est allergisant comme les parabènes"], a: 1, e: "Dangereux en cas de phénylcétonurie." },
      { t: "qcm", q: "Dans quelle proportion utilise-t-on les lubrifiants ?", o: ["0,5 à 2 %", "10 à 20 %", "30 %", "50 %"], a: 0, e: "Une fine couche suffit." },
      { t: "qcm", q: "Un isotonisant sert à :", o: ["Colorer la solution", "Rendre la solution de même osmolarité que le sang ou les larmes", "Faire mousser", "Ralentir la libération"], a: 1, e: "Indispensable pour les injectables et les collyres (NaCl, glucose)." },
      { t: "vf", q: "Un excipient doit en principe être dépourvu d'activité pharmacologique à la dose utilisée.", v: true, e: "Il ne soigne pas : il sert la formulation." },
      { t: "vf", q: "Les collyres unidoses contiennent toujours des conservateurs.", v: false, e: "Au contraire, l'intérêt des unidoses est de s'en passer (conservateurs irritants pour l'œil)." },
      { t: "vf", q: "Le lactose sert de diluant dans de nombreux comprimés.", v: true, e: "Il doit être signalé (excipient à effet notoire)." }
    ] },

  /* ---------- 7. Production, formes, conditionnement (P. Odou) ---------- */
  { id: "p_form", subj: "maps", title: "Production des médicaments, formes pharmaceutiques et conditionnement (P. Odou)", parts: 1,
    src: "Partie « fabrication des comprimés » : fiche Supmed 2022-2023 n°5 (granulation et compression). " + NO_SUP.replace("Pas de fiche Supmed 2022-2023 pour ce cours", "Le reste (production, formes, conditionnement) n'a pas de fiche Supmed 2022-2023"),
    files: [["Fiche Supmed granulation et compression", D("1sLQL_YrPnvkQqfk7cOGO4gxdtAdkzGae")], ["QCM sujet", D("1chvoF_l_ZsUY0hcFn9Y4-beBIzCv4LYe")], ["QCM corrigé", D("1oBdrn9-4bIbOMa2aTN4KMDypkEeZijsb")], ["Annales classées (sujet)", D("1IyJYnxnNrXZIoo7mPMcX8Ydq61pjBSSj")], ["Annales classées (corrigé)", D("1hdGcgy7h9cPZu8WEG75Ws1hoJ5_V47dx")], ["CM vidéo (Moodle)", MOODLE_MAPS]],
    notions: ["Production : établissement pharmaceutique, pharmacien responsable, BPF, lots", "Comprimés : machines alternatives et rotatives, propriétés des poudres", "Compression directe ou granulation (humide, sèche)", "Principales formes pharmaceutiques par voie", "Conditionnement primaire, secondaire, étiquetage"],
    cards: [
      ["Quelles sont les 4 étapes du cycle de compression ?", "Remplissage, arasage, compression, éjection."],
      ["Machine alternative et machine rotative : qu'est-ce qui bouge ?", "Alternative : sabot mobile, matrice fixe (1500-6000 cp/h). Rotative : sabot fixe, matrice mobile (centaines de milliers par heure)."],
      ["Pourquoi granuler une poudre avant de la comprimer ?", "Pour améliorer sa fluidité et sa compressibilité, chasser l'air et limiter le démélange."],
      ["Quelles sont les étapes de la granulation humide ?", "Mouillage, granulation (granulateur oscillant), séchage (étuve ou lit d'air fluidisé), tamisage puis ajout du lubrifiant."],
      ["Quand utilise-t-on la granulation sèche ?", "Quand le PA ne supporte pas l'eau (hydrolysable) ou la chaleur du séchage (thermolabile) : compactage en briquettes ou plaquettes puis broyage."],
      ["Différence entre conditionnement primaire et secondaire ?", "Primaire : en contact avec le médicament (blister, flacon, ampoule). Secondaire : boîte extérieure avec la notice."],
      ["Qui est responsable de la libération d'un lot de médicaments ?", "Le pharmacien responsable de l'établissement pharmaceutique, après le contrôle qualité."],
      { t: "qcm", q: "Une machine rotative a :", o: ["Un sabot mobile et une matrice fixe", "Un sabot fixe et une matrice mobile", "Un sabot et une matrice fixes", "Un seul poinçon"], a: 1, e: "C'est l'inverse pour la machine alternative." },
      { t: "qcm", q: "Le comportement idéal d'une poudre à comprimer est :", o: ["Élastique", "Plastique", "Friable", "Collant"], a: 1, e: "Plastique : l'énergie sert à déformer et à créer des liens permanents (balle de ping-pong)." },
      { t: "qcm", q: "Les granulés « en croûtes » sont obtenus avec :", o: ["Un solvant (eau, éthanol)", "Un liquide agglutinant (PVP)", "Un compacteur", "Un lubrifiant"], a: 0, e: "Avec un liquide agglutinant, on obtient des granulés agglutinés." },
      { t: "qcm", q: "Laquelle est une forme pour la voie parentérale ?", o: ["Gélule", "Lyophilisat pour solution injectable", "Ovule", "Sirop"], a: 1, e: "Les formes parentérales sont stériles et apyrogènes." },
      { t: "qcm", q: "Que trouve-t-on sur le conditionnement primaire d'un blister ?", o: ["Seulement la notice", "Le nom, le dosage, le lot et la péremption", "Rien", "Le prix"], a: 1, e: "Le numéro de lot et la péremption permettent la traçabilité." },
      { t: "vf", q: "La compression directe est la stratégie la plus rapide et la moins chère.", v: true, e: "Mais elle n'est possible que si la poudre s'écoule et se comprime bien." },
      { t: "vf", q: "Un comprimé doit être le plus dur possible.", v: false, e: "Assez dur pour le transport, mais pas trop pour pouvoir se désagréger dans le tube digestif." },
      { t: "vf", q: "Le lit d'air fluidisé permet de mouiller, granuler et sécher dans le même appareil.", v: true, e: "Plus cher, mais on évite les transferts entre 3 appareils." }
    ] },

  /* ---------- 8. Opérations pharmaceutiques (J. Siepmann) ---------- */
  { id: "p_ops", subj: "maps", title: "Les opérations pharmaceutiques (J. Siepmann)", parts: 2,
    src: "Fiche Supmed 2022-2023 n°1 « Les opérations pharmaceutiques », parties 1 et 2.",
    files: [["Fiche Supmed partie 1", D("1XyLYILb935OhPiJNv8hf8axJ7jhrQ175")], ["Fiche Supmed partie 2", D("16CyRCWHW7sMiVPDHcwvy71lpYJB4AZuB")], ["QCM sujet", D("1i-nszLoQEaOGG1jqHooK2EtDlIy4OZM7")], ["QCM corrigé", D("1MHuLkd8CvWtwxiQTQpZIS77WgeUO2rxF")], ["Annales classées (sujet)", D("11wjyPRp3KzdnJOhOfxo83YII7hIkHHkL")], ["Annales classées (corrigé)", D("1MLwphZLjHPIdMRPkQyVw5VJ-JanUG6Av")], ["CM vidéo (Moodle)", MOODLE_MAPS]],
    notions: ["Dessiccation : types d'eau, loi de Dalton, croûtage, méthodes, lyophilisation, contrôles", "Broyage : tailles, intérêts, choix du broyeur, mécanismes et appareils, tamisage", "Mélange : homogénéité, démélange, facteurs, mélangeurs, contrôle", "Dissolution : loi de Noyes-Whitney, solubilité, pH, polymorphisme", "Dissolution extractive : macération, digestion, décoction, infusion, lixiviation", "Filtration : criblage et adsorption, filtration stérilisante 0,22 µm, point de bulle"],
    cards: [
      ["Écris la loi de Dalton et explique Pm et Pt.", "M = k·S·(Pm − Pt)/P. Pm : tension de vapeur saturante (augmente avec la température) ; Pt : pression partielle de vapeur d'eau de l'air ambiant."],
      ["Comment accélérer un séchage d'après la loi de Dalton ?", "Augmenter la surface (étaler), la température, diminuer la pression partielle de vapeur (évacuer les vapeurs) et la pression totale (vide partiel)."],
      ["Qu'est-ce que le croûtage ?", "Une croûte sèche en surface qui retient l'eau à l'intérieur, quand l'évaporation est plus rapide que la diffusion de l'eau dans le solide."],
      ["Quelles sont les 3 étapes de la lyophilisation ?", "Congélation, sublimation, condensation."],
      ["Quelle est la méthode de référence pour doser l'eau résiduelle ?", "Le titrage de Karl Fischer."],
      ["Donne les seuils de taille de la pulvérisation, de la micronisation et du nanobroyage.", "< 1250 µm, < 10 µm, < 100 nm."],
      ["Quel mécanisme de broyage pour une substance fibreuse ? Et molle ou pâteuse ?", "Fibreuse : cisaillement ou arrachement. Molle ou pâteuse : attrition (écrasement + cisaillement)."],
      ["Écris la loi de Noyes-Whitney.", "Vd = K × S × (Cs − C) : vitesse de dissolution, surface de contact, concentration à saturation, concentration à l'instant t."],
      ["Quelle est la taille des pores d'une filtration stérilisante ?", "0,22 µm."],
      ["Qu'est-ce que le point de bulle ?", "La pression à appliquer pour voir apparaître les premières bulles à travers le filtre : il vérifie l'intégrité du filtre avant et après la filtration."],
      ["Différence entre décoction et infusion ?", "Décoction : la drogue est maintenue dans l'eau à ébullition (15-30 min). Infusion : on verse l'eau bouillante sur la drogue et on laisse refroidir."],
      { t: "qcm", q: "Quelle eau est la plus difficile à éliminer sans abîmer le produit ?", o: ["L'eau libre", "L'eau d'adsorption", "L'eau de cristallisation", "L'eau de lavage"], a: 2, e: "Elle fait partie du cristal : l'enlever casse la structure cristalline." },
      { t: "qcm", q: "Quel séchoir évite le croûtage grâce à un air de plus en plus chaud et sec ?", o: ["Séchoir discontinu", "Séchoir à bandes à contre-courant", "Armoire à vide", "Lampes infrarouges"], a: 1, e: "Le produit et l'air circulent en sens opposé." },
      { t: "qcm", q: "Le broyeur à boulets est déconseillé pour les produits :", o: ["Durs", "Thermosensibles", "Secs", "Minéraux"], a: 1, e: "Il fournit beaucoup d'énergie et chauffe beaucoup (réaction exothermique)." },
      { t: "qcm", q: "Un broyeur à couteaux ou à hélices agit par :", o: ["Écrasement seul", "Percussion et cisaillement", "Attrition", "Arrachement"], a: 1, e: "Notion tombée 3 fois au concours d'après Supmed." },
      { t: "qcm", q: "Liquide + grande quantité de solide insoluble donne :", o: ["Une suspension", "Une émulsion", "Une pâte (malaxage)", "Une solution"], a: 2, e: "Peu de solide insoluble donnerait une suspension." },
      { t: "qcm", q: "La solubilité d'une base faible augmente quand :", o: ["Le pH augmente", "Le pH diminue", "La viscosité augmente", "La surface diminue"], a: 1, e: "Une base faible s'ionise en milieu acide ; un acide faible, en milieu basique." },
      { t: "qcm", q: "La macération se fait :", o: ["À ébullition", "À température ambiante", "Entre 25 et 100 °C pendant 1 à 15 h", "À froid de haut en bas dans une colonne"], a: 1, e: "Digestion = 25-100 °C ; lixiviation = à froid, de haut en bas." },
      { t: "qcm", q: "Un filtre en profondeur retient les particules par :", o: ["Criblage uniquement", "Adsorption électrostatique", "Osmose", "Centrifugation"], a: 1, e: "Un changement de débit ou de pression peut provoquer un relargage." },
      { t: "qcm", q: "Pour un mélange de poudres, le dosage du PA doit être compris entre :", o: ["50 et 150 %", "90 et 110 % en industrie", "95 et 105 %", "99 et 101 %"], a: 2, e: "± 5 % (± 10 % toléré à l'hôpital)." },
      { t: "vf", q: "La lyophilisation utilise le point triple de l'eau pour passer de la glace à la vapeur sans état liquide.", v: true, e: "C'est une sublimation." },
      { t: "vf", q: "Une forme amorphe est moins soluble qu'une forme cristalline.", v: false, e: "Plus la cristallinité est faible, plus le produit est soluble (ex. insuline rapide)." },
      { t: "vf", q: "Une particule sphérique est la forme idéale pour un bon mélange.", v: true, e: "Les particules isométriques s'écoulent mieux et se bloquent moins." },
      { t: "vf", q: "Augmenter la viscosité accélère la dissolution.", v: false, e: "Le liquide se renouvelle moins à la surface du solide : la dissolution ralentit." },
      { t: "vf", q: "L'élévation de la température et de la différence de pression facilitent la filtration.", v: true, e: "Quand le produit supporte la chaleur." }
    ] },

  /* ---------- 9. Voie parentérale (T. Dine) ---------- */
  { id: "p_parent", subj: "maps", title: "Les voies d'administration : voie parentérale (T. Dine)", parts: 1,
    src: "Fiche Supmed 2022-2023 n°4 « Les voies d'administration parentérales », parties 1 et 2.",
    files: [["Fiche Supmed partie 1", D("1AnZQ0CzNurYZuJOL1ObMcu5BBnAMl_VG")], ["Fiche Supmed partie 2", D("17oa7rJXzoQ5pMqIPjE54n2C_SnhvxY39")], ["QCM sujet", D("1dzn41t4eGD4VtqCbz9YCDjEimbPoUmN3")], ["QCM corrigé", D("1lYX7BZLtSdqUj9je3MTy5mvYLB82ri2O")], ["Annales classées (sujet)", D("1dQHSOeIxzOYaW7ayLun5O7sagRv4ykYn")], ["Annales classées (corrigé)", D("1CjbxOKPmtIKn6iHuItnvGUpJU0q9mLYH")], ["CM vidéo (Moodle)", MOODLE_MAPS]],
    notions: ["Voies entérales et parentérales ; effet systémique ou local", "Pourquoi remplacer la voie orale", "Voie transdermique (patchs) et intradermique (BCG)", "Voies sous-cutanée et intramusculaire", "Voies intraveineuse (biodisponibilité 100 %) et artérielle", "Voies locales : pulmonaire, nasale, oculaire, vaginale, cutanée…"],
    cards: [
      ["Que signifie « parentérale » ?", "Para = à côté : toutes les voies qui ne passent pas par le tube digestif."],
      ["Quels sont les avantages d'un patch transdermique ?", "Observance, discrétion, libération lente et constante sans pic, pas d'effet de premier passage intestinal ni hépatique."],
      ["Pourquoi ne faut-il jamais couper un patch ?", "La matrice fuit : perte d'efficacité et dose incontrôlée."],
      ["Quel est le seul vaccin injecté en intradermique ?", "Le BCG (tuberculose), sur la face postéro-externe du bras."],
      ["Citez 3 médicaments injectés en sous-cutanée.", "Insuline, héparines de bas poids moléculaire, morphine (aussi EPO, certains vaccins)."],
      ["Où peut-on faire une injection intramusculaire ? Quelle précaution chez l'enfant ?", "Deltoïde, moyen fessier, vaste externe de la cuisse. Jamais dans la fesse avant 2 ans (nerf sciatique)."],
      ["Qu'est-ce qu'un bolus ?", "Une injection IV directe rapide (flash), en moins d'une minute, pour les urgences (ex. adrénaline dans l'arrêt cardiaque)."],
      ["Qu'est-ce qu'une extravasation ?", "Le produit injecté passe hors de la veine et diffuse dans les tissus (toxicité, fibrose)."],
      ["Pourquoi la voie pulmonaire est-elle rapide mais peu précise ?", "Muqueuse très fine et immense surface d'échange, mais seulement 10 à 20 % de la dose atteint les alvéoles."],
      { t: "qcm", q: "Quelle voie a une biodisponibilité de 100 % ?", o: ["Sous-cutanée", "Intramusculaire", "Intraveineuse", "Transdermique"], a: 2, e: "Le PA est injecté directement dans la circulation : pas d'étape d'absorption." },
      { t: "qcm", q: "Laquelle n'est PAS une voie d'urgence ?", o: ["Intraveineuse", "Pulmonaire", "Sous-cutanée", "Nasale (effet rapide)"], a: 2, e: "La résorption sous-cutanée est lente et progressive." },
      { t: "qcm", q: "Que ne peut-on JAMAIS injecter en intraveineuse ?", o: ["Une solution isotonique", "Une émulsion huile dans eau", "Une solution huileuse", "Du NaCl 0,9 %"], a: 2, e: "Les solutions huileuses passent en intramusculaire, jamais en IV." },
      { t: "qcm", q: "Le fentanyl en patch se change toutes les :", o: ["24 h", "48 h", "72 h", "Semaines"], a: 2, e: "Il est 100 fois plus actif que la morphine." },
      { t: "qcm", q: "Quel facteur augmente la résorption transdermique ?", o: ["Une peau sèche et âgée", "Une température corporelle élevée", "Une peau épaisse", "Un PA très ionisé"], a: 1, e: "Seule la forme non ionisée traverse ; une peau lésée ou rasée absorbe aussi plus vite." },
      { t: "qcm", q: "Le Nexplanon® est :", o: ["Un patch contraceptif", "Un implant sous-cutané contraceptif de 3 ans", "Un anneau vaginal", "Un implant biodégradable contre le cancer de la prostate"], a: 1, e: "Non biodégradable et radio-opaque ; Zoladex® = implant biodégradable (prostate)." },
      { t: "qcm", q: "Un collyre bêtabloquant contre le glaucome peut provoquer :", o: ["Une hypertension", "Une baisse de la pression artérielle", "Une hyperglycémie", "Rien en dehors de l'œil"], a: 1, e: "La muqueuse oculaire est très vascularisée : effets systémiques possibles." },
      { t: "vf", q: "L'intramusculaire accepte des solutions aqueuses et huileuses.", v: true, e: "Les formes huileuses servent souvent de formes retard." },
      { t: "vf", q: "En sous-cutanée, on peut injecter rapidement 5 mL en une fois.", v: false, e: "En injection rapide, 1 mL maximum ; les volumes plus grands se font en perfusion sous-cutanée lente." },
      { t: "vf", q: "La voie artérielle est pratiquée par un médecin expérimenté, en milieu hospitalier.", v: true, e: "Angiographie, thrombolyse d'un caillot artériel, vasodilatateur." },
      { t: "vf", q: "La voie auriculaire peut être utilisée pour un effet systémique.", v: false, e: "Uniquement un effet local." }
    ] },

  /* ---------- 10. Voie entérale (L. Nawrocki) ---------- */
  { id: "p_enter", subj: "maps", title: "Les voies d'administration : voie entérale (L. Nawrocki)", parts: 1,
    src: "Fiche Supmed 2022-2023 n°7 « Voies d'administration entérales, devenir du médicament ».",
    files: [["Fiche Supmed", D("1kuNc9lQ3V-oy4XPQ-ea7znVwIe6LyGVk")], ["QCM sujet", D("1W_t8Lee-UJsZp54H6t4bgGHA8zEIRYAS")], ["QCM corrigé", D("1IG2n3nRXFXG7pB_pqI-DfXMJyALFjCXZ")], ["Annales classées (sujet)", D("1yUdyZ97rwGR58mQP3gT06jctV46rtxhU")], ["Annales classées (corrigé)", D("1kJ5wEVVLC4WT7q0qIisMkOrx6WMUvfDn")], ["CM vidéo (Moodle)", MOODLE_MAPS]],
    notions: ["Les voies entérales : orale, sublinguale, rectale (+ buccale, sonde)", "Parcours du médicament : veine porte, foie, veine cave", "Avantages et inconvénients de chaque voie", "Absorption gastrique et intestinale", "Biodisponibilité et facteurs de variation (P-gp, cytochromes P450, aliments)", "Diffusion passive (loi de Fick) et transport actif"],
    cards: [
      ["Quelles sont les 3 voies entérales principales ?", "Orale (per os), sublinguale et rectale (la voie buccale est accessoire)."],
      ["Quel trajet suit un médicament pris par voie sublinguale ?", "Veines ranines → veine linguale → veine jugulaire externe → veine cave supérieure → cœur, sans passer par le foie."],
      ["Pourquoi la voie rectale évite-t-elle en partie le premier passage hépatique ?", "Environ 50 % du PA passe par la veine hémorroïdale inférieure, qui rejoint directement la veine cave."],
      ["Définis la biodisponibilité.", "La fraction du PA administré qui atteint la circulation générale sous forme inchangée (100 % en IV)."],
      ["Quel est le rôle de la glycoprotéine P intestinale ?", "Elle renvoie les substances étrangères, dont certains médicaments, vers la lumière intestinale : elle limite leur absorption."],
      ["Pourquoi l'intestin absorbe-t-il la majorité des médicaments ?", "Surface d'environ 200 m², débit sanguin de 1 L/min et pH alcalin où les bases faibles sont non ionisées."],
      ["Donne la loi de Fick.", "D = K × S × ΔC / E : la diffusion augmente avec la surface et la différence de concentration, diminue avec l'épaisseur de la membrane."],
      ["Caractéristiques de la diffusion passive ?", "Pas d'énergie, non spécifique, non saturable, dans le sens du gradient de concentration ; molécules non ionisées et liposolubles."],
      { t: "qcm", q: "La trinitrine en cas de crise d'angor se prend :", o: ["Par voie orale", "Par voie sublinguale", "Par voie rectale", "En intramusculaire"], a: 1, e: "Action rapide, sans premier passage hépatique." },
      { t: "qcm", q: "Quelle molécule est absorbée au niveau de l'estomac ?", o: ["Une base faible", "Un acide faible", "Une molécule très ionisée", "Une protéine"], a: 1, e: "En milieu acide, les acides faibles sont non ionisés." },
      { t: "qcm", q: "Le jus de pamplemousse :", o: ["Active la P-gp et diminue l'absorption", "Inhibe la P-gp et augmente l'absorption et la toxicité", "N'a aucun effet", "Détruit les comprimés"], a: 1, e: "C'est pour cela qu'on déconseille de l'associer aux médicaments." },
      { t: "qcm", q: "Les tétracyclines doivent être prises :", o: ["Avec du lait", "À distance des repas et des laitages", "Pendant le repas", "Au coucher avec un pansement gastrique"], a: 1, e: "Le calcium forme des complexes qui réduisent leur absorption." },
      { t: "qcm", q: "Le transport actif est :", o: ["Non saturable", "Sans consommation d'énergie", "Spécifique et saturable", "Le mécanisme principal des médicaments"], a: 2, e: "Il concerne surtout certains acides aminés, peptides et sucres." },
      { t: "qcm", q: "Une sonde digestive est contre-indiquée en cas de :", o: ["Coma", "Brûlures étendues", "Occlusion intestinale", "Dénutrition"], a: 2, e: "Si les fonctions digestives sont altérées, on passe par la voie parentérale." },
      { t: "vf", q: "La biodisponibilité par voie orale est toujours inférieure à 100 %.", v: true, e: "Pertes digestives, premier passage intestinal et hépatique." },
      { t: "vf", q: "Les anti-inflammatoires se prennent de préférence pendant le repas.", v: true, e: "La masse alimentaire protège la muqueuse gastrique." },
      { t: "vf", q: "Les cytochromes P450 ont la même activité chez tous les individus.", v: false, e: "Polymorphisme génétique et influence du tabac et de l'alcool : grandes variations interindividuelles." },
      { t: "vf", q: "La voie buccale (bucco-pharyngée) sert uniquement à un effet local.", v: true, e: "Antalgique, antiseptique, anti-inflammatoire en dentaire et ORL." }
    ] }
];
CHAPTERS.push(...PHARMA);

Object.assign(REVIEWS, {
  qcmMAPS: { title: "QCM Supmed : médicaments et produits de santé", type: "annale",
    chapters: ["p_regl", "p_nat1", "p_nat2", "p_form", "p_ops", "p_parent", "p_enter"],
    files: [["Dossier QCM Supmed 2022-2023", SUP_QCM], ["Annales classées corrigées", SUP_ACC]],
    notions: ["Un QCM Supmed par cours vu cette semaine (sujet puis corrigé)", "Commence par ceux des cours vus en semaine 4 (réglementation, produits naturels)", "Note chaque erreur dans la fiche du chapitre", "Saute les QCM des chapitres hors programme (circuit du médicament, découverte et impact, pharmacien polytechnicien, prise en charge en établissement)"] },
  annMAPS: { title: "Concours blanc MAPS en conditions réelles", type: "annale",
    chapters: ["p_regl", "p_nat1", "p_nat2", "p_ops", "p_parent", "p_enter", "p_form"],
    files: [["Sujet ECB1 MAPS", D("12bpAWzYfNfn5Z4NNnI6y8iAG_DUVTpsC")], ["Corrigé ECB1 MAPS", D("1WXvTpoLTxLeBnBNzsFqEiqv73TXMVzvH")], ["Dossier concours blancs", SUP_CB], ["QCM Supmed par chapitre", SUP_QCM], ["Annales classées corrigées", SUP_ACC]],
    notions: ["Fais le concours blanc sans notes, chronométré (1h15 max), puis corrige-le",  "Saute les questions des chapitres 2022-2023 absents de ton programme", "Corrige avec le corrigé et reporte tes points perdus", "Les dispositifs médicaux et les ingrédients n'ont pas d'annales : refais leurs cartes à la place"] },
  bilanPharma: { title: "Bilan de la semaine 5 : médicaments et produits de santé", type: "bilan",
    chapters: ["p_regl", "p_dm", "p_perf", "p_nat1", "p_nat2", "p_ingr", "p_form", "p_ops", "p_parent", "p_enter"],
    notions: ["Interro notée sur les 10 cours de la semaine", "Refaire de mémoire : listes I et II, stupéfiants, loi de Dalton, Noyes-Whitney, trajets sublingual et rectal", "Comparer les voies (rapidité, biodisponibilité, exemples)", "Lister ce qui reste flou pour le revoir avant l'examen"] }
});

/* Semaine 5 : lun. 30 nov. → ven. 4 déc. (v7 : évals de physio et d'APSA cette semaine-là ; physio révisée en semaine 4, réglementation et produits naturels revenus ici) */
const W5_VERSION = 7;
SCHEDULE.push([
  ["flashEval", "p_regl:1", "p_regl:2", "p_nat1:1+p_nat2:1"],
  ["p_dm:1+p_perf:1", "revSI"],
  ["p_ingr:1+p_form:1", "p_ops:1", "p_ops:2", "revPsy"],
  ["p_parent:1", "p_enter:1", "revBio", "annMAPS"],
  ["annSoc", "bilanPharma"]
]);
