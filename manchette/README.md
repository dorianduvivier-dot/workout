# Manchette — résultats de volley

Application iPhone (et Android) pour consulter les résultats, classements et
calendriers du volley-ball français, du départemental aux ligues
professionnelles, para-volley compris, et pour suivre ses équipes.

Les données viennent de l'espace résultats public de la FFVB
(`ffvbbeach.org/ffvbapp/resu`, lien « Accéder aux résultats » de la page
[Compétitions de ffvb.org](https://www.ffvb.org/115-37-1-COMPETITIONS)).
L'application est indépendante et non officielle.

## Ce que fait l'app

| Onglet | Contenu |
| --- | --- |
| **Mes équipes** | Une carte par équipe suivie : rang, points, prochain match (date, heure, salle), dernier résultat, raccourcis **Classement / Calendrier / Journée**. Au-dessus, les prochains matchs de toutes les équipes suivies. |
| **Compétitions** | Ligues pros (LNV), Élite et Nationales, Coupes de France, para-volley (assis, sourd), puis chaque ligue régionale et ses comités départementaux. |
| **Rechercher** | On choisit la ligue, le comité ou le niveau national, puis on tape le nom du club : la liste des équipes se construit une fois et reste en mémoire 12 h. |

Écrans de détail :

- **Poule** : classement (avec toutes les colonnes FFVB si on le souhaite) et
  matchs journée par journée, la journée en cours affichée d'abord.
- **Équipe** : bouton **Suivre**, bilan (rang, points, V-D, sets), forme sur
  les 5 derniers matchs, prochain match, résultats, calendrier complet,
  classement, programme du club et site du club.
- **Fiche de match** : score set par set, points marqués, salle (ouvre Plans),
  arbitres, feuille de match quand elle est publiée.
- **Programme de la semaine** d'une ligue, d'un comité, du national ou d'un
  club, avec navigation semaine précédente / suivante.

### Mise à jour des données

Il n'y a aucun serveur intermédiaire : l'app lit directement le site de la
FFVB. Chaque écran se recharge à l'ouverture, au retour dans l'app et
automatiquement dès que ses données ont plus de **10 minutes** ; tirer
l'écran vers le bas force la mise à jour. Une modification sur le site
apparaît donc dans l'app au plus tard 10 minutes après (immédiatement après
un « tirer pour actualiser »). La dernière version reste en mémoire sur le
téléphone pour un affichage instantané, même hors connexion.

## Version web gratuite (sans App Store)

L'app est aussi publiée gratuitement sur le web, à partager par simple lien :

**https://dorianduvivier-dot.github.io/workout/volley/**

Pour l'installer sur iPhone comme une vraie app : ouvrir le lien dans
**Safari** → bouton **Partager** → **Sur l'écran d'accueil** → **Ajouter**.
L'icône Manchette apparaît et l'app s'ouvre en plein écran. Sur Android :
Chrome → menu **⋮** → **Installer l'application**.

Comment ça marche :

- GitHub Pages publie le dossier `volley/` du dépôt (la version web compilée).
  L'automatisation **Manchette – version web** la recompile toute seule à
  chaque modification de l'app.
- Un navigateur n'a pas le droit de lire directement le site de la FFVB : la
  version web passe par un petit relais gratuit sur Cloudflare
  ([`relay/worker.js`](relay/worker.js)), qui n'accepte que l'espace résultats
  de la FFVB et garde chaque page 2 minutes en cache. Son adresse est dans
  `.env.production`. L'app iPhone, elle, lit le site directement.
- Différences avec l'app iPhone : pas de « tirer pour actualiser » (un lien
  **Actualiser** le remplace), et l'app n'est pas dans l'App Store.

## Structure du code

```
src/
  ffvb/        lecture du site FFVB (indépendant de l'interface, testé)
    parse.ts     classements, journées, matchs, programmes de la semaine/club
    html.ts      lecteur de tableaux HTML sans dépendance
    encoding.ts  décodage windows-1252 du site
    entities.ts  liste des ligues, comités et compétitions nationales
    team.ts      prochain match, résultats, forme d'une équipe
  data/        téléchargement, cache (10 min), équipes suivies, recherche
  components/  cartes, lignes de match, classement, fiche de match…
  app/         écrans (Expo Router)
tests/         tests du lecteur sur de vraies pages FFVB enregistrées
legal/         page confidentialité + assistance (pour l'App Store)
relay/         relais Cloudflare de la version web
public/        icônes et manifeste de la version web
store/         textes de la fiche App Store et captures
```

## Lancer l'app pour l'essayer

