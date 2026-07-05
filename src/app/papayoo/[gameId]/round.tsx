import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { PapayooDice } from '@/components/papayoo/papayoo-dice';
import { SheetHeader } from '@/components/screen-header';
import { SuitPicker } from '@/components/suit-picker';
import {
  HStack,
  Icon,
  KeyboardAvoidingView,
  Screen,
  ScrollView,
  Text,
  TextInput,
  View,
  VStack,
} from '@/components/ui';
import { icons } from '@/constants/icons';
import { createId, dealerForRound, PAPAYOO_ROUND_TOTAL, PapayooSuit } from '@/domain/papayoo';
import { usePapayooStore } from '@/stores/papayoo.store';
import { resolveFontFamily, useTheme } from '@/theme';

/** Hauteur réservée au dé : laisse la place à l'animation (rotation + scale ×1,2). */
const DICE_ZONE_HEIGHT = 160;

/** Symboles décoratifs de la carte du dé, en filigrane. */
const SUIT_DECOR = [
  { symbol: '♠', top: -14, left: -8, size: 72, rotate: '-16deg' },
  { symbol: '♣', bottom: -18, right: -6, size: 84, rotate: '12deg' },
] as const;

export default function RoundScreen() {
  const router = useRouter();
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { gameId, roundId } = useLocalSearchParams<{ gameId: string; roundId?: string }>();
  const game = usePapayooStore((state) => state.itemById(gameId));
  const addOne = usePapayooStore((state) => state.addOne);

  const editedRound = game?.rounds.find((round) => round.id === roundId);

  const [suit, setSuit] = useState<PapayooSuit | null>(editedRound?.suit ?? null);
  const [scores, setScores] = useState<Record<string, string>>(() =>
    editedRound
      ? Object.fromEntries(
          Object.entries(editedRound.scores).map(([playerId, score]) => [playerId, String(score)]),
        )
      : {},
  );

  if (!game) {
    return null;
  }

  const roundIndex = editedRound
    ? game.rounds.findIndex((round) => round.id === editedRound.id)
    : game.rounds.length;
  const dealer = dealerForRound(game, roundIndex);

  const emptyPlayerIds = game.players
    .filter((player) => !scores[player.id]?.trim())
    .map((player) => player.id);
  const filledTotal = game.players.reduce(
    (sum, player) => sum + (parseInt(scores[player.id], 10) || 0),
    0,
  );
  const remainder = PAPAYOO_ROUND_TOTAL - filledTotal;
  const autoFilledPlayerId =
    emptyPlayerIds.length === 1 && remainder >= 0 ? emptyPlayerIds[0] : null;

  const scoreFor = (playerId: string) =>
    playerId === autoFilledPlayerId ? remainder : parseInt(scores[playerId], 10) || 0;

  const total = filledTotal + (autoFilledPlayerId ? remainder : 0);
  const isTotalValid = total === PAPAYOO_ROUND_TOTAL;
  const isSaveEnabled = isTotalValid && suit !== null;

  const save = () => {
    if (!isSaveEnabled || !suit) {
      return;
    }
    const roundScores: Record<string, number> = {};
    for (const player of game.players) {
      roundScores[player.id] = scoreFor(player.id);
    }

    const rounds = editedRound
      ? game.rounds.map((round) =>
          round.id === editedRound.id ? { ...round, suit, scores: roundScores } : round,
        )
      : [...game.rounds, { id: createId(), suit, scores: roundScores }];

    addOne({ ...game, rounds });
    router.back();
  };

  return (
    <Screen>
      <SheetHeader title={editedRound ? 'Modifier la manche' : 'Nouvelle manche'} />
      <KeyboardAvoidingView flex={1} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          flex={1}
          contentContainerStyle={{
            padding: spacing.ms,
            paddingBottom: spacing.xl,
            gap: spacing.ms,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Card alignItems="center" gap="ms" paddingVertical="md" overflow="hidden">
            <View position="absolute" top={0} left={0} right={0} bottom={0}>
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
            </View>
            <View height={DICE_ZONE_HEIGHT} alignItems="center" justifyContent="center">
              <PapayooDice
                size={96}
                face={suit}
                isRollDisabled={!!editedRound}
                onResult={setSuit}
              />
            </View>
            <SuitPicker value={suit} onChange={setSuit} />
          </Card>

          <VStack gap="xs">
            <HStack alignItems="center" justifyContent="space-between">
              <Text variant="heading">Points de la manche</Text>
              <HStack
                alignItems="center"
                gap="xxs"
                borderRadius="full"
                paddingHorizontal="sm"
                paddingVertical="xxs"
                backgroundColor="backgroundSelected"
              >
                <Icon icon={icons.dealer} color="textSecondary" size={12} />
                <Text variant="small" color="textSecondary">
                  {dealer.name} distribue
                </Text>
              </HStack>
            </HStack>

            <Card gap="sm">
              {game.players.map((player) => (
                <HStack key={player.id} alignItems="center" gap="sm">
                  <View
                    width={36}
                    height={36}
                    borderRadius="full"
                    backgroundColor="backgroundSelected"
                    alignItems="center"
                    justifyContent="center"
                  >
                    <Text variant="smallBold" color="textSecondary">
                      {player.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <HStack flex={1} alignItems="center" gap="xs">
                    <Text fontWeight="600" numberOfLines={1}>
                      {player.name}
                    </Text>
                    {player.id === dealer.id && (
                      <Icon icon={icons.dealer} color="textSecondary" size={14} />
                    )}
                  </HStack>
                  <TextInput
                    width={80}
                    borderRadius="lg"
                    paddingHorizontal="ms"
                    paddingVertical="sm"
                    backgroundColor="background"
                    style={{
                      fontSize: 16,
                      textAlign: 'right',
                      color: colors.text,
                      fontFamily: resolveFontFamily(),
                    }}
                    placeholder={player.id === autoFilledPlayerId ? String(remainder) : '0'}
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="number-pad"
                    value={scores[player.id] ?? ''}
                    onChangeText={(value) =>
                      setScores((current) => ({ ...current, [player.id]: value }))
                    }
                  />
                </HStack>
              ))}

              <View height={1} backgroundColor="backgroundSelected" />

              <HStack alignItems="center" justifyContent="space-between">
                <Text variant="smallBold">Total</Text>
                <Text variant="smallBold" color={isTotalValid ? 'success' : 'warning'}>
                  {total} / {PAPAYOO_ROUND_TOTAL}
                </Text>
              </HStack>
            </Card>

            {autoFilledPlayerId && (
              <Text variant="small" color="textSecondary">
                Le score restant est rempli automatiquement pour le dernier joueur.
              </Text>
            )}
          </VStack>
        </ScrollView>

        <View
          backgroundColor="background"
          zIndex="1"
          paddingHorizontal="ms"
          paddingTop="xs"
          style={{ paddingBottom: insets.bottom + spacing.xs }}
        >
          <Button
            title={editedRound ? 'Enregistrer les modifications' : 'Enregistrer la manche'}
            disabled={!isSaveEnabled}
            onPress={save}
          />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
