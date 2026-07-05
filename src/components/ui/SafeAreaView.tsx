import { BoxProps, createBox } from '@shopify/restyle';
import { FC, PropsWithChildren } from 'react';
import { SafeAreaView as RNSafeAreaView, SafeAreaViewProps } from 'react-native-safe-area-context';

import { Theme } from '@/theme';

type Props = BoxProps<Theme> & PropsWithChildren & { readonly testID?: string };
const RestyleSafeAreaView = createBox<Theme, SafeAreaViewProps>(RNSafeAreaView);

export const SafeAreaView: FC<Props> = ({ children, ...props }) => (
  <RestyleSafeAreaView backgroundColor="background" edges={['bottom', 'top']} {...props}>
    {children}
  </RestyleSafeAreaView>
);
