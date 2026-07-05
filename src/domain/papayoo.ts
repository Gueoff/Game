/**
 * Domaine Papayoo : types, constantes et règles de score.
 *
 * Rappel des règles : à chaque manche (donne), le dé désigne la couleur dont
 * le 7 devient le Papayoo (40 points). Les Payoos valent leur valeur (1 à 20,
 * soit 210 points). Le total distribué par manche est donc toujours 250.
 * Le joueur avec le moins de points gagne.
 */

import { CARD_SUITS, CardSuit } from './cards';
import { createId } from './create-id';

export { CARD_SUITS as PAPAYOO_SUITS, SUIT_META } from './cards';
export { createId } from './create-id';
export type PapayooSuit = CardSuit;

export const PAPAYOO_ROUND_TOTAL = 250;
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 8;

export interface PapayooPlayer {
  id: string;
  name: string;
}

export interface PapayooRound {
  id: string;
  /** Couleur désignée par le dé pour cette manche. */
  suit: PapayooSuit;
  /** Points par joueur (id joueur → points). */
  scores: Record<string, number>;
}

export interface PapayooGame {
  id: string;
  createdAt: string;
  players: PapayooPlayer[];
  rounds: PapayooRound[];
  /** Joueur qui distribue la première manche (premier joueur si absent). */
  firstDealerId?: string;
}

export function rollPapayooSuit(): PapayooSuit {
  return CARD_SUITS[Math.floor(Math.random() * CARD_SUITS.length)];
}

export function createPapayooGame(playerNames: string[], firstDealerIndex = 0): PapayooGame {
  const players = playerNames.map((name) => ({ id: createId(), name: name.trim() }));
  return {
    id: createId(),
    createdAt: new Date().toISOString(),
    players,
    rounds: [],
    firstDealerId: (players[firstDealerIndex] ?? players[0])?.id,
  };
}

/**
 * Distributeur d'une manche : rotation dans l'ordre de saisie des joueurs
 * (sens des aiguilles d'une montre), en commençant par `firstDealerId`
 * (premier joueur pour les parties créées avant ce champ).
 * `roundIndex` = index de la manche (0 pour la première) ; passer
 * `game.rounds.length` pour connaître le distributeur de la prochaine manche.
 */
export function dealerForRound(game: PapayooGame, roundIndex: number): PapayooPlayer {
  const firstIndex = Math.max(
    0,
    game.players.findIndex((player) => player.id === game.firstDealerId),
  );
  return game.players[(firstIndex + roundIndex) % game.players.length];
}

export function totalsByPlayer(game: PapayooGame): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const player of game.players) {
    totals[player.id] = 0;
  }
  for (const round of game.rounds) {
    for (const [playerId, score] of Object.entries(round.scores)) {
      totals[playerId] = (totals[playerId] ?? 0) + score;
    }
  }
  return totals;
}

export interface RankedPlayer {
  player: PapayooPlayer;
  total: number;
  rank: number;
}

/** Classement croissant : le moins de points gagne. Les égalités partagent le rang. */
export function rankedPlayers(game: PapayooGame): RankedPlayer[] {
  const totals = totalsByPlayer(game);
  const sorted = [...game.players].sort((a, b) => totals[a.id] - totals[b.id]);

  return sorted.map((player) => {
    const total = totals[player.id];
    const rank = sorted.findIndex((p) => totals[p.id] === total) + 1;
    return { player, total, rank };
  });
}
