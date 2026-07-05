import { ComponentProps } from 'react';

import { View } from './View';

export const HStack = (props: ComponentProps<typeof View>) => (
  <View flexDirection="row" {...props} />
);
