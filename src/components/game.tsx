import { useRouter, type Href } from 'expo-router';

import { Card } from '@/components/card';
import { Icon, Text, View, VStack } from '@/components/ui';
import { GameDefinition } from '@/constants/games';

type Props = {
  game: GameDefinition;
};

/** Tuile d'un jeu sur l'écran de sélection ; grisée tant que le jeu n'a pas de module. */
export function Game({ game }: Props) {
  const router = useRouter();

  return (
    <Card
      disabled={!game.route}
      opacity={game.route ? 1 : 0.6}
      gap="sm"
      paddingVertical="md"
      // Cast : les routes du registre peuvent précéder l'existence de l'écran (ex. /belote)
      onPress={game.route ? () => router.push(game.route as Href) : undefined}
    >
      <View
        width={52}
        height={52}
        borderRadius="full"
        backgroundColor="backgroundSelected"
        alignItems="center"
        justifyContent="center"
      >
        <Icon icon={game.icon} color={game.iconColor} size={24} />
      </View>
      <VStack gap="xxs">
        <Text variant="heading">{game.title}</Text>
        <Text variant="small" color="textSecondary" numberOfLines={2}>
          {game.subtitle}
        </Text>
      </VStack>
    </Card>
  );
}
