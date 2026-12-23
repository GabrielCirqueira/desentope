export const TIMING = {
  /** Passo fixo das regras: 60 por segundo. */
  stepSeconds: 1 / 60,
  maxStepsPerFrame: 5,
  saleAnimationSeconds: 2.5,
} as const;

/** Quanto tempo fica o aviso de camada completa. */
export const LAYER_NOTICE_SECONDS = 4;
