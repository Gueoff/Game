import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { BoxProps } from '@shopify/restyle';

import { Card } from '@/components/card';
import { Icon, Text } from '@/components/ui';
import { Theme } from '@/theme';

type Props = BoxProps<Theme> & {
  readonly icon: IconDefinition;
  readonly message: string;
};

/** Carte d'état vide (liste de parties, manches…) : icône estompée + message centré. */
export function EmptyState({ icon, message, ...boxProps }: Props) {
  return (
    <Card alignItems="center" gap="xs" paddingVertical="lg" {...boxProps}>
      <Icon icon={icon} color="textSecondary" size={28} />
      <Text variant="small" color="textSecondary" textAlign="center">
        {message}
      </Text>
    </Card>
  );
}
