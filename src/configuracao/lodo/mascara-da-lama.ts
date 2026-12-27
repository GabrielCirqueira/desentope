// A imagem fina da lama, só de desenho. Quem paga, salva e conta é a grade de `lodo.ts`.
/** Por ponto: espessura, cordão da beirada, direção da passada e um livre. */
export const CANAIS = 4;

export const MASCARA = {
  /** A beirada da passada vai de limpa a cheia nesta distância, metade para cada lado. */
  beiradaEmMetros: 0.05,
  /** A grade é lida pelo menos a esta distância da beirada, para saber se ali a lama é protegida. */
  leituraParaDentroEmMetros: 0.22,
  /** A lama empurrada para os lados: largura da faixa e quanto junta por metro andado, de 0 a 1. */
  cordaoEmMetros: 0.3,
  cordaoPorMetro: 0.7,
  /** Com a onda vazia junta só esta parte. */
  cordaoComOndaVazia: 0.4,
  /** De quanto em quanto tempo a imagem é conferida com a grade. */
  conferirEmSegundos: 0.1,
  /** Diferença, de 0 a 255, que ainda conta como igual. */
  tolerancia: 24,
  /** O que muda sem o Escovão (mangueira, ralo, bloco fechado) some da tela neste tempo. */
  sumirEmSegundos: 0.2,
  /** Casas corrigidas por vez, no máximo: uma área inteira que se limpa não trava o quadro. */
  correcoesPorVez: 2500,
} as const;
