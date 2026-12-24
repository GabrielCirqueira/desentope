// "Sem parar" (lote 8, tópico 156): limpar lodo sem intervalo faz o dinheiro render mais.
export const STREAK = {
  /** Intervalo maior que isto sem tirar lodo zera o multiplicador. */
  gapSeconds: 1.2,
  /** O multiplicador sobe um degrau a cada tanto de limpeza contínua. */
  secondsPerStep: 2,
  stepSize: 0.1,
  maxMultiplier: 1.5,
} as const;
