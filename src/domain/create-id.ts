/** Identifiant court unique pour les entités du domaine (parties, joueurs, manches…). */
export function createId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}
