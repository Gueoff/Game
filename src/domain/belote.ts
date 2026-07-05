/**
 * Domaine Belote : types, constantes et règles de score.
 *
 * Rappel des règles : 2 équipes de 2 joueurs. À chaque manche (donne), une
 * équipe « prend » en choisissant l'atout. Les cartes valent 152 points +
 * 10 de der, soit 162 points distribués par manche. L'équipe preneuse doit
 * faire au moins 82 points pour passer ; sinon elle est « dedans » et la
 * défense marque les 162 points. Une équipe qui fait tous les plis marque
 * 252 points (capot). La belote-rebelote (roi + dame d'atout) rapporte
 * 20 points imprenables. La première équipe à l'objectif (501 ou 1000
 * points) gagne.
 */

import { CardSuit } from './cards';
import { createId } from './create-id';

export const BELOTE_ROUND_TOTAL = 162;
/** Seuil pour passer : au moins la moitié des points (82). À 81-81 (litige), le preneur est compté dedans. */
export const BELOTE_CONTRACT_MIN = 82;
export const BELOTE_CAPOT_POINTS = 252;
export const BELOTE_BONUS = 20;
export const BELOTE_TARGET_SCORES = [501, 1000] as const;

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

/** L'une des équipes a-t-elle fait tous les plis ? */
export function isRoundCapot(round: BeloteRound): boolean {
  return round.takerPoints === 0 || round.takerPoints === BELOTE_ROUND_TOTAL;
}

/**
 * Points marqués par chaque équipe pour une manche :
 * - capot (tous les plis) : 252 points pour l'équipe qui les a faits ;
 * - preneur dedans (< 82) : 0 pour le preneur, 162 pour la défense ;
 * - sinon chaque équipe marque ses points bruts ;
 * - la belote-rebelote ajoute 20 points à son détenteur dans tous les cas.
 */
export function roundScores(game: BeloteGame, round: BeloteRound): Record<string, number> {
  const defenderTeamId = opponentTeamId(game, round.takerTeamId);
  const takerRaw = round.takerPoints;

  let taker: number;
  let defender: number;

  if (takerRaw === BELOTE_ROUND_TOTAL) {
    taker = BELOTE_CAPOT_POINTS;
    defender = 0;
  } else if (takerRaw === 0) {
    taker = 0;
    defender = BELOTE_CAPOT_POINTS;
  } else if (takerRaw < BELOTE_CONTRACT_MIN) {
    taker = 0;
    defender = BELOTE_ROUND_TOTAL;
  } else {
    taker = takerRaw;
    defender = BELOTE_ROUND_TOTAL - takerRaw;
  }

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
