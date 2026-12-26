// O som de limpar: que camada toca, quando e com que força.

export const SOM_DO_ESCOVAO = {
  /** Correndo, o atrito fica até esta parte mais agudo. */
  subidaComAVelocidade: 0.14,
  /** O atrito no lodo grosso, na película e no chão já limpo. */
  atrito: { grosso: 0.8, pelicula: 1, limpo: 0.55 },
  /** No lodo grosso o atrito sai mais grave. */
  inclinacaoDoGrosso: 0.86,
  /** A lama empurrada: o volume do lodo fino ao mais espesso. */
  lama: { volumeMinimo: 0.3, espessuraCheia: 12 },
  /** O motor da máquina, do nível 9 em diante: mais agudo quando ela anda. */
  motor: { doNivel: 9, subidaAndando: 0.12 },
  /** O chiado da borracha no piso limpo. */
  limpo: { vaoEmSegundos: 0.75, inclinacao: 1 },
  /** O torrão que se solta: mais forte quanto maior o rolo. */
  torrao: { volumeMinimo: 0.4, inclinacao: 1 },
  /** Cada bloco seguido sobe um tom inteiro; dois no mesmo instante soam como um. */
  bloco: { passoDaInclinacao: 1.1225, base: 1, vaoEmSegundos: 0.09 },
  /** Sons ao mesmo tempo, somando os contínuos. */
  vozesMaximas: 4,
} as const;
