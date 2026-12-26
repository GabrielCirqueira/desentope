// Controle de videogame. Botões do mapeamento padrão do navegador.
export const CONTROLE = {
  /** Abaixo disto o analógico conta como parado. */
  zonaMorta: 0.15,
  /** Olhar com o analógico direito, em pontos de mouse por segundo na força total. */
  pontosDoOlharPorSegundo: 1400,
  /** Quanto o gatilho precisa ceder para valer como botão. */
  limiarDoGatilho: 0.35,
  /** Passo maior que isto (aba parada) não gira a câmera de uma vez. */
  quadroMaximoEmSegundos: 0.05,
  botoes: {
    jump: 0,
    crouch: 1,
    interact: 2,
    /** Com os cartões abertos: direcional escolhe e este compra. */
    confirm: 3,
    previous: 14,
    next: 15,
    pull: 7,
    map: 8,
    /** Direcional para baixo. */
    missoes: 13,
    pause: 9,
    /** Apertar a alavanca restante. */
    run: 10,
    /** LB e RB andam pelas ferramentas, como a rodinha do mouse. */
    previousTool: 4,
    nextTool: 5,
    collection: 12,
  },
  /** Nas telas: A, B, o direcional e os botões de ombro. */
  menu: { confirm: 0, back: 1, up: 12, down: 13, left: 14, right: 15, prevTab: 4, nextTab: 5 },
  eixos: { moveX: 0, moveY: 1, lookX: 2, lookY: 3 },
} as const;
