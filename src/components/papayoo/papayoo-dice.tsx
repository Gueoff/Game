import { useEffect, useRef, useState } from 'react';
import { Pressable } from 'react-native';
import {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { AnimatedView, Text } from '@/components/ui';
import { PAPAYOO_SUITS, PapayooSuit, SUIT_META, rollPapayooSuit } from '@/domain/papayoo';

const ROLL_DURATION = 1600;
const FACE_TICK_MS = 90;

type Props = {
  size?: number;
  onResult?: (suit: PapayooSuit) => void;
  /** Face affichée hors lancer (ex. couleur choisie au sélecteur). */
  face?: PapayooSuit | null;
  /** Dé visible mais non lançable (édition d'une manche). */
  isRollDisabled?: boolean;
};

/**
 * Dé du Papayoo : désigne la couleur dont le 7 devient le Papayoo.
 * Touchez le dé pour le lancer — rotation + défilement des faces, puis
 * rebond sur le résultat.
 */
export function PapayooDice({ size = 140, onResult, face, isRollDisabled = false }: Props) {
  const [rollFace, setRollFace] = useState<PapayooSuit | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const timersRef = useRef<{ interval?: ReturnType<typeof setInterval>; timeout?: ReturnType<typeof setTimeout> }>({});

  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(
    () => () => {
      clearInterval(timersRef.current.interval);
      clearTimeout(timersRef.current.timeout);
    },
    [],
  );

  const roll = () => {
    if (isRolling) {
      return;
    }
    setIsRolling(true);
    const result = rollPapayooSuit();

    rotation.value = 0;
    rotation.value = withTiming(4 * 360, { duration: ROLL_DURATION, easing: Easing.out(Easing.cubic) });
    scale.value = withSequence(
      withTiming(1.2, { duration: ROLL_DURATION * 0.4, easing: Easing.out(Easing.quad) }),
      withTiming(1, { duration: ROLL_DURATION * 0.6, easing: Easing.in(Easing.quad) }),
    );

    let tick = 0;
    timersRef.current.interval = setInterval(() => {
      tick += 1;
      setRollFace(PAPAYOO_SUITS[tick % PAPAYOO_SUITS.length]);
    }, FACE_TICK_MS);

    timersRef.current.timeout = setTimeout(() => {
      clearInterval(timersRef.current.interval);
      setRollFace(result);
      setIsRolling(false);
      scale.value = withSequence(withSpring(1.12, { damping: 6 }), withSpring(1));
      onResult?.(result);
    }, ROLL_DURATION);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }, { scale: scale.value }],
  }));

  // Pendant le lancer, les faces défilent ; sinon la face contrôlée par le
  // parent (couleur sélectionnée) prime sur le dernier résultat du dé.
  const displayedFace = isRolling ? rollFace : (face ?? rollFace);
  const meta = displayedFace ? SUIT_META[displayedFace] : null;

  return (
      <Pressable onPress={roll} disabled={isRolling || isRollDisabled}>
        <AnimatedView
          alignItems="center"
          justifyContent="center"
          backgroundColor="dieFace"
          borderColor="dieBorder"
          shadowColor="shadow"
          shadowOpacity={0.25}
          shadowRadius={12}
          shadowOffset={{ width: 0, height: 6 }}
          elevation={8}
          style={[
            animatedStyle,
            { width: size, height: size, borderRadius: size * 0.22, borderWidth: 0.5 },
          ]}
        >
          <Text
            fontWeight="700"
            color={meta ? (meta.tint === 'red' ? 'suitRed' : 'suitDark') : 'diePlaceholder'}
            style={{ fontSize: size * 0.52, lineHeight: size * 0.62 }}
          >
            {meta ? meta.symbol : '?'}
          </Text>
        </AnimatedView>
      </Pressable>
  );
}
