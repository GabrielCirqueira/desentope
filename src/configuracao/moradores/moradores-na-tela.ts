// Como os moradores e os bichos aparecem na praça.
export const DESENHO_DOS_MORADORES = {
  /** Braços e pernas balançam neste ritmo e até este ângulo enquanto andam. */
  golpeEmHertz: 1.8,
  golpeEmRadianos: 0.6,
  /** Quem espera respira: 1% da altura, devagar. */
  respirarParte: 0.01,
  balancoParadoEmHertz: 0.5,
  subidaDaCaminhadaEmMetros: 0.02,
  /** A cabeça acompanha quem passa a até 4 m, por um instante a cada tanto: ninguém encara. */
  olhar: {
    metros: 4,
    radianos: 0.87,
    olhandoEmSegundos: 3,
    cicloEmSegundos: 8,
    viradaPorSegundo: 5,
  },
  /** O aceno, ao chegar e quando algo perto é consertado: braço direito a -150 graus, balançando 15. */
  onda: {
    bracoEmRadianos: -2.62,
    gingadoEmRadianos: 0.26,
    aberturaEmRadianos: 0.6,
    hertz: 2,
    segundos: 2.5,
    metros: 12,
  },
  /** A comemoração: braços para cima e pulinhos. */
  comemorar: {
    bracoEmRadianos: -3.14,
    aberturaEmRadianos: 0.55,
    pulinhoEmMetros: 0.22,
    pulinhoEmHertz: 2.4,
    segundos: 3,
    metros: 40,
  },
  /** Quem chega vem andando desde o canto da rua. */
  chegada: {
    xDoCanto: 21,
    zDoCanto: 21,
    metrosPorSegundo: 1.6,
    corridaEmMetrosPorSegundo: 5,
    /** A regra mudou o lugar de repente mais que isto: a pessoa vai andando. */
    puloEmMetros: 1.5,
  },
  /** Quem corre mexe as pernas tantas vezes mais depressa. */
  golpeDaCorridaMaisRapido: 1.8,
  /** A criança no brinquedo: pernas esticadas a -85 graus. */
  pernaDaSentadaEmRadianos: -1.48,
  /** O sinal sobre quem tem um pedido sobe e desce. */
  marcador: { balancoEmMetros: 0.08, balancoEmHertz: 1.2 },
} as const;

/**
 * O que quem está parado faz, um gesto de cada vez. Braço para a frente é ângulo negativo; abertura
 * negativa traz a mão para o meio do corpo. O braço do modelo é inteiro, sem cotovelo.
 */
export const DESCANSO = {
  gestoEmSegundos: 9,
  entradaEmSegundos: 0.8,
  olharEmVoltaPorSegundo: 0.45,
  olharEmVoltaEmRadianos: 0.45,
  gestos: [
    // Mãos cruzadas na frente.
    { esquerdo: -0.55, direito: -0.62, lDaAbertura: -0.42, rDaAbertura: -0.42, queixo: 0 },
    // Braços soltos.
    { esquerdo: 0, direito: 0, lDaAbertura: 0, rDaAbertura: 0, queixo: 0 },
    // Mãos no bolso.
    { esquerdo: -0.16, direito: -0.16, lDaAbertura: -0.06, rDaAbertura: -0.06, queixo: 0 },
    // Olhando o celular.
    { esquerdo: 0, direito: -0.95, lDaAbertura: 0, rDaAbertura: -0.3, queixo: 0.32 },
    // Mãos para trás.
    { esquerdo: 0.42, direito: 0.42, lDaAbertura: -0.3, rDaAbertura: -0.3, queixo: 0 },
  ],
} as const;

/** Quem senta num banco, numa mesa ou num degrau. */
export const SENTADO = {
  /** Altura de um banco comum. */
  assentoEmMetros: 0.47,
  /** Do assento ao meio da coxa. */
  coxaEmMetros: 0.08,
  coxaParteDaPerna: 0.4,
  raioDoJoelhoEmMetros: 0.09,
  /** A saia e o avental ficam rentes à coxa. */
  saiaAchatada: 0.38,
  emendaDaCinturaEmMetros: 0.1,
  /** As mãos descansam no colo. */
  bracoEmRadianos: -0.5,
} as const;

/** A multidão desenhada por instâncias: lugares por modelo e os três tons de roupa. */
export const MULTIDAO = {
  assentos: 8,
  /** A cor da roupa. O primeiro de cada modelo fica com a original, e os outros, com a seguinte. */
  tons: [0xffffff, 0x9fb8e8, 0xf2b8a0, 0xb4d8a8, 0xe6cf8a],
} as const;

/** Quem vem usar o que foi consertado: `repair` é o índice em `REPAIRS`, a posição é em torno dele. */
export const COMPANHIA = [
  { repair: 0, model: 'baker', dx: -0.55, dz: 0.05, virado: 0, sentada: true },
  { repair: 1, model: 'man', dx: -0.85, dz: 0, virado: Math.PI / 2, sentada: true },
  { repair: 1, model: 'baker', dx: 0.85, dz: 0, virado: -Math.PI / 2, sentada: true },
  { repair: 5, model: 'man', dx: -0.8, dz: -0.2, virado: Math.PI, sentada: false },
  { repair: 5, model: 'kid', dx: 0.5, dz: -0.1, virado: Math.PI, sentada: false },
] as const;

/** O cachorro e o gato na tela. */
export const DESENHO_DOS_BICHOS = {
  passoEmHertz: 2.6,
  /** O osso atravessado na boca, no sistema do cachorro, em metros. */
  ossoEm: [0, 0.56, 0.67],
  passoEmRadianos: 0.6,
  abanoEmHertz: 1.2,
  abanoRapidoEmHertz: 5,
  abanoEmRadianos: 0.7,
  sentada: { inclinacaoEmRadianos: 0.55, fundoEmRadianos: -0.9, elevacaoEmMetros: -0.04 },
  dormir: { quedaEmMetros: 0.19, pernaEmRadianos: 1.45, cabecaEmRadianos: 0.55 },
  /** Apontando, o focinho sobe. */
  cabecaDoPontoEmRadianos: -0.35,
  coracao: {
    cor: 0xe8384f,
    sizeMeters: 0.07,
    alturaEmMetros: 1.05,
    balancoEmMetros: 0.06,
    batidaEmHertz: 1.4,
  },
} as const;
