// Números das informações na tela.
export const HUD = {
  /** A seta só aparece com a mochila cheia há este tempo. */
  arrowDelaySeconds: 5,
  /** O contador alcança o valor novo em cerca deste tempo. */
  counterSeconds: 0.1,
  /** Queda deste tamanho de uma vez aparece embaixo do contador. */
  bigDropPoints: 400,
  dropSeconds: 1,
  /** Ao entrar em outra área, a barra espera isto antes de trocar, para não piscar na divisa. */
  areaSwitchSeconds: 0.5,
  /** E fica na tela este tempo. */
  areaShownSeconds: 2,
  /** A seta da caçamba só aparece se ela está mais de tantos graus fora da frente da pessoa. */
  arrowOffscreenDegrees: 40,
} as const;
