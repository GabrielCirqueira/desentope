// O som de limpar: que camada toca, quando e com que força.

export const SOM_DO_ESCOVAO = {
  /** Correndo, o atrito fica até esta parte mais agudo. */
  subidaComAVelocidade: 0.14,
  /** O atrito no lodo grosso, na película e no chão já limpo. */
  atrito: { grosso: 0.8, pelicula: 1, limpo: 0.35 },
  /** No lodo grosso o atrito sai mais grave. */
  inclinacaoDoGrosso: 0.86,
  /** A lama empurrada: de quanto em quanto tempo, e o volume do lodo fino ao mais espesso. */
  lama: { vaoEmSegundos: 0.42, volumeMinimo: 0.35, inclinacao: 0.6, espessuraCheia: 12 },
  /** O chiado da borracha no piso limpo. */
  limpo: { vaoEmSegundos: 0.75, inclinacao: 1.9 },
  /** O torrão que se solta: mais forte quanto maior o rolo. */
  torrao: { volumeMinimo: 0.4, inclinacao: 0.85 },
  /** Cada bloco seguido sobe um tom inteiro; dois no mesmo instante soam como um. */
  bloco: { passoDaInclinacao: 1.1225, base: 0.8, vaoEmSegundos: 0.09 },
  /** Toques ao mesmo tempo, fora o atrito. A lama deixa um lugar livre para o bloco. */
  toquesMaximos: 3,
  toquesDaLama: 2,
} as const;
