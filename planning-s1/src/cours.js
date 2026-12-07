/* Cours au propre, format « lecteur plein écran ».
   Blocs : ["p", txt] ["ul", [..]] ["tab", [entêtes], [[..],..]] ["key", txt] ["warn", txt]
           ["defs", [[terme, déf],..]] ["grid", [[titre, txt],..]] ["stats", [[chiffre, txt],..]]
           ["steps", [..]] ["formula", formule, légende] ["cmp", [[titre, [..]],..]]
   **gras** autorisé dans les textes. */
const COURS = {};

/* ===================== MÉDICAMENTS ===================== */
COURS.p_regl = {
  hook: "Qui a le droit de prescrire quoi, pour combien de temps, et sur quelle ordonnance ? Ce cours, c'est surtout des **tableaux à connaître par cœur**.",
  sections: [
    { t: "Qu'est-ce qu'un médicament ?", b: [
      ["cmp", [["Médicament par présentation", ["Présenté comme ayant des propriétés **curatives** (antibiotique) ou **préventives** (vaccin, anti-cholestérol)", "Pour les maladies humaines ou animales"]], ["Médicament par fonction", ["Sert à poser un **diagnostic** (produits de contraste)", "Ou à **restaurer, corriger, modifier** une fonction physiologique par action **pharmacologique, immunologique ou métabolique** (pilule, insuline, hormones thyroïdiennes)"]]]],
      ["key", "**En cas de doute** entre médicament et autre catégorie (ex. complément alimentaire) : c'est le statut de **médicament**, le plus strict, qui s'applique."],
      ["warn", "Ne sont **pas** des médicaments : les produits de désinfection des **locaux** et des **prothèses dentaires**. Un bain de bouche, lui, en est un."],
      ["tab", ["Texte", "Ce qu'il faut savoir"], [["Art. **L.5111-1** du Code de la santé publique", "Définition française (1re version en 1941)"], ["Directive **2001/83/CE** (modifiée par 2004/27/CE)", "Médicament à usage humain"], ["Directive **2001/82/CE**", "Médicament vétérinaire"], ["Règlement européen / directive", "Règlement : s'applique tel quel dans les 27 États. Directive : fixe un objectif, chaque État choisit ses moyens"]]],
      ["p", "**Monopole pharmaceutique** : fabrication, vente en gros, préparation, dispensation et délivrance sont réservées au pharmacien."]
    ]},
    { t: "Les catégories de délivrance", b: [
      ["tab", ["Catégorie", "Sur la boîte", "Ordonnance", "Exemples"], [
        ["**Hors liste** (prescription facultative)", "Aucun cadre", "Non (conseil du pharmacien)", "Paracétamol, aspirine, pastilles, veinotoniques"],
        ["**Médication officinale**", "Libre accès devant le comptoir", "Non", "Allopathie, phyto, homéo pour symptômes bénins (listes ANSM, Meddispar)"],
        ["**Liste I**", "Cadre **rouge**", "Oui, renouvelable **seulement si c'est écrit**", "Antibiotiques, anticancéreux, anticoagulants, antidiabétiques"],
        ["**Liste II**", "Liseré **vert**", "Oui ; sans mention, **1 ou 2 renouvellements** possibles (non remboursés)", "Anti-inflammatoires, antispasmodiques, antidiarrhéiques"],
        ["**Stupéfiants**", "Liseré rouge « Stupéfiant »", "**Sécurisée**", "Morphine (Skénan®, Actiskénan®), fentanyl, méthadone, Ritaline®"],
        ["**Assimilés stupéfiants**", "Cadre rouge (liste I)", "**Sécurisée**", "Subutex®, zolpidem, Stablon®, Temgésic®"],
        ["**Médicaments d'exception**", "Vignette blanche à liseré vert", "**Bleue** (Cerfa 12708, 4 volets)", "Sétrons (Zophren®), Protopic®, EPO"]]],
      ["stats", [["1 an", "durée max d'une prescription liste I / II"], ["3 mois", "validité de l'ordonnance pour la 1re délivrance"], ["4 sem.", "hypnotiques (Imovane®)"], ["12 sem.", "anxiolytiques (Lexomil®)"], ["28 j", "stupéfiants (parfois 14 ou 7)"], ["3 ans", "conservation des ordonnances sécurisées"]]],
      ["p", "Ordonnance valable : identité du prescripteur, date, **nom et prénom du patient** (anonyme = irrecevable), poids/âge si besoin, médicament + dosage + posologie + durée, signature."]
    ]},
    { t: "Stupéfiants vs assimilés", b: [
      ["tab", ["Règle", "Stupéfiants", "Assimilés"], [["Ordonnance sécurisée + nombre de spécialités dans le carré", "Oui", "Oui"], ["Posologie en toutes lettres", "Oui", "Oui"], ["Copie conservée 3 ans", "Oui", "Oui"], ["Stockage au coffre", "Oui", "**Non**"], ["Registre des entrées / sorties", "Oui (en unités de prise, inventaire mensuel)", "**Non**"], ["Délai de carence de 3 jours", "Oui", "**Non**"], ["Durée max", "28 jours (14 ou 7 selon la forme)", "28 jours à 1 an selon la molécule"]]],
      ["key", "**Délai de carence de 3 jours** : passé ce délai, le patient n'a que la fin du traitement. Délivrance **à l'unité de prise près**."],
      ["grid", [["Subutex®, Suboxone®", "TSO, 28 jours"], ["Zolpidem (Stilnox®)", "28 jours, assimilé depuis 2017"], ["Stablon®", "84 jours"], ["Temgésic®", "1 an"]]],
      ["p", "TSO et Ritaline® : le **nom de la pharmacie** choisie figure sur l'ordonnance (contre le nomadisme)."]
    ]},
    { t: "Prescription restreinte", b: [
      ["tab", ["Sigle", "Signification", "Exemple"], [["**RH**", "Réservé à l'usage hospitalier : prescrit et utilisé uniquement à l'hôpital", "Anesthésiques généraux"], ["**PH**", "Prescription hospitalière ; peut être délivré en ville", "—"], ["**PIH**", "1re prescription à l'hôpital, renouvellements en ville (validité fixée par l'AMM, 6 mois ou 1 an)", "Antirétroviraux (VIH)"], ["**PRS**", "Réservé à certains spécialistes (tout ou seulement l'initiale)", "Antiviraux des hépatites B et C"], ["**SPT**", "Surveillance particulière : examens obligatoires avant/pendant", "Roaccutane® : test de grossesse sanguin chaque mois"]]]
    ]},
    { t: "Spécialités et préparations", b: [
      ["defs", [["Spécialité pharmaceutique", "Préparée à l'avance, nom spécial, conditionnement particulier → **AMM obligatoire**"], ["Préparation magistrale", "Faite en pharmacie, sur prescription, pour **un malade déterminé** (nourrisson, gériatrie)"], ["Préparation officinale", "Faite en pharmacie selon la **pharmacopée** ou le formulaire national"], ["Préparation hospitalière", "Faite en PUI faute de spécialité adaptée (300 unités max à l'avance)"], ["Produit officinal divisé", "Drogue simple ou produit stable de la pharmacopée, préparé à l'avance et divisé"]]],
      ["key", "**Pas d'AMM** pour les préparations, les produits officinaux divisés et les radiopharmaceutiques préparés juste avant emploi."]
    ]},
    { t: "AMM, agences, prix", b: [
      ["steps", ["**AMM** : ANSM (nationale) ou EMA (européenne, procédure centralisée)", "**HAS** (commission de la transparence) : SMR et ASMR", "Inscription Sécu (ministre) + **taux** (UNCAM) + **prix** (CEPS)", "Publication au **Journal officiel**"]],
      ["grid", [["ANSM", "2012, loi Bertrand (29/12/2011), après l'Agence du médicament (1993) et l'AFSSAPS. AMM nationales, essais cliniques, pharmacopée, inspections"], ["EMA", "Amsterdam (Londres avant le Brexit), 7 comités. AMM européennes"], ["HAS", "Évalue le **SMR** (→ UNCAM, taux 0, 15, 30, 65 ou 100 %) et l'**ASMR** (→ CEPS, prix)"], ["Validité de l'AMM", "**5 ans**, puis renouvelée et **illimitée** (sauf pharmacovigilance défavorable)"]]],
      ["p", "Autres procédures européennes : décentralisée et reconnaissance mutuelle. Médicament non remboursable : prix libre, « avec tact et mesure »."]
    ]}
  ],
  retenir: ["L.5111-1 CSP : médicament par présentation ou par fonction ; en cas de doute → médicament", "Liste I cadre rouge (renouvelable si écrit), liste II liseré vert", "Stupéfiants : sécurisée, 28 j, carence 3 j, coffre, registre ; assimilés : ni coffre, ni registre, ni carence", "Hypnotiques 4 sem., anxiolytiques 12 sem.", "RH, PH, PIH, PRS, SPT", "AMM (ANSM/EMA) → SMR (UNCAM, taux) et ASMR (CEPS, prix) → JO"]
};

