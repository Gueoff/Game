import { ResponsiveValue } from '@shopify/restyle';
import { Children, ComponentProps, FC, isValidElement, useCallback, useState } from 'react';
import { LayoutChangeEvent } from 'react-native';
import { ComplexAnimationBuilder, FadeIn, FadeOut } from 'react-native-reanimated';

import { Theme, useTheme } from '@/theme';

import { AnimatedListItem } from './AnimatedListItem';
import { HStack } from './HStack';

type ResponsiveNumber = ResponsiveValue<number, Theme['breakpoints']>;

interface Props extends Omit<ComponentProps<typeof HStack>, 'gap' | 'width'> {
  readonly columns: ResponsiveNumber;
  readonly gap?: keyof Theme['spacing'];
  /** Entering delay (ms) per child, by index — e.g. randomized delays. Defaults to the stagger of AnimatedListItem. */
  readonly itemDelays?: readonly number[];
  /** Available width used to resolve the column count. Falls back to the grid's own measured width. */
  readonly width?: number;
}

/**
 * Resolve a responsive value against the available width (restyle semantics): the value of the
 * largest breakpoint that fits, defaulting to `fallback` when the width is below every breakpoint.
 */
const resolveResponsive = (
  value: ResponsiveNumber,
  width: number,
  breakpoints: Theme['breakpoints'],
  fallback?: number,
): number => {
  if (typeof value === 'number') {
    return value;
  }

  const entries = Object.entries(value)
    .map(([name, count]) => [breakpoints[name as keyof Theme['breakpoints']], count] as const)
    .sort(([a], [b]) => a - b);

  return entries.reduce(
    (resolved, [minWidth, count]) => (width >= minWidth ? count : resolved),
    fallback ?? entries[0]?.[1] ?? 1,
  );
};

/** Read the responsive `flex` prop off a child as its column span (defaults to 1, clamped). */
const getSpan = (
  child: ReturnType<typeof Children.toArray>[number],
  columnCount: number,
  width: number,
  breakpoints: Theme['breakpoints'],
): number => {
  const flex = isValidElement<{ flex?: ResponsiveNumber }>(child) ? child.props.flex : undefined;
  const span = flex === undefined ? 1 : resolveResponsive(flex, width, breakpoints, 1);
  return Math.min(Math.max(Math.round(span), 1), columnCount);
};

/**
 * Lays out its children as a wrapping grid of `columns` columns.
 * `columns` accepts responsive values, e.g. `columns={{ tabletPortrait: 2, tabletLandscape: 4 }}`.
 * Each child spans as many columns as its `flex` prop (default 1, clamped to the column count) and
 * `flex` is itself responsive: `flex={{ tabletLandscape: 2 }}` spans 2 columns from that breakpoint up.
 * The column count is resolved from `width` (or the grid's own measured width when omitted), so it
 * adapts to the space actually available — not the device window. Cells get exact pixel widths.
 * Any other restyle prop (padding, margin, backgroundColor, flex, ...) is forwarded to the container.
 */
export const Grid: FC<Props> = ({ children, columns, gap = 'lg', itemDelays, width, ...props }) => {
  const { spacing, breakpoints } = useTheme();

  const [measuredWidth, setMeasuredWidth] = useState(0);

  const availableWidth = width ?? measuredWidth;
  const columnCount = resolveResponsive(columns, availableWidth, breakpoints);
  const gapValue = spacing[gap];
  const cellWidth =
    availableWidth > 0 ? (availableWidth - gapValue * (columnCount - 1)) / columnCount : undefined;

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    setMeasuredWidth(event.nativeEvent.layout.width);
  }, []);

  return (
    <HStack
      {...props}
      flexWrap="wrap"
      gap={gap}
      width={width}
      onLayout={width === undefined ? onLayout : undefined}
    >
      {Children.toArray(children).map((child, index) => {
        const span = getSpan(child, columnCount, availableWidth, breakpoints);
        const itemWidth =
          cellWidth === undefined ? undefined : cellWidth * span + gapValue * (span - 1);

        return (
          <AnimatedListItem
            entering={FadeIn as unknown as typeof ComplexAnimationBuilder}
            enteringDelay={itemDelays?.[index]}
            exiting={FadeOut as unknown as typeof ComplexAnimationBuilder}
            index={index}
            key={index}
            width={itemWidth}
          >
            {child}
          </AnimatedListItem>
        );
      })}
    </HStack>
  );
};
