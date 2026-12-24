// Níveis de qualidade. Cada aparelho escolhe um, para quem tem placa boa ver tudo
// e quem está sem placa de vídeo ainda conseguir jogar.
export const QUALITY_LEVELS = ['minimum', 'low', 'medium', 'high'] as const;
export type QualityLevel = (typeof QUALITY_LEVELS)[number];

/** Os modelos leves têm os mesmos nomes, partes e encaixes: só a pasta muda. */
export type ModelsDir = 'models' | 'models-light';

export interface QualityPreset {
  modelsDir: ModelsDir;
  /** No máximo, quantas peças soltas aparecem na pilha. */
  loosePieces: number;
  /**
   * Até onde o alvo usa o modelo normal; mais longe, o leve. Zero: só uma versão, porque a Mínima
   * e a Baixa carregam só a pasta leve. Nenhum nível esconde alvo pela distância.
   */
  normalDrawMeters: number;
  /** Total de pixels da imagem 3D. Acima disso ela é desenhada menor e ampliada. */
  maxRenderPixels: number;
  /** Só vale na criação da tela de desenho: trocar pede reiniciar o jogo. */
  antialias: boolean;
  shadows: boolean;
  /** O acabamento da imagem. A cor final roda em todos os níveis. */
  post: { bloom: boolean; fxaa: boolean; msaa: boolean };
  /** A água reflete a cena de verdade (um segundo desenho em meia resolução). */
  waterReflection: boolean;
  /** Quanto detalhe as superfícies têm: reboco, folhagem e piso molhado só nos níveis altos. */
  surfaceDetail: 'basic' | 'full';
  /** Lado do mapa de sombra do sol, em pixels. */
  shadowMapSize: number;
  /** Até onde a resolução automática pode baixar (1 = nunca baixa). */
  minScale: number;
}

export const QUALITY_PRESETS: Record<QualityLevel, QualityPreset> = {
  minimum: {
    modelsDir: 'models-light',
    loosePieces: 60,
    normalDrawMeters: 0,
    maxRenderPixels: 921_600,
    antialias: false,
    post: { bloom: false, fxaa: true, msaa: false },
    waterReflection: false,
    surfaceDetail: 'basic',
    shadows: true,
    shadowMapSize: 1_024,
    minScale: 0.6,
  },
  low: {
    modelsDir: 'models-light',
    loosePieces: 60,
    normalDrawMeters: 0,
    maxRenderPixels: 921_600,
    antialias: false,
    post: { bloom: false, fxaa: true, msaa: false },
    waterReflection: false,
    surfaceDetail: 'basic',
    shadows: true,
    shadowMapSize: 1_024,
    minScale: 0.75,
  },
  medium: {
    modelsDir: 'models',
    loosePieces: 110,
    normalDrawMeters: 18,
    maxRenderPixels: 2_073_600,
    antialias: true,
    post: { bloom: false, fxaa: false, msaa: true },
    waterReflection: true,
    surfaceDetail: 'full',
    shadows: true,
    shadowMapSize: 2_048,
    minScale: 0.85,
  },
  high: {
    modelsDir: 'models',
    loosePieces: 150,
    normalDrawMeters: 22,
    maxRenderPixels: 8_294_400,
    antialias: true,
    post: { bloom: false, fxaa: false, msaa: true },
    waterReflection: true,
    surfaceDetail: 'full',
    shadows: true,
    shadowMapSize: 4_096,
    minScale: 0.85,
  },
};

export const QUALITY = {
  /** Mude quando a regra de escolha automática mudar: a medida guardada deixa de valer. */
  autoRuleVersion: 1,
  maxPixelRatio: 2,
  adaptive: {
    windowSeconds: 1,
    /** Média acima disto: a placa não está dando conta (menos de 54 quadros). */
    slowFrameSeconds: 0.0185,
    /** Média abaixo disto: há folga para voltar a subir. */
    fastFrameSeconds: 0.0172,
    /** Pausa longa (aba trocada, carregamento) não conta. */
    ignoreFrameSeconds: 0.25,
    stepDown: 0.85,
    stepUp: 1.1,
    fastWindowsToRaise: 5,
  },
  /** Sugestão de baixar a qualidade: só sugere, nunca troca sozinho. */
  suggest: {
    /** O carregamento e os primeiros quadros não contam. */
    warmupSeconds: 2,
    /** No modo automático, a primeira medida dura isto. */
    firstSampleSeconds: 5,
    /** Fora do modo automático, quanto tempo lento seguido até sugerir. */
    slowSeconds: 10,
    slowAverageFps: 40,
  },
  /** Trechos do nome da placa que indicam desenho por software. */
  softwareRendererNames: ['basic render', 'swiftshader', 'llvmpipe', 'software'],
} as const;
