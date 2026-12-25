// Tempos, forças e quantidades dos efeitos da puxada. Em desenvolvimento, salvar
// este arquivo muda o jogo na hora, sem recarregar.
export const FEEL = {
  particles: {
    pool: 240,
    perPull: 10,
    perHit: 4,
    sizeMeters: 0.07,
    speedMetersPerSecond: 2.2,
    gravityMetersPerSecond: 7,
    lifeSeconds: 0.5,
  },
  flying: {
    /** Tamanho da peça em voo, por camada (as folhas e garrafas são pequenas demais ao natural). */
    scaleByLayer: { leaves: 1.8, bags: 1.1, bottles: 1.3, concrete: 1.2 } as Record<string, number>,
    perModel: 8,
    maxPerPull: 6,
    startScale: 0.8,
    endScale: 0.12,
    scatterMeters: 0.5,
    /** Onde a mochila fica, em relação aos olhos: direita, cima, frente negativa. */
    backpackOffset: [0.5, -1, -0.6],
  },
  /** O monte que está sendo puxado balança, murcha aos poucos e, na última peça, estoura. */
  pile: {
    /** Altura do monte desabado, em relação à de antes. */
    collapsedHeight: 0.35,
    fallParticles: 14,
    /** Tempo para a altura alcançar o que falta: o monte abaixa aos poucos, sem degrau. */
    smoothSeconds: 0.2,
    /** Quanto o monte se inclina na direção da puxada, no ponto mais forte do balanço. */
    swayRadians: 0.05,
    swayDecaySeconds: 0.25,
    swayWavesPerSecond: 7,
    /** Nas últimas peças o balanço cresce. */
    lastPieces: 5,
    lastSwayFactor: 2.5,
    /** O estouro da última peça, em partículas, e quanto o chão treme. */
    burstParticles: 36,
    /** A cada leva que cai, o monte tomba mais este tanto para quem puxa. */
    quarterTiltRadians: 0.06,
    /** A marca escura que fica no lodo, em volta de onde estava o monte. */
    markStrength: 0.55,
    markRadiusFactor: 1.25,
    markLiftMeters: 0.05,
    /** Monte de folhas boia: a base fica este tanto abaixo da água, para não sumir dentro dela. */
    leafSinkMeters: 0.05,
  },
  /** O tranco de quando um monte desaba: o desenho para por este instante (nada, sem tremor). */
  collapseFreezeSeconds: 0.04,
  /** Ralo que abre: um jato de água de onde estava o entupimento. */
  drain: { burstParticles: 34, burstHeightMeters: 0.15 },
  /** Lavar: espuma da vassoura e o brilho de quando a sujeira acaba. */
  wash: {
    foamParticles: 6,
    foam: {
      color: 0xf4fbff,
      shape: [0.7, 0.7, 0.7] as const,
      gravityScale: 0.8,
      tumbleRadiansPerSecond: 0,
    },
    shineParticles: 16,
    shine: {
      color: 0xfff6c8,
      shape: [0.5, 0.5, 0.5] as const,
      gravityScale: -0.2,
      tumbleRadiansPerSecond: 3,
    },
    /** Altura da faísca, acima do chão da sujeira. */
    shineHeightMeters: 0.4,
  },
  /** Objeto grande: três estágios (treme, inclina, solta) e o voo até o caminhão. */
  big: {
    /** Quanto ele treme em cada terço do progresso, em metros. */
    trembleMeters: [0.015, 0.035, 0.05],
    trembleWavesPerSecond: 26,
    /** Quanto ele se inclina para quem puxa, na hora em que solta: 12 graus. */
    maxTiltRadians: 0.21,
    /** O tranco na câmera quando ele solta, em relação ao de uma puxada. */
    releaseShake: 2.5,
    flightSeconds: 1.2,
    /** Altura do arco, acima da reta entre o ponto de saída e o caminhão. */
    arcMeters: 4.5,
    /** Abaixo de 1, o arco sobe mais depressa do que desce. */
    arcPower: 0.75,
    /** Onde ele pousa, acima da origem do caminhão. */
    landHeightMeters: 1.6,
    landParticles: 30,
    /** Ao soltar, ele estufa antes de voar. */
    popScale: 0.25,
    popSeconds: 0.18,
    /** O caminhão balança quando o objeto cai nele. */
    truckRockRadians: 0.045,
    truckRockSeconds: 0.7,
    truckRockWavesPerSecond: 4,
  },
  shake: { radians: 0.008, seconds: 0.14, wavesPerSecond: 34 },
};

