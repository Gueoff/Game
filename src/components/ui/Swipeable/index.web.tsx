import { ReactNode, useCallback, useContext, useRef } from 'react';
import ReanimatedSwipeable, {
  SwipeableMethods,
  SwipeDirection,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import { SharedValue } from 'react-native-reanimated';

import { HStack } from '../HStack';
import { SwipeableActionButton } from './SwipeableActionButton';
import { SwipeableGroupContext } from './SwipeableGroup';
import { SwipeableAction, SwipeableActions } from './types';

interface Props<T> {
  readonly children: ReactNode;
  readonly isEnabled?: boolean;
  readonly item: T;
  readonly leftActions?: SwipeableActions<T>;
  readonly rightActions?: SwipeableActions<T>;
}

/**
 * Swipe-to-reveal action wrapper (web).
 *
 * Each side reveals up to two action buttons (`leftActions` on a left-to-right swipe,
 * `rightActions` on a right-to-left one). A press action (`onPress`) fires when its revealed
 * button is pressed; a swipe action (`onSwipe`) fires directly when the swipe passes the
 * open threshold — no press needed. The row closes right after either.
 * When used inside a `SwipeableGroup`, opening one swipeable automatically closes the previous one.
 *
 * On web, a mouse drag (the swipe gesture) still emits a `click` on the underlying DOM node when
 * released — so the child `Pressable`'s `onPress` would fire after a swipe. We capture the trailing
 * `click` and cancel it whenever the pointer moved more than a few pixels between down and up.
 *
 * Consumers pass the action icons (keeps this component asset-free).
 *
 * @template T - The type of the item being swiped.
 */
export const Swipeable = <T,>({
  children,
  isEnabled,
  item,
  leftActions,
  rightActions,
}: Props<T>) => {
  const { activeRef } = useContext(SwipeableGroupContext);
  const swipeableRef = useRef<SwipeableMethods | null>(null);
  const startX = useRef(0);
  const startY = useRef(0);
  const didDrag = useRef(false);

  /** Trigger action and close swipe */
  const handleActionPress = useCallback(
    (action: SwipeableAction<T>) => {
      action.onPress?.(item);
      swipeableRef.current?.close();
    },
    [item],
  );

  /** Fire the side's `onSwipe` action as soon as the swipe passes the threshold */
  const handleSwipeableWillOpen = useCallback(
    (direction: SwipeDirection) => {
      // A rightward swipe reveals the LEFT actions, and vice versa
      const actions = direction === SwipeDirection.RIGHT ? leftActions : rightActions;
      const swipeAction = actions?.find((action) => action.onSwipe);

      if (swipeAction) {
        swipeAction.onSwipe?.(item);
        swipeableRef.current?.close();
      }
    },
    [leftActions, rightActions, item],
  );

  /** Open swipe — close the previously open row. Rows are compared by their stable ref
   * container, never by the methods object (recreated by the lib on every re-render). */
  const handleSwipeableOpen = useCallback(() => {
    if (activeRef.current && activeRef.current !== swipeableRef) {
      activeRef.current.current?.close();
    }
    activeRef.current = swipeableRef;
  }, [activeRef]);

  /** Close swipe */
  const handleSwipeableClose = useCallback(() => {
    if (activeRef.current === swipeableRef) {
      activeRef.current = null;
    }
  }, [activeRef]);

  const renderLeftActions = useCallback(
    (progress: SharedValue<number>) => (
      <HStack alignItems="center" gap="sm" paddingHorizontal="md">
        {leftActions?.map((action, index) => (
          <SwipeableActionButton
            action={action}
            key={index}
            progress={progress}
            onPress={handleActionPress}
          />
        ))}
      </HStack>
    ),
    [leftActions, handleActionPress],
  );

  const renderRightActions = useCallback(
    (progress: SharedValue<number>) => (
      <HStack alignItems="center" gap="sm" paddingHorizontal="md">
        {rightActions?.map((action, index) => (
          <SwipeableActionButton
            action={action}
            key={index}
            progress={progress}
            onPress={handleActionPress}
          />
        ))}
      </HStack>
    ),
    [rightActions, handleActionPress],
  );

  return (
    <ReanimatedSwipeable
      enabled={isEnabled}
      friction={2}
      leftThreshold={40}
      overshootLeft={false}
      overshootRight={false}
      ref={swipeableRef}
      renderLeftActions={leftActions ? renderLeftActions : undefined}
      renderRightActions={rightActions ? renderRightActions : undefined}
      rightThreshold={40}
      onSwipeableClose={handleSwipeableClose}
      onSwipeableOpen={handleSwipeableOpen}
      onSwipeableWillOpen={handleSwipeableWillOpen}
    >
      <div
        style={{ display: 'flex', flexDirection: 'column' }}
        onClickCapture={(event) => {
          if (didDrag.current) {
            event.stopPropagation();
            event.preventDefault();
            didDrag.current = false;
          }
        }}
        onPointerDownCapture={(event) => {
          startX.current = event.clientX;
          startY.current = event.clientY;
          didDrag.current = false;
        }}
        onPointerMoveCapture={(event) => {
          if (
            Math.abs(event.clientX - startX.current) > 5 ||
            Math.abs(event.clientY - startY.current) > 5
          ) {
            didDrag.current = true;
          }
        }}
      >
        {children}
      </div>
    </ReanimatedSwipeable>
  );
};

export { SwipeableGroup } from './SwipeableGroup';
export type { SwipeableAction, SwipeableActions, SwipeableActionVariant } from './types';
