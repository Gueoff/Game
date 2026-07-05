import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { SheetHeader } from '@/components/screen-header';
import { SuitPicker } from '@/components/suit-picker';
import {
  HStack,
  KeyboardAvoidingView,
  Pressable,
  Screen,
  ScrollView,
  Text,
  TextInput,
  View,
  VStack,
} from '@/components/ui';
import {
  BELOTE_ROUND_TOTAL,
  BeloteRound,
  isRoundCapot,
  isRoundLost,
  opponentTeamId,
  roundScores,
} from '@/domain/belote';
import { CardSuit, SUIT_META } from '@/domain/cards';
import { createId } from '@/domain/create-id';
import { useBeloteStore } from '@/stores/belote.store';
import { resolveFontFamily, useTheme } from '@/theme';

/** Symboles décoratifs de la carte de l'atout, en filigrane. */
const SUIT_DECOR = [
  { symbol: '♠', top: -14, left: -8, size: 72, rotate: '-16deg' },
  { symbol: '♣', bottom: -18, right: -6, size: 84, rotate: '12deg' },
] as const;

export default function BeloteRoundScreen() {
  const router = useRouter();
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { gameId, roundId } = useLocalSearchParams<{ gameId: string; roundId?: string }>();
  const game = useBeloteStore((state) => state.itemById(gameId));
  const addOne = useBeloteStore((state) => state.addOne);

  const editedRound = game?.rounds.find((round) => round.id === roundId);

  const [takerTeamId, setTakerTeamId] = useState<string | null>(
    editedRound?.takerTeamId ?? null,
  );
  const [suit, setSuit] = useState<CardSuit | null>(editedRound?.suit ?? null);
  const [pointsText, setPointsText] = useState(
    editedRound ? String(editedRound.takerPoints) : '',
  );
  const [beloteTeamId, setBeloteTeamId] = useState<string | null>(
    editedRound?.beloteTeamId ?? null,
  );

  if (!game) {
    return null;
  }

  const [teamA, teamB] = game.teams;
  const takerTeam = game.teams.find((team) => team.id === takerTeamId) ?? null;
  const defenderTeam = takerTeamId
    ? (game.teams.find((team) => team.id === opponentTeamId(game, takerTeamId)) ?? null)
    : null;
  const takerPoints = parseInt(pointsText, 10);
  const isPointsFilled = pointsText.trim() !== '' && !Number.isNaN(takerPoints);
  const isPointsValid = isPointsFilled && takerPoints >= 0 && takerPoints <= BELOTE_ROUND_TOTAL;
  const isSaveEnabled = takerTeamId !== null && suit !== null && isPointsValid;

  const suitMeta = suit ? SUIT_META[suit] : null;

  const previewRound: BeloteRound | null = isSaveEnabled
    ? {
        id: editedRound?.id ?? 'preview',
        suit: suit!,
        takerTeamId: takerTeamId!,
        takerPoints,
        beloteTeamId: beloteTeamId ?? undefined,
      }
    : null;
  const preview = previewRound ? roundScores(game, previewRound) : null;

  const previewStatus = previewRound
    ? isRoundCapot(previewRound)
      ? 'Capot !'
      : isRoundLost(previewRound)
        ? 'Dedans !'
        : 'Contrat passé'
    : null;

  const save = () => {
    if (!isSaveEnabled || !suit || !takerTeamId) {
      return;
    }
    const round: BeloteRound = {
      id: editedRound?.id ?? createId(),
      suit,
      takerTeamId,
      takerPoints,
      beloteTeamId: beloteTeamId ?? undefined,
    };

    const rounds = editedRound
      ? game.rounds.map((r) => (r.id === editedRound.id ? round : r))
      : [...game.rounds, round];

    addOne({ ...game, rounds });
    router.back();
  };

  const teamChip = (
    teamId: string,
    name: string,
    selected: boolean,
    onPress: () => void,
  ) => (
    <Pressable
      key={teamId}
      flex={1}
      alignItems="center"
      paddingVertical="sm"
      borderRadius="full"
      overflow="hidden"
      borderWidth={2}
      backgroundColor={selected ? 'backgroundSelected' : 'background'}
      borderColor={selected ? 'accent' : 'transparent'}
      onPress={onPress}
    >
      <Text variant="button" color={selected ? 'accent' : 'textSecondary'} numberOfLines={1}>
        {name}
      </Text>
    </Pressable>
  );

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
          <Card gap="ms" paddingVertical="md" overflow="hidden">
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

            <Text variant="smallBold" color="textSecondary">
              Qui a pris ?
            </Text>
            <HStack gap="xs">
              {game.teams.map((team) =>
                teamChip(team.id, team.name, takerTeamId === team.id, () =>
                  setTakerTeamId(team.id),
                ),
              )}
            </HStack>

            <Text variant="smallBold" color="textSecondary">
              Atout
            </Text>
            <SuitPicker value={suit} onChange={setSuit} />
            {suitMeta && (
              <Text
                variant="smallBold"
                textAlign="center"
                color={suitMeta.tint === 'red' ? 'suitRed' : 'text'}
              >
                Atout {suitMeta.symbol} {suitMeta.label}
              </Text>
            )}
          </Card>

          <VStack gap="xs">
            <Text variant="heading">Points de la manche</Text>
            <Card gap="sm">
              <HStack alignItems="center" gap="sm">
                <Text flex={1} fontWeight="600" numberOfLines={1}>
                  {takerTeam?.name ?? 'Preneur'}
                </Text>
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
                  placeholder="0"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="number-pad"
                  value={pointsText}
                  onChangeText={setPointsText}
                />
              </HStack>
              <HStack alignItems="center" gap="sm">
                <Text flex={1} color="textSecondary" numberOfLines={1}>
                  {defenderTeam?.name ?? 'Défense'}
                </Text>
                <Text variant="smallBold" color="textSecondary">
                  {isPointsValid ? BELOTE_ROUND_TOTAL - takerPoints : '–'}
                </Text>
              </HStack>

              <View height={1} backgroundColor="backgroundSelected" />

              <HStack gap="xs">
                <Button
                  flex={1}
                  title="Capot"
                  variant="secondary"
                  onPress={() => setPointsText(String(BELOTE_ROUND_TOTAL))}
                />
                <Button flex={1} title="Dedans" variant="secondary" onPress={() => setPointsText('0')} />
              </HStack>
            </Card>
            <Text variant="small" color="textSecondary">
              Points des cartes + 10 de der ({BELOTE_ROUND_TOTAL} au total). Le preneur doit en
              faire au moins 82.
            </Text>
          </VStack>

          <VStack gap="xs">
            <Text variant="heading">Belote-rebelote</Text>
            <HStack gap="xs">
              {teamChip('none', 'Personne', beloteTeamId === null, () => setBeloteTeamId(null))}
              {game.teams.map((team) =>
                teamChip(team.id, team.name, beloteTeamId === team.id, () =>
                  setBeloteTeamId(team.id),
                ),
              )}
            </HStack>
          </VStack>

          {preview && previewStatus && (
            <Card gap="xxs" alignItems="center" paddingVertical="sm">
              <Text
                variant="smallBold"
                color={previewStatus === 'Dedans !' ? 'warning' : 'success'}
              >
                {previewStatus}
              </Text>
              <Text variant="small" color="textSecondary">
                {teamA.name} +{preview[teamA.id] ?? 0} · {teamB.name} +{preview[teamB.id] ?? 0}
              </Text>
            </Card>
          )}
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