COURS.p_dm = {
  hook: "Un pansement, une seringue, une prothèse de hanche, un logiciel… ce ne sont pas des médicaments. Tout se joue sur **le mode d'action** et **la classe de risque**.",
  sections: [
    { t: "DM ou médicament ?", b: [
      ["p", "**Dispositif médical** : instrument, appareil, équipement, logiciel, implant, réactif, matière… destiné par le fabricant à un usage médical chez l'homme (diagnostic, prévention, surveillance, traitement, compensation d'un handicap, modification d'une fonction…)."],
      ["cmp", [["Dispositif médical", ["Action principale **physique ou mécanique** (barrière, support, mesure…)", "Mis sur le marché avec un **marquage CE**", "Vigilance : **matériovigilance**", "Remboursement : **LPP** (avis CNEDiMTS)"]], ["Médicament", ["Action **pharmacologique, immunologique ou métabolique**", "Mis sur le marché avec une **AMM**", "Vigilance : pharmacovigilance", "Remboursement : liste Sécu (avis commission de la transparence)"]]]],
      ["key", "Un DM peut contenir une substance à **action accessoire** (cathéter hépariné, ciment osseux antibiotique, stent actif) : il reste un DM, mais de **classe III**."]
    ]},
    { t: "Les textes", b: [
      ["tab", ["Texte", "Champ", "Applicable depuis"], [["Règlement (UE) **2017/745**", "Dispositifs médicaux (remplace les directives 93/42 et 90/385)", "26 mai 2021"], ["Règlement (UE) **2017/746**", "DM de **diagnostic in vitro** (tests de grossesse, glycémie, autotests)", "26 mai 2022"], ["Code de la santé publique", "Art. L.5211-1 et suivants", "—"]]]
    ]},
    { t: "Les 4 classes de risque", b: [
      ["p", "Le classement dépend de la **durée** (temporaire < 60 min, court terme ≤ 30 jours, long terme > 30 jours), du caractère **invasif ou implantable**, de la **zone du corps** et du caractère **actif** (énergie)."],
      ["tab", ["Classe", "Risque", "Exemples", "Qui évalue ?"], [["**I**", "Faible", "Compresses, abaisse-langue, fauteuil roulant, lit (Is stérile, Im mesure, Ir réutilisable)", "Le fabricant seul (I simple)"], ["**IIa**", "Modéré", "Aiguilles, cathéters courts, perfuseurs, lentilles", "Organisme notifié"], ["**IIb**", "Élevé", "Pompes à perfusion, respirateurs, préservatifs", "Organisme notifié"], ["**III**", "Le plus élevé", "Valves cardiaques, stents, prothèses de hanche, implants mammaires, DM + substance active", "Organisme notifié + évaluation clinique poussée"]]]
    ]},
    { t: "Mise sur le marché : le marquage CE", b: [
      ["steps", ["Le fabricant démontre la conformité aux **exigences de sécurité et de performances**", "Évaluation clinique + gestion des risques (investigations cliniques si besoin : ANSM + CPP)", "Classes Is, Im, Ir, IIa, IIb, III : **organisme notifié** (en France le **GMED**, n° 0459), certificat ≤ 5 ans", "Le fabricant appose le **marquage CE** (+ numéro de l'organisme notifié)"]],
      ["key", "**Pas d'AMM pour un DM** : c'est le fabricant qui appose le marquage CE, sous sa responsabilité."]
    ]},
    { t: "Après la mise sur le marché", b: [
      ["grid", [["Matériovigilance", "Signalement des **incidents graves à l'ANSM** (réactovigilance pour les DMDIV)"], ["Traçabilité", "Identifiant unique (**IUD/UDI**), base européenne **EUDAMED**, carte d'implant"], ["Remboursement", "Inscription sur la **LPP** après avis de la **CNEDiMTS** (HAS : SA et ASA), prix par le CEPS"], ["À l'hôpital", "La **PUI** gère les DM stériles et la traçabilité des implants"]]]
    ]}
  ],
  retenir: ["DM = action physique/mécanique ; médicament = pharmacologique, immunologique, métabolique", "Règlements 2017/745 (DM) et 2017/746 (DMDIV)", "Classes I, IIa, IIb, III selon durée, invasivité, zone, caractère actif", "Pas d'AMM : marquage CE (organisme notifié sauf classe I simple)", "Matériovigilance → ANSM ; remboursement → LPP / CNEDiMTS"]
};

