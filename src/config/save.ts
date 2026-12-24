export const SAVE = {
  minSecondsBetweenSaves: 1,
  /**
   * Sobe quando muda o sorteio do mapa ou as quantidades de alvos: um arquivo de outro mapa não
   * serve, porque os alvos não estariam nos mesmos lugares.
   */
  mapVersion: 1,
  /** O arquivo guarda cada alvo; passando disto, algo está errado. */
  maxBytes: 20_000,
} as const;
