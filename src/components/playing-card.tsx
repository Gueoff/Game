import { Text, View } from '@/components/ui';
import { CardSuit, SUIT_META } from '@/domain/cards';

type Props = {
  /** Abréviation de la carte affichée dans les coins (V, 9, A, 10, R, D…). */
  readonly rank: string;
  readonly suit: CardSuit;
  /** Largeur de la carte ; la hauteur suit le ratio d'une vraie carte. */
  readonly width?: number;
};

const CARD_RATIO = 1.45;

/**
 * Visuel d'une carte à jouer : coin haut-gauche + coin bas-droit (retourné,
 * comme une vraie carte) et grande enseigne au centre. Blanche dans les deux
 * thèmes, elle est faite pour être posée sur le tapis vert (`felt`).
 */
export function PlayingCard({ rank, suit, width = 56 }: Props) {
  const meta = SUIT_META[suit];
  const color = meta.tint === 'red' ? 'suitRed' : 'suitDark';

  const height = Math.round(width * CARD_RATIO);
  const rankSize = Math.round(width * 0.29);
  const cornerSuitSize = Math.round(width * 0.2);
  const centerSize = Math.round(width * 0.4);

  // lineHeight explicite partout : iOS rogne les glyphes d'enseigne à la
  // hauteur de ligne par défaut (cf. SuitPicker).
  const corner = (isUpsideDown: boolean) => (
    <View
      position="absolute"
      alignItems="center"
      top={isUpsideDown ? undefined : 3}
      left={isUpsideDown ? undefined : 4}
      bottom={isUpsideDown ? 3 : undefined}
      right={isUpsideDown ? 4 : undefined}
      style={isUpsideDown ? { transform: [{ rotate: '180deg' }] } : undefined}
    >
      <Text
        fontWeight="800"
        color={color}
        style={{ fontSize: rankSize, lineHeight: rankSize + 2 }}
      >
        {rank}
      </Text>
      <Text
        color={color}
        style={{ fontSize: cornerSuitSize, lineHeight: cornerSuitSize + 3 }}
      >
        {meta.symbol}
      </Text>
    </View>
  );

  return (
    <View
      width={width}
      height={height}
      borderRadius="md"
      borderWidth={1}
      backgroundColor="cardFace"
      borderColor="cardBorder"
      alignItems="center"
      justifyContent="center"
      overflow="hidden"
    >
      <Text color={color} style={{ fontSize: centerSize, lineHeight: centerSize + 4 }}>
        {meta.symbol}
      </Text>
      {corner(false)}
      {corner(true)}
    </View>
  );
}
