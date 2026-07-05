import { BoxProps, createBox } from '@shopify/restyle';
import { forwardRef, useMemo } from 'react';
import {
  Platform,
  SectionList as ReactNativeSectionList,
  SectionListProps as ReactNativeSectionListProps,
  StyleProp,
  ViewStyle,
} from 'react-native';

import { Theme } from '@/theme';

const Container = createBox<Theme, ReactNativeSectionListProps<any, any>>(ReactNativeSectionList);

export interface SectionListProps<TItem, TSection>
  extends
    BoxProps<Theme>,
    Omit<ReactNativeSectionListProps<TItem, TSection>, 'children' | 'getItem' | 'getItemCount'> {
  readonly getItem?: ReactNativeSectionListProps<TItem, TSection>['getItem'];
  readonly getItemCount?: ReactNativeSectionListProps<TItem, TSection>['getItemCount'];
  /** Whether we should apply default height on web platform */
  readonly isWebReduces?: boolean;
}

const webContentContainerStyle: StyleProp<ViewStyle> =
  Platform.OS === 'web' ? { height: 100 } : undefined;

export const SectionList = forwardRef<ReactNativeSectionList, SectionListProps<any, any>>(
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
      />
    );
  },
);

SectionList.displayName = 'SectionList';
