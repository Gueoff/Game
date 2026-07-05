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
import { RankedPlayer } from '@/domain/papayoo';

/** Hauteurs des marches : vainqueur, deuxième, troisième. */
const STEP_HEIGHTS = [112, 82, 58] as const;
/** Hauteur unique tant qu'aucune manche n'est jouée (tout le monde est à égalité). */
const FLAT_HEIGHT = 48;

const MEDALS = [
  { tint: '#E8A612', soft: 'rgba(232,166,18,0.16)' }, // or
  { tint: '#8E9AAF', soft: 'rgba(142,154,175,0.16)' }, // argent
  { tint: '#C97E4E', soft: 'rgba(201,126,78,0.16)' }, // bronze
] as const;

type ColumnProps = {
  readonly entry: RankedPlayer;
  /** Position sur le podium : 0 = vainqueur, 1 = deuxième, 2 = troisième. */
  readonly place: 0 | 1 | 2;
  readonly isGameStarted: boolean;
  readonly isDealer: boolean;
};

const PodiumColumn = ({ entry, place, isGameStarted, isDealer }: ColumnProps) => {
  const medal = MEDALS[place];
  const targetHeight = isGameStarted ? STEP_HEIGHTS[place] : FLAT_HEIGHT;
  const stepHeight = useSharedValue(0);

  useEffect(() => {
    stepHeight.value = withDelay(
      150 + place * 130,
      withSpring(targetHeight, { damping: 16, stiffness: 140 }),
    );
  }, [place, stepHeight, targetHeight]);

  const stepStyle = useAnimatedStyle(() => ({ height: stepHeight.value }));

  return (
    <VStack flex={1} alignItems="center" gap="xxs">
      {place === 0 && isGameStarted && (
        <Animated.View entering={ZoomIn.delay(650).springify()}>
          <Icon icon={icons.crown} color="warning" size={20} />
        </Animated.View>
      )}
      <Animated.View entering={FadeInDown.delay(place * 130).springify()}>
        <VStack alignItems="center" gap="xxs">
          <View
            width={52}
            height={52}
            borderRadius="full"
            alignItems="center"
            justifyContent="center"
            style={{ backgroundColor: medal.soft, borderWidth: 2, borderColor: medal.tint }}
          >
            <Text variant="heading">{entry.player.name.charAt(0).toUpperCase()}</Text>
          </View>
          <HStack alignItems="center" gap="xxs">
            <Text variant="smallBold" numberOfLines={1}>
              {entry.player.name}
            </Text>
            {isDealer && <Icon icon={icons.dealer} color="textSecondary" size={12} />}
          </HStack>
          <Text variant="small" color="textSecondary">
            {entry.total} pts
          </Text>
        </VStack>
      </Animated.View>
      <Animated.View
        style={[
          stepStyle,
          {
            width: '100%',
            alignItems: 'center',
            overflow: 'hidden',
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            backgroundColor: medal.soft,
          },
        ]}
      >
        <Text variant="heading" marginTop="xxs" style={{ color: medal.tint }}>
          {entry.rank}
        </Text>
      </Animated.View>
    </VStack>
  );
};

type Props = {
  readonly ranking: RankedPlayer[];
  readonly isGameStarted: boolean;
  /** Joueur qui distribue la prochaine manche (icône à côté de son nom). */
  readonly dealerId?: string;
};

/** Podium animé des trois premiers joueurs (deuxième, vainqueur, troisième). */
export function Podium({ ranking, isGameStarted, dealerId }: Props) {
  const [first, second, third] = ranking;

  return (
    <HStack alignItems="flex-end" gap="xs" paddingHorizontal="lg">
      {second && (
        <PodiumColumn
          entry={second}
          place={1}
          isGameStarted={isGameStarted}
          isDealer={second.player.id === dealerId}
        />
      )}
      {first && (
        <PodiumColumn
          entry={first}
          place={0}
          isGameStarted={isGameStarted}
          isDealer={first.player.id === dealerId}
        />
      )}
      {third && (
        <PodiumColumn
          entry={third}
          place={2}
          isGameStarted={isGameStarted}
          isDealer={third.player.id === dealerId}
        />
      )}
    </HStack>
  );
}
