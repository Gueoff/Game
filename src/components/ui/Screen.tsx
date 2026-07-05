import { BoxProps } from '@shopify/restyle';
import { FC, PropsWithChildren, useMemo } from 'react';
import { Platform } from 'react-native';
import { Edge, useSafeAreaInsets } from 'react-native-safe-area-context';

import { sizeBase, Theme } from '@/theme';

import { VStack } from './VStack';

type Props = BoxProps<Theme> &
  PropsWithChildren & {
    readonly testID?: string;

    readonly edges?: Edge[];

    readonly edgesWeb?: Edge[];
  };

export const Screen: FC<Props> = ({ children, edges, edgesWeb, ...props }) => {
  const { bottom, top } = useSafeAreaInsets();

  const paddingBottom = useMemo(() => {
    if (Platform.OS === 'web' && edgesWeb?.includes('bottom')) {
      return sizeBase.sizeSM;
    }

    return edges?.includes('bottom') ? bottom : 0;
  }, [bottom, edges, edgesWeb]);

  const paddingTop = useMemo(() => {
    if (Platform.OS === 'web' && edgesWeb?.includes('top')) {
      return sizeBase.sizeSM;
    }

    return edges?.includes('top') ? top : 0;
  }, [top, edges, edgesWeb]);

  return (
    <VStack
      backgroundColor="background"
      flex={1}
      style={{
        paddingBottom,
        paddingTop,
      }}
      {...props}
    >
      {children}
    </VStack>
  );
};
