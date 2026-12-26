/** O que a pessoa quer fazer, sem dizer de qual aparelho veio. */
export interface InputState {
  /** `x` para a direita, `y` para a frente, de -1 a 1. */
  move: { x: number; y: number };
  /** Pontos que o mouse andou desde a última leitura. */
  look: { x: number; y: number };
  /** Contínuo: vale enquanto estiver segurado. */
  pull: boolean;
  run: boolean;
  /** Contínuo: agachar; correndo, vira deslize. */
  crouch: boolean;
  /** Contínuo: E segurado (vender na caçamba). */
  interactHeld: boolean;
  /** Toques únicos: valem uma vez por aperto. */
  interact: boolean;
  jump: boolean;
  pause: boolean;
  /** Controle: direcional muda o cartão escolhido (-1 ou 1) e um botão compra. */
  choose: number;
  confirm: boolean;
  /** Controle: LB e RB trocam de ferramenta (-1 ou 1), e outro botão abre o mapa. */
  tool: number;
  map: boolean;
}

export function createInputState(): InputState {
  return {
    move: { x: 0, y: 0 },
    look: { x: 0, y: 0 },
    pull: false,
    run: false,
    crouch: false,
    interactHeld: false,
    interact: false,
    jump: false,
    pause: false,
    choose: 0,
    confirm: false,
    tool: 0,
    map: false,
  };
}
