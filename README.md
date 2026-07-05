# Compteur de points 🃏

App mobile (et web) pour compter les points des jeux de société entre amis, sans papier ni calcul mental. Chaque jeu embarque ses propres règles de score ; les parties sont sauvegardées sur l'appareil et reprennent là où on s'était arrêté.

## Jeux disponibles

| Jeu | Règles de score |
| --- | --- |
| **Papayoo** | 3 à 8 joueurs · 250 points par manche (le dé désigne le Papayoo) · le moins de points gagne |
| **Belote** | 2 équipes · 162 points par donne, contrat à 82, dedans, capot (252), belote-rebelote (+20) · première équipe à 501 ou 1000 points |
| **Tarot** | Bientôt disponible |

## Lancer le projet

Prérequis : Node 20+, puis :

```bash
npm install
```

### iOS (simulateur)

```bash
npm run ios
```

Démarre le serveur de dev, installe Expo Go sur le simulateur et y ouvre l'app. Nécessite Xcode et un simulateur iOS.

### Android (émulateur)

```bash
npm run android
```

Même chose sur un émulateur Android (nécessite Android Studio, ou un appareil branché avec le débogage USB).

### Web

```bash
npm run web
```

Ouvre l'app dans le navigateur.

### Appareil physique

```bash
npm run start
```

Puis scanner le QR code avec l'app [Expo Go](https://expo.dev/go) (même réseau Wi-Fi que la machine).

## Qualité

```bash
npm run lint        # ESLint
npx tsc --noEmit    # Typecheck
```

## Architecture

```
src/
├── app/         # Écrans (expo-router, file-based routing) : un dossier par jeu
├── components/  # UI partagée (kit ui/, composants par jeu)
├── domain/      # Règles pures des jeux (types, constantes, calcul des scores)
├── stores/      # Persistance des parties (zustand-repository + AsyncStorage)
└── theme/       # Design tokens restyle (couleurs clair/sombre, typo, espacements)
```

Stack : [Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/) · expo-router (les saisies de manche s'ouvrent en bottom sheet `formSheet`) · [@shopify/restyle](https://github.com/Shopify/restyle) pour le thème · [react-native-reanimated](https://docs.swmansion.com/react-native-reanimated/) pour les animations (podium, parallax, swipe).

Pour ajouter un jeu : créer son domaine dans `src/domain/`, son store dans `src/stores/`, ses écrans dans `src/app/<jeu>/`, puis le référencer dans `src/constants/games.ts`.
