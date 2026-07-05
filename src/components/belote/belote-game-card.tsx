import { Card } from '@/components/card';
import { HStack, Icon, Text, View, VStack } from '@/components/ui';
import { icons } from '@/constants/icons';
import { BeloteGame, BeloteTeam, totalsByTeam, winningTeam } from '@/domain/belote';
import { formatDate } from '@/utils/date';

type Props = {
  game: BeloteGame;
  onPress: () => void;
};

const TeamScore = ({
  team,
  total,
  targetScore,
  isWinner,
  isLeading,
}: {
  team: BeloteTeam;
  total: number;
  targetScore: number;
  isWinner: boolean;
  isLeading: boolean;
}) => (
  <VStack flex={1} alignItems="center" gap="xxs">
    <HStack alignItems="center" gap="xxs">
      {isWinner && <Icon icon={icons.crown} color="warning" size={12} />}
      <Text variant="small" color="textSecondary" numberOfLines={1}>
        {team.name}
      </Text>
    </HStack>
    <Text variant="subtitle" color={isLeading ? 'accent' : 'text'}>
      {total}
    </Text>
    <View
      height={6}
      borderRadius="full"
      backgroundColor="backgroundSelected"
      overflow="hidden"
      alignSelf="stretch"
    >
      <View
        height={6}
        borderRadius="full"
        backgroundColor={isLeading ? 'accent' : 'textSecondary'}
        width={`${Math.min(100, (total / targetScore) * 100)}%`}
      />
    </View>
  </VStack>
);

/** Carte d'une partie de Belote : confrontation des scores et progression vers l'objectif. */
export function BeloteGameCard({ game, onPress }: Props) {
  const totals = totalsByTeam(game);
  const [teamA, teamB] = game.teams;
  const winner = winningTeam(game);
  const isGameStarted = game.rounds.length > 0;

  return (
    <Card onPress={onPress} gap="sm">
      <HStack alignItems="flex-start" gap="ms">
        <TeamScore
          team={teamA}
          total={totals[teamA.id]}
          targetScore={game.targetScore}
          isWinner={winner?.id === teamA.id}
          isLeading={totals[teamA.id] > totals[teamB.id]}
        />
        <Text variant="heading" color="textSecondary" marginTop="md">
          –
        </Text>
        <TeamScore
          team={teamB}
          total={totals[teamB.id]}
          targetScore={game.targetScore}
          isWinner={winner?.id === teamB.id}
          isLeading={totals[teamB.id] > totals[teamA.id]}
        />
      </HStack>

      <HStack alignItems="center" justifyContent="center" gap="xs" flexWrap="wrap">
        <View
          borderRadius="full"
          paddingHorizontal="sm"
          paddingVertical="xxs"
          backgroundColor={isGameStarted ? 'backgroundSelected' : 'accent'}
        >
          <Text variant="smallBold" color={isGameStarted ? 'text' : 'accentForeground'}>
            {isGameStarted
              ? `${game.rounds.length} manche${game.rounds.length > 1 ? 's' : ''}`
              : 'Nouvelle'}
          </Text>
        </View>
        <Text variant="small" color="textSecondary">
          objectif {game.targetScore} · {formatDate(game.createdAt)}
        </Text>
      </HStack>
    </Card>
  );
}
