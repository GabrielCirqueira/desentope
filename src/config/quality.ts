// Níveis de qualidade. Os três têm a mesma cara: mudam só a nitidez e a distância.
export const QUALITY_LEVELS = ['light', 'normal', 'high'] as const;
export type QualityLevel = (typeof QUALITY_LEVELS)[number];

/** Os modelos leves têm os mesmos nomes, partes e encaixes: só a pasta muda. */
export type ModelsDir = 'models' | 'models-light';

export interface QualityPreset {
  /** Pasta do modelo de perto. O cenário e os alvos de longe usam sempre a leve. */
  modelsDir: ModelsDir;
  /** No máximo, quantas peças soltas aparecem na pilha. */
  loosePieces: number;
  /** Até onde o alvo usa o modelo normal; mais longe, o leve. Nenhum alvo some por distância. */
  normalDrawMeters: number;
  /** Pontos desenhados por ponto da tela, no máximo (telas densas). */
  maxPixelRatio: number;
  /** Total de pixels da imagem 3D. Acima disso ela é desenhada menor e ampliada. */
  maxRenderPixels: number;
  /** Só vale na criação da tela de desenho: trocar pede reiniciar o jogo. */
  antialias: boolean;
  shadows: boolean;
  /** Falso: só prédio e árvore fazem sombra (F42, decisão D6). */
  detailShadows: boolean;
  /** Reflexo da água: largura da imagem e de quantos em quantos quadros ela é redesenhada. */
  reflection: { widthPixels: number; everyFrames: number };
  /** Lado do mapa de sombra do sol, em pixels. */
  shadowMapSize: number;
  /** A resolução começa (e não passa) daqui; 1 = a da tela. */
  maxScale: number;
  /** Até onde a resolução automática pode baixar. Igual a `maxScale`: nunca baixa. */
  minScale: number;
}

export const QUALITY_PRESETS: Record<QualityLevel, QualityPreset> = {
  light: {
    modelsDir: 'models',
    loosePieces: 60,
    normalDrawMeters: 2.5,
    maxPixelRatio: 1,
    maxRenderPixels: 2_073_600,
    antialias: true,
    reflection: { widthPixels: 384, everyFrames: 3 },
    shadows: true,
    detailShadows: false,
    shadowMapSize: 1_024,
    maxScale: 0.85,
    minScale: 0.7,
  },
  normal: {
    modelsDir: 'models',
    loosePieces: 110,
    normalDrawMeters: 9,
    maxPixelRatio: 1,
    maxRenderPixels: 2_073_600,
    antialias: true,
    reflection: { widthPixels: 640, everyFrames: 2 },
    shadows: true,
    detailShadows: true,
    shadowMapSize: 2_048,
    maxScale: 1,
    minScale: 0.7,
  },
  high: {
    modelsDir: 'models',
    loosePieces: 150,
    normalDrawMeters: 25,
    maxPixelRatio: 1.5,
    maxRenderPixels: 8_294_400,
    antialias: true,
    reflection: { widthPixels: 1_024, everyFrames: 1 },
    shadows: true,
    detailShadows: true,
    shadowMapSize: 4_096,
    maxScale: 1,
    minScale: 1,
  },
};

export const QUALITY = {
  /** Mude quando a regra de escolha automática mudar: a medida guardada deixa de valer. */
  autoRuleVersion: 2,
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
