import { BoxProps, createBox } from '@shopify/restyle';
import {
  ActivityIndicator as RNActivityIndicator,
  ActivityIndicatorProps as RNActivityIndicatorProps,
} from 'react-native';

import { Theme } from '@/theme';

export type ActivityIndicatorProps = BoxProps<Theme> & RNActivityIndicatorProps;
export const ActivityIndicator = createBox<Theme, RNActivityIndicatorProps>(RNActivityIndicator);