COURS.p_perf = {
  hook: "Comment un litre de soluté arrive-t-il dans la veine au bon débit ? Retiens le **calcul des gouttes**, les **3 familles de systèmes** et les **accès veineux**.",
  sections: [
    { t: "La perfusion en bref", b: [
      ["p", "Administration **intraveineuse** d'un volume de **50 mL à plusieurs litres**, continue ou discontinue. Solutions **stériles, limpides, apyrogènes, isotoniques** ; émulsions huile dans eau possibles, **jamais de solution huileuse**."],
      ["p", "Tout le matériel est **stérile, à usage unique et sécurisé**. Exemples de solutés : NaCl 0,9 %, glucose 5 %."]
    ]},
    { t: "Le perfuseur (gravité)", b: [
      ["steps", ["**Perforateur** (percuteur) dans la poche ou le flacon", "Prise d'air filtrée (flacons rigides)", "**Chambre compte-gouttes** + filtre", "**Tubulure**", "**Régulateur à roulette** (molette)", "Site d'injection + raccord **Luer-lock** vers le cathéter"]],
      ["warn", "Par gravité, le débit dépend de la **hauteur** de la poche, du **calibre** du cathéter, de la **viscosité** et de la pression veineuse : il est **peu précis**."]
    ]},
    { t: "Le calcul du débit", b: [
      ["formula", "Débit (gouttes/min) = Volume (mL) × 20 / Durée (min)", "Perfuseur standard : 20 gouttes = 1 mL · pédiatrique (micro-gouttes) : 60 gouttes = 1 mL"],
      ["tab", ["Prescription", "Calcul", "Résultat"], [["500 mL en 4 h", "500 × 20 / 240", "≈ **42 gouttes/min**"], ["1 L en 24 h", "1000 × 20 / 1440", "≈ **14 gouttes/min**"], ["250 mL en 1 h", "250 × 20 / 60", "≈ **83 gouttes/min**"]]]
    ]},
    { t: "Les 3 familles de systèmes", b: [
      ["tab", ["Système", "Principe", "Pour quoi ?"], [["**Gravité** (perfuseur, régulateur de débit)", "La poche est en hauteur", "Solutés courants ; débit approximatif"], ["**Pousse-seringue électrique** (PSE)", "Seringue de 50 mL poussée par un moteur", "Petits volumes, débits faibles et **très précis** : catécholamines, anesthésie, insuline IV, morphine"], ["**Pompe volumétrique**", "Moteur, débit en mL/h, **alarmes** (occlusion, air, fin)", "Grands volumes à débit précis"], ["**Pompe PCA**", "Le patient s'administre des bolus dans des limites programmées", "Douleur (morphine)"], ["**Diffuseur élastomérique**", "Un ballon élastique se rétracte ; débit fixé par un capillaire, **sans électricité**", "Antibiotiques, chimio ou analgésie **à domicile**"]]]
    ]},
    { t: "Les accès veineux", b: [
      ["tab", ["Gauge", "14G", "16G", "18G", "20G", "22G", "24G"], [["Couleur", "Orange", "Gris", "Vert", "Rose", "Bleu", "Jaune"]]],
      ["key", "Plus le **nombre G est grand**, plus le cathéter est **fin**."],
      ["grid", [["Cathéter périphérique", "Veine du bras, durée courte"], ["Midline / PICC line", "Inséré au bras ; PICC = cathéter central, plusieurs semaines"], ["Cathéter veineux central", "Jugulaire, sous-clavière, fémorale : réa, nutrition parentérale, produits veinotoxiques"], ["Chambre implantable (PAC)", "Boîtier sous la peau + cathéter central, piqué à l'**aiguille de Huber** : chimio au long cours"]]],
      ["p", "Accessoires : prolongateurs, **robinets 3 voies**, rampes, valves anti-retour, filtres (0,2 µm antibactérien)."]
    ]},
    { t: "Matériaux et risques", b: [
      ["cmp", [["Contenant ↔ contenu", ["**PVC** souvent plastifié au **DEHP** (reprotoxique, remplacé peu à peu), polyuréthane, silicone", "**Adsorption** sur le PVC : insuline, dérivés nitrés, diazépam", "Migration du plastifiant favorisée par les lipides", "Médicaments photosensibles → tubulure opaque"]], ["Risques", ["Erreur de débit (écoulement libre si non clampé)", "**Embolie gazeuse**", "Infection liée au cathéter (asepsie)", "Occlusion, thrombose", "**Extravasation**, veinite", "Incompatibilités entre médicaments (précipités)"]]]]
    ]}
  ],
  retenir: ["20 gouttes = 1 mL (60 en pédiatrie) ; débit = V × 20 / t(min)", "Perfuseur : perforateur, compte-gouttes, tubulure, roulette, Luer-lock", "PSE = petits volumes précis ; pompe = grands volumes + alarmes ; élastomère = domicile sans électricité", "Gauge élevée = cathéter fin (24G jaune, 14G orange)", "PVC adsorbe insuline et nitrés ; jamais de solution huileuse en IV"]
};

COURS.p_nat1 = {
  hook: "Plus de la moitié des principes actifs viennent de la nature. D'où, comment on les trouve, et quel statut ils ont : voilà le cœur du cours.",
  sections: [
    { t: "La pharmacognosie", b: [
      ["p", "**Pharmakon** (remède / poison) + **gnosis** (connaissance) : l'étude des substances naturelles utilisées en thérapeutique (« matière médicale » avant 1970-80). La différence entre remède et poison : **la dose**."],
      ["steps", ["Tablettes **sumériennes** (> 3000 av. J.-C.), Égyptiens", "**Hippocrate** (Ve s. av. J.-C.) : ~250 plantes, « La nature est le médecin des malades », père de la médecine", "**Dioscoride** (Ier s.) : *De Materia Medica*, > 500 plantes, « une plante pour chaque maladie », **père de la pharmacognosie**"]],
      ["tab", ["Médicament", "Origine naturelle", "À savoir"], [["**Aspirine**", "Acide salicylique de l'**écorce de saule**", "Antipyrétique, antalgique, anti-inflammatoire"], ["**Dicoumarol**", "**Mélilot** moisi : la coumarine (non anticoagulante) devient dicoumarol", "Anti-vitamine K : hémorragies du bétail → raticide → a inspiré la **warfarine**"], ["**Morphine**", "**Opium** du pavot somnifère, isolée en **1804**", "Palier III, toujours extraite du pavot"]]]
    ]},
    { t: "Les chiffres clés", b: [
      ["stats", [["80 %", "de la population mondiale se soigne surtout par les plantes (≤ 50 % en Europe)"], ["67 %", "des 974 molécules commercialisées 1981-2007 sont d'origine naturelle"], ["54 %", "des principes actifs viennent de sources naturelles (75 % avec les excipients)"], ["> 60 %", "des anticancéreux"]]],
      ["tab", ["Source", "Végétaux", "Animaux", "Champignons", "Bactéries", "Marins"], [["Part des PA", "20 %", "20 %", "10 %", "3 %", "1 % (en hausse)"]]]
    ]},
    { t: "3 statuts pour les plantes", b: [
      ["tab", ["", "Médicament à base de plantes", "Complément alimentaire", "Dispositif médical"], [["Liste", "Pharmacopée française (listes A et B)", "Liste **BELFRIT**", "—"], ["But", "Soigner ou prévenir une maladie", "Bien-être, compléter l'alimentation (dose < thérapeutique)", "Action **physique** (barrière)"], ["Mise sur le marché", "**AMM** (ANSM)", "Simple **déclaration** (DGCCRF)", "Marquage CE"], ["Vigilance", "Pharmacovigilance (ANSM)", "**Nutrivigilance (ANSES)**", "Matériovigilance (ANSM)"], ["Vente", "**Pharmacie** uniquement", "Libre (supermarché, internet)", "—"], ["Voies", "Orale, cutanée", "**Orale uniquement**", "Locale"]]]
    ]},
    { t: "Les 4 sources de principes actifs", b: [
      ["tab", ["Source", "Pourquoi", "Exemples"], [["**Végétaux**", "Plus grand réservoir (500 000 espèces, < 15 % étudiées) ; la plante immobile se défend avec ses **métabolites spécialisés**", "Aspirine, morphine, taxol, artémisinine"], ["**Animaux**", "Physiologie proche ; peu étudiés (contaminations)", "**Insuline** (pancréas de bœuf/porc), **héparines** (intestin de porc, toujours extraites ; contamination en Chine 2008)"], ["**Micro-organismes**", "Cultivables, production optimisable, sans pathogène humain", "Streptomyces → **streptomycine** ; Penicillium → **pénicillines G et V** ; céphalosporine C"], ["**Organismes marins**", "Réservoir nouveau (froid, pression, salinité, obscurité)", "**Alginates** (algues brunes), **glucosamine** (crustacés), trabectédine, **ziconotide** (venin de cône)"]]]
    ]},
    { t: "Du produit naturel au médicament", b: [
      ["steps", ["Choix de la source", "Extraction", "Purification", "Structure (RMN, masse)", "Tests in vitro puis in vivo", "Relation structure-activité", "Essais cliniques", "AMM"]],
      ["grid", [["Criblage biologique", "Batterie de tests sur de nombreux extraits pour trouver une activité"], ["Ethnopharmacologie", "Partir de l'**usage traditionnel** d'une population"], ["Chimiotaxonomie", "Étudier une famille botanique connue (la **moins utilisée**)"], ["Criblage écologique", "Chercher chez les **extrêmophiles** (altitude, désert)"]]],
      ["tab", ["Phase", "Qui ?", "But"], [["I", "Volontaires sains", "Sécurité"], ["II", "Malades", "Dose optimale, effets indésirables"], ["III", "Beaucoup de malades", "Efficacité vs référence ou placebo"], ["IV", "Après l'AMM", "Effets indésirables, interactions"]]]
    ]},
    { t: "Produire et classer", b: [
      ["grid", [["Extraction", "Solvant de **même polarité** ; plante fraîche ou sèche, pH, thermolabile (≤ 30-35 °C) ou non. Le **marc** = drogue épuisée"], ["Hémisynthèse", "Modifier une molécule naturelle : **codéine** à partir de la morphine (majoritaire dans l'opium)"], ["Biotechnologies", "**ADN recombinant** (insuline humaine), fermentation (pénicilline G → 6-APA), biologie de synthèse (acide artémisinique)"], ["Couleurs", "**Rouge** santé, verte agriculture, blanche industrie, bleue mer, jaune environnement"]]],
      ["tab", ["Catégorie", "Exemples"], [["Naturel non modifié", "Morphine, diosmine"], ["Hémisynthétique", "Éthylmorphine, codéine, diosmine (depuis l'hespéridine)"], ["Synthèse totale identique au naturel", "Galantamine (perce-neige)"], ["Synthèse totale inspirée du naturel", "**Lidocaïne** (cocaïne), **warfarine** (dicoumarol)"]]]
    ]}
  ],
  retenir: ["Dioscoride = père de la pharmacognosie ; Hippocrate = père de la médecine", "Saule → aspirine ; mélilot → dicoumarol → warfarine ; opium → morphine", "54 % des PA naturels ; 80 % de la population mondiale utilise les plantes", "Médicament (AMM, ANSM) vs complément (DGCCRF, ANSES, voie orale) vs DM", "4 sources : végétaux, animaux, micro-organismes, marins", "Criblage, ethnopharmacologie, chimiotaxonomie, criblage écologique"]
};

