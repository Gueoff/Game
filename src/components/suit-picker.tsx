import { HStack, Pressable, Text } from '@/components/ui';
import { CARD_SUITS, CardSuit, SUIT_META } from '@/domain/cards';

type Props = {
  value: CardSuit | null;
  onChange: (suit: CardSuit) => void;
};

/** Sélection manuelle d'une enseigne (couleur du Papayoo, atout de la Belote…). */
export function SuitPicker({ value, onChange }: Props) {
  return (
    <HStack gap="xs" justifyContent="center">
      {CARD_SUITS.map((suit) => {
        const meta = SUIT_META[suit];
        const isSelected = value === suit;
        return (
          <Pressable
            key={suit}
            onPress={() => onChange(suit)}
            width={52}
            height={52}
            borderRadius="full"
            overflow="hidden"
            alignItems="center"
            justifyContent="center"
            borderWidth={2}
            backgroundColor={isSelected ? 'backgroundSelected' : 'backgroundElement'}
            borderColor={isSelected ? 'accent' : 'transparent'}
          >
            {/* lineHeight explicite : la variante par défaut (24) est plus petite que le
                glyphe et iOS rogne le texte à la hauteur de ligne. */}
            <Text
              fontSize={26}
              lineHeight={32}
              fontWeight="700"
              color={meta.tint === 'red' ? 'suitRed' : 'suitDark'}
            >
              {meta.symbol}
            </Text>
          </Pressable>
        );
      })}
    </HStack>
  );
}
