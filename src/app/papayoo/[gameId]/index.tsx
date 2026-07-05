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
import { Podium } from '@/components/papayoo/podium';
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
import { dealerForRound, PapayooRound, rankedPlayers, SUIT_META } from '@/domain/papayoo';
import { usePapayooStore } from '@/stores/papayoo.store';
import { useTheme } from '@/theme';

const HERO_HEIGHT = 270;

/** Symboles décoratifs du hero, en parallax plus lent que le podium. */
const SUIT_DECOR = [
  { symbol: '♠', top: 4, left: -18, size: 120, rotate: '-18deg' },
  { symbol: '♥', top: -24, right: 24, size: 96, rotate: '14deg' },
  { symbol: '♦', top: 96, right: -22, size: 132, rotate: '-10deg' },
  { symbol: '♣', top: 128, left: 36, size: 72, rotate: '22deg' },
] as const;

const BEST_SCORE_BG = 'rgba(46,158,91,0.14)';

type RoundListItem = { round: PapayooRound; number: number };

export default function PapayooGameScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  const game = usePapayooStore((state) => state.itemById(gameId));
  const addOne = usePapayooStore((state) => state.addOne);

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

  const ranking = rankedPlayers(game);
  const nextDealer = dealerForRound(game, game.rounds.length);
  const leaderTotal = ranking[0]?.total ?? 0;
  const isGameStarted = game.rounds.length > 0;
  const roundsNewestFirst: RoundListItem[] = game.rounds
    .map((round, index) => ({ round, number: index + 1 }))
    .reverse();

  const confirmDeleteRound = (round: PapayooRound) => {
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

  const editRound = (round: PapayooRound) => {
    router.push({
      pathname: '/papayoo/[gameId]/round',
      params: { gameId: game.id, roundId: round.id },
    });
  };

  const renderRound = ({ item, index }: { item: RoundListItem; index: number }) => {
    const { round, number } = item;
    const meta = SUIT_META[round.suit];
    const isRed = meta.tint === 'red';
    const dealer = dealerForRound(game, number - 1);
    const bestScore = Math.min(...game.players.map((player) => round.scores[player.id] ?? 0));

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
                    Papayoo {meta.label.toLowerCase()}
                  </Text>
                </VStack>
              </HStack>
              <HStack flexWrap="wrap" gap="xs">
                {game.players.map((player) => {
                  const score = round.scores[player.id] ?? 0;
                  const isBest = score === bestScore;
                  return (
                    <HStack
                      key={player.id}
                      alignItems="center"
                      gap="xxs"
                      borderRadius="full"
                      paddingHorizontal="sm"
                      paddingVertical="xxs"
                      backgroundColor={isBest ? undefined : 'backgroundSelected'}
                      style={isBest ? { backgroundColor: BEST_SCORE_BG } : undefined}
                    >
                      <Text variant="small" color="textSecondary">
                        {player.name}
                      </Text>
                      {player.id === dealer.id && (
                        <Icon icon={icons.dealer} color="textSecondary" size={10} />
                      )}
                      <Text variant="smallBold" color={isBest ? 'success' : 'text'}>
                        {score}
                      </Text>
                    </HStack>
                  );
                })}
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
          <Podium ranking={ranking} isGameStarted={isGameStarted} dealerId={nextDealer.id} />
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
        {ranking.length > 3 && (
          <VStack gap="xs">
            {ranking.slice(3).map(({ player, total, rank }, index) => (
              <AnimatedListItem index={index} key={player.id}>
                <Card flexDirection="row" alignItems="center" gap="ms" paddingVertical="sm">
                  <View
                    width={30}
                    height={30}
                    borderRadius="full"
                    backgroundColor="backgroundSelected"
                    alignItems="center"
                    justifyContent="center"
                  >
                    <Text variant="smallBold" color="textSecondary">
                      {rank}
                    </Text>
                  </View>
                  <HStack flex={1} alignItems="center" gap="xs">
                    <Text fontWeight="600" numberOfLines={1}>
                      {player.name}
                    </Text>
                    {player.id === nextDealer.id && (
                      <Icon icon={icons.dealer} color="textSecondary" size={14} />
                    )}
                  </HStack>
                  {total > leaderTotal && (
                    <Text variant="small" color="textSecondary">
                      +{total - leaderTotal}
                    </Text>
                  )}
                  <Text variant="smallBold">{total} pts</Text>
                </Card>
              </AnimatedListItem>
            ))}
          </VStack>
        )}

        <HStack alignItems="center" gap="xxs">
          <Icon icon={icons.dealer} color="textSecondary" size={12} />
          <Text variant="small" color="textSecondary">
            {nextDealer.name} distribue la prochaine manche.
          </Text>
        </HStack>

        <VStack gap="xs">
          <Text variant="heading">Manches</Text>
          {!isGameStarted && (
            <EmptyState
              icon={icons.papayoo}
              message={'Aucune manche jouée.\nLancez le dé puis ajoutez une manche.'}
            />
          )}
        </VStack>
      </VStack>
    </>
  );

  const actions = (
    <HStack gap="xs">
      <Button
        flex={1}
        title="Lancer le dé"
        variant="secondary"
        backgroundColor="backgroundSelected"
        onPress={() => router.push(`/papayoo/${game.id}/dice`)}
      />
      <Button
        flex={1}
        title="Nouvelle manche"
        onPress={() => router.push(`/papayoo/${game.id}/round`)}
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
        />
      </SwipeableGroup>

      <FloatingActionBar>{actions}</FloatingActionBar>
    </Screen>
  );
}
