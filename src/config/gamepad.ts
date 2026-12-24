// Controle de videogame (tópico 70). Botões do mapeamento padrão do navegador.
export const GAMEPAD = {
  /** Abaixo disto o analógico conta como parado. */
  deadZone: 0.15,
  /** Olhar com o analógico direito, em pontos de mouse por segundo na força total. */
  lookPointsPerSecond: 1400,
  /** Quanto o gatilho precisa ceder para valer como botão. */
  triggerThreshold: 0.35,
  /** Passo maior que isto (aba parada) não gira a câmera de uma vez. */
  maxFrameSeconds: 0.05,
  buttons: {
    jump: 0,
    crouch: 1,
    interact: 2,
    /** Com os cartões abertos: direcional escolhe e este compra. */
    confirm: 3,
    previous: 14,
    next: 15,
    pull: 7,
    map: 8,
    pause: 9,
    run: 10,
    collection: 12,
  },
  axes: { moveX: 0, moveY: 1, lookX: 2, lookY: 3 },
} as const;
