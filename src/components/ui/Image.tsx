import { createBox } from '@shopify/restyle';
import { Image as ExpoImage, ImageProps as ExpoImageProps } from 'expo-image';

import { Theme } from '@/theme';

export const Image = createBox<Theme, ExpoImageProps>(ExpoImage);
