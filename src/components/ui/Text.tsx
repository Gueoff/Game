import { createText } from '@shopify/restyle';
import { ComponentProps, forwardRef } from 'react';
import { Text as RNText } from 'react-native';

import { resolveFontFamily, Theme, useTheme } from '@/theme';

const RestyleText = createText<Theme>();

type Props = ComponentProps<typeof RestyleText>;

/**
 * `fontFamily` des variantes vaut 'body' (Nunito) ou 'display' (Baloo 2) ;
 * la vraie police est résolue depuis le poids demandé (variante ou prop
 * `fontWeight`), car chaque graisse d'une police custom est une famille
 * distincte en React Native.
 */
export const Text = forwardRef<RNText, Props>(({ variant, fontWeight, style, ...props }, ref) => {
  const { textVariants } = useTheme();

  const variantKey = (typeof variant === 'string' ? variant : undefined) ?? 'defaults';
  const textVariant = textVariants[variantKey];
  const fontFamily = resolveFontFamily(
    textVariant?.fontFamily as string,
    (typeof fontWeight === 'string' || typeof fontWeight === 'number'
      ? fontWeight
      : undefined) ?? (textVariant?.fontWeight as string),
  );

  return <RestyleText ref={ref} style={[{ fontFamily }, style]} variant={variant} {...props} />;
});

Text.displayName = 'Text';
