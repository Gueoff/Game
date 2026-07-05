import { BoxProps, createBox } from '@shopify/restyle';
import {
  TextInput as RNTextInput,
  TextInputProps as RNTextInputProps,
} from 'react-native';

import { Theme } from '@/theme';

export type TextInputProps = BoxProps<Theme> & RNTextInputProps;
export const TextInput = createBox<Theme, RNTextInputProps>(RNTextInput);
