import { BoxProps, createBox } from '@shopify/restyle';
import {
  KeyboardAvoidingView as RNKeyboardAvoidingView,
  KeyboardAvoidingViewProps as RNKeyboardAvoidingViewProps,
} from 'react-native';

import { Theme } from '@/theme';

export type KeyboardAvoidingViewProps = BoxProps<Theme> & RNKeyboardAvoidingViewProps;
export const KeyboardAvoidingView = createBox<Theme, KeyboardAvoidingViewProps>(
  RNKeyboardAvoidingView,
);