import.meta.hot?.accept((next) => {
  if (next) Object.assign(FEEL, next.FEEL);
});

/** A ferramenta de chão na tela, enquanto não há modelos (tópico 97). */
export const FLOOR_TOOL_VIEW = {
  /** Onde o cabo sai da tela, no espaço da câmera. */
  grip: { x: 0.42, y: -0.5, z: -0.62 },
  /** Trocando de ferramenta, a cabeça some para os pés da pessoa e volta de lá. */
  /** Nível 15: a espuma nas duas bordas da faixa. Bolhas por lado, tamanho e o quanto fervem. */
  foam: {
    perSide: 14,
    lengthMeters: 0.75,
    bubbleMeters: 0.13,
    boilRadiansPerSecond: 11,
    color: 0xf4fbff,
  },
  stowedShare: 0.1,
  stowedMeters: 0.5,
  hoverMeters: 0.1,
  liftMeters: 0.22,
  liftPerSecond: 6,
  /** A cabeça chega atrasada na curva e inclina, no máximo, isto. */
  turnFollowPerSecond: 16,
  tiltPerRadian: 0.9,
  maxTiltRadians: 0.14,
  /** No lodo grosso ela anda 15% mais devagar que o olhar e treme um pouco. */
  thickFollowFactor: 0.85,
  thickShakeMeters: 0.018,
  sprayOutwardSpeed: 1.6,
  /** Trocou de ferramenta: a velha encolhe e a nova entra girando. */
  shrinkSeconds: 0.12,
  spinSeconds: 0.3,
  growEaseSeconds: 0.12,
  sprayCount: 160,
  sprayPerFrame: 2,
  sprayColor: 0x6b4a26,
  sprayMeters: 0.06,
  sprayGravity: 9,
} as const;

/** O placar "praça limpa", no alto do prédio do norte: o modelo e o que se escreve na tela dele. */
export const SCOREBOARD = {
  x: 0,
  /** A base dos pés do modelo; a tela fica 3,4 m acima. */
  y: 8.4,
  z: -27.6,
  widthPixels: 1024,
  heightPixels: 389,
  background: '#141a22',
  color: '#ffd23f',
  labelFont: 'bold 90px sans-serif',
  numberFont: 'bold 210px sans-serif',
  labelHeight: 0.24,
  numberHeight: 0.66,
  blinkColor: '#7a6a1a',
  blinkMs: 500,
} as const;

/** O chão recém-limpo brilha molhado e seca. */
export const WET = {
  /** O brilho de água some neste tempo. */
  shineSeconds: 1.5,
  /** O valor guardado dura mais: na grama do parque ela leva este tempo para levantar. */
  drySeconds: 4,
  /** A imagem é reenviada no máximo de quantos em quantos quadros enquanto seca. */
  everyFrames: 2,
  /** Só molha a casa de onde o lodo quase todo saiu. */
  cleanBelow: 64,
} as const;

/** A grama recém-limpa do parque (tópico 191): amarelada, e volta ao verde com um balanço leve. */
export const GRASS_RISE = {
  color: 0xb5a14e,
  swayShare: 0.14,
  swayHertz: 0.9,
  /** Quantas ondas do balanço cabem num metro. */
  wavesPerMeter: 0.7,
} as const;
