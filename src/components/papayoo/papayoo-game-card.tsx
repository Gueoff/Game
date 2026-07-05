import { Card } from '@/components/card';
import { HStack, Icon, Text, View, VStack } from '@/components/ui';
import { icons } from '@/constants/icons';
import { PapayooGame, rankedPlayers } from '@/domain/papayoo';
import { Theme } from '@/theme';
import { formatDate } from '@/utils/date';

const AVATAR_COLORS: (keyof Theme['colors'])[] = ['accent', 'warning', 'success', 'suitRed'];
const MAX_AVATARS = 4;
const AVATAR_SIZE = 34;

type Props = {
  game: PapayooGame;
  onPress: () => void;
};

/** Carte d'une partie de Papayoo : avatars des joueurs, manches jouées, meneur. */
export function PapayooGameCard({ game, onPress }: Props) {
  const isGameStarted = game.rounds.length > 0;
  const leader = rankedPlayers(game)[0];
  const shownPlayers = game.players.slice(0, MAX_AVATARS);
  const overflowCount = game.players.length - shownPlayers.length;

  return (
    <Card onPress={onPress} gap="sm">
      <HStack alignItems="center" gap="sm">
        <HStack>
          {shownPlayers.map((player, index) => (
            <View
              key={player.id}
              width={AVATAR_SIZE}
              height={AVATAR_SIZE}
              borderRadius="full"
              alignItems="center"
              justifyContent="center"
              borderWidth={2}
              borderColor="backgroundElement"
              backgroundColor={AVATAR_COLORS[index % AVATAR_COLORS.length]}
              style={index > 0 ? { marginLeft: -10 } : undefined}
            >
              <Text variant="smallBold" color="accentForeground">
                {player.name.trim().charAt(0).toUpperCase()}
              </Text>
            </View>
          ))}
          {overflowCount > 0 && (
            <View
              width={AVATAR_SIZE}
              height={AVATAR_SIZE}
              borderRadius="full"
              alignItems="center"
              justifyContent="center"
              borderWidth={2}
              borderColor="backgroundElement"
              backgroundColor="backgroundSelected"
              style={{ marginLeft: -10 }}
            >
              <Text variant="smallBold" color="textSecondary">
                +{overflowCount}
              </Text>
            </View>
          )}
        </HStack>
        <VStack flex={1}>
          <Text variant="heading" numberOfLines={1}>
            {game.players.map((player) => player.name).join(', ')}
          </Text>
          <Text variant="small" color="textSecondary">
            {formatDate(game.createdAt)}
          </Text>
        </VStack>
      </HStack>

      <HStack alignItems="center" gap="xs">
        <View
          borderRadius="full"
          paddingHorizontal="sm"
          paddingVertical="xxs"
          backgroundColor={isGameStarted ? 'backgroundSelected' : 'accent'}
        >
          <Text
            variant="smallBold"
            color={isGameStarted ? 'text' : 'accentForeground'}
          >
            {isGameStarted
              ? `${game.rounds.length} manche${game.rounds.length > 1 ? 's' : ''}`
              : 'Nouvelle'}
          </Text>
        </View>
        {isGameStarted && leader && (
          <HStack flex={1} alignItems="center" gap="xxs">
            <Icon icon={icons.crown} color="warning" size={12} />
            <Text variant="small" color="textSecondary" numberOfLines={1}>
              {leader.player.name} mène · {leader.total} pts
            </Text>
          </HStack>
        )}
      </HStack>
    </Card>
  );
}
