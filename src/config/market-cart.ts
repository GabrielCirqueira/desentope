// Números de movimento e de desenho do carrinho de mão (F26, tópico 187).
export const CART_MOVE = {
  /** Atraso para o carrinho alinhar com o giro da pessoa. */
  turnLagSeconds: 0.15,
  /** Descendo rampa com o carrinho nas mãos, anda 15% mais rápido. */
  rampDownBonus: 0.15,
  /** Velocidade mínima ao longo da rampa para contar como descendo. */
  rampDownMinSpeed: 0.05,
  /** Degrau máximo por passo com o carrinho: sobe rampa suave, barra mureta e escada. */
  maxStepUpMeters: 0.18,
} as const;

export const CART_LOAD_VIEW = {
  /** Eixo da roda dianteira no espaço do grupo (frente é -z depois de virar as alças para +z). */
  wheelAxleY: 0.16,
  wheelAxleZ: -0.72,
  /** Inclinação máxima para a frente ao virar na caçamba, e velocidade de subida/volta. */
  dumpRadians: 0.98,
  dumpUpPerSecond: 3.2,
  dumpDownPerSecond: 2.8,
  /** As 4 camadas visuais dentro da caçamba do carrinho: largura, altura, comprimento, y, z e cor. */
  tiers: [
    { w: 0.52, h: 0.13, d: 0.62, y: 0.36, z: -0.1, color: 0x6b5340 },
    { w: 0.58, h: 0.14, d: 0.68, y: 0.49, z: -0.11, color: 0xd49b4b },
    { w: 0.54, h: 0.15, d: 0.6, y: 0.63, z: -0.12, color: 0x4b77be },
    { w: 0.46, h: 0.16, d: 0.5, y: 0.78, z: -0.12, color: 0xd9534f },
  ],
} as const;
