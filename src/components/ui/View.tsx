import { BoxProps, createBox } from '@shopify/restyle';
import { ViewProps as RNViewProps } from 'react-native';

import { Theme } from '@/theme';

export const View = createBox<Theme>();
export type ViewProps = BoxProps<Theme> & RNViewProps;
