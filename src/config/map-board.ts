// O desenho do mapa (F21, tópico 175): as cores da sujeira e o quanto de margem em volta.
export const MAP_BOARD = {
  /** Lado do desenho, em pontos; a tela o estica. */
  pixels: 480,
  clean: '#e8d9b0',
  dirty: '#6b4a2a',
  outside: '#1b4aa8',
  /** Cada alvo vivo é um pontinho mais escuro. */
  target: '#3f2a16',
  targetPixels: 4,
} as const;
