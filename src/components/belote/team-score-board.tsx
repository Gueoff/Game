import { useEffect } from 'react';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  ZoomIn,
} from 'react-native-reanimated';

import { HStack, Icon, Text, View, VStack } from '@/components/ui';
import { icons } from '@/constants/icons';
import { BeloteGame, totalsByTeam } from '@/domain/belote';

type ColumnProps = {
  readonly name: string;
  readonly total: number;
  readonly target: number;
  readonly isLeader: boolean;
  readonly index: number;
};

const TeamColumn = ({ name, total, target, isLeader, index }: ColumnProps) => {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      200 + index * 130,
      withSpring(Math.min(1, total / target), { damping: 18, stiffness: 120 }),
    );
  }, [index, progress, target, total]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  return (
    <VStack flex={1} alignItems="center" gap="xxs">
      <View height={24} justifyContent="center">
        {isLeader && (
          <Animated.View entering={ZoomIn.delay(650).springify()}>
            <Icon icon={icons.crown} color="warning" size={20} />
          </Animated.View>
        )}
      </View>
      <Animated.View entering={FadeInDown.delay(index * 130).springify()}>
        <VStack alignItems="center" gap="xxs">
          <Text variant="heading" numberOfLines={1}>
            {name}
          </Text>
          <Text variant="title">{total}</Text>
        </VStack>
      </Animated.View>
      <View
        width="100%"
        height={6}
        borderRadius="full"
        backgroundColor="backgroundSelected"
        overflow="hidden"
      >
        <Animated.View style={fillStyle}>
          <View height={6} borderRadius="full" backgroundColor="accent" />
        </Animated.View>
      </View>
      <Text variant="small" color="textSecondary">
        objectif {target}
      </Text>
    </VStack>
  );
};

type Props = {
  readonly game: BeloteGame;
};

/** Tableau de score animé des deux équipes : totaux, couronne du leader et progression vers l'objectif. */
export function TeamScoreBoard({ game }: Props) {
  const totals = totalsByTeam(game);
  const [teamA, teamB] = game.teams;
  const isGameStarted = game.rounds.length > 0;

  return (
    <HStack alignItems="flex-end" gap="ms" paddingHorizontal="lg">
      <TeamColumn
        name={teamA.name}
        total={totals[teamA.id]}
        target={game.targetScore}
        isLeader={isGameStarted && totals[teamA.id] > totals[teamB.id]}
        index={0}
      />
      <VStack alignItems="center" paddingBottom="xl">
        <Text variant="heading" color="textSecondary">
          vs
        </Text>
      </VStack>
      <TeamColumn
        name={teamB.name}
        total={totals[teamB.id]}
        target={game.targetScore}
        isLeader={isGameStarted && totals[teamB.id] > totals[teamA.id]}
        index={1}
      />
    </HStack>
  );
}
