# Envol — muscu, volley, détente

Une appli de téléphone pour organiser la semaine entre la salle et le volley, suivre ses charges et gagner en détente.
Elle s'installe comme une vraie appli, marche hors connexion, et garde tout sur le téléphone.

**Adresse** : `https://dorianduvivier-dot.github.io/workout/envol/`

- **iPhone** (Safari) : ouvre l'adresse → Partager → *Sur l'écran d'accueil*.
- **Android** (Chrome) : ouvre l'adresse → menu ⋮ → *Installer l'application*.

## La semaine type

| Jour | Activité | Pourquoi là |
| --- | --- | --- |
| Lundi soir | **Full body A** : couché et tirage lourds, jambes moyennes | Jambes avec de la réserve, volley le lendemain |
| Mardi soir | Volley | |
| Mercredi soir | **Full body B** : tractions, tirage serré, haut des pecs, épaules, bras | Jambes légères, entre les deux volleys |
| Jeudi soir | Volley | |
| Dimanche matin | **Full body C** : sauts, squat lourd, tirage vertical, dips | Environ 58 h avant le volley suivant |

Tout se déplace au doigt, pour une semaine précise ou pour toutes. « L'avis du coach » prévient quand un placement gêne le volley et propose un meilleur ordre.

## Le programme

- **12 semaines** en 3 blocs de 4 : Fondations, Construction, Puissance. Semaines 4 et 8 allégées, semaine 12 de test, puis un nouveau cycle repart de tes nouvelles charges.
- **Masse d'abord** : chaque grand muscle travaille à chaque séance, avec une priorité différente à chaque fois. 10 à 16 séries par semaine pour chaque muscle du haut, 9 pour les quadriceps. Gros mouvements en 6 à 8 répétitions avec 1 à 3 en réserve, isolation en 8 à 15 plus près de l'échec.
- **17 exercices choisis**, plus une extension triceps : couché, incliné, militaire Smith, dips assistés, tractions assistées, tirage vertical à la barre, deux tirages horizontaux, élévations latérales, curls, squat, presse, leg extension, leg curl, mollets, abdos. Pas de soulevé de terre.
- **Tractions et dips assistés** : la charge notée est l'aide de la machine, elle baisse quand tu progresses.
- **Un exercice de saut par séance, au début** : saut vertical le lundi, rebonds le mercredi, squat jump le dimanche. De 48 à 85 sauts par semaine.
- Chaque exercice a ses variantes si la machine est prise.

## Les mouvements

L'onglet *Exercices* range 57 mouvements par muscle, à feuilleter même hors séance. Chaque fiche montre :

- un **mannequin animé** qui tourne quand on glisse le doigt dessus, avec les muscles qui travaillent en jaune ;
- les deux positions clés côte à côte, **étirement** et **contraction** (impulsion et envol pour les sauts), avec ce qu'il faut vérifier dans chacune ;
- l'installation, les conseils d'exécution, l'erreur à éviter, le rythme, le souffle et ce qu'on doit sentir.

En séance, le même mannequin apparaît sous la charge ; un appui ouvre la fiche complète.

## Les charges et les objectifs

- **RM théorique** (formule d'Epley) : `charge × (1 + répétitions ÷ 30)`. 60 kg × 8 donne 76 kg.
- *Charges → un exercice → Nouvelle perf* : entre ta charge et ton maximum de répétitions, tout se recalcule.
- En séance, l'appli note chaque série et ton ressenti, puis ajuste la référence de −3 % à +5 % au plus.
- **Paliers** aux semaines 4, 8 et 12 pour les huit mouvements principaux et pour la détente, sèche ou avec élan.
- **Objectifs perso** : une charge pour une date (l'appli dit si c'est réaliste et adapte le rythme), une détente, ou un objectif libre.

## Données

Rien n'est envoyé nulle part. *Réglages → Sauvegarder* crée un fichier à garder, *Restaurer* le recharge (par exemple sur un nouveau téléphone).

## Pour les curieux

Site statique (HTML, CSS, modules JavaScript), sans dépendance ni compilation.

```
js/data.js       exercices, séances, blocs : c'est ici qu'on change le programme
js/engine.js     RM théorique, objectifs de la semaine, adaptation, analyse du planning
js/store.js      données gardées sur le téléphone
js/corps.js      le mannequin : squelette 3D, volumes, dessin SVG
js/gestes.js     les positions, le matériel et les conseils de chaque mouvement
js/exos.js       la bibliothèque et les fiches
js/live.js       la séance guidée       js/today.js     l'écran du jour
js/planning.js   le planning            js/charges.js   les charges
js/goals.js      les objectifs          js/settings.js  démarrage et réglages
js/ui.js, art.js, chart.js, dates.js    socle, dessins, courbe, dates
sw.js            hors connexion : augmenter VERSION quand la liste des fichiers change
```

Tests du moteur : `npm test` dans ce dossier. Police : Archivo (licence OFL, dans `fonts/`).
