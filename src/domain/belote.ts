/**
 * Domaine Belote : types, constantes et règles de score.
 *
 * Rappel des règles : 2 équipes de 2 joueurs. À chaque manche (donne), une
 * équipe « prend » en choisissant l'atout. Les cartes valent 152 points +
 * 10 de der, soit 162 points distribués par manche. L'équipe preneuse
 * doit faire au moins 82 points pour passer ; sinon elle est « dedans » et la
 * défense marque les 162 points. Un capot (une équipe remporte les 8 plis)
 * rapporte un forfait à la place des points de cartes : 250 points, ou 252
 * selon les variantes. La belote-rebelote (roi + dame d'atout) rapporte 20
 * points imprenables. La première équipe à l'objectif (501 ou 1000) gagne.
 */

import { CardSuit } from './cards';
import { createId } from './create-id';

export const BELOTE_ROUND_TOTAL = 162;
/** Seuil pour passer : au moins la moitié des points (82). À 81-81 (litige), le preneur est compté dedans. */
export const BELOTE_CONTRACT_MIN = 82;
export const BELOTE_BONUS = 20;
export const BELOTE_TARGET_SCORES = [501, 1000] as const;
/** Forfait d'un capot (les 8 plis) : 250 points, ou 252 selon les variantes. */
export const BELOTE_CAPOT_SCORES = [250, 252] as const;
export const BELOTE_CAPOT_DEFAULT = BELOTE_CAPOT_SCORES[0];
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
  /**
   * Équipe qui a fait capot (les 8 plis) ; `null` quand il n'y a pas de capot.
   * Le capot ne se déduit pas des seuls points : la défense peut remporter un
   * pli sans point (7, 8, 9 hors atout), le preneur peut donc atteindre 162
   * sans capot. Absent (undefined) sur les manches d'avant ce champ.
   */
  capotTeamId?: string | null;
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
  /** Forfait d'un capot. Absent sur les parties créées avant ce réglage. */
  capotScore?: number;
}

export function createBeloteGame(
  teamNames: [string, string],
  targetScore: number,
  capotScore: number = BELOTE_CAPOT_DEFAULT,
): BeloteGame {
  return {
    id: createId(),
    createdAt: new Date().toISOString(),
    teams: [
      { id: createId(), name: teamNames[0].trim() },
      { id: createId(), name: teamNames[1].trim() },
    ],
    rounds: [],
    targetScore,
    capotScore,
  };
}

export function opponentTeamId(game: BeloteGame, teamId: string): string {
  return game.teams[0].id === teamId ? game.teams[1].id : game.teams[0].id;
}

/** Le preneur a-t-il chuté (moins de 82 points) ? */
export function isRoundLost(round: BeloteRound): boolean {
  return round.takerPoints < BELOTE_CONTRACT_MIN;
}

/** Forfait du capot pour cette partie (250 par défaut sur les parties d'avant le réglage). */
export function capotScore(game: BeloteGame): number {
  return game.capotScore ?? BELOTE_CAPOT_DEFAULT;
}

/**
 * Équipe ayant fait capot sur cette manche, ou undefined.
 *
 * Les manches enregistrées avant l'ajout du capot n'ont pas de `capotTeamId`
 * du tout : un preneur à 162 points y était compté comme capot, on le rattrape
 * ici. Depuis, l'absence de capot est enregistrée explicitement (`null`).
 */
export function roundCapotTeamId(round: BeloteRound): string | undefined {
  if (round.capotTeamId !== undefined) {
    return round.capotTeamId ?? undefined;
  }
  return round.takerPoints === BELOTE_ROUND_TOTAL ? round.takerTeamId : undefined;
}

/** Une équipe a-t-elle fait tous les plis (capot) ? */
export function isRoundCapot(round: BeloteRound): boolean {
  return roundCapotTeamId(round) !== undefined;
}

/** Le capot, s'il y en a un, a-t-il été fait par la défense ? */
export function isRoundCapotByDefense(round: BeloteRound): boolean {
  const capotTeamId = roundCapotTeamId(round);
  return capotTeamId !== undefined && capotTeamId !== round.takerTeamId;
}

/**
 * Points marqués par chaque équipe pour une manche :
 * - capot (les 8 plis) : le forfait de la partie (250 ou 252) pour l'équipe
 *   qui a tout ramassé, 0 pour l'autre — que ce soit le preneur ou la défense ;
 * - preneur dedans (< 82) : 0 pour le preneur, 162 pour la défense ;
 * - sinon chaque équipe marque ses points bruts ;
 * - la belote-rebelote ajoute 20 points à son détenteur dans tous les cas.
 */
export function roundScores(game: BeloteGame, round: BeloteRound): Record<string, number> {
  const defenderTeamId = opponentTeamId(game, round.takerTeamId);
  const takerRaw = round.takerPoints;
  const capotTeamId = roundCapotTeamId(round);
  const isLost = isRoundLost(round);

  const scores: Record<string, number> = capotTeamId
    ? {
        [capotTeamId]: capotScore(game),
        [opponentTeamId(game, capotTeamId)]: 0,
      }
    : {
        [round.takerTeamId]: isLost ? 0 : takerRaw,
        [defenderTeamId]: isLost ? BELOTE_ROUND_TOTAL : BELOTE_ROUND_TOTAL - takerRaw,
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