COURS.p_nat2 = {
  hook: "Quelles molécules la nature nous donne-t-elle ? Range-les par **famille chimique** : chaque famille a ses exemples stars.",
  sections: [
    { t: "Métabolites primaires vs spécialisés", b: [
      ["cmp", [["Primaires", ["**Vitaux**, chez toutes les espèces", "En grande quantité", "Glucides, lipides, acides aminés, protéines", "Donnent **rarement** des médicaments"]], ["Spécialisés (secondaires)", ["Défense, adaptation, communication, pollinisation", "**Propres à une espèce**, souvent en faible quantité", "Terpènes, alcaloïdes, polyphénols", "**Principale source** de médicaments"]]]]
    ]},
    { t: "Métabolites primaires utiles", b: [
      ["tab", ["Molécule", "Source", "Usage"], [["Insaponifiable d'huile", "Palmier de Floride (**Permixon®**), prunier d'Afrique", "**Hypertrophie bénigne de la prostate**"], ["**Bromélaïne** (enzymes)", "Tige d'ananas", "Anti-œdémateux post-opératoire (Extranase®)"], ["**Glucosamine**", "Chitine des **crustacés**", "**Arthrose** du genou légère à modérée (attention allergies)"], ["**Alginates** (acide alginique)", "**Algues brunes** (fucus, laminaires)", "Orale : **reflux** (film protecteur). Externe : **hémostatique**, cicatrisant. Aussi excipient, coupe-faim"]]],
      ["p", "Rappels : huile **fixe** = triglycérides (pression à froid) ≠ huile essentielle. Glucides : oses (non hydrolysables) / osides (holosides, hétérosides = sucre + génine)."]
    ]},
    { t: "Les terpènes", b: [
      ["tab", ["Mono", "Sesqui", "Di", "Sester", "Tri", "Tétra"], [["C10", "C15", "C20", "C25", "C30", "C40"]]],
      ["p", "Construits à partir d'unités d'**isoprène (C5)** ; plus de 30 000 composés."],
      ["tab", ["Molécule", "Type", "Source", "À retenir"], [["**Artémisinine**", "Sesquiterpène", "Armoise annuelle (*Artemisia annua*)", "**Paludisme** ; Nobel 2015 ; dérivés hémisynthétiques (artéméther, artésunate, dihydroartémisinine) **toujours en association** (ex. + pipéraquine)"], ["**Paclitaxel** (Taxol®)", "Diterpène (taxane)", "Écorce de l'if du Pacifique (3 kg → 600 mg, l'arbre meurt)", "**Pierre Potier** : feuilles d'if européen → précurseur → **docétaxel** (Taxotère®), cabazitaxel. Poison du fuseau, cancer du sein"], ["**Glycyrrhizine**", "Saponoside triterpénique", "Réglisse", "Édulcorant ; sa génine l'**énoxolone** est anti-inflammatoire **par voie locale seulement**"]]]
    ]},
    { t: "Polyphénols et alcaloïdes", b: [
      ["cmp", [["Polyphénols", ["Noyau benzénique + au moins un **OH**", "**Antioxydants** (vieillissement, cancers, cœur)", "**Diosmine** : flavonoïde des agrumes, **veinotonique** (jambes lourdes, hémorroïdes) ; aussi par hémisynthèse depuis l'hespéridine"]], ["Alcaloïdes", ["**Azote hétérocyclique**, basiques, actifs à faible dose, souvent toxiques", "Sels solubles dans l'eau ; bases dans les solvants apolaires", "> 12 000 composés"]]]],
      ["tab", ["Alcaloïde", "Source", "À retenir"], [["**Morphine**", "Pavot somnifère (opium en Inde, paille en Europe)", "Isoquinoléique (phénylalanine), **palier III**, toujours extraite"], ["**Codéine**", "Pavot, ou hémisynthèse depuis la morphine", "**Palier II** + antitussif"], ["Héroïne", "Hémisynthèse depuis la morphine", "Illicite"], ["**Vinblastine, vincristine**", "**Pervenche de Madagascar**", "Bis-indoles, trouvées **par hasard (1958)** en cherchant un antidiabétique ; poisons du fuseau ; dérivés : vinorelbine, vindésine, vinflunine"]]]
    ]},
    { t: "Phyto, aroma, homéo", b: [
      ["tab", ["", "Phytothérapie", "Aromathérapie", "Homéopathie"], [["Principe", "Allopathie par les plantes", "Huiles essentielles (**entraînement à la vapeur d'eau**, monoterpènes volatils)", "**Hahnemann** : similitude, infinitésimalité, globalité"], ["Pour", "Troubles **bénins** : sommeil, stress, digestion, jambes lourdes, états grippaux", "Mêmes indications (lavande : linalol, acétate de linalyle)", "Troubles mineurs, accompagnement (ex. Coffea cruda pour l'insomnie)"], ["Limites", "Germandrée (hépatotoxique, interdite), **millepertuis** (interactions)", "Convulsions (oral), brûlures, photosensibilisation : diluer", "Jamais seule pour une maladie grave (retard de soin)"]]],
      ["warn", "Plantes déconseillées avant 6-12 ans et pendant la grossesse/allaitement, **sauf** fenouil (coliques du nourrisson) et gingembre (nausées de grossesse)."],
      ["key", "**Naturel ≠ sans danger** : une molécule naturelle reste un produit chimique."]
    ]}
  ],
  retenir: ["Primaires = vitaux ; spécialisés = propres à l'espèce, source de médicaments", "Glucosamine (crustacés, arthrose) ; alginates (algues brunes, reflux, hémostatique)", "Terpènes = isoprène C5 : artémisinine (sesqui, paludisme), paclitaxel (di, cancer)", "Diosmine = polyphénol veinotonique", "Morphine (III), codéine (II), vinblastine (pervenche, par hasard)", "HE = entraînement à la vapeur ; homéopathie = similitude, infinitésimalité, globalité"]
};

