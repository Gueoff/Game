import { BoxProps, createBox } from '@shopify/restyle';
import { forwardRef, useMemo } from 'react';
import {
  Platform,
  ScrollView as RNScrollView,
  ScrollViewProps as RNScrollViewProps,
  StyleProp,
  ViewStyle,
} from 'react-native';

import { Theme } from '@/theme';

const Container = createBox<Theme, RNScrollViewProps>(RNScrollView);

export interface ScrollViewProps extends BoxProps<Theme>, RNScrollViewProps {
  /** Whether we should apply default height on web platform */
  readonly isWebReduces?: boolean;
}

const webContentContainerStyle: StyleProp<ViewStyle> =
  Platform.OS === 'web' ? { height: 100 } : undefined;

export const ScrollView = forwardRef<RNScrollView, ScrollViewProps>(
  ({ contentContainerStyle, horizontal, isWebReduces = false, ...props }, $ref) => {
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
      />
    );
  },
);

ScrollView.displayName = 'ScrollView';
