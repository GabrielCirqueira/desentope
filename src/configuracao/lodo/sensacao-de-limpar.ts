// O que se vê e se sente ao passar o Escovão: camadas, rolo de lama, torrões e gotas.
import { SEQUENCIA } from '#configuracao/comercio/sem-parar';

/** Os três estados do lodo no desenho. A grade continua de 0 a 255: aqui só se escolhe o que mostrar. */
export const CAMADAS_DO_LODO = {
  /** Acima disto (de 0 a 1) se vê o lodo grosso; entre os dois, a película; abaixo, o chão. */
  grossoAcimaDe: 0.56,
  peliculaAcimaDe: 0.12,
  /** Quanto da borda é passagem: menor é mais nítida. */
  passagem: 0.05,
  /** Quanto o detalhe do chão entorta a borda. */
  irregularidade: 0.1,
  /** Quanto a película cobre o chão. */
  coberturaDaPelicula: 0.52,
  /** O tempo de o lodo grosso virar chão na tela. */
  trocaEmSegundos: 0.12,
} as const;

/** O cordão de lama que se junta na frente da cabeça. */
export const ROLO_DE_LODO = {
  alturaMinimaEmMetros: 0.02,
  alturaMaximaEmMetros: 0.14,
  /** Enche depois de abrir esta distância de lodo cheio. */
  metrosAteEncher: 6,
  /** Quanto é mais fundo do que alto. */
  profundidadePorAltura: 1.5,
  /** Passa um pouco das pontas da cabeça, para se ver de trás. */
  larguraPelaCabeca: 1.22,
  /** As pontas dobram para trás e abraçam a cabeça, como na frente de um rodo. */
  dobraDasPontasEmMetros: 0.13,
  /** A folga entre a cabeça e o cordão. */
  folgaEmMetros: 0.02,
  /** Virar mais que isto desfaz o rolo; a direção dele acompanha a da pessoa neste ritmo. */
  viradaQueDesfazEmGraus: 60,
  acompanhamentoPorSegundo: 1.6,
  /** Abaixo desta parte cheia ele só some, sem torrões. */
  parteMinimaParaTorroes: 0.12,
  /** Quantas partes tem a malha, na largura e em volta. */
  partesNaLargura: 26,
  partesEmVolta: 7,
  /** O quanto a superfície é caroçuda, e o quanto ela gira por metro andado. */
  carocos: 0.34,
  giroPorMetro: 5,
  cor: [0.13, 0.082, 0.04],
} as const;

/** Os pedaços em que o rolo se desfaz. */
export const TORROES = {
  minimo: 8,
  maximo: 14,
  reserva: 42,
  duracaoEmSegundos: 0.8,
  tamanhoEmMetros: 0.075,
  velocidadeParaOLado: 1.5,
  velocidadeParaCima: 1.5,
  gravidade: 8,
} as const;

/** As gotas das pontas: quantas por segundo, parada no lodo e correndo. */
export const GOTAS_DO_ESCOVAO = { paradaPorSegundo: 16, correndoPorSegundo: 130 } as const;

/** O piso que termina por blocos de mais ou menos 1 m. */
export const BLOCO_LIMPO = {
  casasPorLado: 10,
  /** Faltando menos que isto do lodo, o bloco termina sozinho. */
  parteQueFalta: 0.12,
  /** Com menos casas alcançáveis que isto, termina sem avisar. */
  casasParaAvisar: 40,
  /** De um bloco ao outro, para a nota subir: o mesmo do "Sem parar". */
  seguidoEmSegundos: SEQUENCIA.vaoEmSegundos,
  notas: 8,
  brilho: { segundos: 0.25, reserva: 24, elevacaoEmMetros: 0.03, forca: 0.75, cor: 0xfff4cf },
} as const;

/** O peso da cabeça: no lodo grosso treme, inclina e atrasa; no limpo, desliza. */
export const PESO_DO_ESCOVAO = {
  tremorEmMetros: 0.006,
  inclinacaoParaFrenteEmRadianos: 0.07,
  /** No lodo que sai de primeira o peso é só esta parte. */
  pesoDoLodoFino: 0.35,
  mudancaPorSegundo: 9,
  /** Quanto a cabeça segue o giro da pessoa por segundo, no lodo grosso e no chão limpo. */
  acompanhamentoDoGrosso: 9,
  acompanhamentoDoLimpo: 22,
} as const;

/** O tamanho da cabeça na tela. A faixa que ela limpa não muda. */
export const ESCOVAO_NA_TELA = {
  alturaMaxima: 0.21,
  larguraMaxima: 0.35,
  /** A cabeça é desenhada um pouco à frente, para a mira cair no chão já limpo. */
  adianteDaMiraEmMetros: 0.14,
  /** Encostou em algo: recua até isto, em passos deste tamanho. */
  recuoMaximoEmMetros: 0.6,
  /** De frente para uma parede, ela volta o quanto precisar, até aqui. */
  pertoDoPeEmMetros: 0.4,
  passoDoRecuoEmMetros: 0.1,
  recuoPorSegundo: 14,
} as const;

/** A vibração do controle. De 0 a 1 em cada motor. */
export const VIBRACAO = {
  lodo: { fraco: 0.16, forte: 0, emMs: 120 },
  bloco: { fraco: 0.4, forte: 0.3, emMs: 45 },
} as const;
