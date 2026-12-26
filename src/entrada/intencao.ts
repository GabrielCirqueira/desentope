/** O que a pessoa quer fazer, sem dizer de qual aparelho veio. */
export interface EstadoDaEntrada {
  /** `x` para a direita, `y` para a frente, de -1 a 1. */
  mover: { x: number; y: number };
  /** Pontos que o mouse andou desde a última leitura. */
  olhar: { x: number; y: number };
  /** Contínuo: vale enquanto estiver segurado. */
  pull: boolean;
  run: boolean;
  /** Contínuo: agachar; correndo, vira deslize. */
  agachamento: boolean;
  /** Contínuo: E segurado (vender na caçamba). */
  interagirSegurado: boolean;
  /** Toques únicos: valem uma vez por aperto. */
  interagir: boolean;
  pulo: boolean;
  pausa: boolean;
  /** Controle: direcional muda o cartão escolhido (-1 ou 1) e um botão compra. */
  escolher: number;
  confirmar: boolean;
  /** Controle: LB e RB trocam de ferramenta (-1 ou 1), e outro botão abre o mapa. */
  ferramenta: number;
  map: boolean;
  /** Controle: abre o caderno de missões. */
  missoes: boolean;
}

export function criarEstadoDaEntrada(): EstadoDaEntrada {
  return {
    mover: { x: 0, y: 0 },
    olhar: { x: 0, y: 0 },
    pull: false,
    run: false,
    agachamento: false,
    interagirSegurado: false,
    interagir: false,
    pulo: false,
    pausa: false,
    escolher: 0,
    confirmar: false,
    ferramenta: 0,
    map: false,
    missoes: false,
  };
}
