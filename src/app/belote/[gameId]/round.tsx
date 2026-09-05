import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { SheetHeader } from '@/components/screen-header';
import { SuitPicker } from '@/components/suit-picker';
import { HStack, Pressable, ScrollView, Text, TextInput, View, VStack } from '@/components/ui';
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

/** Points saisis, ou null si le champ est vide / hors des 0-162 points d'une manche. */
const parsePoints = (text: string): number | null => {
  const value = parseInt(text, 10);
  if (text.trim() === '' || Number.isNaN(value) || value < 0 || value > BELOTE_ROUND_TOTAL) {
    return null;
  }
  return value;
};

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
  // Les deux champs de points sont liés (162 au total) : on garde les deux
  // textes pour que la saisie reste éditable des deux côtés.
  const [pointsText, setPointsText] = useState(() =>
    editedRound
      ? {
          taker: String(editedRound.takerPoints),
          defender: String(BELOTE_ROUND_TOTAL - editedRound.takerPoints),
        }
      : { taker: '', defender: '' },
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
  const takerPoints = parsePoints(pointsText.taker);

  const editTakerPoints = (text: string) => {
    const points = parsePoints(text);
    setPointsText({
      taker: text,
      defender: points === null ? '' : String(BELOTE_ROUND_TOTAL - points),
    });
  };

  const editDefenderPoints = (text: string) => {
    const points = parsePoints(text);
    setPointsText({
      taker: points === null ? '' : String(BELOTE_ROUND_TOTAL - points),
      defender: text,
    });
  };

  const suitMeta = suit ? SUIT_META[suit] : null;

  const previewRound: BeloteRound | null =
    takerTeamId !== null && suit !== null && takerPoints !== null
      ? {
          id: editedRound?.id ?? 'preview',
          suit,
          takerTeamId,
          takerPoints,
          beloteTeamId: beloteTeamId ?? undefined,
        }
      : null;
  const isSaveEnabled = previewRound !== null;
  const preview = previewRound ? roundScores(game, previewRound) : null;

  const previewStatus = previewRound
    ? isRoundLost(previewRound)
      ? 'Dedans !'
      : isRoundCapot(previewRound)
        ? 'Capot !'
        : 'Contrat passé'
    : null;

  const save = () => {
    if (!previewRound) {
      return;
    }
    const round: BeloteRound = { ...previewRound, id: editedRound?.id ?? createId() };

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

  const pointsInput = (value: string, onChangeText: (text: string) => void) => (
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
      value={value}
      onChangeText={onChangeText}
      selectTextOnFocus
    />
  );

  return (
    // Enfants directs du formSheet : le header puis le ScrollView, sans vue
    // intermédiaire — c'est ce que react-native-screens attend pour donner au
    // ScrollView la hauteur réelle du sheet (sinon le scroll s'arrête avant la
    // fin du contenu). Le bouton d'enregistrement vit donc dans le scroll.
    <>
      <SheetHeader title={editedRound ? 'Modifier la manche' : 'Nouvelle manche'} />
      <ScrollView
        flex={1}
        contentContainerStyle={{
          padding: spacing.ms,
          paddingBottom: insets.bottom + spacing.md,
          gap: spacing.ms,
        }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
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
              {pointsInput(pointsText.taker, editTakerPoints)}
            </HStack>
            <HStack alignItems="center" gap="sm">
              <Text flex={1} fontWeight="600" numberOfLines={1}>
                {defenderTeam?.name ?? 'Défense'}
              </Text>
              {pointsInput(pointsText.defender, editDefenderPoints)}
            </HStack>

            <View height={1} backgroundColor="backgroundSelected" />

            <HStack gap="xs">
              <Button
                flex={1}
                title="Capot"
                variant="secondary"
                onPress={() => editTakerPoints(String(BELOTE_ROUND_TOTAL))}
              />
              <Button
                flex={1}
                title="Dedans"
                variant="secondary"
                onPress={() => editTakerPoints('0')}
              />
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

        <Button
          title={editedRound ? 'Enregistrer les modifications' : 'Enregistrer la manche'}
          disabled={!isSaveEnabled}
          onPress={save}
        />
      </ScrollView>
    </>
  );
}
