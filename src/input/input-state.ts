/** O que a pessoa quer fazer, sem dizer de qual aparelho veio. */
export interface InputState {
  /** `x` para a direita, `y` para a frente, de -1 a 1. */
  move: { x: number; y: number };
  /** Pontos que o mouse andou desde a última leitura. */
  look: { x: number; y: number };
  /** Contínuo: vale enquanto estiver segurado. */
  pull: boolean;
  /** Contínuo: empurra os soltos à frente. */
  sweep: boolean;
  run: boolean;
  /** Contínuo: agachar; correndo, vira deslize. */
  crouch: boolean;
  /** Toques únicos: valem uma vez por aperto. */
  interact: boolean;
  jump: boolean;
  pause: boolean;
}

export function createInputState(): InputState {
  return {
    move: { x: 0, y: 0 },
    look: { x: 0, y: 0 },
    pull: false,
    sweep: false,
    run: false,
    crouch: false,
    interact: false,
    jump: false,
    pause: false,
  };
}
