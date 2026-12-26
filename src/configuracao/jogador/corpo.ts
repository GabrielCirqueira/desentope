// Números do corpo da pessoa: altura, velocidades, pulo e deslize.
export const JOGADOR = {
  /** Folga entre o centro da pessoa e uma borda ou obstáculo. */
  raioEmMetros: 0.3,
  inclinacaoMaximaEmRadianos: (85 * Math.PI) / 180,
  radianosPorPontoDoMouse: 0.0022,
  /** Sem Botas. As Botas multiplicam as velocidades. */
  caminhadaEmMetrosPorSegundo: 4.2,
  corridaEmMetrosPorSegundo: 6.8,
  agachamentoEmMetrosPorSegundo: 2.2,
  /** Nem com todas as Botas se passa disto. */
  maximoEmMetrosPorSegundo: 9,
  /** Tempo para chegar a 90% da velocidade pedida: a pessoa responde na hora e para logo. */
  velocidadeParaCimaEmSegundos: 0.18,
  lentoParaBaixoEmSegundos: 0.18,
  /** No ar o controle é menor. */
  controleDoAr: 0.5,
  /** Com a água acima disto sobre o chão, a pessoa anda mais devagar. */
  profundidadeDaAguaLentaEmMetros: 0.2,
  fatorDaVelocidadeDaAgua: 0.92,
  /** Pulo: altura e gravidade. A velocidade de saída vem das duas. */
  alturaDoPuloEmMetros: 0.93,
  gravidadeEmMetrosPorSegundo: 17,
  /** Ainda dá para pular logo depois de sair da borda. */
  toleranciaEmSegundos: 0.12,
  /** Pulo apertado um pouco antes de cair vale ao pousar. */
  memoriaDoPuloEmSegundos: 0.13,
  /** Degrau que se sobe andando, sem escada: a calçada tem 0,6 m. */
  degrauMaximoEmMetros: 0.75,
  /** Diferença de altura a partir da qual a pessoa deixa de estar no chão. */
  toleranciaDoTerrenoEmMetros: 0.1,
  /** Deslizar: agachar correndo. Perde força até o fim. */
  deslizeEmMetrosPorSegundo: 8.6,
  deslizeEmSegundos: 0.65,
  fatorDoFimDoDeslize: 0.43,
  /** Só desliza se vier mais rápido que isto, em relação ao andar. */
  fatorDaVelocidadeMinimaDoDeslize: 1.15,
  /** Quanto os olhos descem ao agachar e quanto leva. */
  quedaDoOlhoDoAgachamentoEmMetros: 0.55,
  olhoDoAgachamentoEmSegundos: 0.12,
  /** Deslizando por cima de soltos, cata os que estiverem a esta distância. */
  escolhaDoDeslizeEmMetros: 1.1,
  /** Os soltos só são verificados para a placa e a conferência do posicionamento (sim/placement). */
  degrauAlcancavelEmMetros: 0.25,
  quedaDoAlcanceEmMetros: 0.7,
  /** A câmera leva isto para acompanhar uma queda. */
  quedaEmSegundos: 0.2,
  /** Quanto o campo de visão abre ao correr, e quanto leva para abrir. */
  fovDaCorridaEmGraus: 8,
  fovDaCorridaEmSegundos: 0.15,
} as const;

/** Na calçada, de frente para a caçamba, a uns 5 m dela. */
/** Na beira da área das Folhas, de frente para o centro, com a caçamba um pouco à direita. */
export const COMECO_DO_JOGADOR = { x: -2.5, y: 0.6, z: 17.5, giro: 0.45 } as const;
