import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { EmptyState } from '@/components/empty-state';
import { FloatingActionBar } from '@/components/floating-action-bar';
import { TeamScoreBoard } from '@/components/belote/team-score-board';
import { ScreenHeader } from '@/components/screen-header';
import {
  AnimatedFlatList,
  AnimatedListItem,
  HStack,
  Icon,
  Screen,
  Swipeable,
  SwipeableGroup,
  Text,
  View,
  VStack,
} from '@/components/ui';
import { icons } from '@/constants/icons';
import {
  BeloteRound,
  isRoundCapot,
  isRoundCapotByDefense,
  isRoundLost,
  roundScores,
  winningTeam,
} from '@/domain/belote';
import { SUIT_META } from '@/domain/cards';
import { useBeloteStore } from '@/stores/belote.store';
import { useTheme } from '@/theme';

const HERO_HEIGHT = 240;

/** Symboles décoratifs du hero, en parallax plus lent que le tableau de score. */
const SUIT_DECOR = [
  { symbol: '♠', top: 4, left: -18, size: 120, rotate: '-18deg' },
  { symbol: '♥', top: -24, right: 24, size: 96, rotate: '14deg' },
  { symbol: '♦', top: 96, right: -22, size: 132, rotate: '-10deg' },
  { symbol: '♣', top: 118, left: 36, size: 72, rotate: '22deg' },
] as const;

type RoundListItem = { round: BeloteRound; number: number };