COURS.p_ingr = {
  hook: "Un médicament, ce n'est pas que le principe actif : les **excipients** font souvent 90 % du comprimé. À quoi servent-ils, et lesquels faut-il signaler ?",
  sections: [
    { t: "Le vocabulaire", b: [
      ["formula", "Médicament = substance(s) active(s) + excipients → forme galénique", "Galénique (de Galien) : science de la formulation, conçue avec la voie d'administration"],
      ["defs", [["Principe actif (PA)", "Responsable de l'effet ; nommé par sa **DCI** (OMS), ex. paracétamol"], ["Excipient", "Tout composant **autre que le PA** (et l'emballage) ; sans effet thérapeutique à la dose utilisée"], ["Forme galénique", "La forme sous laquelle le médicament est présenté : comprimé, gélule, sirop, injectable…"]]],
      ["p", "Ce qui guide la formulation : **solubilité**, ionisation, **stabilité** (eau, lumière, chaleur, oxygène), granulométrie, polymorphisme, dose."]
    ]},
    { t: "Les excipients à effet notoire (EEN)", b: [
      ["p", "Ils imposent des précautions chez certains patients et doivent être **signalés sur la boîte et la notice**."],
      ["tab", ["Excipient", "Pour qui c'est un problème"], [["**Lactose**", "Intolérance au lactose"], ["**Saccharose**", "Diabète"], ["**Éthanol**", "Enfants, femmes enceintes, conduite"], ["**Aspartame**", "Source de phénylalanine : **phénylcétonurie**"], ["Amidon de blé", "Gluten : maladie cœliaque"], ["**Parahydroxybenzoates** (parabènes)", "Allergies"], ["Huile d'arachide", "Allergie à l'arachide"]]]
    ]},
    { t: "Les excipients des comprimés", b: [
      ["tab", ["Rôle", "Pourquoi ?", "Exemples"], [["**Diluant**", "Donner du volume pour manipuler le comprimé", "Lactose, cellulose microcristalline, amidon"], ["**Liant** (agglutinant)", "Coller les particules (PA élastique)", "**PVP**, amidon"], ["**Désagrégeant** (délitant)", "Gonfler dans l'eau pour faire **éclater** le comprimé", "Amidon, **carboxyméthylcellulose**"], ["**Lubrifiant**", "Écoulement, **anti-collage** aux poinçons ; 0,5 à 2 %, ajouté **juste avant** la compression", "**Stéarate de magnésium**, talc"], ["Enrobage / pelliculage", "Masquer le goût, protéger, gastrorésistance, libération prolongée", "Polymères, sucre"]]],
      ["key", "Le lubrifiant doit rester en **fine couche à la surface** des grains : c'est pour ça qu'on l'ajoute en dernier."]
    ]},
    { t: "Les excipients des autres formes", b: [
      ["grid", [["Liquides", "Solvants (eau purifiée, **EPPI**, éthanol, glycérol, huiles), agents de viscosité, tensioactifs, **conservateurs**, antioxydants, tampons"], ["Stériles", "**Isotonisants** (NaCl, glucose) pour injectables et collyres ; collyres **unidoses sans conservateur**"], ["Semi-solides", "Vaseline (pommade hydrophobe), émulsions (crèmes), gélifiants (gels)"], ["Suppositoires", "Excipient qui **fond à 37 °C** (glycérides hémisynthétiques) ou qui se dissout (gélatine glycérinée)"], ["Goût et aspect", "Arômes, édulcorants, colorants"]]]
    ]}
  ],
  retenir: ["Médicament = PA (DCI) + excipients → forme galénique", "Excipient = tout sauf le PA, sans effet thérapeutique", "EEN : lactose, saccharose, éthanol, aspartame (phénylcétonurie), parabènes, gluten", "Diluant (lactose), liant (PVP), désagrégeant (CMC, amidon), lubrifiant (stéarate de Mg, 0,5-2 %, en dernier)", "Isotonisants pour injectables et collyres"]
};

COURS.p_form = {
  hook: "De la poudre au blister : comment on **fabrique** un comprimé, quelles **formes** existent, et à quoi sert l'**emballage**.",
  sections: [
    { t: "La production", b: [
      ["p", "Dans un **établissement pharmaceutique** autorisé par l'ANSM, sous la responsabilité d'un **pharmacien responsable**, selon les **Bonnes Pratiques de Fabrication** (BPF), par **lots**."],
      ["steps", ["Contrôle des matières premières", "Pesée, broyage, mélange, granulation, séchage", "Mise en forme (compression, remplissage)", "Conditionnement", "Contrôle qualité", "**Libération du lot** par le pharmacien"]]
    ]},
    { t: "Fabriquer un comprimé", b: [
      ["steps", ["**Remplissage** : le sabot remplit la chambre par gravité", "**Arasage** de l'excès de poudre", "**Compression** par le poinçon supérieur", "**Éjection** par le poinçon inférieur"]],
      ["tab", ["", "Machine alternative", "Machine rotative"], [["Sabot", "**Mobile**", "**Fixe**"], ["Matrice", "**Fixe**", "**Mobile** (couronne)"], ["Cadence", "1500 à 6000 / h", "Centaines de milliers / h"], ["Usage", "Laboratoire", "Industrie"]]],
      ["grid", [["Poudre idéale", "Fluide, granulométrie et **densité homogènes** (sinon démélange), peu friable, peu collante, peu de tassement"], ["Compression", "Comportement **plastique** (balle de ping-pong) plutôt qu'élastique (balle rebondissante)"], ["Dureté", "Assez dur pour le transport, pas trop pour se **désagréger** dans le tube digestif"], ["Avantages", "Dose précise, stable (sec), pas cher, goût masqué, libération contrôlable"]]]
    ]},
    { t: "Compression directe ou granulation ?", b: [
      ["cmp", [["Compression directe", ["Mélange PA + excipients puis compression", "La plus **simple, rapide, économique**", "Impossible si : PA dosé et **élastique**, mauvais écoulement (aiguilles), risque de **démélange**"]], ["Granulation", ["Petites particules → **grains** plus gros", "+ fluidité, + compressibilité, – air, – démélange", "Humide : en **croûtes** (solvant) ou **agglutinés** (liant PVP)", "**Sèche** si PA hydrolysable ou thermolabile : briquettes ou compacteur"]]]],
      ["steps", ["Mouillage (mélangeur-malaxeur)", "Granulation (granulateur oscillant)", "Séchage (étuve ou **lit d'air fluidisé**)", "Tamisage + **lubrifiant**"]],
      ["key", "Le **lit d'air fluidisé** fait mouillage, granulation et séchage dans **un seul appareil**."]
    ]},
    { t: "Les principales formes", b: [
      ["tab", ["Voie", "Formes"], [["Orale solide", "Comprimés (pelliculés, effervescents, orodispersibles, **gastrorésistants**, LP), **gélules** (enveloppe dure en 2 parties), capsules molles, sachets, lyophilisats oraux"], ["Orale liquide", "Solutions, gouttes, **sirops**, suspensions (à agiter), émulsions, poudres à reconstituer"], ["Parentérale", "Solutions, suspensions, émulsions, **lyophilisats** injectables, perfusions, implants : **stériles et apyrogènes**"], ["Cutanée", "Pommades, crèmes, gels, pâtes, **patchs**"], ["Rectale / vaginale", "Suppositoires, ovules, capsules, lavements, anneaux"], ["Œil, nez, oreille, poumon", "Collyres, sprays, gouttes, aérosols doseurs, inhalateurs de poudre"]]]
    ]},
    { t: "Le conditionnement", b: [
      ["cmp", [["Primaire", ["**Au contact** du médicament", "Blister PVC/alu, flacon et ampoule en verre, tube, sachet, seringue préremplie, poche", "Protège de la lumière, de l'humidité, de l'oxygène ; **compatible** avec le contenu"]], ["Secondaire", ["La **boîte** + la **notice** obligatoire", "Étiquetage : nom, DCI, dosage, voie, **lot**, **péremption**, conservation, mentions (cadre rouge/vert), EEN, pictogrammes", "**Datamatrix** + dispositif d'inviolabilité contre les falsifications"]]]]
    ]}
  ],
  retenir: ["Production : établissement pharmaceutique, pharmacien responsable, BPF, lots", "Remplissage → arasage → compression → éjection", "Alternative : sabot mobile / matrice fixe ; rotative : l'inverse", "Granuler améliore fluidité et compressibilité ; voie sèche si eau ou chaleur impossibles", "Conditionnement primaire = au contact ; secondaire = boîte + notice"]
};

