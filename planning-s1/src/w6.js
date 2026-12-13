/* Semaines 6 et 7 (déc. 2026) : APSA passées et retirées, TD remplacés par des fiches de calculs,
   cours manquant du module ajouté (pharmacie hospitalière), révision de toutes les matières. */

/* ---------- 1. Retrait des APSA et des TD ---------- */
const DROPPED = ["gr", "sa", "co", "tdbio", "tdadcp", "rf_c1", "rf_c2", "rf_c3"];
const TD_CARDS = {};
["tdbio", "tdadcp"].forEach(id => { const c = CHAPTERS.find(x => x.id === id); TD_CARDS[id] = c ? c.cards.slice() : []; });
DROPPED.forEach(id => { const i = CHAPTERS.findIndex(c => c.id === id); if (i >= 0) CHAPTERS.splice(i, 1); delete KP[id]; });

/* ---------- 2. Fiches de calculs (remplacent les TD) ---------- */
CHAPTERS.push(
  { id: "calc_adcp", subj: "adcp", title: "Calculs à savoir : condition physique", parts: 1, files: [],
    src: "Les calculs importants des TD de condition physique, à savoir refaire sans le corrigé.",
    notions: ["MET et dépense énergétique", "DEJ, NMR, DEAP, NAP", "QA et QR", "IMC, FCmax, intensité relative"],
    cards: TD_CARDS.tdadcp.concat([
      ["Comment calcule-t-on une dépense en kcal à partir des MET ?", "MET × 3,5 × masse = mL d'O2/min ; ÷ 1000 pour avoir des litres ; × 5 kcal par litre d'O2 ; × durée en minutes."],
      ["Formule du NAP et interprétation ?", "NAP = DEJ / NMR : ≈ 1,2 sédentaire, > 1,67 actif."],
      { t: "qcm", q: "QA = 0,9 et QR = 0,85 : la situation est", o: ["Favorable à la perte de poids", "Favorable à la prise de poids", "Neutre", "Impossible"], a: 0, e: "QA > QR = perte de poids ; QA < QR = risque de prise de poids." },
      { t: "qcm", q: "1 L d'O2 consommé correspond à environ :", o: ["1 kcal", "3,5 kcal", "5 kcal", "9 kcal"], a: 2, e: "1 MET = 3,5 mL O2/min/kg." }
    ]) },
  { id: "calc_bio", subj: "bio", title: "Calculs à savoir : biomécanique", parts: 1, files: [],
    src: "Les formules et calculs importants de biomécanique, à savoir refaire sans le corrigé.",
    notions: ["Conversions et projections", "Vitesse, accélération", "Forces, moments, équilibre", "Impulsion, quantité de mouvement", "Travail, puissance, énergies"],
    cards: TD_CARDS.tdbio.concat([
      ["Calcule le moment d'une force de 200 N appliquée à 0,4 m, perpendiculairement.", "M = F × d = 200 × 0,4 = 80 N·m."],
      ["Énergie cinétique d'un sprinteur de 80 kg à 10 m/s ?", "Ec = ½ × 80 × 10² = 4000 J."],
      { t: "qcm", q: "Un sauteur de 70 kg s'élève de 0,5 m (g = 10). Son Epp augmente de :", o: ["35 J", "350 J", "700 J", "3500 J"], a: 1, e: "Epp = m × g × h = 70 × 10 × 0,5 = 350 J." },
      { t: "qcm", q: "Un cycliste développe 250 N à 8 m/s. Sa puissance :", o: ["31 W", "250 W", "2000 W", "20 000 W"], a: 2, e: "P = F × v = 250 × 8 = 2000 W." }
    ]) }
);
KP.calc_adcp = ["**1 MET = 3,5 mL O2/min/kg** ; **1 L O2 ≈ 5 kcal** ; dépense = MET × 3,5 × masse (mL/min) → ÷ 1000 × 5 × minutes", "Repos d'un adulte de 60 kg : 3,5 × 60 = 210 mL/min → 1,05 kcal/min ≈ **1512 kcal/jour**", "Ex. : 70 kg à 10 MET pendant 1 h → 10 × 3,5 × 70 = 2450 mL/min → 2,45 × 5 × 60 ≈ **735 kcal**", "**DEJ = NMR + TIA (~10 %) + DEAP** ; **DEAP = DEJ × 0,9 − NMR**", "**NAP = DEJ / NMR** : sédentaire ≈ 1,2 ; actif > 1,67 (ex. 2700 / 1500 = 1,8)", "**QA = %G × 1 + %L × 0,7 + %P × 0,82** (ex. 55/35/10 → 0,877) ; **QA < QR = prise de poids**, QA > QR = perte", "**IMC = poids / taille²** : normal 18,5-24,9 ; surpoids 25-29,9 ; obésité ≥ 30 (ex. 81 kg, 1,80 m → 25)", "**FCmax = 220 − âge** ; intensité relative = consommation / VO2max (ex. 2 / 2,5 = 80 %)", "kcal/g : glucides 4, protides 4, lipides 9, alcool 7 ; 1 kcal = 4,18 kJ"];
KP.calc_bio = ["Méthode : **système → référentiel → bilan des forces**", "**km/h ÷ 3,6 = m/s** (72 km/h = 20 m/s) ; **P = m × g** (g ≈ 9,81)", "Projections : **x = l cos θ ; y = l sin θ** ; ||OM|| = √(x² + y²)", "**v = Δx/Δt** ; **a = Δv/Δt** (0 → 8 m/s en 2 s : 4 m·s⁻²) ; ω = Δθ/Δt (rad/s)", "**ΣF = m × a** ; équilibre : **ΣF = 0 et ΣM = 0**", "**M = F × d** (d ⊥ à la ligne d'action) = F × L × sin α (100 N à 0,3 m → 30 N·m)", "**p = m v** ; **J = Δp = m(vf − v0)** = aire sous F(t) en N·s (70 kg, 0 → 10 m/s : 700 N·s)", "**W = F × AB × cos α** ; **P = W/t = F × v**", "**Ec = ½ m v²** ; **Epp = m g h** ; **Epe = ½ k Δl²**"];

