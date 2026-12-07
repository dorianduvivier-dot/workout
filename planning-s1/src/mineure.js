/* Mineure santé (Drive 2025-2026 › 1er semestre › Mineure santé › Fiches de cours) — embryologie retirée du programme */
const MIN_TUTO = "https://drive.google.com/drive/folders/1NHKFGRjr1ls-NqQwjNVg394lcd7ayr-W";
const MIN_PREPA = "https://drive.google.com/drive/folders/1xc0XiEcgD182EJmuVqrpZSO3rotF8YZb";
const MINEURE = [
  { id: "h_mal", subj: "ssh", title: "Concepts de maladie et de santé", parts: 1,
    files: [["Fiche", D("1ZdOIgfiESdCxhzXCAsd0NRA-GeeBrsbR")], ["Tutorat SSH", MIN_TUTO]],
    notions: ["Maladies controversées (koro, orthorexie, fibromyalgie) et disparues (dysesthésie éthiopique, schizophrénie torpide)", "Illness, disease, sickness", "Faits et valeurs", "Naturalisme et normativisme", "Médicalisation, pathologisation et leurs critiques"],
    cards: [
      ["Différence entre illness, disease et sickness ?", "Illness : l'état vécu comme indésirable (subjectif, axiologique). Disease : le dysfonctionnement biologique (théorique, descriptif). Sickness : le statut social de malade."],
      ["Qu'est-ce que le naturalisme ?", "Définir la maladie par le fait : un dysfonctionnement biologique (fonction statistiquement anormale), les valeurs étant secondaires."],
      ["Qu'est-ce que le normativisme et son risque ?", "Définir la maladie par les valeurs (souffrance, gêne) ; risque d'extension indéfinie du domaine de la médecine."],
      ["Qu'est-ce que la médicalisation ?", "Le passage d'un phénomène dans le domaine médical alors qu'il n'y était pas (ex. grossesse, calvitie, mort, alcoolisme). Notion née en sociologie dans les années 1960."],
      { t: "qcm", q: "L'hypertension artérielle asymptomatique est :", o: ["Une illness sans disease", "Une disease sans illness", "Une sickness uniquement", "Ni l'un ni l'autre"], a: 1, e: "Pas de plainte du patient, mais un dysfonctionnement justifiant une prise en charge." },
      { t: "qcm", q: "La « schizophrénie torpide » a servi en URSS à :", o: ["Soigner l'anxiété", "Interner des opposants politiques", "Expliquer la paresse", "Décrire l'épilepsie"], a: 1, e: "Inadaptation sociale sans symptômes psychotiques : exemple de maladie qui n'en est plus une." },
      { t: "qcm", q: "Une valeur (norme) est :", o: ["Mesurable indépendamment de l'observateur", "Un jugement humain sur ce qui est bon ou mauvais", "Un résultat de laboratoire", "Un signe pathognomonique"], a: 1, e: "Le fait, lui, se constate et se mesure (lien avec la disease)." },
      { t: "vf", q: "La pathologisation est toujours négative pour le patient.", v: false, e: "Elle peut être positive (dépression) ou négative (comportements jugés inappropriés)." },
      { t: "vf", q: "L'épistémologie est une branche de la philosophie qui porte sur la connaissance.", v: true, e: "Ici, la connaissance médicale." },
      { t: "qcm", q: "Selon la critique de la médicalisation, son principal risque est :", o: ["Le manque de médecins", "Le contrôle de la société", "La baisse des prix", "L'oubli des symptômes"], a: 1, e: "Le normal et le pathologique servent à séparer « normaux » et « anormaux »." }
    ] },
  { id: "h_diag", subj: "ssh", title: "Diagnostic et décision en médecine", parts: 1,
    files: [["Fiche", D("1i24WPY2LenAJYJU8_2kE4SiSnNuSxdHL")], ["Tutorat SSH", MIN_TUTO]],
    notions: ["Décision en situation d'incertitude", "Anamnèse, examen physique, tests complémentaires (subjectivité)", "Diagnostic = explication causale ; affections idiopathiques et non spécifiques", "Sensibilité, spécificité, fréquence de base, VPP", "Dépistage (sur-diagnostic) et arbre décisionnel"],
    cards: [
      ["Qu'est-ce que l'anamnèse ?", "L'interrogatoire du patient : plainte, symptômes, antécédents, cadre de vie, ce qu'il pense de sa maladie."],
      ["Qu'est-ce qu'un signe pathognomonique ?", "Un signe propre à une seule maladie, qui permet d'en poser le diagnostic certain (ex. signe de Koplik pour la rougeole)."],
      ["Qu'est-ce qu'une affection idiopathique ?", "Une affection dont la cause (étiologie) est inconnue : le diagnostic nomme sans expliquer."],
      ["Qu'est-ce que l'oubli de la fréquence de base ?", "Oublier la probabilité préalable d'être malade : pour une maladie rare, un test positif a une faible valeur prédictive positive."],
      { t: "qcm", q: "La sensibilité d'un test correspond au taux de :", o: ["Vrais négatifs", "Vrais positifs", "Faux positifs", "Malades dans la population"], a: 1, e: "La spécificité correspond au taux de vrais négatifs." },
      { t: "qcm", q: "Plus une maladie est rare, plus la VPP d'un test :", o: ["Augmente", "Diminue", "Reste constante", "Atteint 100 %"], a: 1, e: "D'où l'importance de la formule de Bayes." },
      { t: "qcm", q: "Le syndrome grippal est un exemple d'affection :", o: ["Idiopathique", "Non spécifique (cause non recherchée car inutile cliniquement)", "Pathognomonique", "Génétique"], a: 1, e: "On peut le traiter sans identifier l'étiologie exacte." },
      { t: "vf", q: "Le dépistage du cancer de la prostate a un fort impact sur la mortalité de la population.", v: false, e: "Faible impact, beaucoup de faux positifs et un risque de surtraitement." },
      { t: "vf", q: "Dans un arbre décisionnel, les utilités attribuées aux résultats sont subjectives.", v: true, e: "Médecin et patient n'attribuent pas forcément les mêmes valeurs (ex. à la mort)." },
      { t: "qcm", q: "Les observations du médecin sont :", o: ["Parfaitement objectives", "Des perceptions façonnées par des théories (donc subjectives)", "Inutiles", "Toujours des signes paracliniques"], a: 1, e: "Des biais (stéréotypes de genre…) peuvent influencer ce qu'on cherche." }
    ] },
  { id: "h_clin", subj: "ssh", title: "Histoire de la médecine : la clinique", parts: 1,
    files: [["Fiche", D("1U7UE4ikvnjHK69puXqmEnXT-mCxIauYR")], ["Tutorat SSH", MIN_TUTO]],
    notions: ["Canguilhem : la clinique n'est pas une science", "Symptômes (plainte) et signes (examen) ; diagnostic, pronostic, thérapeutique", "Hippocrate : médecine-technè, rationnelle, séculière, holistique ; phronesis", "Galien, Sydenham (« l'Hippocrate anglais »), Linné", "Anatomoclinique : hôpital après 1789, Laënnec, Morgagni, Bichat ; Foucault (1963)"],
    cards: [
      ["Comment Canguilhem définit-il la clinique ?", "L'expérience de la maladie partagée par le malade et le médecin ; « la clinique n'est pas une science et ne sera jamais une science »."],
      ["Différence entre symptôme et signe ?", "Symptôme : ce que dit le malade (sa plainte). Signe : ce que recueille le médecin à l'examen (clinique ou paraclinique)."],
      ["Les 3 caractéristiques de la médecine hippocratique ?", "Rationnelle (déséquilibre des humeurs), séculière (pas d'explication divine, ex. épilepsie) et holistique (le malade comme un tout)."],
      ["Qu'est-ce que la phronesis ?", "La sagesse pratique : savoir saisir la particularité d'un cas pour trouver la règle à suivre, acquise par l'habitude."],
      ["Apport de Sydenham ?", "Partir des symptômes pour construire des types de maladies (portraits de maladies et non de malades) ; quinine contre la fièvre intermittente."],
      { t: "qcm", q: "Qui a inventé le stéthoscope (1816) ?", o: ["Corvisart", "Laënnec", "Bichat", "Morgagni"], a: 1, e: "Auenbrugger a inventé la percussion, systématisée par Corvisart." },
      { t: "qcm", q: "Le père de l'histologie est :", o: ["Morgagni", "Bichat", "Galien", "Linné"], a: 1, e: "Morgagni a relié lésions d'autopsie et observations cliniques (sièges et causes des maladies)." },
      { t: "qcm", q: "« Naissance de la clinique » (1963) est de :", o: ["Canguilhem", "Foucault", "Durkheim", "Sydenham"], a: 1, e: "Les médecins ne voient pas mieux, ils regardent autrement : le malade devient porteur de maladie." },
      { t: "qcm", q: "Galien considère la médecine comme :", o: ["Une technè uniquement pratique", "Une science (épistémè) aux principes théoriques", "Une religion", "Un art sans règles"], a: 1, e: "Cette médecine spéculative est enseignée dans les universités médiévales." },
      { t: "vf", q: "Hippocrate a écrit lui-même tous les textes du corpus hippocratique.", v: false, e: "On parle de corpus (≈ 60 textes) et de médecins hippocratiques." },
      { t: "vf", q: "Après la Révolution, l'hôpital devient un lieu de soin où le malade accepte d'être observé.", v: true, e: "Création des écoles de santé en 1794." }
    ] },
  { id: "h_eth", subj: "ssh", title: "Fondements de la réflexion éthique en médecine", parts: 1,
    files: [["Fiche", D("1EDMZDaZ97gUpwSf_CQ-yzG-vCWWR0YAb")], ["Tutorat SSH", MIN_TUTO]],
    notions: ["Éthique = questionnement sur les valeurs ; 2 piliers : relation et incertitude", "Dilemmes et indétermination du bien", "Morale, éthique, droit, déontologie", "Ricœur : visée de la vie bonne (je, tu, il)", "Courants : vertu (Aristote), déontologie (Kant), contractualisme"],
    cards: [
      ["Pourquoi l'éthique est-elle omniprésente en médecine ?", "Parce que la médecine est une relation (valeurs différentes) et qu'elle évolue dans l'incertitude (cas singuliers)."],
      ["Différence entre morale et éthique ?", "La morale est un système collectif de règles (injonctions « tu dois »). L'éthique argumente et critique la pertinence de ces règles."],
      ["Définition de l'éthique selon Ricœur ?", "« La visée de la vie bonne avec et pour les autres dans des institutions justes » : je (estime de soi), tu (sollicitude), il (justice)."],
      ["Ce qui compte chez Kant ?", "L'intention (volonté bonne) : agir par devoir selon un impératif catégorique, inconditionnel et universel, quelles que soient les conséquences."],
      { t: "qcm", q: "L'éthique de la vertu se focalise sur :", o: ["L'acte", "L'agent (son caractère moral)", "Les conséquences", "La procédure"], a: 1, e: "Aristote ; la déontologie kantienne se focalise sur l'acte." },
      { t: "qcm", q: "Chez Aristote, le courage est le juste milieu entre :", o: ["Peur et colère", "Lâcheté et témérité", "Force et faiblesse", "Prudence et sagesse"], a: 1, e: "La phronesis (prudence) permet de trouver ce juste milieu." },
      { t: "qcm", q: "Pour le contractualisme moral, est juste :", o: ["Ce qui a les meilleures conséquences", "Ce qui est construit par une procédure correcte, quel qu'en soit le résultat", "Ce que dicte la religion", "Ce que veut le médecin"], a: 1, e: "Il cherche le raisonnable plutôt que le rationnel." },
      { t: "vf", q: "Éthique et morale ont une origine étymologique différente.", v: false, e: "Ethos (grec) = mores (latin) : la distinction est conventionnelle." },
      { t: "vf", q: "Le code de déontologie fait partie du droit.", v: true, e: "Le droit s'accompagne de sanctions, contrairement à la morale." },
      { t: "vf", q: "Pour Kant, les conflits de devoirs sont réels et fréquents.", v: false, e: "Ils ne sont qu'apparents, liés à un mauvais jugement." }
    ] },
  { id: "h_cult", subj: "ssh", title: "Histoire de la médecine : les maladies comme phénomènes culturels", parts: 1,
    files: [["Fiche", D("1zfvxx4d1D7_VSxRNXzFikddCAGWL_O1s")], ["Tutorat SSH", MIN_TUTO]],
    notions: ["Sickness : le rôle social du malade", "Construction sociale de la maladie (nosologie liée à l'époque)", "La lèpre : bacille de Hansen, stigmatisation médiévale, régression au XIVe s.", "Le saturnisme selon Didier Fassin (1981 → 1999)", "Interpénétration du biologique et du social"],
    cards: [
      ["Que signifie la « construction sociale » d'une maladie ?", "Le phénomène pathologique change selon le cadre social et culturel ; ce n'est pas dire que la maladie est moins réelle."],
      ["Pourquoi les lépreux étaient-ils exclus au Moyen Âge ?", "Moins par peur de la contagion (faible) que par la lecture du mal : punition divine et stigmate des mutilations."],
      ["Comment le lépreux était-il « mis hors du siècle » ?", "Par une cérémonie funéraire (voile noir) : mort sociale, puis vie en léproserie, croix jaune et crécelle obligatoires."],
      ["Qu'a montré Didier Fassin sur le saturnisme ?", "Il est passé de maladie rare (1981) à 85 000 cas (1999) non par hausse de la prévalence mais par changement du regard : seuil de toxicité, dépistage, lien avec la pauvreté."],
      { t: "qcm", q: "La lèpre est causée par :", o: ["Le bacille de Koch", "Le bacille de Hansen", "Le plomb", "Un virus"], a: 1, e: "Découvert en 1873 ; traitement par polyantibiothérapie de 6 à 12 mois." },
      { t: "qcm", q: "Incidence maximale de la lèpre en Europe :", o: ["Antiquité", "XIIe-XIIIe siècles (≈ 1 % de la population)", "XVIIIe siècle", "XXe siècle"], a: 1, e: "Elle régresse à partir du XIVe siècle." },
      { t: "qcm", q: "Laquelle n'est PAS une hypothèse recevable de la régression de la lèpre ?", o: ["La peste noire", "Les léproseries", "L'essor de la laine", "La montée de la tuberculose"], a: 1, e: "Les léproseries n'étaient pas assez strictes pour éradiquer la maladie." },
      { t: "vf", q: "La lèpre a totalement disparu dans le monde.", v: false, e: "Elle reste un problème de santé publique en Asie, Afrique et Amérique latine." },
      { t: "vf", q: "Le statut de malade ouvre des droits en échange de l'obligation de se soigner.", v: true, e: "C'est la contrepartie sociale de la sickness." }
    ] },
  { id: "h_terre", subj: "ssh", title: "Histoire de la Terre", parts: 1,
    files: [["Fiche", D("1Hg1PANYvZSdRCnK5BbWLQCDjk7SQ7vod")], ["Tutorat SSH", MIN_TUTO]],
    notions: ["Âge de la Terre : 4,55 milliards d'années (connu depuis les années 1950)", "Antiquité (Aristote, stoïciens), chronologies bibliques (Ussher)", "Chronomètres : Halley, Buffon, Darwin, Kelvin, Rutherford, Patterson", "Premières traces de vie (3,5 Ga) ; métabolisme, génétique, membrane", "LUCA, monde à ARN, Miller-Urey, sources hydrothermales, météorites"],
    cards: [
      ["Âge de la Terre et qui l'a établi ?", "4,55 milliards d'années, par Clair Patterson (datation uranium-plomb d'une météorite)."],
      ["Visions antiques de la Terre ?", "Aristote : Terre éternelle en équilibre perpétuel. Stoïciens : cycles de créations et destructions. Dans les deux cas, conservation du monde."],
      ["Les 3 caractéristiques fondamentales de la vie ?", "Le métabolisme, le matériel génétique et la membrane."],
      ["Qu'est-ce que LUCA ?", "Le dernier ancêtre commun universel des 3 domaines (archées, bactéries, eucaryotes) ; ce n'est pas la première forme de vie."],
      { t: "qcm", q: "James Ussher datait la création de la Terre :", o: ["À 4,55 milliards d'années", "Au 23 octobre 4004 av. J.-C.", "À 300 millions d'années", "À 5500 av. J.-C."], a: 1, e: "Plus de 200 calculs ont été proposés entre le XVIe et le XVIIIe siècle." },
      { t: "qcm", q: "Edmond Halley (1715) cherchait un chronomètre dans :", o: ["La radioactivité", "La salinité de l'océan", "L'érosion", "Le refroidissement"], a: 1, e: "Buffon s'appuie ensuite sur les sédiments et le refroidissement." },
      { t: "qcm", q: "Les plus anciens microfossiles datent d'environ :", o: ["500 millions d'années", "3,5 milliards d'années", "4,55 milliards d'années", "10 000 ans"], a: 1, e: "Les premières signatures isotopiques datent de 4,1 milliards d'années." },
      { t: "qcm", q: "L'expérience de Miller et Urey a produit :", o: ["De l'ADN", "Des acides aminés à partir d'une atmosphère primitive simulée", "Des cellules", "Des météorites"], a: 1, e: "Les sources hydrothermales et les météorites sont les 2 autres environnements possibles." },
      { t: "vf", q: "Selon l'hypothèse du monde à ARN (Gilbert), l'ARN aurait précédé l'ADN.", v: true, e: "Appuyée par les ribozymes (ARN catalyseur et support d'information)." },
      { t: "vf", q: "Un animal est un organisme photo-litho-autotrophe.", v: false, e: "Les animaux sont chimio-organo-hétérotrophes." }
    ] }
];
CHAPTERS.push(...MINEURE);

/* Questions supplémentaires : Q = QCM (la bonne réponse est l'index a), V = vrai/faux. */