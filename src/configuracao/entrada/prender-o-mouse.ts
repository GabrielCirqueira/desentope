// Tempos de prender o mouse à janela.
export const TRAVA_DO_MOUSE = {
  /** Depois de um Esc, o navegador recusa prender o mouse de novo por pouco mais de 1 segundo. */
  novaTentativaEmMs: 1500,
  /** Perder o mouse logo depois de fechar uma tela é o mesmo Esc, e não um pedido de pausa. */
  escAindaValeEmMs: 600,
} as const;
