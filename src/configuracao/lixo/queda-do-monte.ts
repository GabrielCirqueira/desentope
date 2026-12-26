// A leva do monte que cai: o aviso, a poeira e o quanto cada uma cresce.
export const QUEDA_DO_MONTE = {
  /** Antes de cada leva cair, o monte treme este tempo. */
  avisoDaQuedaEmSegundos: 0.2,
  tremorDoAvisoEmMetros: 0.03,
  ondasDoAvisoPorSegundo: 24,
  /** A poeira baixa em volta da base: pontos na roda, partículas em cada um e o raio. */
  poeira: {
    pontos: 8,
    porPonto: 2,
    raioEmMetros: 0.9,
    alturaEmMetros: 0.12,
    tipo: {
      cor: 0xa9906c,
      forma: [2.2, 1.1, 2.2] as const,
      escalaDaGravidade: 0.15,
      cambalhotaEmRadianosPorSegundo: 0,
    },
  },
  /** Cada leva estoura mais que a anterior. */
  aumentoPorLeva: 0.35,
};
