import { BoxProps, createBox } from '@shopify/restyle';
import { forwardRef, MutableRefObject, useEffect, useMemo } from 'react';
import {
  FlatList as ReactNativeFlatList,
  FlatListProps as ReactNativeFlatListProps,
  Platform,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Animated, { FlatListPropsWithLayout } from 'react-native-reanimated';
import { ReanimatedFlatList } from 'react-native-reanimated/lib/typescript/component/FlatList';

import { Theme } from '@/theme';

/**
 * useScrollToIndex hook
 *
 * This hook takes a FlatList ref and a target index, and
 * scrolls the FlatList to that index when a dependency changes.
 *
 * @param ref - The ref of the FlatList component
 * @param index - The index to scroll to
 * @param viewOffset - Offset after scroll
 * @param dependencies - array of dependencies to trigger the scroll
 */
export const useScrollToIndex = (
  ref: MutableRefObject<ReactNativeFlatList<any> | null>,
  index: number,
  viewOffset: number | undefined,
  dependencies: any[] = [],
) => {
  useEffect(() => {
    if (ref.current && ref.current.props.data && ref.current.props.data.length > 0) {
      ref.current.scrollToIndex({ animated: true, index, viewOffset });
    }
  }, [ref, index, viewOffset, dependencies]);
};

const Container = createBox<Theme, ReactNativeFlatListProps<any>>(ReactNativeFlatList);
const AnimatedContainer = createBox<Theme, FlatListPropsWithLayout<any>>(Animated.FlatList as any);

export interface FlatListProps<TItem>
  extends BoxProps<Theme>, Omit<ReactNativeFlatListProps<TItem>, 'children'> {
  /** Whether we should apply default height on web platform */
  readonly isWebReduces?: boolean;

  readonly ref?: MutableRefObject<ReactNativeFlatList<any> | undefined>;
}

export interface AnimatedFlatListProps<TItem>
  extends BoxProps<Theme>, Omit<FlatListPropsWithLayout<TItem>, 'children'> {
  /** Whether we should apply default height on web platform */
  readonly isWebReduces?: boolean;

  readonly ref?: MutableRefObject<ReactNativeFlatList<any> | undefined>;
}

const webContentContainerStyle: StyleProp<ViewStyle> =
  Platform.OS === 'web' ? { height: 100 } : undefined;

export const FlatList = forwardRef<ReactNativeFlatList, FlatListProps<any>>(
  ({ contentContainerStyle, horizontal, isWebReduces = true, ...props }, $ref) => {
    const mergedStyle = useMemo(
      () =>
        isWebReduces && !horizontal && (webContentContainerStyle || contentContainerStyle)
          ? [webContentContainerStyle, contentContainerStyle]
          : contentContainerStyle,
      [contentContainerStyle, horizontal, isWebReduces],
    );

    return (
      <Container
        {...(props as any)}
        contentContainerStyle={mergedStyle}
        horizontal={horizontal}
        ref={$ref}
        showsVerticalScrollIndicator={false}
      />
    );
  },
);

export const AnimatedFlatList = forwardRef<ReanimatedFlatList<any>, AnimatedFlatListProps<any>>(
  ({ contentContainerStyle, horizontal, isWebReduces = true, ...props }, $ref) => {
    const mergedStyle = useMemo(
      () =>
        isWebReduces && !horizontal && (webContentContainerStyle || contentContainerStyle)
          ? [webContentContainerStyle, contentContainerStyle]
          : contentContainerStyle,
      [contentContainerStyle, horizontal, isWebReduces],
    );

    return (
      <AnimatedContainer
        {...(props as any)}
        contentContainerStyle={mergedStyle}
        horizontal={horizontal}
        ref={$ref}
        showsVerticalScrollIndicator={false}
      />
    );
  },
);

FlatList.displayName = 'FlatList';
AnimatedFlatList.displayName = 'AnimatedFlatList';
