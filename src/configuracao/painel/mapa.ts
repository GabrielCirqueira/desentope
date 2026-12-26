// O desenho do mapa (F21, tópico 175): as cores da sujeira e o quanto de margem em volta.
export const QUADRO_DO_MAPA = {
  /** Lado do desenho, em pontos; a tela o estica. */
  pixels: 480,
  limpo: '#e8d9b0',
  sujo: '#6b4a2a',
  fora: '#1b4aa8',
  /** Cada alvo vivo é um pontinho mais escuro. */
  alvo: '#3f2a16',
  alvoEmPixels: 4,
} as const;