/* ---------- 3. Cours manquant du module : pharmacie hospitalière ---------- */
CHAPTERS.push({ id: "p_hosp", subj: "maps", title: "Pharmacie hospitalière et prise en charge thérapeutique du patient (B. Decaudin)", parts: 1,
  src: "Fiche Supmed 2022-2023 n°6 « Prise en charge thérapeutique du patient en établissement de santé ».",
  files: [["Fiche Supmed n°6", D("10HY46yaHmlMG_was_MA0A-td_jSP7LbK")], ["Fiche Pré Actu n°7", D("1HZNEz2a88u5r6QkYmy2a68s4Hv7yi6ML")], ["QCM sujet", D("1l77-qzEjoq7SvyAMPFCrqQFzZKOyXU0z")], ["QCM corrigé", D("1eHfm0iFM5huqVWz--AMQHukoazgdoCyW")], ["Annales classées (sujet)", D("1Js9NX3dVjaIgS0tyrD9TQlnyiSVofNOv")], ["Annales classées (corrigé)", D("1fwsA4tt3LGwCE3J_FAkfX0szAhOUKnL7")], ["CM vidéo (Moodle)", MOODLE_MAPS]],
  notions: ["Erreur médicamenteuse : définition, étapes à risque, ENEIS", "Transitions ville-hôpital-ville : admission, hospitalisation, sortie", "Circuit du médicament : prescription, dispensation, administration, suivi", "Délivrance individuelle nominative, automates, règle des 3P", "Pharmacie clinique et conciliation médicamenteuse", "PUI : missions, rétrocession, autorisations ARS, préparations hospitalières, personnel"],
  cards: [
    ["Définis l'erreur médicamenteuse.", "Un écart par rapport à ce qui aurait dû être fait au cours de la prise en charge thérapeutique médicamenteuse du patient. Elle est évitable et n'a pas forcément de conséquence (elle peut être rattrapée à l'étape suivante)."],
    ["Quelles sont les étapes du circuit du médicament à l'hôpital ?", "Prescription → dispensation (analyse, délivrance, information) → administration → suivi thérapeutique, avec traçabilité de chaque étape dans le dossier du patient."],
    ["Que contrôle l'infirmier avant d'administrer (règle des 3P) ?", "La Prescription, le Produit et le Patient, ainsi que l'heure d'administration."],
    ["Qu'est-ce que la délivrance individuelle nominative ?", "La pharmacie prépare, pour chaque patient, les doses à administrer pour une journée voire une semaine (pilulier), manuellement ou par automate."],
    ["Définis la conciliation médicamenteuse (SFPC).", "Un processus formalisé qui prend en compte, lors d'une nouvelle prescription, tous les médicaments pris et à prendre par le patient."],
    ["Qu'est-ce que le bilan médicamenteux optimisé ?", "La liste complète des traitements pris à domicile, établie à partir de plusieurs sources (patient, pharmacien d'officine, sac de médicaments, courriers, automédication)."],
    ["Qu'est-ce que la rétrocession ?", "La vente au public, par la PUI, de certains médicaments réservés à l'hôpital, pour des patients qui ne sont plus hospitalisés (maladies orphelines, cancers, anti-infectieux, ex. posaconazole)."],
    ["Quelles sont les 3 étapes d'une préparation hospitalière ?", "Faisabilité (besoin clinique, faisabilité réglementaire et technique), production (préparation, contrôle, libération), dispensation (analyse, délivrance), le tout tracé."],
    ["Qui autorise la création ou le transfert d'une PUI ?", "Le directeur de l'ARS, sur dossier du directeur de l'établissement et après avis de l'Ordre des pharmaciens."],
    { t: "qcm", q: "Selon les enquêtes ENEIS, le médicament est :", o: ["La 1re cause d'événements indésirables graves évitables", "La 2e cause d'événements indésirables graves évitables liés aux soins", "Une cause rare", "Jamais en cause"], a: 1, e: "Enquêtes nationales de 2004 et 2009." },
    { t: "qcm", q: "Un des facteurs de risque d'erreur les plus élevés est :", o: ["Être interrompu pendant son acte", "La prescription informatisée", "Les automates", "La conciliation"], a: 0, e: "Aussi : peu d'expérience, sous-effectif." },
    { t: "qcm", q: "La liste des prescripteurs habilités est tenue par :", o: ["Le pharmacien gérant", "Le directeur de l'établissement", "L'ARS", "Le chef de service infirmier"], a: 1, e: "Elle est transmise à la pharmacie." },
    { t: "qcm", q: "Combien de pharmaciens gérants par PUI ?", o: ["Un seul", "Deux", "Un par service", "Aucun obligatoire"], a: 0, e: "Chef de service, responsable de la comptabilité matière et du respect du CSP." },
    { t: "qcm", q: "Un pharmacien hospitalier est inscrit à l'Ordre en section :", o: ["A", "D", "G", "H"], a: 3, e: "Avec le DES de pharmacie hospitalière (internat)." },
    { t: "qcm", q: "Laquelle de ces missions demande une autorisation de l'ARS ?", o: ["La dispensation", "La stérilisation des dispositifs médicaux", "La gestion des stocks", "L'information des patients"], a: 1, e: "Aussi : préparations hospitalières, radiopharmaceutiques, recherches biomédicales, vente au public en cas de rupture." },
    { t: "qcm", q: "Au CHU de Lille, avant une chirurgie, le patient voit un pharmacien :", o: ["Après l'opération seulement", "Avant l'anesthésiste, pour la conciliation", "Jamais", "Le jour de sa sortie seulement"], a: 1, e: "À la sortie, on identifie les médicaments maintenus, arrêtés et nouvellement introduits." },
    { t: "qcm", q: "En gériatrie, la pharmacie a repéré un risque lié :", o: ["Au broyage non maîtrisé des comprimés", "Aux collyres", "Aux vaccins", "Aux patchs"], a: 0, e: "Le broyage peut modifier la pharmacocinétique : on cherche des alternatives (solutions buvables)." },
    { t: "vf", q: "Une erreur de posologie rattrapée par le pharmacien reste une erreur médicamenteuse.", v: true, e: "Une erreur n'a pas forcément de conséquence pour le patient." },
    { t: "vf", q: "Les automates suppriment la vérification par l'infirmier.", v: false, e: "Ils diminuent les erreurs, mais l'infirmier vérifie quand même." },
    { t: "vf", q: "Les préparateurs en pharmacie hospitalière travaillent sous la responsabilité et le contrôle effectif d'un pharmacien.", v: true, e: "Avec un diplôme spécifique (une année de plus que le préparateur d'officine)." },
    { t: "vf", q: "La transition ville-hôpital fait partie des 5 priorités de santé publique de l'OMS.", v: true, e: "C'est une étape à risque d'erreurs médicamenteuses." }
  ] });

