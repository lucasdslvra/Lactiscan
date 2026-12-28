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

### Première fois

```bash
npx eas-cli@latest login
npx eas-cli@latest init               # crée le projet Expo et écrit son identifiant dans app.json
npx eas-cli@latest update:configure   # écrit l'adresse des mises à jour dans app.json
npm run build:apk                     # accepter la création de la clé de signature (keystore)
```

Commiter ensuite `app.json`. `init` et `update:configure` doivent passer **avant** le build, sinon l'APK ne recevra aucune mise à jour.

Expo garde la clé de signature. Un APK signé avec une autre clé ne s'installe pas par-dessus l'ancien : gardez-en une copie (`npx eas-cli@latest credentials`).

### Partager un APK

1. Télécharger l'APK depuis la page du build et le renommer `lactiscan.apk`.
2. L'installer et l'essayer sur un téléphone.
3. Créer une [release GitHub](https://github.com/lucasdslvra/Lactiscan/releases/new) et y joindre le fichier. Le lien de [docs/installation.md](docs/installation.md) pointe toujours vers la dernière release.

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
2. Lancer `npm run build:apk`.
3. Partager le nouvel APK et prévenir les utilisateurs. Il s'installe par-dessus l'ancien, sans perte de données.

## Quotas gratuits

Relevés le 28 décembre 2026 sur les pages [tarifs d'Expo](https://expo.dev/pricing) et [facturation de GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions).

| Service        | Offre gratuite                                          | Usage prévu                                                |
| -------------- | ------------------------------------------------------- | ---------------------------------------------------------- |
| EAS Build      | 15 builds Android par mois, 45 min par build            | 1 à 3 par mois                                             |
| EAS Update     | 1 000 utilisateurs actifs par mois, 100 Gio de trafic   | 5 utilisateurs                                             |
| GitHub Actions | gratuit pour un dépôt public, sur les machines standard | CI à chaque push, génération hebdomadaire (environ 15 min) |

**Conclusion : le projet reste à 0 €.** Si le dépôt devient privé, GitHub Actions passe à 12 $ de calcul offerts par mois, soit environ 2 000 minutes Linux. Cela suffit encore, mais le lien de l'APK et le téléchargement des équivalences ne marcheraient plus sans connexion à GitHub.
