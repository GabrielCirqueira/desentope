// O visual do céu e da luz. As cores que mudam com a partida ficam em weather.ts.
export const LOOK = {
  /** Raio da cúpula do céu: o desenho a põe no fundo, então o tamanho não importa. */
  skyDomeRadiusMeters: 10,
  skyDomeSegments: { width: 48, height: 24 },
  cloudColor: 0xffffff,
  cloudShadeColor: 0xa9b9d2,
  /** Velocidade com que as nuvens andam. */
  cloudDriftPerSecond: 0.004,
  /** Chão do ambiente, para o reflexo de baixo não ficar preto. */
  environmentGroundColor: 0xa99c86,
  environmentGroundRadiusMeters: 9,
  environmentGroundYMeters: -0.6,
  environmentBlurSigma: 0.02,
  toneMappingExposure: 0.9,
  shadow: {
    halfMeters: 40,
    nearMeters: 1,
    farMeters: 190,
    bias: -0.0009,
    normalBias: 0.06,
    radius: 2.2,
  },
  /** A cidade ao longe: caixas com janelas na névoa, em uma chamada de desenho. */
  skyline: {
    count: 150,
    seed: 7,
    centerX: 0,
    centerZ: -4,
    innerMeters: 74,
    spreadMeters: 80,
    minWidthMeters: 8,
    widthRangeMeters: 8,
    baseHeightMeters: 12,
    heightGrowthPerMeter: 0.16,
    heightRangeMeters: 18,
    color: 0xdfe6ea,
    windowMeters: { x: 2.2, y: 3 },
  },
  /** Acabamento da imagem (tópico 66). */
  post: {
    bloomStrength: 0.16,
    bloomRadius: 0.5,
    /** Só o que passa deste brilho acende. */
    bloomThreshold: 0.92,
    saturation: 1.1,
    contrast: 1.05,
    vignette: 0.16,
    msaaSamples: 4,
  },
  /** Água (tópico 65). */
  water: {
    /** O reflexo é desenhado nesta fração do tamanho da imagem. */
    reflectionScale: 0.5,
    reflectionSamples: 2,
    /** O corte do reflexo fica um pouco abaixo da água, para a borda não aparecer. */
    clipOffsetMeters: 0.04,
    rippleStrength: 0.035,
    rippleScale: 0.55,
    foamMeters: 0.16,
    /** Até esta altura a água vira poça, com a borda irregular. */
    puddleMeters: 0.05,
    shallowFactor: 1.25,
    deepFactor: 0.5,
    visibleAboveMeters: 0.01,
  },
  /**
   * O material leve do cenário e do lixo (art/prototipo-leve/REFORMA.md): a luz é calculada no
   * vértice, com a sombra de contato já gravada, e o detalhe vem de uma imagem feita na abertura.
   */
  surface: {
    /** Quanto da luz do céu e do chão chega. Compensa o reflexo de ambiente que este material não usa. */
    ambientScale: 3.1,
    sunScale: 1,
    /** Contraste da sombra de contato gravada: 0 é o mais forte, 1 o mais suave (usa o valor puro). */
    occlusionSoftness: 1,
    detailSizePixels: 512,
    detailAnisotropy: 2,
    /** O detalhe do piso só cobre o que está abaixo desta altura. */
    floorMaxMeters: 0.75,
    /** Quanto acima da água o piso e a parede ainda ficam molhados. */
    wetHeightMeters: 0.25,
    wetDarken: 0.62,
    swayMeters: 0.045,
    swaySpeed: 1.3,
  },
} as const;