COURS.p_hosp = {
  hook: "À l'hôpital, le médicament passe par **beaucoup de mains**. Ce cours, c'est : où les erreurs arrivent, comment on les évite, et ce que fait la **pharmacie à usage intérieur (PUI)**.",
  sections: [
    { t: "L'erreur médicamenteuse", b: [
      ["defs", [["Erreur médicamenteuse", "Écart par rapport à ce qui aurait dû être fait au cours de la prise en charge thérapeutique médicamenteuse : **évitable**, pas forcément grave (elle peut être **rattrapée** à l'étape suivante)"]]],
      ["steps", ["Prescription", "Analyse de la prescription", "Dispensation / délivrance", "Administration", "Suivi du patient"]],
      ["stats", [["2e", "cause d'événements indésirables graves évitables liés aux soins (enquêtes ENEIS 2004 et 2009)"], ["5", "priorités de l'OMS : la transition ville-hôpital en fait partie"], ["€€€", "plusieurs milliers d'euros par erreur à corriger"]]],
      ["warn", "Facteurs de risque : être **interrompu** pendant son acte (un des plus forts), peu d'expérience, sous-effectif. Une erreur de posologie rattrapée par le pharmacien **reste** une erreur médicamenteuse."]
    ]},
    { t: "Le patient et son traitement : 3 étapes", b: [
      ["cmp", [["1. Admission (ville → hôpital)", ["Identifier **tous** les médicaments du domicile : patient, famille, médecin traitant, **pharmacien d'officine**, DMP, carte Vitale", "Le médecin réévalue le traitement"]], ["2. Hospitalisation", ["Optimiser et **sécuriser** (le traitement peut être la cause de l'hospitalisation : **iatrogénie**)", "**Suivi thérapeutique**, dossier informatisé"]], ["3. Sortie (hôpital → ville)", ["Sortie préparée et discutée", "**Courrier de sortie** : traitements à poursuivre, expliqués au patient et au médecin traitant"]]]],
      ["p", "Pourquoi c'est important : continuité (ex. diabétique), réévaluation (en gériatrie, sur 9 médicaments, **3 à 5 changent**), anticoagulants à gérer avant une chirurgie, vérifier l'**observance**."]
    ]},
    { t: "Le circuit du médicament", b: [
      ["steps", ["**Prescription** : point de départ, dans le dossier médical ; liste des prescripteurs tenue par le **directeur**, transmise à la pharmacie", "**Dispensation** (pharmacien) : analyse de l'ordonnance, délivrance (préparation éventuelle des doses), **information** et conseils", "**Administration** (infirmier) : préparation extemporanée selon le **RCP**, contrôle des **3P**, information du patient, **enregistrement**", "**Suivi thérapeutique** : balance bénéfice/risque, surveillance clinique et biologique, réévaluation"]],
      ["key", "Contrôles avant d'administrer : les **3P = Prescription, Produit, Patient** (+ l'heure). Chaque étape est **tracée** dans le dossier (traitement de l'information)."],
      ["defs", [["Délivrance individuelle nominative", "Doses préparées **par patient** pour une journée voire une semaine (pilulier) ; sachet avec nom du patient, service, jour et heure, médicament, unité de prise"], ["Préparation des doses", "**Manuelle** (préparateur) ou par **automate** (surconditionnement ou reconditionnement) : moins d'erreurs, mais l'infirmier vérifie quand même"], ["Besoins urgents", "Une liste de médicaments est définie à l'avance dans le service"]]]
    ]},
    { t: "Erreurs et sécurisation", b: [
      ["tab", ["Étape", "Exemple d'erreur", "Parade"], [["Prescription", "Mauvaise posologie, interaction", "Analyse pharmaceutique ; **prescription informatisée** avec alertes (mais erreurs de sélection possibles)"], ["Délivrance", "Confondre **KCl** et NaCl", "**Automates**"], ["Administration", "Concentration, mauvais patient, mélange", "**Armoires sécurisées**, piluliers"], ["Préparation à risque", "Anticancéreux injectables", "**Pharmacotechnie** : préparés à la pharmacie"], ["Patient", "Incompréhension, **observance** (≈ 25 % arrêtent leur anticoagulant 2 mois la 1re année ; ~9 médicaments/jour chez la personne âgée)", "**Éducation thérapeutique**, entretiens (ex. inhalateur)"]]]
    ]},
    { t: "Pharmacie clinique et conciliation", b: [
      ["p", "**Pharmacie clinique** : discipline centrée sur le **patient**, pour optimiser le traitement à chaque étape du parcours. Objectifs : **sécurité, efficience, pertinence**. En collaboration avec médecins, soignants, patients et aidants. SFPC : dispensation, bilan de dispensation, **bilan pharmaceutique personnalisé**."],
      ["steps", ["Admission", "**Conciliation** médicamenteuse", "Analyse pharmaceutique de la prescription", "Participation au tour médical", "Révision des traitements", "Conseils de bon usage", "**Entretien de sortie**"]],
      ["key", "**Conciliation médicamenteuse (SFPC)** : processus **formalisé** qui prend en compte, lors d'une nouvelle prescription, **tous les médicaments pris et à prendre** par le patient → **bilan médicamenteux optimisé** (patient, pharmacien d'officine, sac de médicaments, papiers, courriers, automédication et compléments), puis résolution des **divergences** avec le médecin."],
      ["grid", [["En chirurgie", "Au CHU de Lille, le patient voit un pharmacien **avant l'anesthésiste** ; à la sortie : médicaments maintenus, arrêtés, nouveaux"], ["En gériatrie", "**Broyage** non maîtrisé des comprimés (troubles de la déglutition) → alternatives comme les solutions buvables"]]]
    ]},
    { t: "La pharmacie à usage intérieur (PUI)", b: [
      ["p", "Pharmacie **à l'intérieur** des établissements de santé **publics ou privés**, pour les patients pris en charge (ou d'un groupement hospitalier) ; taille proportionnelle à l'établissement. Exception : la **rétrocession** = vente au public de médicaments réservés à la PUI (maladies orphelines, cancers, anti-infectieux, ex. **posaconazole**)."],
      ["cmp", [["Missions", ["Gestion, **référencement**, approvisionnement, préparation, contrôle, **détention**, dispensation : médicaments, **DM stériles**, médicaments **expérimentaux**", "Sécurité des dispositifs (contrefaçons), plasmas thérapeutiques", "**Pharmacie clinique**", "Information, bon usage, **pharmacovigilance et matériovigilance**", "Vente en urgence (rupture, ex. vaccins) ; renouvellement des immunosuppresseurs des greffés"]], ["Sur autorisation de l'ARS", ["**Préparations hospitalières**", "Préparations pour **recherches biomédicales** (médicaments de thérapie innovante)", "**Stérilisation des DM**", "**Radiopharmaceutiques**", "Aliments diététiques spéciaux, importation de médicaments expérimentaux, sous-traitance"]]]],
      ["p", "**Recherche biomédicale** (art. L.5126-11) : la PUI est informée par les promoteurs ; les médicaments sont **détenus et dispensés par les pharmaciens** ; stockage, préparation, traçabilité (essais en aveugle)."],
      ["steps", ["**Faisabilité** : besoin clinique, faisabilité **réglementaire** et **technique**", "**Production** : préparation, **contrôle**, libération", "**Dispensation** : analyse de la prescription, délivrance (tout est tracé)"]],
      ["p", "Exemples de préparations hospitalières : **cytotoxiques anticancéreux**, nutrition parentérale, collyres non industriels, tests allergologiques, **dilutions pédiatriques** (ex. suspension buvable aromatisée bubble-gum/caramel en hématologie pédiatrique)."]
    ]},
    { t: "Organisation et personnel", b: [
      ["tab", ["Qui ?", "À savoir"], [["**Directeur de l'ARS**", "Autorise la **création, le transfert** et la modification d'une PUI (dossier du directeur d'établissement, **avis de l'Ordre**)"], ["**Pharmacien gérant**", "Chef de service, **un seul** par PUI, comptabilité matière, respect du CSP"], ["Pharmaciens adjoints", "Pas de pharmacien = la pharmacie ferme (garde) ; encadrent internes et étudiants"], ["Conditions", "Docteur en pharmacie, **Ordre section H**, **DES de pharmacie hospitalière** (internat)"], ["Cadres de santé", "Organisent et encadrent les équipes (infirmiers, préparateurs…)"], ["**Préparateurs**", "Diplôme de préparateur en pharmacie hospitalière (+1 an), **sous la responsabilité d'un pharmacien**"], ["Personnels spécialisés", "Logisticiens, **qualiticiens**, IDE/IBODE et aides-soignants pour la stérilisation, agents"]]]
    ]}
  ],
  retenir: ["Erreur médicamenteuse = écart évitable, pas forcément grave ; médicament = 2e cause d'EIG évitables (ENEIS)", "3 étapes : admission (ville → hôpital), hospitalisation, sortie (courrier de sortie)", "Circuit : prescription → dispensation → administration (3P) → suivi, avec traçabilité", "Conciliation médicamenteuse = tous les médicaments pris et à prendre → bilan médicamenteux optimisé", "PUI : établissements publics ou privés ; rétrocession ; ARS pour créer/transférer et pour préparations, stérilisation, radiopharmacie", "Un seul pharmacien gérant ; Ordre section H ; préparateurs sous contrôle d'un pharmacien"]
};

