// Como o golpe do machado e da marreta aparece.

import type { DesvioDaPose } from '#configuracao/ferramentas/pa/pa-na-tela';
import type { Material } from '#configuracao/lixo/materiais';

/** Pó: grão leve, que quase flutua. */
const poDe = (cor: number): Material['particula'] => ({
  cor,
  forma: [0.7, 0.7, 0.7],
  escalaDaGravidade: 0.25,
  cambalhotaEmRadianosPorSegundo: 3,
});

/** O machado e a marreta na mão, e a peça que eles quebram. */
const POSES: Record<'axe' | 'sledgehammer', { erguido: DesvioDaPose; batido: DesvioDaPose }> = {
  axe: {
    erguido: { mover: [0.05, 0.27, 0.02], inclinacao: [0.62, 0, -0.15] },
    // O cabo não passa da linha das mãos: a cabeça vai para a frente e para baixo.
    batido: { mover: [-0.17, -0.03, -0.26], inclinacao: [0.06, 0, 0.1] },
  },
  sledgehammer: {
    erguido: { mover: [0.05, 0.28, 0.02], inclinacao: [0.65, 0, -0.1] },
    batido: { mover: [-0.16, -0.05, -0.28], inclinacao: [0.06, 0, 0.05] },
  },
};

/** A rachadura da marreta 20: um zigue-zague escuro que corre pelo chão e some. */
export const DESENHO_DA_RACHADURA = {
  trechos: 12,
  larguraEmMetros: 0.34,
  ziguezagueEmMetros: 0.22,
  elevacaoEmMetros: 0.12,
  corridaEmSegundos: 0.25,
  ficadaEmSegundos: 1.6,
  cor: 0x14100d,
} as const;

/** O que a marreta deixa no chão em volta da batida: riscos a partir do nível 3, a onda no 7. */
export const DESENHO_DO_ABALO = {
  riscos: 11,
  passos: 4,
  raioEmMetros: 2.3,
  larguraEmMetros: 0.12,
  ziguezagueEmRadianos: 0.32,
  /** Entre o centro do monte e a pessoa, a esta parte do raio dele. */
  parteDaFrente: 1.35,
  elevacaoEmMetros: 0.14,
  corridaEmSegundos: 0.12,
  ficadaEmSegundos: 1.3,
  cor: 0x14100d,
  onda: {
    deEmMetros: 0.7,
    ateEmMetros: 3.4,
    segundos: 0.55,
    /** A parte do raio que a faixa de poeira ocupa. */
    faixa: 0.6,
    lados: 48,
    /** A borda some e volta em tufos, para não parecer um anel de vidro. */
    tufos: 0.45,
    alturaEmMetros: 0.4,
    cor: 0xc9bca4,
    opacidade: 0.75,
  },
  /** O primeiro golpe depois da compra aparece deste tamanho, uma vez. */
  estreia: 1.6,
} as const;

export const DESENHO_DO_GOLPE = {
  poses: POSES,
  /** Ao encostar, a ferramenta para este instante. */
  pausaEmSegundos: 0.05,
  /** A marreta no alto: a borda dela acende. */
  borda: { cor: 0xffd23f, espessuraEmMetros: 0.007, acesaEmSegundos: 0.12 },
  poeira: 14,
  po: { axe: poDe(0xc9a878), sledgehammer: poDe(0xb8b2a6) },
  /** O machado sobe até esta parte do golpe; depois desce até encostar. */
  parteDaSubida: 0.4,
  /** A marreta volta à mão depois de bater. */
  recuperacaoEmSegundos: 0.25,
  /** Peças que se veem quebrar, em pé na frente do monte; `batidaEmMetros`: a altura da batida.
   * `casas`: em quantos pedaços abre, de lado, na altura e na profundidade. */
  pecas: {
    wood: { model: 'log', escala: 1.3, postura: 'log', casas: [2, 1, 1], batidaEmMetros: 0.6 },
    concrete: {
      model: 'concrete-block',
      escala: 2.5,
      postura: 'slab',
      casas: [2, 3, 1],
      batidaEmMetros: 0.7,
    },
  },
  /** Entre a pessoa e o centro do monte, esta parte do raio dele. */
  parteDaFrente: 1.05,
  /** Parte da altura da água que cobre a peça. */
  metrosParaAfundar: 0.12,
  /** Rachando, a madeira tomba até isto antes de abrir. */
  inclinacaoMaximaEmRadianos: 0.5,
  inclinacaoEmSegundos: 0.08,
  /** Os pedaços: tempo no ar, até sumirem, e a força com que se separam. */
  quebraEmSegundos: 1,
  encolhimentoDe: 0.75,
  espalhamentoEmMetrosPorSegundo: 2.6,
  /** Para longe de quem bate. */
  recuoEmMetrosPorSegundo: 0.9,
  elevacaoEmMetrosPorSegundo: 0.9,
  gravidadeEmMetrosPorSegundo: 6.5,
  cambalhotaEmRadianosPorSegundo: 2.6,
  /** O meio da tela fica livre: pedaço nenhum chega mais perto que isto nem passa desta parte da altura. */
  pertoDaCamera: { minimoEmMetros: 1.2, parteDaAltura: 0.15, encolheEmSegundos: 0.08 },
  /** As peças que vão para a mochila saem para o lado e baixas, em vez de cruzar a mira. */
  vooDeLado: { ladoEmMetros: 0.9, parteDoArco: 0.3 },
  /** Uma peça nova aparece depois deste tempo. */
  crescimentoEmSegundos: 0.2,
  /** Riscos do concreto: quantos, e a cor. */
  rachaduras: 6,
  corDaRachadura: 0x2a2622,
  larguraDaRachaduraEmMetros: 0.012,
  passosDaRachadura: 4,
  ziguezagueDaRachaduraEmRadianos: 0.55,
  parteDoCentroDaRachadura: 0.62,
  /** À frente da face, para as saliências do bloco não esconderem os riscos. */
  elevacaoDaRachaduraEmMetros: 0.012,
  /** Lascas por golpe, e o tremor da câmera. */
  lascas: 8,
  tremor: { axe: 0.5, sledgehammer: 1.1 },
} as const;
