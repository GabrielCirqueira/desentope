// A placa de vídeo simples não dá conta de muitos pixels: é o que limita os quadros.
export const QUALITY = {
  maxPixelRatio: 2,
  /** 1280×720. Acima disso a imagem 3D é desenhada menor e ampliada. */
  maxRenderPixels: 921_600,
  adaptive: {
    windowSeconds: 1,
    /** Média acima disto: a placa não está dando conta (menos de 54 quadros). */
    slowFrameSeconds: 0.0185,
    /** Média abaixo disto: há folga para voltar a subir. */
    fastFrameSeconds: 0.0172,
    /** Pausa longa (aba trocada, carregamento) não conta. */
    ignoreFrameSeconds: 0.25,
    minScale: 0.6,
    stepDown: 0.85,
    stepUp: 1.1,
    fastWindowsToRaise: 5,
  },
} as const;
