import { FC } from 'react';
import {
  ComplexAnimationBuilder,
  FadeInLeft,
  FadeOut,
  LinearTransition,
} from 'react-native-reanimated';

import { AnimatedView } from './AnimatedView';
import { ViewProps } from './View';

/** Cascade par défaut entre deux items. */
const DEFAULT_STAGGER_MS = 70;
/**
 * Décalage avant le premier item : la transition de push de l'écran (~350 ms)
 * masque le début de la cascade, on attend qu'elle soit bien entamée.
 */
const DEFAULT_INITIAL_DELAY_MS = 150;
/**
 * Au-delà de ce rang, tous les items partagent le même délai : dans une
 * FlatList, les cellules montées au scroll garderaient sinon un délai énorme.
 */
const MAX_STAGGER_STEPS = 8;

interface Props extends ViewProps {
  readonly delay?: number;
  /** Délai absolu (ms) avant l'entrée ; prime sur le calcul par index. */
  readonly enteringDelay?: number;
  readonly entering?: typeof ComplexAnimationBuilder;
  readonly exiting?: typeof ComplexAnimationBuilder;
  readonly index: number;
  /** Décalage (ms) appliqué avant le premier item de la cascade. */
  readonly initialDelay?: number;
  readonly isImmediate?: boolean;
}

export const AnimatedListItem: FC<Props> = ({
  children,
  delay = DEFAULT_STAGGER_MS,
  entering = FadeInLeft,
  enteringDelay,
  exiting = FadeOut,
  index,
  initialDelay = DEFAULT_INITIAL_DELAY_MS,
  isImmediate = false,
  ...props
}) => {
  const resolvedDelay = isImmediate
    ? 0
    : (enteringDelay ?? initialDelay + Math.min(index, MAX_STAGGER_STEPS) * delay);

  return (
    <AnimatedView
      entering={entering?.delay(resolvedDelay)}
      exiting={exiting}
      layout={LinearTransition.springify()}
      {...props}
    >
      {children}
    </AnimatedView>
  );
};
