// A placa de vídeo simples não dá conta de muitos pixels: é o que limita os quadros.
export const QUALITY = {
  maxPixelRatio: 2,
  /** 1280×720. Acima disso a imagem 3D é desenhada menor e ampliada. */
  maxRenderPixels: 921_600,
} as const;
