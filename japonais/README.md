# Hanasō 話そう — apprendre à parler japonais

Une appli gratuite pour apprendre le japonais **à l’oral**, en partant de zéro.
Elle fonctionne dans le navigateur du téléphone, s’installe comme une vraie appli
et marche hors connexion.

**Adresse** (une fois la branche fusionnée dans `main` et GitHub Pages activé) :
`https://dorianduvivier-dot.github.io/workout/japonais/`

## Ce qu’il y a dedans

- **144 leçons** réparties en 4 niveaux du Cadre européen (CECRL), appliqués à l’oral :
  - **A1 Débutant** (10 unités) : saluer, se présenter, commander, demander son chemin, l’heure, les sorties, les voyages
  - **A2 Élémentaire** (10 unités) : demander poliment, raconter sa journée, parler entre amis, comparer, la santé, donner une opinion
  - **B1 Intermédiaire** (8 unités) : forme potentielle, projets, conditions, rumeurs et apparences, keigo de base, passif et causatif, raconter
  - **B2 Avancé** (8 unités) : japonais parlé naturel (contractions, particules de fin), débattre, téléphone professionnel, onomatopées, expressions, proverbes, discours
- Environ **1 200 mots et expressions**, **850 phrases modèles**, **750 répliques de dialogue**, avec voix japonaise, romaji, kana et traduction.
- Chaque leçon a trois activités :
  - 📚 **Vocabulaire** : découverte audio, reconnaissance à l’oreille parmi plusieurs propositions, association, répétition à voix haute
  - 💡 **Grammaire et phrases** : un « point clé » expliqué simplement, des phrases à reconstruire, des phrases à compléter, des dictées
  - 💬 **Conversation** : un dialogue de la vie réelle, des questions de compréhension, « que répondrais-tu ? », puis un **jeu de rôle** où tu joues un personnage
- 🏆 Un **bilan** à la fin de chaque unité et un **examen** par niveau (70 % pour valider).
- 🔁 **Révisions espacées** : chaque mot revient au bon moment (1 jour, 3 jours, 1 semaine, 2 semaines, 1 mois…). Entraînements ciblés : écoute, parole, points faibles.
- 🎧 **Atelier de prononciation** (11 ateliers) : voyelles, « r » japonais, voyelles longues, consonnes doubles, ん, voyelles chuchotées, accent de hauteur, rythme, intonation… avec des **paires minimales** à distinguer à l’oreille, et un mode **shadowing**.
- 🎙️ **Score de prononciation** : l’appli écoute ce que tu dis et te note. Elle suit ta moyenne par rapport à ton objectif.
- 🎯 **Objectifs** : un niveau à atteindre en N mois (avec l’avance ou le retard sur le planning), des XP par jour, une série de jours, un calendrier, des succès à débloquer.
- Affichage au choix (choisi au premier lancement, modifiable dans les réglages) : **romaji** (notre alphabet), **romaji + kana**, **kana**, ou **japonais réel** (kanji avec furigana). Les kanji ne sont jamais obligatoires.
- Mode sombre, sauvegarde / restauration de la progression (fichier), aucune inscription, aucune pub, aucune donnée envoyée.

## L’installer sur le téléphone

- **iPhone** (Safari) : ouvre l’adresse → bouton Partager → *Sur l’écran d’accueil*.
- **Android** (Chrome) : ouvre l’adresse → menu ⋮ → *Installer l’application*.

### La voix japonaise

L’appli utilise la voix de synthèse du téléphone.

- **iPhone** : la voix japonaise de base est intégrée, rien à installer. Apple ne laisse pas les sites et les applis web utiliser les voix téléchargées dans Réglages → Accessibilité → Contenu énoncé (« améliorée », « premium »), quel que soit le navigateur : Hanasō ne peut donc proposer que la voix de base. Si la voix japonaise a disparu ou sonne moins bien après un téléchargement, supprime la voix japonaise téléchargée dans ce même menu.
- **Android** : Chrome ne propose qu’une voix par langue, celle choisie dans les réglages du téléphone. Pour la changer : Paramètres → cherche « Synthèse vocale » → moteur de Google → ⚙️ → Installer les données vocales → **Japonais** → choisis la voix (I, II, III ou IV). Hanasō l’utilise aussitôt.

Avec une seule voix, Hanasō change un peu la hauteur de la voix pour distinguer les hommes et les femmes dans les dialogues. Dans Hanasō → Réglages → *Voix japonaise*, tu peux tester la voix et régler la vitesse.

### Le micro (exercices oraux)

- **Chrome** (Android, ordinateur) et **Safari** (iPhone) savent reconnaître ce que tu dis : l’appli te donne un score.
- Sur les autres navigateurs, l’appli t’enregistre et tu compares avec le modèle.
- Dans un lieu où tu ne peux pas parler : « Je ne peux pas parler » met les exercices oraux en pause pendant une heure.

## Pour les curieux : comment c’est fait

Une application web statique (HTML, CSS, JavaScript en modules), sans dépendance ni étape de compilation.

```
japonais/
  index.html, manifest.webmanifest, sw.js   page, installation, hors connexion
  css/app.css                               tout le design (clair et sombre)
  js/main.js                                écrans : parcours, révisions, prononciation, progrès, réglages
  js/player.js                              le lecteur d’exercices
  js/exercises.js                           fabrique les séances (leçons, révisions, bilans, examens)
  js/jp.js                                  analyse des phrases, romaji, notation de la prononciation
  js/audio.js                               voix, reconnaissance vocale, enregistrement
  js/store.js                               progression, répétition espacée, objectifs
  data/a1.js … b2.js, sons.js               le contenu des cours
```

Les phrases du cours s’écrivent avec une petite notation : `私{わたし} は 学生{がくせい} です。`
(les espaces séparent les tuiles des exercices, la lecture des kanji est entre accolades,
`^` marque un nom propre et `-` un trait d’union en romaji, comme dans `^田中{たなか}-さん`).
