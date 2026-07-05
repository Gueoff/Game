/** Enseignes d'un jeu de cartes classique, partagées entre les jeux (Papayoo, Belote…). */

export const CARD_SUITS = ['spade', 'heart', 'diamond', 'club'] as const;
export type CardSuit = (typeof CARD_SUITS)[number];

export const SUIT_META: Record<CardSuit, { symbol: string; label: string; tint: 'dark' | 'red' }> = {
  spade: { symbol: '♠', label: 'Pique', tint: 'dark' },
  heart: { symbol: '♥', label: 'Cœur', tint: 'red' },
  diamond: { symbol: '♦', label: 'Carreau', tint: 'red' },
  club: { symbol: '♣', label: 'Trèfle', tint: 'dark' },
};
