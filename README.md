# Lactiscan

Application Android qui dit si un produit alimentaire contient du lait et propose des alternatives. Elle a deux profils, « Sans lactose » et « Sans lait strict ». Elle est réservée à un petit groupe et n'est pas publiée sur le Play Store.

- **Installer l'app :** [docs/installation.md](docs/installation.md)
- **Équivalences** (données, format et génération hebdomadaire) : [equivalences/README.md](equivalences/README.md)

Stack : Expo (SDK 57), TypeScript, Expo Router, NativeWind, React Native Reusables et TanStack Query. Les produits viennent de l'API [Open Food Facts](https://world.openfoodfacts.org), sous licence ODbL. Il n'y a aucun serveur à héberger.

## Développer

```bash
npm install
npm run android      # build de développement sur un téléphone ou un émulateur
npm start            # serveur de développement

npm test
npm run lint
npm run typecheck
npm run format       # met en forme avec Prettier
```

La CI (`.github/workflows/ci.yml`) lance le lint, Prettier, les types et les tests à chaque push.

## Distribuer

Il faut un compte [Expo](https://expo.dev) gratuit. Le profil `apk` de `eas.json` produit un APK relié au canal de mises à jour `production`.

### Générer et partager un APK

Tout se fait depuis un navigateur, même sur un téléphone.

**Une seule fois :** créer un jeton d'accès sur [expo.dev](https://expo.dev/settings/access-tokens), puis l'enregistrer dans le dépôt sous le nom `EXPO_TOKEN` ([Settings › Secrets and variables › Actions](https://github.com/lucasdslvra/Lactiscan/settings/secrets/actions/new)).

**Pour chaque APK :** ouvrir [Actions › APK](https://github.com/lucasdslvra/Lactiscan/actions/workflows/apk.yml) et choisir « Run workflow ». Le workflow :

1. crée le projet Expo et complète `app.json`, au premier lancement seulement ;
2. génère l'APK sur EAS. La clé de signature est créée la première fois, puis gardée par Expo ;
3. publie l'APK dans une release GitHub.

Pour recevoir le résultat sur Discord, créer un webhook dans un salon et enregistrer son adresse dans le secret `DISCORD_WEBHOOK` du dépôt.

Le lien de [docs/installation.md](docs/installation.md) pointe toujours vers la dernière release. Essayer l'APK sur un téléphone avant de prévenir les utilisateurs.

Un APK signé avec une autre clé ne s'installe pas par-dessus l'ancien : garder une copie de la clé (`npx eas-cli@latest credentials`, sur un ordinateur).

Depuis un ordinateur, `npm run build:apk` génère aussi un APK, une fois le projet relié et `npx eas-cli@latest login` fait. Il n'est pas publié dans une release.

### Publier une correction sans nouvel APK

Pour un changement de code JavaScript, de style ou d'image :

```bash
npm run publish:update -- --message "Ce qui change"
```

Les téléphones téléchargent la mise à jour à l'ouverture de l'app et l'appliquent au démarrage suivant.

### Quand il faut un nouvel APK

Il en faut un dès que la partie native change : dépendance avec du code natif ajoutée ou mise à jour, nouvelle version d'Expo, permission, icône ou plugin dans `app.json`.

La `runtimeVersion` est une empreinte de cette partie native (politique `fingerprint`). Un APK ne reçoit que les mises à jour qui ont la même empreinte. Une mise à jour incompatible ne peut donc pas casser l'app, mais **elle n'arrive pas** sur les anciens APK, sans message d'erreur.

En cas de doute, comparer l'empreinte du code avec la « runtime version » affichée sur la page du dernier build :

```bash
npx expo-updates fingerprint:generate --platform android
```

Si elles diffèrent :

1. Augmenter `version` dans `app.json`.
2. Lancer le workflow APK.
3. Prévenir les utilisateurs : le lien d'installation est le même. Il s'installe par-dessus l'ancien, sans perte de données.

## Quotas gratuits

Relevés le 28 décembre 2026 sur les pages [tarifs d'Expo](https://expo.dev/pricing) et [facturation de GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions).

| Service        | Offre gratuite                                          | Usage prévu                                                |
| -------------- | ------------------------------------------------------- | ---------------------------------------------------------- |
| EAS Build      | 15 builds Android par mois, 45 min par build            | 1 à 3 par mois                                             |
| EAS Update     | 1 000 utilisateurs actifs par mois, 100 Gio de trafic   | 5 utilisateurs                                             |
| GitHub Actions | gratuit pour un dépôt public, sur les machines standard | CI à chaque push, génération hebdomadaire (environ 15 min) |

**Conclusion : le projet reste à 0 €.** Si le dépôt devient privé, GitHub Actions passe à 12 $ de calcul offerts par mois, soit environ 2 000 minutes Linux. Cela suffit encore, mais le lien de l'APK et le téléchargement des équivalences ne marcheraient plus sans connexion à GitHub.