COURS.p_ops = {
  hook: "Sécher, broyer, mélanger, dissoudre, filtrer : chaque opération a **sa loi**, **ses appareils** et **ses contrôles**. Les formules tombent souvent.",
  sections: [
    { t: "La dessiccation (séchage)", b: [
      ["p", "Retirer un liquide volatil d'un solide. L'eau favorise **microbes, enzymes et hydrolyses** : la retirer stabilise."],
      ["tab", ["Type d'eau", "Où ?", "Facile à enlever ?"], [["**Libre**", "Ajoutée pendant la fabrication (lavage…)", "Oui"], ["**D'adsorption**", "À la surface, selon l'humidité de l'air", "Oui, en air sec"], ["**De cristallisation**", "Dans le cristal", "**Non** : l'enlever casse la structure"]]],
      ["formula", "M = k × S × (Pm − Pt) / P", "M masse évaporée par unité de temps · S surface · Pm tension de vapeur saturante (↑ avec T°) · Pt pression partielle de vapeur d'eau de l'air · P pression ambiante"],
      ["grid", [["↑ S", "Étaler le produit"], ["↑ Température", "Pm augmente"], ["↓ Pt", "Évacuer les vapeurs, air sec, déshydratants (CaCl2 faible, phosphates forts)"], ["↓ P", "Vide partiel"]]],
      ["warn", "**Croûtage** : si la surface sèche plus vite que l'eau ne diffuse, une croûte garde l'humidité dedans → séchage **progressif**, couche **fine**."]
    ]},
    { t: "Les méthodes de séchage", b: [
      ["tab", ["Méthode", "Principe", "Point clé"], [["Convection", "Air chaud et sec renouvelé", "Séchoir **à bandes à contre-courant** : évite le croûtage"], ["Fluidisation", "Air chaud qui met la poudre en suspension", "Séchage homogène"], ["Nébulisation (atomisation)", "Gouttelettes dans un air très chaud", "Instantané, continu"], ["Sous vide", "Armoire à vide + condenseur", "Produits **thermosensibles**"], ["Conduction", "Cylindres chauffés + racloirs", "Grandes quantités"], ["Infrarouges / micro-ondes", "Chauffe en profondeur / 2500 MHz", "Micro-ondes : le récipient reste froid"]]],
      ["steps", ["**Congélation** (rapide, en coquille)", "**Sublimation** (−40 °C, sous vide)", "**Condensation** (dessiccations primaire et secondaire)"]],
      ["key", "**Lyophilisation** = sublimation de la glace au **point triple** de l'eau (4,58 mmHg, ≈ 0 °C) → poudre légère, poreuse, stable. Pour le **thermosensible**."],
      ["p", "Contrôles : **perte à la dessiccation** (pesée), xylène (à éviter), **Karl Fischer** (méthode de référence)."]
    ]},
    { t: "Le broyage", b: [
      ["tab", ["Pulvérisation", "Micronisation", "Nanobroyage"], [["< 1250 µm", "< 10 µm", "< 100 nm"]]],
      ["grid", [["Mélanges homogènes", "Granulométries voisines = pas de démélange"], ["Suspensions stables", "Moins de sédimentation ; injectables sans **granulome**"], ["Pommade ophtalmique", "Particules < 50 µm pour ne pas rayer la cornée"], ["Dissolution", "Surface ↑ (Noyes-Whitney) ; nanobroyage de l'**aprépitant**"]]],
      ["tab", ["Mécanisme", "Pour quels produits", "Appareils"], [["Écrasement / compression", "Très durs", "**Meule**, concasseur à mâchoires, cylindres"], ["Percussion", "Durs", "Broyeur à **marteaux**, à **boulets** (très exothermique), microniseur à jet d'air"], ["Cisaillement", "Friables, fibreux", "Mortier ; broyeurs à couteaux = **percussion + cisaillement**"], ["Attrition", "Mous, pâteux", "Deux plans qui tournent"], ["Arrachement", "Friables", "Broyeur à dents"]]],
      ["p", "Le broyeur universel n'existe pas : on choisit selon la **dureté**, l'humidité, la chaleur supportée, les tailles visées (**rapport de réduction**) et la quantité. Préliminaires : **mondation**, concassage, rasion, section."],
      ["p", "**Tamisage** : de sécurité, de classification, de démottage. Contrôles : colonnes de tamis, microscope, compteur Coulter, **écoulement < 10 s pour 100 g**."]
    ]},
    { t: "Le mélange", b: [
      ["tab", ["On mélange…", "Opération", "On obtient"], [["2 liquides miscibles", "Mélange", "Solution"], ["2 liquides non miscibles", "Dispersion", "**Émulsion**"], ["Liquide + solide soluble", "Dissolution", "Solution"], ["Liquide + peu de solide insoluble", "Dispersion", "**Suspension**"], ["Liquide + beaucoup de solide", "**Malaxage**", "**Pâte**"], ["Solide + peu de liquide", "**Mouillage**", "**Granulé**"]]],
      ["warn", "Le mélange parfait n'existe pas : un mélange tend à se **démélanger** (vibrations, déchargement, percolation ; les grosses particules descendent). Peu de démélange sous **40 µm**."],
      ["grid", [["Facteurs", "Granulométrie et densité voisines, humidité (~55 %), électricité statique, proportions (diluer le minoritaire **petit à petit**), forme (**sphère** idéale)"], ["Cuve mobile", "Tambours, cylindres, cubes, **en V ou Y** (discontinus)"], ["Cuve fixe", "Ruban (visqueux), **pétrin** (pâteux), socs, planétaires"], ["Contrôle", "Colorant témoin (rouge carmin), dosage **95-105 %** (± 10 % à l'hôpital)"]]]
    ]},
    { t: "Dissoudre et extraire", b: [
      ["formula", "Vd = K × S × (Cs − C)", "Loi de Noyes-Whitney · S surface de contact · Cs concentration à saturation · C concentration à l'instant t"],
      ["grid", [["Accélère", "Petites particules (surface ↑), agitation, chaleur (en général)"], ["Ralentit", "**Viscosité** (ajouter le gélifiant en dernier), poudres hydrophobes qui flottent"], ["pH", "Acide faible : soluble quand le **pH monte** ; base faible : quand le **pH baisse**"], ["Formes", "**Amorphe** plus soluble que cristalline (insuline rapide) ; polymorphisme (carbamazépine)"]]],
      ["tab", ["Très soluble", "Facilement", "Soluble", "Assez", "Peu", "Très peu", "Pratiquement insoluble"], [["< 1", "1-10", "10-30", "30-100", "100-1000", "1000-10 000", "> 10 000 parties de solvant"]]],
      ["tab", ["Extraction", "Température", "Durée"], [["**Macération**", "Ambiante", "30 min à 4 h"], ["**Digestion**", "25 °C à < 100 °C", "1 à 15 h"], ["**Décoction**", "Ébullition", "15 à 30 min"], ["**Infusion**", "Eau bouillante versée puis refroidissement", "—"], ["**Lixiviation**", "À froid, de haut en bas", "—"]]]
    ]},
    { t: "La filtration", b: [
      ["tab", ["Microfiltration", "Ultrafiltration", "Osmose inverse", "Stérilisante"], [["0,01-10 µm", "1-10 nm", "0,1-1 nm", "**0,22 µm** (bactéries)"]]],
      ["cmp", [["Criblage (filtres écrans)", ["Retient ce qui est **plus gros** que les pores", "Très fins (100-150 µm), 70-80 % de vide", "Risque de **colmatage**"]], ["Adsorption (filtres en profondeur)", ["Retient des particules **plus petites** que les pores (électrostatique)", "Épais (> 1 mm, ex. papier)", "Risque de **relargage** si débit/pression change → débit constant"]]]],
      ["p", "Filtration **frontale** (tout traverse) ou **tangentielle** (le fluide longe le filtre). Chaleur et différence de pression la facilitent. Contrôles : **point de bulle** avant/après, débit et pressions constants."]
    ]}
  ],
  retenir: ["Dalton : M = k·S·(Pm − Pt)/P ; croûtage = séchage trop rapide en surface", "Lyophilisation : congélation → sublimation → condensation ; Karl Fischer = référence", "< 1250 µm / < 10 µm / < 100 nm ; couteaux = percussion + cisaillement ; boulets = exothermique", "Malaxage → pâte ; mouillage → granulé ; dosage 95-105 %", "Noyes-Whitney : Vd = K·S·(Cs − C) ; amorphe plus soluble", "Macération ambiante, digestion 25-100 °C, décoction ébullition ; filtration stérilisante 0,22 µm"]
};