export default function BeloteGameScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  const game = useBeloteStore((state) => state.itemById(gameId));
  const addOne = useBeloteStore((state) => state.addOne);

  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const heroStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [-HERO_HEIGHT, 0, HERO_HEIGHT],
          [-HERO_HEIGHT / 2, 0, HERO_HEIGHT * 0.55],
          Extrapolation.CLAMP,
        ),
      },
      {
        scale: interpolate(scrollY.value, [-HERO_HEIGHT, 0], [1.3, 1], Extrapolation.CLAMP),
      },
    ],
    opacity: interpolate(scrollY.value, [0, HERO_HEIGHT * 0.9], [1, 0.2], Extrapolation.CLAMP),
  }));

  const decorStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [-HERO_HEIGHT, 0, HERO_HEIGHT],
          [HERO_HEIGHT * 0.35, 0, HERO_HEIGHT * 0.25],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  if (!game) {
    return (
      <Screen alignItems="center" justifyContent="center">
        <Text color="textSecondary">Partie introuvable.</Text>
      </Screen>
    );
  }

  const [teamA, teamB] = game.teams;
  const winner = winningTeam(game);
  const isGameStarted = game.rounds.length > 0;
  const roundsNewestFirst: RoundListItem[] = game.rounds
    .map((round, index) => ({ round, number: index + 1 }))
    .reverse();

  const confirmDeleteRound = (round: BeloteRound) => {
    const roundNumber = game.rounds.findIndex((r) => r.id === round.id) + 1;
    Alert.alert('Supprimer la manche ?', `La manche ${roundNumber} sera supprimée.`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () =>
          addOne({ ...game, rounds: game.rounds.filter((r) => r.id !== round.id) }),
      },
    ]);
  };

  const editRound = (round: BeloteRound) => {
    router.push({
      pathname: '/belote/[gameId]/round',
      params: { gameId: game.id, roundId: round.id },
    });
  };

  const renderRound = ({ item, index }: { item: RoundListItem; index: number }) => {
    const { round, number } = item;
    const meta = SUIT_META[round.suit];
    const isRed = meta.tint === 'red';
    const taker = game.teams.find((team) => team.id === round.takerTeamId);
    const scores = roundScores(game, round);
    const isCapot = isRoundCapot(round);
    const isCapotByDefense = isCapot && isRoundCapotByDefense(round);
    // Un capot de la défense met aussi le preneur dedans : un seul badge suffit.
    const isLost = !isCapot && isRoundLost(round);
    const beloteTeam = game.teams.find((team) => team.id === round.beloteTeamId);

    return (
      // Fond opaque : les cellules recouvrent le hero qui descend en parallax.
      // Le padding horizontal vit DANS le contenu swipé : la carte glisse jusqu'au bord.
      <View backgroundColor="background" paddingBottom="xs">
        <AnimatedListItem index={index}>
          <Swipeable
            item={round}
            rightActions={[
              {
                icon: <Icon icon={icons.edit} color="text" size={18} />,
                variant: 'secondary',
                onPress: editRound,
              },
              {
                icon: <Icon icon={icons.delete} color="text" size={18} />,
                variant: 'danger',
                onPress: confirmDeleteRound,
              },
            ]}
          >
            <View paddingHorizontal="ms">
            <Card gap="sm">
              <HStack alignItems="center" gap="sm">
                <View
                  width={40}
                  height={40}
                  borderRadius="full"
                  alignItems="center"
                  justifyContent="center"
                  backgroundColor={isRed ? 'dangerBg' : 'suitDarkBg'}
                >
                  <Text
                    style={{
                      fontSize: 20,
                      lineHeight: 24,
                      color: isRed ? colors.suitRed : colors.suitDark,
                    }}
                  >
                    {meta.symbol}
                  </Text>
                </View>
                <VStack flex={1}>
                  <Text variant="heading">Manche {number}</Text>
                  <Text variant="small" color="textSecondary">
                    Prise {taker?.name} · atout {meta.label.toLowerCase()}
                  </Text>
                </VStack>
                {isLost && (
                  <Text variant="smallBold" color="warning">
                    Dedans
                  </Text>
                )}
                {isCapot && (
                  <Text variant="smallBold" color={isCapotByDefense ? 'warning' : 'success'}>
                    {isCapotByDefense ? 'Capot défense' : 'Capot'}
                  </Text>
                )}
              </HStack>
              <HStack flexWrap="wrap" gap="xs">
                {game.teams.map((team) => {
                  const score = scores[team.id] ?? 0;
                  const isBest =
                    score >= (scores[team.id === teamA.id ? teamB.id : teamA.id] ?? 0);
                  return (
                    <HStack
                      key={team.id}
                      alignItems="center"
                      gap="xxs"
                      borderRadius="full"
                      paddingHorizontal="sm"
                      paddingVertical="xxs"
                      backgroundColor="backgroundSelected"
                    >
                      <Text variant="small" color="textSecondary">
                        {team.name}
                      </Text>
                      <Text variant="smallBold" color={isBest ? 'success' : 'text'}>
                        +{score}
                      </Text>
                    </HStack>
                  );
                })}
                {beloteTeam && (
                  <HStack
                    alignItems="center"
                    gap="xxs"
                    borderRadius="full"
                    paddingHorizontal="sm"
                    paddingVertical="xxs"
                    backgroundColor="backgroundSelected"
                  >
                    <Text variant="small" color="textSecondary">
                      Belote {beloteTeam.name}
                    </Text>
                  </HStack>
                )}
              </HStack>
            </Card>
            </View>
          </Swipeable>
        </AnimatedListItem>
      </View>
    );
  };

  const listHeader = (
    <>
      <Animated.View style={heroStyle}>
        <View height={HERO_HEIGHT} justifyContent="flex-end" overflow="hidden">
          <Animated.View style={[decorStyle, { position: 'absolute', inset: 0 }]}>
            {SUIT_DECOR.map(({ symbol, size, rotate, ...position }) => (
              <Text
                key={symbol}
                style={{
                  position: 'absolute',
                  ...position,
                  opacity: 0.05,
                  fontSize: size,
                  lineHeight: size,
                  color: colors.text,
                  transform: [{ rotate }],
                }}
              >
                {symbol}
              </Text>
            ))}
          </Animated.View>
          <TeamScoreBoard game={game} />
        </View>
      </Animated.View>

      <VStack
        backgroundColor="background"
        zIndex="1"
        paddingHorizontal="ms"
        paddingTop="md"
        paddingBottom="xs"
        gap="lg"
      >
        {winner && (
          <Card
            flexDirection="row"
            alignItems="center"
            justifyContent="center"
            gap="xs"
            paddingVertical="sm"
          >
            <Icon icon={icons.crown} color="warning" size={18} />
            <Text variant="heading">{winner.name} remporte la partie !</Text>
          </Card>
        )}

        <VStack gap="xs">
          <Text variant="heading">Manches</Text>
          {!isGameStarted && (
            <EmptyState
              icon={icons.belote}
              message={'Aucune manche jouée.\nAjoutez la première donne.'}
            />
          )}
        </VStack>
      </VStack>
    </>
  );

  const listFooter = isGameStarted ? (
    <View backgroundColor="background" paddingHorizontal="ms">
      <Text variant="small" color="textSecondary">
        Balayez une manche vers la gauche pour la modifier ou la supprimer.
      </Text>
    </View>
  ) : null;

  const actions = (
    <HStack gap="xs">
      <Button
        flex={1}
        title="Barème"
        variant="secondary"
        backgroundColor="backgroundSelected"
        onPress={() => router.push(`/belote/${game.id}/card-values`)}
      />
      <Button
        flex={1}
        title="Nouvelle manche"
        onPress={() => router.push(`/belote/${game.id}/round`)}
      />
    </HStack>
  );

  return (
    <Screen edges={['top']}>
      <ScreenHeader paddingHorizontal="ms" />
      <SwipeableGroup>
        <AnimatedFlatList
          data={roundsNewestFirst}
          keyExtractor={(item: RoundListItem) => item.round.id}
          renderItem={renderRound}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          isWebReduces={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}
          ListHeaderComponent={listHeader}
          ListFooterComponent={listFooter}
        />
      </SwipeableGroup>

      <FloatingActionBar>{actions}</FloatingActionBar>
    </Screen>
  );
}
