import { BoxProps, createBox } from '@shopify/restyle';
import {
  TouchableOpacity as RNTouchableOpacity,
  TouchableOpacityProps as RNTouchableOpacityProps,
} from 'react-native';

import { Theme } from '@/theme';

export type TouchableOpacityProps = BoxProps<Theme> & RNTouchableOpacityProps;
export const TouchableOpacity = createBox<Theme, RNTouchableOpacityProps>(RNTouchableOpacity);
