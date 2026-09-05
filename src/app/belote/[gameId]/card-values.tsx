import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/card';
import { PlayingCard } from '@/components/playing-card';
import { SheetHeader } from '@/components/screen-header';
import { HStack, ScrollView, Text, View, VStack } from '@/components/ui';
import {
  BELOTE_BONUS,
  BELOTE_CAPOT_DEFAULT,
  BELOTE_CARDS_TOTAL,
  BELOTE_CONTRACT_MIN,
  BELOTE_DER_POINTS,
  BELOTE_PLAIN_SUIT_TOTAL,
  BELOTE_PLAIN_VALUES,
  BELOTE_ROUND_TOTAL,
  BELOTE_TRUMP_SUIT_TOTAL,
  BELOTE_TRUMP_VALUES,
  BeloteCardValue,
  capotScore,
} from '@/domain/belote';
import { useBeloteStore } from '@/stores/belote.store';
import { useTheme } from '@/theme';

/** La même enseigne dans les deux tableaux : seule sa qualité d'atout change la valeur. */
const DISPLAY_SUIT = 'heart';

/** Les 8 cartes d'une enseigne, en 2 rangées de 4. */
const COLUMNS = 4;
/** Assez petite pour tenir dans une colonne d'iPhone SE (~63 px). */
const CARD_WIDTH = 60;
/** Au-delà (tablette, web), le tapis reste centré plutôt que de s'étirer. */
const MAX_BOARD_WIDTH = 420;

const pointsLabel = (points: number) => `${points} point${points > 1 ? 's' : ''}`;

type BoardProps = {
  readonly title: string;
  readonly subtitle: string;
  readonly values: BeloteCardValue[];
};

/** Un tapis vert : les 8 cartes de l'enseigne, de la plus forte à la plus faible. */
const ValuesBoard = ({ title, subtitle, values }: BoardProps) => (
  <VStack
    backgroundColor="felt"
    borderRadius="lg"
    padding="sm"
    gap="sm"
    alignSelf="center"
    width="100%"
    maxWidth={MAX_BOARD_WIDTH}
  >
    <VStack alignItems="center">
      <Text variant="heading" color="feltForeground">
        {title}
      </Text>
      <Text variant="small" color="feltMuted" textAlign="center">
        {subtitle}
      </Text>
    </VStack>

    {/* Rangées en flex plutôt qu'un `flexWrap` : un conteneur qui passe à la
        ligne se dimensionne sur son contenu (et déborde), alors que des
        colonnes `flex={1}` prennent toujours exactement la largeur dispo. */}
    {[values.slice(0, COLUMNS), values.slice(COLUMNS)].map((row, index) => (
      <HStack key={index} gap="xxs">
        {row.map((value) => (
          <VStack key={value.short} flex={1} alignItems="center" gap="xxs">
            <PlayingCard rank={value.short} suit={DISPLAY_SUIT} width={CARD_WIDTH} />
            <Text
              variant="small"
              color={value.points > 0 ? 'feltForeground' : 'feltMuted'}
              numberOfLines={1}
            >
              {pointsLabel(value.points)}
            </Text>
          </VStack>
        ))}
      </HStack>
    ))}
  </VStack>
);

const RECAP_ROWS = [
  { label: "Enseigne d'atout", points: BELOTE_TRUMP_SUIT_TOTAL },
  {
    label: `Hors atout (3 × ${BELOTE_PLAIN_SUIT_TOTAL})`,
    points: 3 * BELOTE_PLAIN_SUIT_TOTAL,
  },
  { label: 'Dix de der (dernier pli)', points: BELOTE_DER_POINTS },
] as const;

export default function BeloteCardValuesScreen() {
  const { spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  const game = useBeloteStore((state) => state.itemById(gameId));
  const capot = game ? capotScore(game) : BELOTE_CAPOT_DEFAULT;

  return (
    <>
      <SheetHeader title="Valeur des cartes" />
      <ScrollView
        flex={1}
        contentContainerStyle={{
          padding: spacing.ms,
          paddingBottom: insets.bottom + spacing.md,
          gap: spacing.ms,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ValuesBoard
          title="Atouts"
          subtitle={`${BELOTE_TRUMP_SUIT_TOTAL} points dans l'enseigne annoncée`}
          values={BELOTE_TRUMP_VALUES}
        />

        <ValuesBoard
          title="Non atouts"
          subtitle={`${BELOTE_PLAIN_SUIT_TOTAL} points dans chacune des 3 autres`}
          values={BELOTE_PLAIN_VALUES}
        />

        <VStack gap="xs">
          <Text variant="heading">Total d&apos;une manche</Text>
          <Card gap="sm">
            {RECAP_ROWS.map((row) => (
              <HStack key={row.label} alignItems="center" gap="sm">
                <Text flex={1} color="textSecondary" numberOfLines={1}>
                  {row.label}
                </Text>
                <Text variant="smallBold">{pointsLabel(row.points)}</Text>
              </HStack>
            ))}

            <View height={1} backgroundColor="backgroundSelected" />

            <HStack alignItems="center" justifyContent="space-between">
              <Text variant="smallBold">
                {BELOTE_CARDS_TOTAL} de cartes + {BELOTE_DER_POINTS} de der
              </Text>
              <Text variant="smallBold" color="accent">
                {pointsLabel(BELOTE_ROUND_TOTAL)}
              </Text>
            </HStack>
          </Card>
          <Text variant="small" color="textSecondary">
            Belote-rebelote (roi + dame d&apos;atout) : +{BELOTE_BONUS} points imprenables, en plus
            des {BELOTE_ROUND_TOTAL}. Le preneur doit réaliser au moins {BELOTE_CONTRACT_MIN} points
            pour passer son contrat. Capot (les 8 plis pour une équipe) : {capot} points
            au lieu des points de cartes.
          </Text>
        </VStack>
      </ScrollView>
    </>
  );
}
