// Como as manchas de óleo, limo e ferrugem aparecem no piso.
export const MANCHA = {
  /** Metade do quadrado em que ela é pintada; a borda comida fica dentro dele. */
  raioEmMetros: 0.95,
  /** Acima do piso: só o bastante para não piscar com ele. */
  acimaDoPisoEmMetros: 0.012,
  /** Quanto a borda entra e sai, em parte do raio. */
  bordaComida: 0.6,
  /** O colorido do óleo, só visto de lado. */
  coloridoDoOleo: 0.16,
} as const;
