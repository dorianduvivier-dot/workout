# Envol — muscu, volley, détente

Une appli de téléphone pour organiser la semaine entre la salle et le volley, suivre ses charges et gagner en détente.
Elle s'installe comme une vraie appli, marche hors connexion, et garde tout sur le téléphone.

**Adresse** (une fois la branche fusionnée dans `main`) : `https://dorianduvivier-dot.github.io/workout/envol/`

- **iPhone** (Safari) : ouvre l'adresse → Partager → *Sur l'écran d'accueil*.
- **Android** (Chrome) : ouvre l'adresse → menu ⋮ → *Installer l'application*.

## La semaine type

| Jour | Activité | Pourquoi là |
| --- | --- | --- |
| Lundi soir | **Push** : pecs, épaules, triceps | Le dos et les jambes récupèrent du dimanche |
| Mardi soir | Volley | |
| Mercredi soir | **Pull** : dos, biceps, arrière d'épaule, coiffe | Buste appuyé, rien pour les jambes entre deux volleys |
| Jeudi soir | Volley | |
| Dimanche matin | **Jambes + détente** | Environ 58 h avant le volley suivant |

Tout se déplace au doigt, pour une semaine précise ou pour toutes. « L'avis du coach » prévient quand un placement gêne le volley et propose un meilleur ordre.

## Le programme

- **12 semaines** en 3 blocs de 4 : Fondations, Construction, Puissance. Semaines 4 et 8 allégées, semaine 12 de test, puis un nouveau cycle repart de tes nouvelles charges.
- **Hypertrophie d'abord** : les gros mouvements en 6 à 8 répétitions, l'isolation en 8 à 15, en gardant 1 à 3 répétitions en réserve.
- **Pliométrie au début de la séance jambes**, quand les jambes sont fraîches : de 45 à environ 70 sauts, du squat jump au saut en contrebas. Lundi et mercredi, 3 courtes séries de médecine-ball pour la puissance du smash, sans saut.
- Chaque exercice a ses variantes si la machine est prise.

## Les charges et les objectifs

- **RM théorique** (formule d'Epley) : `charge × (1 + répétitions ÷ 30)`. 60 kg × 8 donne 76 kg.
- *Charges → un exercice → Nouvelle perf* : entre ta charge et ton maximum de répétitions, tout se recalcule.
- En séance, l'appli note chaque série et ton ressenti, puis ajuste la référence de −3 % à +5 % au plus.
- **Paliers** aux semaines 4, 8 et 12 pour les six mouvements principaux et pour la détente.
- **Objectifs perso** : une charge pour une date (l'appli dit si c'est réaliste et adapte le rythme), une détente, ou un objectif libre.

## Données

Rien n'est envoyé nulle part. *Réglages → Sauvegarder* crée un fichier à garder, *Restaurer* le recharge (par exemple sur un nouveau téléphone).

## Pour les curieux

Site statique (HTML, CSS, modules JavaScript), sans dépendance ni compilation.

```
js/data.js       exercices, séances, blocs : c'est ici qu'on change le programme
js/engine.js     RM théorique, objectifs de la semaine, adaptation, analyse du planning
js/store.js      données gardées sur le téléphone
js/live.js       la séance guidée       js/today.js     l'écran du jour
js/planning.js   le planning            js/charges.js   les charges
js/goals.js      les objectifs          js/settings.js  démarrage et réglages
js/ui.js, art.js, chart.js, dates.js    socle, dessins, courbe, dates
sw.js            hors connexion : augmenter VERSION quand la liste des fichiers change
```

Tests du moteur : `npm test` dans ce dossier. Police : Archivo (licence OFL, dans `fonts/`).
