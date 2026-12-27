// O som de limpar: que camada toca, quando e com que força.

export const SOM_DO_ESCOVAO = {
  /** Correndo, o atrito fica até esta parte mais agudo. */
  subidaComAVelocidade: 0.14,
  /** O atrito no lodo grosso, na película e no chão já limpo. */
  atrito: { grosso: 0.8, pelicula: 1, limpo: 0.3 },
  /** Devagar o atrito toca com esta parte do volume; correndo, com ele todo. */
  atritoDevagar: 0.6,
  /** No lodo grosso o atrito sai mais grave. */
  inclinacaoDoGrosso: 0.86,
  /** A lama empurrada: o volume segue quantos metros quadrados saem por segundo agora. */
  lama: { volumeMinimo: 0.25, cheiaEmMetrosQuadrados: 9, mudancaPorSegundo: 8 },
  /** O motor da máquina, do nível 9 em diante: mais agudo quando ela anda. */
  motor: { doNivel: 9, subidaAndando: 0.12 },
  /** O chiado da borracha no piso limpo. */
  limpo: { vaoEmSegundos: 0.75, inclinacao: 1 },
  /** O torrão que se solta: mais forte quanto maior o rolo. */
  torrao: { volumeMinimo: 0.4, inclinacao: 1 },
  /** Cada bloco seguido sobe um tom inteiro; dois no mesmo instante soam como um. */
  bloco: { passoDaInclinacao: 1.1225, base: 1, vaoEmSegundos: 0.09 },
  /** Sons ao mesmo tempo, somando os contínuos. Os toques de sobra deixam lugar para a nota do bloco. */
  vozesMaximas: 8,
  lugaresDaNota: 2,
} as const;
