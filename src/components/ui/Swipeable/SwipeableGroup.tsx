import { createContext, ReactNode, RefObject, useRef } from 'react';
import { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

interface SwipeableGroupContextValue {
  readonly activeRef: RefObject<RefObject<SwipeableMethods | null> | null>;
}

export const SwipeableGroupContext = createContext<SwipeableGroupContextValue>({
  activeRef: { current: null },
});

/**
 * Provides a shared context so that only one `Swipeable` can be open at a time.
 * Wrap a list of `Swipeable` items with this component.
 */
export const SwipeableGroup = ({ children }: { readonly children: ReactNode }) => {
  const activeRef = useRef<RefObject<SwipeableMethods | null> | null>(null);

  return (
    <SwipeableGroupContext.Provider value={{ activeRef }}>
      {children}
    </SwipeableGroupContext.Provider>
  );
};
