import { ReactNode } from 'react';

/** Visual variant of a revealed action button — drives its background/ripple colors */
export type SwipeableActionVariant = 'primary' | 'secondary' | 'danger';

interface SwipeableActionBase {
  readonly icon: ReactNode;
  readonly variant?: SwipeableActionVariant;
}

/** Action triggered by pressing its revealed button */
interface SwipeablePressAction<T> extends SwipeableActionBase {
  onPress: (item: T) => void;
  onSwipe?: never;
}

/** Action triggered directly by the swipe itself — no press needed */
interface SwipeableSwipeAction<T> extends SwipeableActionBase {
  onPress?: never;
  onSwipe: (item: T) => void;
}

/**
 * One action revealed behind a `Swipeable` row.
 * The action itself can be anything — deletion, duplication, edit, ... the swipeable
 * only renders the button and calls `onPress` (button tap) or `onSwipe` (swipe past the
 * threshold) with the swiped item.
 */
export type SwipeableAction<T> = SwipeablePressAction<T> | SwipeableSwipeAction<T>;

/** Actions of one side of a `Swipeable` — at most two per side */
export type SwipeableActions<T> = [SwipeableAction<T>] | [SwipeableAction<T>, SwipeableAction<T>];
