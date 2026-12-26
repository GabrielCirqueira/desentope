// O que muda no uso do Escovão nos níveis 5, 10, 15 e 20.

export const NIVEIS_DO_ESCOVAO = {
  /** Correndo, a limpeza rende só esta parte; do nível 20 em diante rende inteira. */
  corridaLivreEm: 20,
  parteDaForcaDaCorrida: 0.6,
  /** Limpando, a faixa cresce sozinha para os dois lados. */
  espalhamentoEm: 15,
  espalhamentoEmMetros: 0.3,
  espalhamentoEmSegundos: 0.5,
} as const;