/* ---------- 4. Révisions et annales des semaines 6 et 7 ---------- */
const SV_IDS = ["cine", "dyn", "stat", "trav", "calc_bio", "nbase", "nmsg", "nsyn", "snc", "musc", "cardio"];
const SSH_IDS = ["h_mal", "h_diag", "h_clin", "h_eth", "h_cult", "h_terre"];
const MAPS_IDS = ["p_hosp", "p_regl", "p_dm", "p_perf", "p_nat1", "p_nat2", "p_ingr", "p_form", "p_ops", "p_parent", "p_enter"];
Object.assign(REVIEWS, {
  revADCP: { title: "Révision condition physique + calculs", type: "revision", chapters: ["nutri", "depense", "dqp", "calc_adcp"],
    notions: ["Refaire de mémoire la fiche de calculs (MET, NAP, DEAP, QA, IMC, FCmax)", "6 principes de l'entraînement, méthodes de Zatsiorski", "Composantes de la DEJ, seuils en MET, QR", "Interro notée /20"] },
  revSSH: { title: "Révision SSH santé", type: "revision", chapters: SSH_IDS,
    notions: ["Illness / disease / sickness, naturalisme et normativisme", "Sensibilité, spécificité, VPP, fréquence de base", "Hippocrate, Galien, Sydenham, Laënnec, Bichat, Foucault", "Ricœur, Aristote, Kant ; lèpre, saturnisme ; âge de la Terre", "Interro notée /20"] },
  annSSH: { title: "Examen blanc SSH en conditions réelles", type: "annale", chapters: SSH_IDS,
    files: [["Examen blanc 1 : sujet", D("15zPqLaT0kNTo3fJJAh9vVg9N0lSBjLmW")], ["Examen blanc 1 : corrigé", D("166eyOuHko1tmETfy-t9FPPyrseQO8L0V")], ["Examen blanc 2 : sujet", D("16izijIV6mBprh1zQ8sU6-Ljsgfu35Jew")], ["Examen blanc 2 : corrigé", D("16Ps2W-5ttSJhq76uHGuKKNgv2kyxFTEU")]],
    notions: ["Fais un examen blanc sans notes, chronométré", "Saute les questions sur des cours que tu n'as pas", "Corrige et relis la fiche rapide des chapitres où tu perds des points"] },
  annSV: { title: "Annale Sciences de la vie (biomécanique + physiologie)", type: "annale", chapters: SV_IDS,
    files: [["Session 1 2024-2025 : sujet", D("16EkrfESyJdNYInzmiGwylHApGMUTyK-n")], ["Session 1 : corrigé", D("1abLsX7-SQ-RessHtdsnLwsyaozAochok")], ["Session 2 2024-2025 : sujet", D("1a0Be4bmnAF2G0XXvzOZOAKBzuy94011f")], ["Session 2 : corrigé", D("10dxU9541YZEQc-5UqS-QnFjADK_oZZe-")], ["Toutes les annales SV", F("1gzjwoaS2yymYLQvXi09T_oMagjIsqwh9")]],
    notions: ["Refais la session que tu avais le moins réussie, en conditions réelles", "Saute l'anatomie", "Corrige, puis refais les calculs ratés avec la fiche « Calculs à savoir »"] },
  annPsy: { title: "Annale psychologie (2023-2024)", type: "annale", chapters: ["attach", "ado", "socdel"],
    files: [["Session 1 (APSA et psycho)", D("1E8EYYDlUnocHDN0TIvPLipC2-caDqRDI")], ["Session 2 (APSA et psycho)", D("1mUAGKpAOCbIi03BxC1PWq2xyfKDbBDxi")]],
    notions: ["Fais seulement les questions de psychologie (les APSA sont terminées)", "Vérifie tes réponses avec les fiches rapides : auteurs, dates, chiffres"] },
  bilan6: { title: "Bilan de la semaine 6", type: "bilan", chapters: ["p_hosp", "p_regl", "p_nat1", "p_nat2", "p_dm", "p_perf", "p_ingr", "p_form"].concat(SV_IDS),
    notions: ["Interro notée sur les cours de médicaments de la semaine et les sciences de la vie", "Repère les chapitres sous 10/20 : ils passent en priorité dans « Questions à revoir »"] },
  bilanGen: { title: "Bilan général : toutes les matières", type: "bilan", chapters: "all",
    notions: ["Interro notée sur toutes les matières", "Dernier passage sur les fiches rapides des chapitres les plus faibles", "Tu as tout vu : repos ensuite"] }
});
REVIEWS.revBio.chapters = ["cine", "dyn", "stat", "trav", "calc_bio"];
REVIEWS.revBio.notions = ["Fiche « Calculs à savoir : biomécanique » de mémoire", "Lois de Newton, moments, leviers, impulsion, énergies", "Refaire 2 calculs de l'annale SV sans le corrigé", "Interro notée /20"];
REVIEWS.revPhys.notions = ["Refaire de mémoire le schéma du potentiel d'action", "Étapes de la synapse chimique, neurotransmetteurs", "Voies ascendantes et descendantes", "Interro notée /20 sur la neurophysio"];
REVIEWS.revCardio.notions = ["Couplage excitation-contraction de mémoire", "Types de fibres et loi de Henneman", "Équation de Fick, FC, VES, PAM", "Filières énergétiques", "Interro notée /20"];
REVIEWS.qcmMAPS.chapters = MAPS_IDS.slice();
REVIEWS.qcmMAPS.notions = ["Un QCM Supmed par cours (sujet puis corrigé), en commençant par tes chapitres les plus faibles", "Inclus le QCM n°6 « Prise en charge d'un patient » (nouveau cours)", "Note chaque erreur dans la fiche rapide du chapitre", "Saute les QCM hors programme (circuit du médicament, découverte et impact, pharmacien polytechnicien)"];
REVIEWS.annMAPS.chapters = MAPS_IDS.slice();
REVIEWS.bilanPharma.title = "Bilan médicaments et produits de santé";
REVIEWS.bilanPharma.chapters = MAPS_IDS.slice();
REVIEWS.bilanPharma.notions = ["Interro notée sur les 11 cours du module", "Refaire de mémoire : listes I et II, stupéfiants, Dalton, Noyes-Whitney, trajets sublingual et rectal, circuit du médicament", "Comparer les voies (rapidité, biodisponibilité, exemples)"];

