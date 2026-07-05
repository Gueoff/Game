import { BoxProps, createBox } from '@shopify/restyle';
import React from 'react';
import {
  GestureResponderEvent,
  Platform,
  Pressable as RNPressable,
  PressableProps as RNPressableProps,
  View,
  ViewStyle,
} from 'react-native';
import Animated, { AnimatedProps } from 'react-native-reanimated';

import { Theme, useTheme } from '@/theme';

export type PressableProps = BoxProps<Theme> &
  Omit<RNPressableProps, 'style'> & {
    readonly rippleColor?: keyof Theme['colors'];
    style?: ViewStyle;
  };

const BasePressable = React.forwardRef<View, PressableProps>(
  (
    { children, onPress, rippleColor = 'backgroundSelected', style = {}, ...props },
    forwardedRef,
  ) => {
    const { colors } = useTheme();
    const handleOnPress = (event: GestureResponderEvent) => {
      onPress?.(event);
    };

    return (
      <RNPressable
        ref={forwardedRef}
        style={({ pressed }) => [
          style,
          pressed &&
            Platform.OS !== 'android' && {
              opacity: 0.2,
            },
        ]}
        unstable_pressDelay={100}
        onPress={handleOnPress}
        {...props}
        android_ripple={{
          color: colors[rippleColor],
          ...props.android_ripple,
          // Put foreground because Pressable won't trigger ripple since RN 0.76
          // https://github.com/facebook/react-native/issues/52939
          foreground: true,
        }}
      >
        {children}
      </RNPressable>
    );
  },
);

BasePressable.displayName = 'Pressable';

export const Pressable = createBox<Theme, PressableProps>(BasePressable);

export type AnimatedPressableProps = AnimatedProps<PressableProps>;
export const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