Prérequis : [Node.js](https://nodejs.org) 20 ou plus.

```bash
cd manchette
```

```bash
npm install
```

```bash
npx expo start
```

Installez **Expo Go** sur votre iPhone, scannez le QR code affiché : l'app
s'ouvre sur le téléphone et se met à jour à chaque modification du code.

Tests du lecteur FFVB et vérifications :

```bash
npm test
```

```bash
npx tsc --noEmit
```

```bash
npx expo lint
```

Aperçu dans un navigateur (le site de la FFVB n'autorise pas la lecture
directe depuis une page web, d'où le petit relais local) :

```bash
node scripts/ffvb-proxy.mjs
```

```bash
EXPO_PUBLIC_FFVB_PROXY="http://localhost:8787/?url=" npx expo start --web
```

## Publier sur l'App Store

Pas besoin de Mac : la compilation iOS se fait sur les serveurs d'Expo (EAS).

1. **Compte Apple Developer** — inscription sur
   [developer.apple.com/programs](https://developer.apple.com/programs/)
   (99 € par an). Comptez jusqu'à 48 h pour la validation.
2. **Identifiant de l'app** — dans `app.json`, remplacez
   `fr.manchette.app` (`ios.bundleIdentifier` et `android.package`) par un
   identifiant à vous, par exemple `fr.votrenom.manchette`. Il doit être unique
   sur l'App Store et ne peut plus changer après la première publication.
3. **Compte Expo** gratuit sur [expo.dev](https://expo.dev/signup), puis :

   ```bash
   npx eas-cli@latest login
   ```

   ```bash
   npx eas-cli@latest init
   ```

4. **Compiler** la version App Store. Cette toute première compilation se lance
   depuis un ordinateur (Windows, Linux ou Mac, avec [Node.js](https://nodejs.org)) :
   EAS vous connecte à votre compte Apple et crée tout seul le certificat et le
   profil de signature (répondez « oui » à ses questions) :

   ```bash
   npx eas-cli@latest build --platform ios --profile production
   ```

5. **Envoyer** la compilation vers App Store Connect (elle apparaît aussi dans
   TestFlight, pour l'installer sur votre iPhone et la tester avant
   publication) :

   ```bash
   npx eas-cli@latest submit --platform ios --latest
   ```

6. **Remplir la fiche** dans [App Store Connect](https://appstoreconnect.apple.com) :
   tous les textes sont prêts dans [`store/fiche-app-store.md`](store/fiche-app-store.md)
   (nom, sous-titre, description, mots-clés, catégorie, notes pour Apple,
   questionnaire de confidentialité). Les URL de confidentialité et
   d'assistance pointent vers `legal/confidentialite.html`, publié par GitHub
   Pages avec le reste du dépôt une fois la branche fusionnée.
7. **Captures d'écran** : des captures 6,9 pouces provisoires sont dans
   `store/captures/`. Idéalement, remplacez-les par des captures prises sur
   iPhone via TestFlight.
8. **Soumettre pour vérification**. Apple répond en général sous 24 à 48 h.

Après la première fois, `npx eas-cli@latest init` a ajouté l'identifiant du
projet Expo dans `app.json` : enregistrez cette modification dans le dépôt.

### Mises à jour suivantes, depuis le navigateur (téléphone compris)

Une fois la première version publiée (les certificats Apple sont alors gardés
par Expo), les mises à jour se lancent d'un bouton sur GitHub :

1. Créez une fois pour toutes ces secrets dans GitHub, onglet **Settings →
   Secrets and variables → Actions → New repository secret** :

   | Secret | Où le trouver |
   | --- | --- |
   | `EXPO_TOKEN` | expo.dev → Account settings → Access tokens → Create |
   | `ASC_API_KEY_P8`, `ASC_KEY_ID`, `ASC_ISSUER_ID` | App Store Connect → Utilisateurs et accès → Intégrations → Clés API d'App Store Connect → bouton « + » (accès « Gestionnaire d'apps ») ; collez le contenu du fichier `.p8` téléchargé dans `ASC_API_KEY_P8` |
   | `APPLE_TEAM_ID` | developer.apple.com → Account → Membership details → Team ID |
   | `ASC_APP_ID` | App Store Connect → votre app → Informations sur l'app → Identifiant Apple |

2. Changez `version` dans `app.json` (ex. `1.0.1`).
3. Onglet **Actions** du dépôt → **Manchette – publier sur l'App Store** →
   **Run workflow**. La compilation part sur Expo, puis la nouvelle version
   arrive dans TestFlight et App Store Connect, où il reste à la soumettre.

Le numéro de compilation est incrémenté automatiquement à chaque fois.

### Automatismes déjà en place sur GitHub

- **Manchette – vérifications** : à chaque modification, lance les tests, le
  typage, le lint, une compilation et une lecture en direct du site FFVB.
- **Manchette – contrôle quotidien du site FFVB** : chaque matin, vérifie que
  l'app lit toujours correctement le site. Si la FFVB modifie ses pages, un
  ticket est ouvert automatiquement dans l'onglet *Issues* du dépôt.

### Points d'attention avant de publier

- **Droits sur les données** : l'app affiche des données publiques de la FFVB
  mais n'est pas officielle. Apple peut refuser une app qui utilise le contenu
  d'un tiers sans autorisation (règle 5.2). Le plus sûr est d'écrire à la FFVB
  pour présenter l'app et obtenir son accord écrit, à joindre dans les notes de
  vérification. L'app n'utilise ni le nom ni le logo de la FFVB dans son nom ou
  son icône.
- **Si le site FFVB change** : l'app lit les pages HTML du site. Le contrôle
  quotidien ouvre alors un ticket ; il faudra adapter `src/ffvb/parse.ts`
  (les tests `npm test` montrent tout de suite ce qui ne passe plus) puis
  publier une mise à jour. Pour corriger sans repasser par la vérification
  d'Apple, vous pouvez activer les mises à jour à distance d'Expo :
  `npx expo install expo-updates` puis `npx eas-cli@latest update:configure`.
- **Saison** : l'app lit sur le site de la FFVB la saison en cours et passe
  d'elle-même à la nouvelle saison dès que la fédération l'ouvre. Les équipes
  suivies d'une saison passée restent affichées avec leur saison ; il suffit
  de suivre les nouvelles.
