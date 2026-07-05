import { BoxProps, createBox } from '@shopify/restyle';
import { Activity as RActivity, ActivityProps as RActivityProps } from 'react';

import { Theme } from '@/theme';

export const Activity = createBox<Theme, RActivityProps>(RActivity);
export type ActivityProps = BoxProps<Theme> & RActivityProps;
