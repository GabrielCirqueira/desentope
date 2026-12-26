// Alturas e cores da água da praça.
export const MUNDO = {
  aguaInicialEmMetros: 4,
  quedaDaAguaEmMetrosPorArea: 0.5,
  /** O desenho persegue a altura das regras sem passar desta velocidade. */
  quedaMaximaDaAguaEmMetrosPorSegundo: 0.25,
  /** A água da praça vai de `PLAZA_BASE.aguaEmMetros` até aqui, quando as 8 áreas estão limpas. */
  aguaDoFinalDaPracaEmMetros: 0.05,
  corDaAgua: 0x3c5a50,
  opacidadeDaAgua: 0.92,
} as const;
