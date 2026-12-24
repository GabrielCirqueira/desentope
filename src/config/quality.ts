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
  /** Até onde o alvo usa o modelo normal; mais longe, o leve. Zero: sempre o leve. */
  normalDrawMeters: number;
  /** Soltos mais longe que isto não são desenhados. Nulo: todos. */
  looseCullMeters: number | null;
  /** Total de pixels da imagem 3D. Acima disso ela é desenhada menor e ampliada. */
  maxRenderPixels: number;
  /** Só vale na criação da tela de desenho: trocar pede reiniciar o jogo. */
  antialias: boolean;
  shadows: boolean;
  /** Até onde a resolução automática pode baixar (1 = nunca baixa). */
  minScale: number;
}

export const QUALITY_PRESETS: Record<QualityLevel, QualityPreset> = {
  minimum: {
    modelsDir: 'models-light',
    loosePieces: 60,
    normalDrawMeters: 0,
    looseCullMeters: 30,
    maxRenderPixels: 921_600,
    antialias: false,
    shadows: false,
    minScale: 0.6,
  },
  low: {
    modelsDir: 'models-light',
    loosePieces: 60,
    normalDrawMeters: 0,
    looseCullMeters: 30,
    maxRenderPixels: 921_600,
    antialias: false,
    shadows: false,
    minScale: 0.75,
  },
  medium: {
    modelsDir: 'models',
    loosePieces: 110,
    normalDrawMeters: 10,
    looseCullMeters: null,
    maxRenderPixels: 2_073_600,
    antialias: true,
    shadows: true,
    minScale: 0.85,
  },
  high: {
    modelsDir: 'models',
    loosePieces: 150,
    normalDrawMeters: 16,
    looseCullMeters: null,
    maxRenderPixels: 8_294_400,
    antialias: true,
    shadows: true,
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
