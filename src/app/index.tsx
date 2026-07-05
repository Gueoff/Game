import Animated from 'react-native-reanimated';

import { Game } from '@/components/game';
import {
  ParallaxHeaderBar,
  ParallaxTitle,
  useParallaxHeader,
} from '@/components/parallax-header';
import { Grid, Screen } from '@/components/ui';
import { GAMES } from '@/constants/games';
import { useTheme } from '@/theme';

/** Délai d'entrée aléatoire des tuiles, volontairement long pour un effet dispersé. */
const ENTER_DELAY_MIN_MS = 100;
const ENTER_DELAY_MAX_MS = 800;

// Calculé hors rendu (règle de pureté React) : tiré une fois par lancement de l'app.
const ENTER_DELAYS = GAMES.map(
  () => ENTER_DELAY_MIN_MS + Math.random() * (ENTER_DELAY_MAX_MS - ENTER_DELAY_MIN_MS),
);

export default function GameSelectionScreen() {
  const { spacing } = useTheme();
  const { scrollY, scrollHandler } = useParallaxHeader();

  return (
    <Screen edges={['top']}>
      <ParallaxHeaderBar title="Mes jeux" scrollY={scrollY} isBackDisplayed={false} />
      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: spacing.ms,
          paddingBottom: spacing.xl,
        }}
      >
        <ParallaxTitle title="Mes jeux" scrollY={scrollY} />
        <Grid
          columns={{ mobile: 2, tabletPortrait: 3, tabletLandscape: 4 }}
          gap="sm"
          itemDelays={ENTER_DELAYS}
        >
          {GAMES.map((game) => (
            <Game key={game.id} game={game} />
          ))}
        </Grid>
      </Animated.ScrollView>
    </Screen>
  );
}
