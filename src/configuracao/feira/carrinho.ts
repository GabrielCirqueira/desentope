// Números de movimento e de desenho do carrinho de mão (F26, tópico 187).
export const MOVER_DO_CARRINHO = {
  /** Atraso para o carrinho alinhar com o giro da pessoa. */
  atrasoDaViradaEmSegundos: 0.15,
  /** Descendo rampa com o carrinho nas mãos, anda 15% mais rápido. */
  rampaParaBaixoBonus: 0.15,
  /** Velocidade mínima ao longo da rampa para contar como descendo. */
  rampaParaBaixoVelocidadeMinima: 0.05,
  /** Degrau máximo por passo com o carrinho: sobe rampa suave, barra mureta e escada. */
  degrauMaximoEmMetros: 0.18,
} as const;

export const DESENHO_DA_CARGA_DO_CARRINHO = {
  /** Eixo da roda dianteira no espaço do grupo (frente é -z depois de virar as alças para +z). */
  yDoEixoDaRoda: 0.16,
  zDoEixoDaRoda: -0.72,
  /** Inclinação máxima para a frente ao virar na caçamba, e velocidade de subida/volta. */
  despejoEmRadianos: 0.98,
  despejoParaCimaPorSegundo: 3.2,
  despejoParaBaixoPorSegundo: 2.8,
  /** As 4 camadas visuais dentro da caçamba do carrinho: largura, altura, comprimento, y, z e cor. */
  categorias: [
    { w: 0.52, h: 0.13, d: 0.62, y: 0.36, z: -0.1, cor: 0x6b5340 },
    { w: 0.58, h: 0.14, d: 0.68, y: 0.49, z: -0.11, cor: 0xd49b4b },
    { w: 0.54, h: 0.15, d: 0.6, y: 0.63, z: -0.12, cor: 0x4b77be },
    { w: 0.46, h: 0.16, d: 0.5, y: 0.78, z: -0.12, cor: 0xd9534f },
  ],
} as const;