/* Annales : plus de TD, plus d'APSA */
for (let i = ANNALES.length - 1; i >= 0; i--) { if (ANNALES[i].fromChapter) ANNALES.splice(i, 1); }
ANNALES.forEach(a => {
  if (a.subj.includes("psy")) { a.subj = ["psy"]; a.title = "Annales psychologie 2023-2024"; a.tip = "Fais seulement les questions de psychologie (les APSA sont terminées)."; }
  if (a.subj.includes("maps")) a.tip = "Saute les chapitres hors programme (circuit du médicament, découverte et impact, pharmacien polytechnicien).";
});

/* ---------- 5. Planning ---------- */
/* Ancienne semaine 5 (version 7), pour reporter les cours déjà faits */
const OLD_W5 = SCHEDULE[4].map(d => d.slice());
/* Semaine 5 (30 nov. → 4 déc.) : semaine d'examens, vidée */
SCHEDULE[4] = [[null, null, null, null], [null, null], [null, null, null, null], [null, null, null, null], [null, null]];
/* Version précédente des semaines 6 et 7 (pour reporter les blocs déjà cochés) */
const OLD_W67 = [
  [[null, null, null, "p_hosp:1"], ["p_regl:1", "revPhys"], ["p_regl:2", "revBio", "p_nat1:1+p_nat2:1", "revPsy"], ["p_dm:1+p_perf:1", "revCardio", "p_ingr:1+p_form:1", "revSoc"], ["revSI", "bilan6"]],
  [["p_ops:1", "p_ops:2", "revADCP", "revSSH"], ["p_parent:1", "p_enter:1"], ["annSV", "annADCP", "qcmMAPS", "annSoc"], ["annSSH", "annPsy", "annMAPS", "revFlash"], ["bilanPharma", "bilanGen"]]
];
const W67_VERSION = 2;

