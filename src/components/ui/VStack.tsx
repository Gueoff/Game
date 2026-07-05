import { ComponentProps } from 'react';

import { View } from './View';

export const VStack = (props: ComponentProps<typeof View>) => (
  <View flexDirection="column" {...props} />
);
