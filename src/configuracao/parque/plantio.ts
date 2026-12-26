// O plantio no parque (F33, tópico 192).
export const PLANTIO = {
  /** Segurar o E para plantar, e quando a pá bate na terra. */
  seguradaEmSegundos: 1,
  batidaEmSegundos: [0.15, 0.45, 0.75],
  /** Puxadas por segundo da animação de cada batida. */
  batidasPorSegundo: 3.5,
  /** A muda cresce neste tempo: sobe até `riseSeconds` e depois passa do tamanho e volta. */
  crescimentoEmSegundos: 2,
  subidaEmSegundos: 1.55,
  passarDoPonto: 0.08,
  leaves: {
    quantidade: 12,
    segundos: 2,
    sizeMeters: 0.14,
    cor: 0x6cbf4a,
    espalhamentoEmMetros: 0.9,
    quedaEmMetrosPorSegundo: 1.1,
    gingadoEmMetros: 0.2,
    gingadoEmHertz: 1.3,
    chaoEmMetros: 0.04,
  },
} as const;