/* Examens et révisions de dernière minute */
const PSY_IDS = ["attach", "ado", "socdel"], ADCP_IDS = ["nutri", "depense", "dqp", "calc_adcp"], SI_IDS = ["si_c1", "si_c2", "si_c3"];
Object.assign(REVIEWS, {
  siSA: { title: "SI : construire une situation d'apprentissage complète", type: "revision", chapters: SI_IDS,
    notions: ["Pas d'annale de SI : entraîne-toi comme à l'examen", "Choisis un public et une activité, puis rédige les 8 déterminants (objectif SMART, but, dispositif humain, spatial, matériel, temporel, consignes, critères de réussite et de réalisation, variables)", "Refais le cas de Maria sans regarder la correction", "Interro notée /20 sur les 3 cours"] },
  lastPsy: { title: "Dernier coup d'œil : psychologie", type: "revision", chapters: PSY_IDS,
    notions: ["45 min maximum : relis seulement les points clés pas encore cochés (auteurs, dates, chiffres)", "Aucune nouvelle notion", "Petit-déjeuner, et pars en avance (examen à 10h15)"] },
  exPsy: { title: "Examen : psychologie", type: "exam", chapters: PSY_IDS,
    notions: ["10h15-11h45", "Arrive 15 min en avance, avec ta carte d'étudiant et de quoi écrire", "Lis toutes les questions avant de commencer ; garde 5 min pour te relire"] },
  lastADCP: { title: "Révision légère : condition physique", type: "revision", chapters: ADCP_IDS,
    notions: ["1h30 maximum, après avoir soufflé et déjeuné", "Fiche « Calculs à savoir » : refais 3 calculs (MET, NAP, QA) sans regarder", "Fiches rapides nutrition, dépense, qualités physiques", "Ensuite : repos et couche-toi tôt"] },
  flashADCP: { title: "Coup d'œil : formules de condition physique", type: "revision", chapters: ["calc_adcp", "dqp"],
    notions: ["45 min maximum : relis les formules et les 6 principes de l'entraînement", "Rien de nouveau", "Déjeune tôt et pars en avance (examen à 13h30)"] },
  exADCP: { title: "Examen : déterminants de la condition physique", type: "exam", chapters: ADCP_IDS,
    notions: ["13h30-14h15", "Prends ta calculatrice si elle est autorisée", "Écris toujours la formule avant le calcul, avec les unités"] },
  lastSIPhys: { title: "Révision légère : SI + physiologie et biomécanique", type: "revision", chapters: SI_IDS.concat(SV_IDS),
    notions: ["1h30 maximum : SI d'abord (8 déterminants, SMART, littératie physique, évaluation)", "Puis physio et biomécanique : schémas clés et fiche « Calculs à savoir »", "Couche-toi tôt : premier examen à 8h30"] },
  exSI: { title: "Examen : sciences de l'intervention", type: "exam", chapters: SI_IDS,
    notions: ["8h30-10h30", "Si on te demande une situation d'apprentissage : déroule les 8 déterminants dans l'ordre", "Entre les deux examens : 10 min sur la fiche « Calculs à savoir : biomécanique », pas plus"] },
  exSV: { title: "Examen : physiologie et biomécanique", type: "exam", chapters: SV_IDS,
    notions: ["11h15-12h00", "Formules avec unités, schémas annotés", "Ensuite : déjeuner et pause avant la révision légère de l'après-midi"] },
  lastSSHMaps: { title: "Révision légère : SSH + médicaments", type: "revision", chapters: SSH_IDS.concat(MAPS_IDS),
    notions: ["1h30 maximum : fiches rapides SSH (auteurs, définitions, dates)", "Puis médicaments : réglementation (listes, stupéfiants), voies d'administration, circuit du médicament", "Ensuite : repos, c'est le dernier jour demain"] },
  lastFri: { title: "Coup d'œil : SSH + médicaments", type: "revision", chapters: SSH_IDS.concat(MAPS_IDS),
    notions: ["45 min maximum : relis les points clés pas encore cochés", "Aucune nouvelle notion", "Pars en avance (examen à 9h50)"] },
  exFri: { title: "Examens : SSH (9h50-10h20) puis médicaments (11h00-11h45)", type: "exam", chapters: SSH_IDS.concat(MAPS_IDS),
    notions: ["SSH : 9h50-10h20", "Entre les deux : souffle, un dernier regard sur les listes I/II et les voies d'administration", "Découverte des médicaments et produits de santé : 11h00-11h45", "Ensuite : c'est fini, bravo !"] }
});

