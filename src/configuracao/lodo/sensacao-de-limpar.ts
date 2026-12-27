// O que se vê e se sente ao passar o Escovão: camadas, rolo de lama, torrões e gotas.
import { SEQUENCIA } from '#configuracao/comercio/sem-parar';

/** A beirada da lama no desenho. A grade continua de 0 a 255: aqui só se escolhe o que mostrar. */
export const CAMADAS_DO_LODO = {
  /** Quanto da borda é passagem: menor é mais nítida. */
  passagem: 0.05,
  /** Quanto o detalhe do chão entorta a borda. */
  irregularidade: 0.1,
} as const;

/** A onda de lama que a borracha empurra. */
export const ROLO_DE_LODO = {
  /** O raio, vazia e cheia. Com os caroços, cheia chega a 30 cm, antes de `parteDaAltura`. */
  raioMinimoEmMetros: 0.025,
  raioAMaisEmMetros: 0.235,
  /** Enche depois de abrir esta distância de lama cheia. */
  metrosAteEncher: 3.5,
  /** Borracha mais estreita que isto carrega uma onda menor. */
  larguraParaEncherEmMetros: 0.9,
  /** Que parte da borracha ela ocupa, e quanto os caroços mexem nisso. Somadas, menos que 1. */
  parteDaLargura: 0.92,
  /** Enche mais para a frente que para cima: o alto não passa de 35 cm. */
  parteDaAltura: 1.1,
  parteParaFrente: 1.5,
  variacaoDaLargura: 0.05,
  /** Entra um pouco no chão e na borracha: nada de vão. */
  dentroDoChaoEmMetros: 0.03,
  dentroDaBorrachaEmMetros: 0.05,
  /** Virar mais que isto desfaz a onda; a direção dela acompanha a da pessoa neste ritmo. */
  viradaQueDesfazEmGraus: 60,
  acompanhamentoPorSegundo: 1.6,
  /** Em chão limpo ela mingua este tanto por segundo. */
  minguaPorSegundo: 0.8,
  /** Abaixo desta parte cheia ela só some, sem torrões. */
  parteMinimaParaTorroes: 0.08,
  /** Quantas partes tem a malha, na largura e em volta. No Leve, metade. */
  partesNaLargura: 64,
  partesEmVolta: 16,
  giroPorMetro: 3.2,
  mudancaPorSegundo: 10,
  /** Cheia, a pessoa anda até isto mais devagar. */
  parteQuePesa: 0.15,
} as const;

/** Os pedaços em que a onda se desfaz: voam, grudam achatados no chão e somem. */
export const TORROES = {
  minimo: 6,
  maximo: 18,
  reserva: 60,
  reservaDoLeve: 20,
  /** Contado depois de cair. */
  sumirEmSegundos: 0.7,
  raioEmMetros: { de: 0.02, ate: 0.07 },
  velocidadeParaOLado: 0.8,
  velocidadeParaFrente: 1.1,
  velocidadeParaCima: { de: 0.5, ate: 1.4 },
  gravidade: 9.8,
  /** No chão ficam baixos e largos. */
  achatado: { altura: 0.35, largura: 1.7 },
  /** Em cima da lama param nesta altura. */
  alturaNaLamaEmMetros: 0.17,
  /** Saem do alto da onda, na frente dela. */
  saiDeEmMetros: { altura: 0.22, frente: 0.2 },
  /** Cheia, a onda transborda: tantos por segundo, das duas pontas. */
  transbordaPorSegundo: 14,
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
  /** Um reflexo macio que atravessa o bloco; na área pronta, a área inteira. */
  brilho: {
    segundos: 0.55,
    /** Tantos blocos brilham ao mesmo tempo; os outros só tocam a nota. */
    reserva: 3,
    elevacaoEmMetros: 0.03,
    /** A claridade que ela soma, no máximo. Quanto mais claro o piso, menos: nunca vira branco. */
    forca: 0.35,
    cor: 0xfff0c0,
    /** O meio da faixa e a borda macia dela, uns 20 cm, em parte do bloco. */
    meio: 0.03,
    borda: 0.14,
    /** Na beira do bloco a luz some nesta distância, para não aparecer o quadrado. */
    beiraDoBlocoEmMetros: 0.2,
    rastro: { largura: 0.35, forca: 0.2 },
  },
  /** Na área pronta a faixa anda mais rápido, e cobre até tantos blocos. */
  area: { reserva: 900, segundosPorBloco: 0.09 },
} as const;

/** O peso da cabeça: no lodo grosso treme, inclina e atrasa; no limpo, desliza. */
export const PESO_DO_ESCOVAO = {
  tremorEmMetros: 0.006,
  inclinacaoParaFrenteEmRadianos: 0.07,
  /** Com a onda cheia a cabeça deita para trás e treme mais. */
  inclinacaoDaOndaEmRadianos: 0.06,
  tremorDaOndaEmMetros: 0.004,
  /** No lodo que sai de primeira o peso é só esta parte. */
  pesoDoLodoFino: 0.35,
  mudancaPorSegundo: 9,
  /** Quanto a cabeça segue o giro da pessoa por segundo, no lodo grosso e no chão limpo. */
  acompanhamentoDoGrosso: 9,
  acompanhamentoDoLimpo: 22,
} as const;

/** As abas crescem até a largura da faixa e dobram no vão estreito. */
export const ABAS = {
  /** O corpo do meio, que não estica: esta parte da largura do modelo. */
  parteDoCorpo: 0.5,
  menorEsticada: 0.1,
  /** Dobrada, a sobra da aba recolhe esta parte e vai para trás esta outra. */
  parteQueRecolhe: 0.9,
  parteQueVaiParaTras: 0.85,
  dobraPorSegundo: 12,
  passoEmMetros: 0.15,
  folgaEmMetros: 0.03,
} as const;

/** A altura da cabeça na tela, e o quanto ela recua. */
export const ESCOVAO_NA_TELA = {
  alturaMaxima: 0.21,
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
