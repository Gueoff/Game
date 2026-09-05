import { useRouter } from 'expo-router';
import { ComponentProps, ReactNode } from 'react';

import { HStack, Icon, Pressable, Text } from '@/components/ui';
import { icons } from '@/constants/icons';

type ScreenHeaderProps = ComponentProps<typeof HStack> & {
  /** Sans titre, seul le bouton retour est affiché. */
  title?: string;
  rightAction?: ReactNode;
};

/**
 * Header d'écran custom (les headers natifs d'expo-router sont désactivés) :
 * bouton retour circulaire + grand titre display. Se place en premier enfant
 * du ScrollView pour défiler avec le contenu.
 */
export function ScreenHeader({ title, rightAction, ...boxProps }: ScreenHeaderProps) {
  const router = useRouter();

  return (
    <HStack alignItems="center" gap="sm" paddingVertical="xs" {...boxProps}>
      {router.canGoBack() && (
        <Pressable
          onPress={() => router.back()}
          width={40}
          height={40}
          borderRadius="full"
          backgroundColor="backgroundElement"
          alignItems="center"
          justifyContent="center"
          overflow="hidden"
          hitSlop={8}
        >
          <Icon icon={icons.chevronLeft} size={16} />
        </Pressable>
      )}
      {title !== undefined && (
        <Text variant="subtitle" flex={1} numberOfLines={1}>
          {title}
        </Text>
      )}
      {rightAction}
    </HStack>
  );
}

/**
 * Header des modales formSheet : titre + bouton de fermeture.
 *
 * Doit être le PREMIER enfant direct de l'écran, suivi du ScrollView :
 * react-native-screens cherche le ScrollView parmi les enfants directs du
 * sheet pour lui donner la hauteur du détent (le sheet n'est pas contraint en
 * bas côté Yoga). `collapsable={false}` empêche RN d'aplatir cette vue, sinon
 * sa hauteur n'est pas déduite de la zone scrollable.
 */
export function SheetHeader({ title }: { title: string }) {
  const router = useRouter();

  return (
    <HStack
      collapsable={false}
      alignItems="center"
      gap="sm"
      paddingHorizontal="ms"
      paddingTop="ms"
      paddingBottom="xs"
    >
      <Text variant="heading" flex={1} numberOfLines={1}>
        {title}
      </Text>
      <Pressable
        onPress={() => router.back()}
        width={32}
        height={32}
        borderRadius="full"
        backgroundColor="backgroundElement"
        alignItems="center"
        justifyContent="center"
        overflow="hidden"
        hitSlop={8}
      >
        <Icon icon={icons.close} size={14} color="textSecondary" />
      </Pressable>
    </HStack>
  );
}
