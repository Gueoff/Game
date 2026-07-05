import { BoxProps, createBox } from '@shopify/restyle';
import Animated, { AnimatedProps } from 'react-native-reanimated';

import { Theme } from '@/theme';

import { ViewProps } from './View';

export type AnimatedViewProps = BoxProps<Theme> & AnimatedProps<ViewProps>;

export const AnimatedView = createBox<Theme, AnimatedViewProps>(Animated.View);
