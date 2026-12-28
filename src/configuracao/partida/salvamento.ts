// As versões do arquivo salvo e do mapa.
export const SALVAMENTO = {
  minimoEmSegundosEntreSalvamentos: 1,
  /**
   * Sobe quando muda o sorteio do mapa ou as quantidades de alvos: um arquivo de outro mapa não
   * serve, porque os alvos não estariam nos mesmos lugares.
   */
  versaoDoMapa: 2,
  /** Partidas salvas continuam no mapa em que começaram. */
  versoesDoMapaAceitas: [1, 2],
  /** O arquivo guarda cada alvo; passando disto, algo está errado. */
  bytesMaximos: 100_000,
} as const;
