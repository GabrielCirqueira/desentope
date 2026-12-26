// A luz do Normal para cima: relevo fino, brilho de cada material e sombra macia.
export const LUZ_REALISTA = {
  /** Menos luz geral e mais sol: é o contraste entre os dois que dá volume. */
  escalaDoAmbiente: 3,
  escalaDoSol: 1.55,
  /** Quanto da cor viva sobra: 1 é a da paleta. */
  vivacidade: 1.1,
  /** Quanto da cor da fachada e do toldo sobra: 13% menos que o resto. O Cartoon não muda. */
  vivacidadeDaFachada: 0.87,
  relevo: {
    /** Quantas vezes a imagem de detalhe se repete por metro, no grão e nas ondas maiores. */
    graoPorMetro: 1.7,
    ondaPorMetro: 0.37,
    forcaDoGrao: 0.38,
    forcaDaOnda: 0.3,
    forcaNaFolha: 0.8,
    /** Em móvel, lixo e gente: menos que no piso e na parede, senão vira casca de laranja. */
    forcaEmObjetos: 0.18,
    /** Mais longe que isto o grão vira chiado: some aos poucos. */
    alcanceEmMetros: 22,
    /** Quanto o grão clareia e escurece a cor. */
    manchaNaCor: 0.34,
  },
  /** Aspereza: 0 é espelho, 1 é fosco. */
  aspereza: { fosca: 0.82, pintada: 0.42, molhada: 0.22 },
  /** A copa em tufos claros e escuros, e quantos por metro. */
  tufo: { escuro: 0.42, claro: 1.45, porMetro: 0.3 },
  reflexoDoCeu: 0.55,
  /** A borda da sombra, em pontos do mapa dela por 1.024 de lado. */
  sombraMaciaEmPontos: 1.1,
  grade: { exposicao: 1, saturation: 1.12, contraste: 1.04 },
} as const;