COURS.p_parent = {
  hook: "Toutes les voies qui **évitent le tube digestif** : de la plus lente (patch) à la plus rapide (IV). Compare-les toujours sur **rapidité, biodisponibilité, exemples**.",
  sections: [
    { t: "Le paysage des voies", b: [
      ["p", "**Parentérale** (para = à côté) : tout ce qui ne passe **pas** par le tube digestif (entéral = enteron)."],
      ["tab", ["Voie", "Type", "Vitesse", "Exemples"], [["**Intraveineuse**", "Vasculaire immédiate", "La plus rapide (urgence), **F = 100 %**", "Bolus d'adrénaline, perfusions, anticancéreux"], ["**Artérielle**", "Vasculaire immédiate", "Exceptionnelle (médecin)", "Contraste (angiographie), thrombolytique"], ["**Intramusculaire**", "Extravasculaire", "Plus rapide que la SC", "**Vaccins**, antibiotiques, antipsychotiques retard"], ["**Sous-cutanée**", "Extravasculaire", "**Lente**, pas d'urgence", "**Insuline**, HBPM, morphine, EPO"], ["**Intradermique**", "Extravasculaire", "Rare", "**BCG**, IDR, prick-tests"], ["**Transdermique**", "Extravasculaire", "Lente, constante", "Patchs : nicotine, fentanyl, nitrés"]]],
      ["key", "Une voie **locale** peut donner un effet **systémique** : indésirable (collyre bêtabloquant → hypotension) ou recherché (spray nasal de sumatriptan ou de fentanyl)."]
    ]},
    { t: "Pourquoi éviter la voie orale ?", b: [
      ["tab", ["Problème", "Voie de remplacement"], [["Ne peut pas avaler, coma", "**Sous-cutanée**"], ["PA détruit par le tube digestif (beaucoup d'antibiotiques)", "**Intramusculaire**"], ["Urgence", "**Intraveineuse**, pulmonaire"], ["Effet prolongé, observance, confort du soignant", "**Transdermique**"]]],
      ["p", "80 % des médicaments passent par la bouche, mais : absorption impossible, **effet de premier passage** intestinal/hépatique, troubles de la conscience… Ex. seulement **20 %** des asthmatiques prennent bien leur traitement de fond."]
    ]},
    { t: "Le patch (transdermique)", b: [
      ["cmp", [["Avantages", ["**Observance**, discrétion, confort", "**Pas de pic** : libération lente et constante (comme une perfusion)", "**Pas d'effet de premier passage** intestinal ni hépatique"]], ["Inconvénients", ["Peau **saine et fine** ; PA **non ionisé et liposoluble** seulement", "Résorption aléatoire, **quantité résiduelle** dans le patch usagé", "Allergie à l'adhésif ; impossible si dermatose ; coût"]]]],
      ["tab", ["Patch", "Durée", "Usage"], [["Nicotine", "16 ou 24 h", "Sevrage : taux juste au-dessus du seuil de manque"], ["Dérivés nitrés", "24 h", "Angor"], ["Œstrogènes", "1-2 semaines", "Ménopause"], ["**Fentanyl**", "**72 h**", "Douleur (100 × la morphine)"]]],
      ["warn", "La résorption **augmente** si la peau est chaude, lésée, rasée ou bien hydratée. Mode d'emploi : le matin, peau propre et sèche, **ciseaux plutôt que rasoir**, changer de site, **ne jamais couper** le patch."]
    ]},
    { t: "Intradermique, sous-cutanée, intramusculaire", b: [
      ["grid", [["Intradermique", "Dans le derme, papule. **BCG** (seul vaccin ID, face postéro-externe du bras), IDR à la tuberculine, mésothérapie, prick-tests"], ["Implants SC", "**Nexplanon®** (contraceptif, 3 ans, non biodégradable, radio-opaque) ; **Zoladex®** (prostate, biodégradable 12 semaines)"]]],
      ["tab", ["", "Sous-cutanée", "Intramusculaire"], [["Où", "Hypoderme (bras, abdomen, cuisse : varier)", "Deltoïde, moyen fessier, vaste externe"], ["Vitesse", "Lente et progressive", "Plus rapide (muscle très vascularisé)"], ["Volume", "1 mL max en rapide (plus en perfusion SC)", "Plus important"], ["Formes", "Solutions, suspensions, formes retard", "Aqueuses **et huileuses**, suspensions, retard"], ["Plus", "**Auto-injection**", "Dose précise, vaccins"], ["Moins", "Fausses routes, hématome, lipodystrophie", "Très **douloureuse**, personnel formé, pas de perfusion"]]],
      ["warn", "IM : **jamais dans la fesse avant 2 ans** (nerf sciatique) ; contre-indiquée sous **anticoagulants**."]
    ]},
    { t: "L'intraveineuse", b: [
      ["tab", ["Modalité", "Durée", "Pour"], [["IV directe lente", "Plusieurs minutes", "—"], ["**Bolus** (flash)", "< 1 minute", "Urgence (adrénaline)"], ["**Perfusion**", "50 mL à plusieurs litres", "Gravité ou seringue auto-pulsée"]]],
      ["cmp", [["Avantages", ["La plus **rapide**", "**Biodisponibilité 100 %**, dose la plus précise", "Possible si vomissements, coma", "Seule voie pour certains produits agressifs"]], ["Inconvénients", ["Veinite, **extravasation**", "Infection (asepsie), AES", "**Dangereuse** : impossible de rattraper un surdosage", "Personnel qualifié, coût"]]]],
      ["key", "IV : solutions aqueuses **stériles, limpides, apyrogènes, isotoniques** ; émulsion H/E possible, **jamais de solution huileuse**."]
    ]},
    { t: "Les voies locales", b: [
      ["tab", ["Voie", "Effet", "À retenir"], [["**Pulmonaire**", "Local (asthme, BPCO) ou général (anesthésie, MEOPA)", "Rapide (urgence), 100-200 m², mais **10-20 %** seulement atteint les alvéoles (particules < 1 µm)"], ["**Nasale**", "Local ou général recherché", "Fentanyl (Instanyl®), sumatriptan (migraine) ; vasoconstricteurs risqués si maladie cardiaque"], ["**Oculaire**", "Local uniquement", "Effets systémiques possibles (bêtabloquant → hypotension) ; unidoses sans conservateur"], ["**Vaginale**", "Surtout local", "Général avec l'anneau (contraception, ménopause)"], ["**Cutanée**", "Local", "Crème (superficielle) vs pommade (profonde) ; dermocorticoïdes chez l'enfant ; EMLA® avant un geste"], ["**Auriculaire**", "Local uniquement", "Bouchon de cérumen, otites"], ["Bucco-pharyngée", "Local", "≠ sublinguale ; pastilles, collutoires, comprimés muco-adhésifs"]]],
      ["p", "Actes médicaux : intrathécale (LCR), intra-articulaire (infiltrations), péridurale (accouchement)."]
    ]}
  ],
  retenir: ["IV = immédiate, F = 100 %, jamais d'huile ; bolus < 1 min", "SC lente (insuline, HBPM, morphine) ; IM plus rapide, huileux possible, vaccins", "Patch : pas de pic, pas de premier passage, ne jamais couper ; fentanyl 72 h", "BCG = seul vaccin intradermique", "Pas d'IM dans la fesse avant 2 ans", "Pulmonaire : rapide mais 10-20 % aux alvéoles"]
};

