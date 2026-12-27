// Números do motor de som: volumes, distância, fanfarras e vozes ao mesmo tempo.

/** Uma de cada vez, em fila, com a música baixa. */
export const FANFARRAS: readonly string[] = [
  'areaClean',
  'regionClean',
  'cityClean',
  'cleanQuarter',
  'prizeRare',
  'prizeAchievement',
  'prizeCount',
  'requestDone',
];

/** Os sons de vida das regiões: tempos e distâncias. */
export const VIDA_DO_SOM = {
  /** O vendedor fala de vez em quando, só com barraca montada. */
  intervaloDoVendedorEmSegundos: [40, 90],
  escutaDoVendedorEmMetros: 30,
  forcaDoLadoDoVendedor: 0.8,
  /** A criança ri uma vez ao aparecer e, no máximo, a cada tanto por brinquedo. */
  vaoDaCriancaEmSegundos: 60,
  /** O carrinho: volume e tom seguem a velocidade; abaixo disto está parado. */
  paradaDoCarrinhoEmMetrosPorSegundo: 0.2,
  nivelMinimoDoCarrinho: 0.35,
  vaoDaInclinacaoDoCarrinho: 0.25,
  /** Na praça: os canteiros e as covas das árvores são grama; o café e a pipoca, deck de madeira. */
  gramaDaPraca: {
    models: ['kit/sidewalk-tree', 'props/flower-bed', 'props/planter-square'],
    metros: 1.8,
  },
  pisoDaPraca: { models: ['props/cafe-table', 'props/popcorn-cart'], metros: 2.2 },
  /** O passo no deck vale a esta distância de uma barraca montada ou do coreto. */
  pisoEmMetros: 2.2,
} as const;

export const AUDIO = {
  vozesMaximas: 24,
  inclinacaoMinima: 0.94,
  inclinacaoMaxima: 1.06,
  /** Puxada que só machuca a peça soa mais baixo. */
  volumeDaBatida: 0.35,
  /** Quanto o som fica mais grave a cada estágio de rachadura. */
  passoDaInclinacaoDaRachadura: 0.12,
  /** Pegador: cada peça da sequência sobe um semitom a partir desta altura. */
  baseDaInclinacaoDoCombo: 0.9,
  passoDaInclinacaoDoCombo: 1.0595,
  /** Entrada e saída dos sons contínuos, para não estalar. */
  somContinuoEmEmSegundos: 0.08,
  somContinuoParaForaEmSegundos: 0.2,
  /** Entre dois prêmios de 1%, no mínimo. */
  vaoDoPassoLimpoEmSegundos: 20,
  /** O passo no lodo sai mais grave: grudento e abafado. */
  inclinacaoDoPassoDoLodo: 0.72,
  /** O redemoinho do ralo vem logo depois da grade. */
  atrasoDoRedemoinhoDoRaloEmSegundos: 0.6,
  /** O gancho saindo da mão: o som dele, mais baixo e mais agudo que o de prender. */
  volumeDoArremessoDoGancho: 0.5,
  inclinacaoDoArremessoDoGancho: 1.5,
  /** Vendendo: a moeda de cada queda, o quanto ela sobe até o fim e o baque da tampa. */
  vaoDaVendaEmSegundos: 0.06,
  volumeDaVenda: 0.5,
  subidaDaInclinacaoDaVenda: 0.9,
  volumeDaTampa: 0.6,
  inclinacaoDoTrancoBom: 1.25,
  inclinacaoDoTrancoComum: 0.9,
  /** O objeto grande range quando cede, bem grave. */
  inclinacaoDoRangido: 0.55,
  silencioAntesDoBaqueEmSegundos: 0.08,
  /** Cada tranco do ralo soa mais agudo que o anterior. */
  trancoDoRalo: { volume: 0.7, agudoPorPasso: 0.12 },
  /** Cada leva do monte cai mais grave e mais alta, depois do tremor. */
  queda: { volume: 0.35, aumentoPorLeva: 0.2, graveza: 0.12, atrasoEmSegundos: 0.2 },
  /** Na faixa clara a pá bate mais seca. */
  inclinacaoDaPaBoa: 1.3,
  /** A peça que se solta do monte no gancho estala, baixinho. */
  estaloDoGancho: { volume: 0.3, inclinacao: 1.7 },
  /** A marreta bate mais grave que a pá. */
  inclinacaoDaMarreta: 0.75,
  /** As folhas do rastelo chegam à mochila este tempo depois de soltar. */
  pousoDoRasteloEmSegundos: 0.45,
  /** O filtro do ambiente no começo (abafado) e com a praça toda limpa. */
  ambienteFechadoEmHertz: 1600,
  /** Quanto o volume cresce por peça a mais numa mesma puxada, e o teto. */
  volumePorPecaDaExtra: 0.04,
  escalaDoVolumeMaximo: 1.8,
  /** Depois de soltar uma peça, o som de "só machucou" do mesmo golpe é pulado. */
  batidaMudaEmSegundos: 0.05,
  /** Com a loja ou a coleção abertas, o mundo soa abafado. */
  abafamentoEmHertz: 900,
  abertoEmHertz: 20_000,
  passoEmMetros: 0.9,
  /** Catar vários de uma vez toca no máximo isto de sons, cada um mais agudo. */
  sonsDaEscolhaMaxima: 3,
  vaoDaEscolhaEmSegundos: 0.05,
  passoDaInclinacaoDaEscolha: 0.12,
  /** O baque no caminhão soa quando o objeto grande chega a ele (o voo dura 1,2 s). */
  atrasoDoCaminhaoEmSegundos: 1.1,
  /** Água acima disto, sobre o chão, troca o passo pelo chape. */
  aguaRasaEmMetros: 0.05,
} as const;
