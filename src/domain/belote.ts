/**
 * Domaine Belote : types, constantes et règles de score.
 *
 * Rappel des règles : 2 équipes de 2 joueurs. À chaque manche (donne), une
 * équipe « prend » en choisissant l'atout. Les cartes valent 152 points +
 * 10 de der, soit 162 points distribués par manche — et 162 points est donc
 * le maximum qu'une équipe peut marquer sur une manche. L'équipe preneuse
 * doit faire au moins 82 points pour passer ; sinon elle est « dedans » et la
 * défense marque les 162 points. Capot (tous les plis pour le preneur) = les
 * 162 points. La belote-rebelote (roi + dame d'atout) rapporte 20 points
 * imprenables. La première équipe à l'objectif (501 ou 1000 points) gagne.
 */

import { CardSuit } from './cards';
import { createId } from './create-id';

export const BELOTE_ROUND_TOTAL = 162;
/** Seuil pour passer : au moins la moitié des points (82). À 81-81 (litige), le preneur est compté dedans. */
export const BELOTE_CONTRACT_MIN = 82;
export const BELOTE_BONUS = 20;
export const BELOTE_TARGET_SCORES = [501, 1000] as const;
/** Points du dernier pli (« 10 de der »), en plus des 152 points de cartes. */
export const BELOTE_DER_POINTS = 10;

export interface BeloteCardValue {
  /** Nom de la carte. */
  name: string;
  /** Abréviation affichée dans la pastille. */
  short: string;
  points: number;
}

/** Cartes de l'enseigne d'atout, de la plus forte à la plus faible. */
export const BELOTE_TRUMP_VALUES: BeloteCardValue[] = [
  { name: 'Valet', short: 'V', points: 20 },
  { name: 'Neuf', short: '9', points: 14 },
  { name: 'As', short: 'A', points: 11 },
  { name: 'Dix', short: '10', points: 10 },
  { name: 'Roi', short: 'R', points: 4 },
  { name: 'Dame', short: 'D', points: 3 },
  { name: 'Huit', short: '8', points: 0 },
  { name: 'Sept', short: '7', points: 0 },
];

/** Cartes des trois autres enseignes, de la plus forte à la plus faible. */
export const BELOTE_PLAIN_VALUES: BeloteCardValue[] = [
  { name: 'As', short: 'A', points: 11 },
  { name: 'Dix', short: '10', points: 10 },
  { name: 'Roi', short: 'R', points: 4 },
  { name: 'Dame', short: 'D', points: 3 },
  { name: 'Valet', short: 'V', points: 2 },
  { name: 'Neuf', short: '9', points: 0 },
  { name: 'Huit', short: '8', points: 0 },
  { name: 'Sept', short: '7', points: 0 },
];

const sumPoints = (values: BeloteCardValue[]) =>
  values.reduce((total, value) => total + value.points, 0);

/** 62 points dans l'enseigne d'atout. */
export const BELOTE_TRUMP_SUIT_TOTAL = sumPoints(BELOTE_TRUMP_VALUES);
/** 30 points dans chacune des trois autres enseignes. */
export const BELOTE_PLAIN_SUIT_TOTAL = sumPoints(BELOTE_PLAIN_VALUES);
/** 62 + 3 × 30 = 152 points de cartes ; + 10 de der = 162 points par manche. */
export const BELOTE_CARDS_TOTAL = BELOTE_TRUMP_SUIT_TOTAL + 3 * BELOTE_PLAIN_SUIT_TOTAL;

export interface BeloteTeam {
  id: string;
  name: string;
}

export interface BeloteRound {
  id: string;
  /** Atout de la manche. */
  suit: CardSuit;
  /** Équipe qui a pris. */
  takerTeamId: string;
  /** Points bruts (cartes + dix de der) réalisés par l'équipe preneuse, de 0 à 162. */
  takerPoints: number;
  /** Équipe qui possède la belote-rebelote (+20 points, imprenables). */
  beloteTeamId?: string;
}

export interface BeloteGame {
  id: string;
  createdAt: string;
  teams: [BeloteTeam, BeloteTeam];
  rounds: BeloteRound[];
  /** Score à atteindre pour gagner la partie. */
  targetScore: number;
}

export function createBeloteGame(teamNames: [string, string], targetScore: number): BeloteGame {
  return {
    id: createId(),
    createdAt: new Date().toISOString(),
    teams: [
      { id: createId(), name: teamNames[0].trim() },
      { id: createId(), name: teamNames[1].trim() },
    ],
    rounds: [],
    targetScore,
  };
}

export function opponentTeamId(game: BeloteGame, teamId: string): string {
  return game.teams[0].id === teamId ? game.teams[1].id : game.teams[0].id;
}

/** Le preneur a-t-il chuté (moins de 82 points) ? */
export function isRoundLost(round: BeloteRound): boolean {
  return round.takerPoints < BELOTE_CONTRACT_MIN;
}

/** Le preneur a-t-il fait tous les plis (capot) ? */
export function isRoundCapot(round: BeloteRound): boolean {
  return round.takerPoints === BELOTE_ROUND_TOTAL;
}

/**
 * Points marqués par chaque équipe pour une manche :
 * - preneur dedans (< 82) : 0 pour le preneur, 162 pour la défense ;
 * - sinon chaque équipe marque ses points bruts (162 pour le preneur en cas
 *   de capot, puisqu'il a ramassé toutes les cartes) ;
 * - la belote-rebelote ajoute 20 points à son détenteur dans tous les cas.
 */
export function roundScores(game: BeloteGame, round: BeloteRound): Record<string, number> {
  const defenderTeamId = opponentTeamId(game, round.takerTeamId);
  const takerRaw = round.takerPoints;

  const isLost = takerRaw < BELOTE_CONTRACT_MIN;
  const taker = isLost ? 0 : takerRaw;
  const defender = isLost ? BELOTE_ROUND_TOTAL : BELOTE_ROUND_TOTAL - takerRaw;

  const scores: Record<string, number> = {
    [round.takerTeamId]: taker,
    [defenderTeamId]: defender,
  };
  if (round.beloteTeamId) {
    scores[round.beloteTeamId] = (scores[round.beloteTeamId] ?? 0) + BELOTE_BONUS;
  }
  return scores;
}

export function totalsByTeam(game: BeloteGame): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const team of game.teams) {
    totals[team.id] = 0;
  }
  for (const round of game.rounds) {
    const scores = roundScores(game, round);
    for (const [teamId, score] of Object.entries(scores)) {
      totals[teamId] = (totals[teamId] ?? 0) + score;
    }
  }
  return totals;
}

/** Équipe en tête (la plus haute au score), ou null en cas d'égalité. */
export function leadingTeam(game: BeloteGame): BeloteTeam | null {
  const totals = totalsByTeam(game);
  const [teamA, teamB] = game.teams;
  if (totals[teamA.id] === totals[teamB.id]) {
    return null;
  }
  return totals[teamA.id] > totals[teamB.id] ? teamA : teamB;
}

/**
 * Équipe gagnante : la première à atteindre l'objectif. Si les deux
 * l'atteignent dans la même manche, la plus haute gagne ; en cas d'égalité
 * parfaite la partie continue (null).
 */
export function winningTeam(game: BeloteGame): BeloteTeam | null {
  const totals = totalsByTeam(game);
  const reached = game.teams.some((team) => totals[team.id] >= game.targetScore);
  return reached ? leadingTeam(game) : null;
}
