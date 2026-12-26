// O visual do céu e da luz. As cores que mudam com a partida ficam em weather.ts.
export const LOOK = {
  /** Raio da cúpula do céu: o desenho a põe no fundo, então o tamanho não importa. */
  skyDomeRadiusMeters: 10,
  skyDomeSegments: { width: 48, height: 24 },
  /** Lado de cada face da imagem do céu. */
  skyImagePixels: 768,
  /** A imagem só é refeita quando as cores ou o sol mudam mais que isto. */
  skyRebakeDelta: 0.03,
  cloudColor: 0xffffff,
  cloudShadeColor: 0xa9b9d2,
  /** Velocidade com que as nuvens andam. */
  cloudDriftPerSecond: 0.004,
  /** Chão do ambiente, para o reflexo de baixo não ficar preto. */
  environmentGroundColor: 0xa99c86,
  environmentGroundRadiusMeters: 9,
  environmentGroundYMeters: -0.6,
  environmentBlurSigma: 0.02,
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
  /** Tom e cor, aplicados no próprio material. */
  grade: {
    exposure: 0.9,
    saturation: 1.1,
    contrast: 1.05,
  },
  /** Água (tópico 65). */
  water: {
    /** O corte do reflexo fica um pouco abaixo da água, para a borda não aparecer. */
    clipOffsetMeters: 0.04,
    rippleStrength: 0.03,
    rippleScale: 0.55,
    foamMeters: 0.16,
    /** Até esta altura a água vira poça, com a borda irregular. */
    puddleMeters: 0.05,
    shallowFactor: 1.25,
    deepFactor: 0.5,
    visibleAboveMeters: 0.01,
  },
  /**
   * O material leve do cenário e do lixo (art/prototipos/leve/REFORMA.md): a luz é calculada no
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

/** A lama sobre os montes (F06). */
export const COAT = {
  /** Altura de lama quando nada foi lavado: passa de qualquer monte. */
  fullMeters: 2.5,
  /** Quanto ela cobre em cima e dos lados: o material ainda se reconhece. */
  topShare: 0.75,
  sideShare: 0.4,
  /** Lavado, o material fica este tanto mais claro: é a cor dele sem poeira. */
  washedShine: 0.7,
} as const;