/* Semaine 6 : lun. 7 → dim. 13 déc. (mar. et ven. matin disponibles, jeu. matin et ven. 12h-16h30 non) */
SCHEDULE.push([
  [null, null, null, "p_hosp:1"],
  ["p_regl:1", "p_regl:2", "revPhys", "p_nat1:1+p_nat2:1"],
  ["p_dm:1+p_perf:1", "revCardio", "p_ingr:1+p_form:1", "revBio"],
  ["p_ops:1", "p_ops:2"],
  ["p_parent:1", "p_enter:1", null, "revSI"],
  ["annSV", "revSSH", "qcmMAPS", "revADCP"],
  ["annSSH", "annMAPS", "annADCP", "siSA"]
]);
/* Semaine 7 : lun. 14 (dernière grosse journée) puis examens du mar. 15 au ven. 18 */
SCHEDULE.push([
  ["revFlash", "bilanGen", "revPsy", "annPsy"],
  ["lastPsy", "exPsy", "lastADCP", null],
  ["flashADCP", null, "exADCP", "lastSIPhys"],
  ["exSI", "exSV", "lastSSHMaps", null],
  ["lastFri", "exFri", null, null],
  [],
  []
]);
/* Semaines de 7 jours (samedi et dimanche vides sauf en semaine 6) */
SCHEDULE.forEach(wk => { while (wk.length < 7) wk.push([]); });

