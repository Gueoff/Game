import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';

import { Theme, useTheme } from '@/theme';

export type IconProps = {
  readonly icon: IconDefinition;
  readonly size?: number;
  readonly color?: keyof Theme['colors'];
};

export const Icon = ({ icon, size = 20, color = 'text' }: IconProps) => {
  const { colors } = useTheme();

  return <FontAwesomeIcon icon={icon} size={size} color={colors[color]} />;
};
