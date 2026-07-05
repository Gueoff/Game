import { IconDefinition } from '@fortawesome/fontawesome-svg-core';

import { icons } from '@/constants/icons';
import { Theme } from '@/theme';

export interface GameDefinition {
  id: string;
  title: string;
  subtitle: string;
  icon: IconDefinition;
  iconColor: keyof Theme['colors'];
  /** Route du module de jeu, ou null si pas encore disponible. */
  route: '/papayoo' | '/belote' | null;
}

export const GAMES: GameDefinition[] = [
  {
    id: 'papayoo',
    title: 'Papayoo',
    subtitle: '3 à 8 joueurs · le moins de points gagne',
    icon: icons.papayoo,
    iconColor: 'suitRed',
    route: '/papayoo',
  },
  {
    id: 'belote',
    title: 'Belote',
    subtitle: '2 équipes · premier à 501 ou 1000 points',
    icon: icons.belote,
    iconColor: 'accent',
    route: '/belote',
  },
  {
    id: 'tarot',
    title: 'Tarot',
    subtitle: 'Bientôt disponible',
    icon: icons.tarot,
    iconColor: 'warning',
    route: null,
  },
];