/* Horaires sur mesure (sinon : A 8h15-10h, B 10h15-12h, C 14h15-16h, D 16h15-18h) et jours sans piqûre de rappel */
const TIMES = {
  w5d0R2: ["16:45", "17:00"], w5d0D: ["17:00", "18:45"],
  w5d4R2: ["16:15", "16:30"], w5d4D: ["16:30", "18:15"],
  w6d1A: ["08:00", "09:00"], w6d1B: ["10:15", "11:45"], w6d1C: ["15:00", "16:30"],
  w6d2A: ["09:30", "10:15"], w6d2C: ["13:30", "14:15"], w6d2D: ["16:30", "18:00"],
  w6d3A: ["08:30", "10:30"], w6d3B: ["11:15", "12:00"], w6d3C: ["15:00", "16:30"],
  w6d4A: ["08:00", "08:45"], w6d4B: ["09:50", "11:45"]
};
const NORAPPEL = ["w6d1", "w6d2", "w6d3", "w6d4"];

/* ---------- 6. Nettoyage : chapitres retirés ---------- */
SCHEDULE.forEach(wk => wk.forEach(d => d.forEach((code, i) => {
  if (!code) return;
  const keep = code.split("+").filter(p => REVIEWS[p] || CHAPTERS.some(c => c.id === p.split(":")[0]));
  d[i] = keep.length ? keep.join("+") : null;
})));
Object.values(REVIEWS).forEach(r => { if (Array.isArray(r.chapters)) r.chapters = r.chapters.filter(id => CHAPTERS.some(c => c.id === id)); });
SUBJECTS.apsa.ue = "APSA (épreuves passées)";

/* ---------- 6. Examens blancs et annales (onglet Chapitres) ---------- */
const EXAM_DATES = {
  psy: "mar. 15 déc. · 10h15-11h45", adcp: "mer. 16 déc. · 13h30-14h15", si: "jeu. 17 déc. · 8h30-10h30",
  phys: "jeu. 17 déc. · 11h15-12h00", bio: "jeu. 17 déc. · 11h15-12h00", ssh: "ven. 18 déc. · 9h50-10h20", maps: "ven. 18 déc. · 11h00-11h45"
};
/* Libellés « nom : sujet / corrigé » pour regrouper sujet et corrigé sur une même ligne */
const EXB_RELABEL = {
  "Session 1 : corrigé": "Session 1 2024-2025 : corrigé", "Session 2 : corrigé": "Session 2 2024-2025 : corrigé",
  "Sujet 2025-2026": "Examen 2025-2026 : sujet", "Sujet 2024-2025": "Examen 2024-2025 : sujet", "Corrigé 2024-2025": "Examen 2024-2025 : corrigé",
  "Session 1": "Session 1 2023-2024", "Session 2": "Session 2 2023-2024",
  "Concours blanc ECB1 : sujet": "Supmed 2022-2023, concours blanc ECB1 : sujet", "Concours blanc ECB1 : corrigé": "Supmed 2022-2023, concours blanc ECB1 : corrigé"
};
ANNALES.forEach(a => (a.files || []).forEach(f => { if (EXB_RELABEL[f[0]]) f[0] = EXB_RELABEL[f[0]]; }));
ANNALES.push(
  { subj: ["maps"], title: "Examens blancs Médicaments (Supmed, Galien, Cappec)",
    tip: "Concours blancs de PASS des années précédentes (dossier Mineure santé › Cours prépas › MAPS). Fais les questions sur tes 11 cours et saute le reste.",
    files: [
      ["Supmed 2020-2021, concours blanc n°1 : sujet", D("1Hc6X-HbVseSSsxrlvs1US741Mi2Dbxtw")], ["Supmed 2020-2021, concours blanc n°1 : corrigé", D("1G4YOir6fm1z9pBNYfxWR9xSORY3VR01G")],
      ["Supmed 2021-2022, concours blanc n°1 : corrigé", D("1OvgokxVgJnCfGD7S6T8_u2Y68ph5hGKe")],
      ["Galien 2020-2021, concours blanc : sujet", D("1AcoPpIxXVL7NxyFsSCJm-0AMny7pxS_V")], ["Galien 2020-2021, concours blanc : corrigé", D("1oxvOQqs5cw942BozFZr-0v1gKo3jmOMt")],
      ["Galien 2021-2022, examen blanc : sujet", D("1OAwK0kOSnV-WD6nNkAXv4edFH0r_acjp")], ["Galien 2021-2022, examen blanc : corrigé", D("1H9krcfRhdl_WLw3IlWW5jBCVCarNq19a")],
      ["Galien 2022-2023, examen du 29/04/23 : sujet", D("1K09MicreBA-cvTRt7h8z_ppMshJXOsCp")], ["Galien 2022-2023, examen du 29/04/23 : corrigé", D("1CmhBQ5lFlP7Z71TSkY-BGWCEjS-4rUKB")],
      ["Cappec 2022-2023, concours blanc : sujet", D("1813ikZcVfCjBFT3YwFn8YyEqinps2HTT")], ["Cappec 2022-2023, concours blanc : corrigé", D("1b8pbP0jRz4nxAn7x2OBFjPz-8zVvRQCb")]
    ] },
  { subj: ["ssh"], title: "Concours blanc SSH (prépa)",
    tip: "Seul le corrigé est dans ton Drive (Mineure santé › Cours prépas › SSH) : cache les réponses et fais-le comme un sujet.",
    files: [["Concours blanc n°2, courrier + QCM : corrigé", D("1NisRC-hyVvbM1BB0DNjSoX2sYd6BjQ68")]] }
);