COURS.p_enter = {
  hook: "De la bouche au rectum : 3 voies, 3 trajets sanguins différents. Si tu sais **dessiner les trajets**, tu comprends toute la biodisponibilité.",
  sections: [
    { t: "Les voies entérales", b: [
      ["tab", ["Voie", "Effet", "Rapidité", "Exemples"], [["**Orale** (per os)", "Général ou local", "Délai (digestion, foie)", "Antihypertenseur (général), pansement gastrique (local)"], ["**Sublinguale**", "Systémique", "**Rapide**", "**Trinitrine** (angor), nicotine"], ["**Rectale**", "Général ou local", "Rapide", "Antipyrétiques, AINS chez l'enfant ; hémorroïdes"], ["Buccale (accessoire)", "**Local uniquement**", "—", "Bains de bouche, gels (dentiste, ORL)"], ["Sonde digestive", "Général", "—", "Coma, dénutrition, brûlés"]]]
    ]},
    { t: "Les 3 trajets à connaître", b: [
      ["steps", ["**Orale** : paroi digestive", "**Veine porte**", "**Foie** (1er passage)", "Veine cave", "Cœur → distribution"]],
      ["steps", ["**Sublinguale** : veines ranines", "Veine linguale", "**Veine jugulaire externe**", "Veine cave supérieure", "Cœur (**sans foie**)"]],
      ["cmp", [["Rectale : veine hémorroïdale supérieure", ["≈ **50 %** du PA", "→ veine porte → **foie**", "Comme la voie orale"]], ["Rectale : veine hémorroïdale inférieure", ["≈ **50 %** du PA", "→ **veine cave** directement", "**Évite** le premier passage hépatique"]]]]
    ]},
    { t: "Avantages et inconvénients", b: [
      ["tab", ["", "Orale", "Sublinguale", "Rectale"], [["Plus", "Simple, ambulatoire, économique, **sûre**, antidotes (charbon actif)", "Rapide, pas de 1er passage, bonne biodisponibilité", "Pas de goût, enfant qui n'avale pas, 50 % sans foie"], ["Moins", "Déglutition, vomissements, PA dégradé, ulcère (pas d'AINS), **délai**, goût, **F < 100 %**", "**Petites quantités**, coopération (ne pas avaler), tous les PA ne passent pas", "Résorption incomplète, diarrhée, **moins bien acceptée**"]]],
      ["warn", "Sonde digestive **contre-indiquée** si les fonctions digestives sont altérées (occlusion, hémorragie, pancréatite) → voie parentérale."]
    ]},
    { t: "Estomac ou intestin ?", b: [
      ["tab", ["", "Estomac", "Intestin"], [["pH", "Acide", "Alcalin"], ["Surface", "≈ 1 m²", "**≈ 200 m²** (villosités)"], ["Débit sanguin", "0,2 L/min", "**1 L/min**"], ["Absorbe", "Molécules neutres et **acides faibles**", "**La majorité** : bases faibles non ionisées"]]],
      ["key", "Seule la forme **non ionisée** et liposoluble traverse facilement la membrane."]
    ]},
    { t: "La biodisponibilité", b: [
      ["defs", [["Biodisponibilité (F)", "Fraction du PA qui atteint la **circulation générale sous forme inchangée** : 100 % en IV, **< 100 % et variable** par voie orale"]]],
      ["tab", ["Facteur", "Effet"], [["**Glycoprotéine P** (P-gp, MDR)", "« Gardienne » des entérocytes : renvoie les médicaments vers l'intestin. **Inhibée par le pamplemousse** → absorption et toxicité ↑"], ["**Cytochromes P450**", "Transforment le PA en métabolites inactifs ; varient selon la **génétique**, le tabac, l'alcool"], ["Galénique", "Liquide absorbé directement ; solide à désagréger d'abord"], ["Maladies", "Insuffisance cardiaque, ulcères, infections digestives"], ["Médicaments", "Atropine ralentit, métoclopramide accélère le transit ; **calcium/laitages ↓ tétracyclines**"]]],
      ["tab", ["Avec un repas, la biodisponibilité est…", "Exemples"], [["**Réduite** → à distance des repas", "Tétracyclines, isoniazide, captopril"], ["Inchangée", "Amoxicilline"], ["**Augmentée** → pendant le repas", "Propranolol, griséofulvine"]]],
      ["p", "Horaires : **anti-inflammatoires pendant** le repas, hypoglycémiants avant, pansements gastriques à **2 h** des autres médicaments."]
    ]},
    { t: "Comment le PA traverse", b: [
      ["formula", "D = K × S × ΔC / E", "Loi de Fick · K coefficient de diffusion · S surface · ΔC différence de concentration · E épaisseur de la membrane"],
      ["cmp", [["Diffusion passive (la plupart)", ["Molécules **non ionisées, liposolubles**", "**Sans énergie**, non spécifique, **non saturable**", "Dans le sens du gradient"]], ["Transport actif (minoritaire)", ["Transporteur (acides aminés, peptides, sucres)", "**Consomme de l'énergie**", "**Spécifique, saturable**, compétition"]]]]
    ]}
  ],
  retenir: ["3 voies principales : orale, sublinguale, rectale (+ buccale accessoire)", "Orale → veine porte → foie ; sublinguale → jugulaire externe → cœur (sans foie)", "Rectale : 50 % hémorroïdale sup. (foie) / 50 % inf. (veine cave)", "Intestin : 200 m², 1 L/min, absorbe la majorité", "F = fraction inchangée dans le sang ; P-gp inhibée par le pamplemousse", "Diffusion passive = sans énergie, non saturable ; Fick D = K·S·ΔC/E"]
};
