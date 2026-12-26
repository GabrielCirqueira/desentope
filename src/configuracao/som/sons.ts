// A lista dos sons: arquivo, volume e variação de cada um.
export interface Som {
  arquivos: readonly string[];
  volume: number;
  /** Com os canais lotados, o menor cede o lugar: prêmio, venda, puxada, ambiente. */
  prioridade: 0 | 1 | 2 | 3;
  /** Sons da praça passam pelo volume "Ambiente". */
  canal?: 'ambience';
  /** Quanto o tom varia a cada toque (largura total). Sem isto, `AUDIO` vale; 0 não varia (fala, fanfarra). */
  espalhamentoDaInclinacao?: number;
}

/** Sons novos variam o tom em até 4%. */
const ESPALHAMENTO = 0.08;
const PREMIO = 3;
const VENDA = 2;
const PUXADA = 1;
const AMBIENTE = 0;

const sfx = (caminho: string) => `audio/sfx/${caminho}.wav`;
const ogg = (caminho: string) => `audio/sfx/${caminho}.ogg`;
/** `name_1.ogg`, `name_2.ogg`… (os sons da cidade). */
const fresco = (
  caminho: string,
  quantidade: number,
  volume: number,
  prioridade: Som['prioridade'],
): Som => ({
  arquivos: Array.from({ length: quantidade }, (_, i) => ogg(`${caminho}_${i + 1}`)),
  volume,
  prioridade,
  espalhamentoDaInclinacao: ESPALHAMENTO,
});
/** Um arquivo só, sem variar o tom: fanfarras, falas e avisos. */
const simples = (caminho: string, volume: number, prioridade: Som['prioridade']): Som => ({
  arquivos: [ogg(caminho)],
  volume,
  prioridade,
  espalhamentoDaInclinacao: 0,
});
const um = (caminho: string, volume: number, prioridade: Som['prioridade']): Som => ({
  arquivos: [sfx(caminho)],
  volume,
  prioridade,
});
/** `name_1.wav`, `name_2.wav`… */
const numerado = (caminho: string, quantidade: number) =>
  Array.from({ length: quantidade }, (_, i) => sfx(`${caminho}_${i + 1}`));
const muitos = (
  caminho: string,
  quantidade: number,
  volume: number,
  prioridade: Som['prioridade'],
): Som => ({
  arquivos: numerado(caminho, quantidade),
  volume,
  prioridade,
});
const ciclo = (caminho: string, volume: number): Som => ({
  arquivos: [sfx(caminho)],
  volume,
  prioridade: AMBIENTE,
});
/** Contínuos e toques do ambiente (`public/audio/ambient/LEIA.md`). */
const natureza = (nome: string, volume: number): Som => ({
  arquivos: [`audio/ambient/loops/${nome}_loop.ogg`],
  volume,
  prioridade: AMBIENTE,
  canal: 'ambience',
});
/** Os contínuos de cada região de fora (`public/audio/ambient/loops/feira.ogg`). */
const regiao = (nome: string, volume: number): Som => ({
  arquivos: [`audio/ambient/loops/${nome}.ogg`],
  volume,
  prioridade: AMBIENTE,
  canal: 'ambience',
});
const vida = (nome: string, quantidade: number): Som => ({
  arquivos: Array.from({ length: quantidade }, (_, i) => `audio/ambient/life/${nome}_${i + 1}.wav`),
  volume: 1,
  prioridade: AMBIENTE,
  canal: 'ambience',
});

// As músicas ficam em music.ts. `npm run audio:check` aponta o que falta.
export const SONS = {
  pullLeaves: muitos('monte/folhas', 4, 0.8, PUXADA),
  pullBags: muitos('monte/sacolas', 4, 0.9, PUXADA),
  pullBottles: muitos('monte/garrafas', 3, 0.8, PUXADA),
  pullMud: muitos('monte/lama', 4, 1, PUXADA),
  pullWood: muitos('monte/madeira', 4, 0.9, PUXADA),
  pullTires: muitos('monte/pneus', 4, 0.9, PUXADA),
  pullMetal: muitos('monte/metal', 3, 0.7, PUXADA),
  pullConcrete: muitos('monte/concreto', 3, 1, PUXADA),
  hand: um('tools/hand', 0.3, PUXADA),
  shovel: um('tools/shovel', 0.35, PUXADA),
  hook: um('tools/hook', 0.3, PUXADA),
  hose: um('tools/hose', 0.35, PUXADA),
  suction: ciclo('succao/puxando_loop', 0.4),
  waterWhirl: um('water/whirl', 0.6, AMBIENTE),
  /** Ralo liberado: a mesma água, baixa, como presa debaixo da grade. */
  drainReady: um('water/whirl', 0.22, AMBIENTE),
  stepStone: muitos('passos/calcada', 3, 0.5, AMBIENTE),
  stepWater: muitos('passos/agua', 3, 0.5, AMBIENTE),
  /** No lodo: o passo molhado, tocado mais grave. */
  stepSludge: muitos('passos/molhado', 3, 0.55, AMBIENTE),
  // A ferramenta de chão: um contínuo por tipo e o prêmio a cada 1% da praça.
  floorScrub: ciclo('lavar/esfregar_loop', 0.45),
  floorBroom: ciclo('varrer/vassoura_loop', 0.45),
  floorJet: ciclo('lavar/jato_loop', 0.45),
  cleanStep: muitos('lavar/limpo', 3, 0.25, PREMIO),
  cleanQuarter: um('prizes/achievement', 0.8, PREMIO),
  // As atividades da praça.
  pick: {
    arquivos: ['papel', 'plastico', 'garrafa', 'lata', 'folha'].flatMap((que) =>
      numerado(`catar/${que}`, que === 'garrafa' ? 3 : 4),
    ),
    volume: 0.6,
    prioridade: PUXADA,
  },
  sweep: um('plaza/sweep', 0.3, AMBIENTE),
  blower: um('plaza/blower', 0.35, AMBIENTE),
  scrub: um('plaza/scrub', 0.4, AMBIENTE),
  bigStrain: ciclo('arrancar/forca_loop', 0.5),
  bigRelease: muitos('arrancar/solta', 3, 0.7, PUXADA),
  truck: muitos('arrancar/cai_no_caminhao', 4, 0.9, VENDA),
  drainOpen: muitos('ralo/grade_abre', 4, 0.7, VENDA),
  drainWhirl: muitos('ralo/redemoinho', 3, 0.7, VENDA),
  areaClean: muitos('ralo/area_limpa', 4, 0.8, PREMIO),
  sell: muitos('loja/vender', 4, 0.7, VENDA),
  buy: muitos('loja/comprar', 4, 0.7, VENDA),
  shopOpen: muitos('loja/abrir', 4, 0.6, VENDA),
  button: muitos('menu/clique', 3, 0.5, VENDA),
  noMoney: muitos('menu/nao_pode', 4, 0.6, VENDA),
  coin: um('ui/coin', 0.6, VENDA),
  backpackFull: muitos('achados/mochila_cheia', 4, 0.6, VENDA),
  prizeRare: muitos('achados/raro', 3, 0.8, PREMIO),
  /** A pista de um raro escondido por perto: o mesmo prêmio, bem baixo. */
  rareHint: muitos('achados/raro', 3, 0.2, PREMIO),
  prizeTool: um('prizes/tool', 0.7, PREMIO),
  prizeAchievement: um('prizes/achievement', 0.6, PREMIO),
  prizeCount: um('prizes/count', 0.8, PREMIO),
  wind: natureza('vento', 1),
  city: natureza('cidade', 1),
  stillWater: natureza('agua_parada', 1),
  runningWater: natureza('agua_correndo', 0.75),
  birdsong: natureza('passaros', 1),
  chatter: natureza('conversa', 0.7),
  fountain: natureza('fonte', 1),
  crickets: natureza('grilos', 1),
  bird: vida('passaro', 4),
  dog: vida('cachorro', 3),
  bike: vida('bicicleta', 3),
  bell: vida('sino', 3),
  // Lotes 9 e 10 (`docs/historico/importados/sons-lote-10.md`).
  curtainDown: simples('regiao/cortina_1', 0.7, VENDA),
  curtainUp: simples('regiao/cortina_2', 0.7, VENDA),
  cityClean: simples('festa/cidade_limpa', 0.9, PREMIO),
  regionClean: simples('festa/regiao_limpa', 0.85, PREMIO),
  fireworks: simples('festa/fogos', 0.6, PREMIO),
  hammer: fresco('conserto/martelada', 4, 0.7, VENDA),
  piano: fresco('arrancar/piano', 3, 0.7, PUXADA),
  poolDeflate: fresco('arrancar/piscina', 2, 0.7, PUXADA),
  arcade: simples('arrancar/fliperama', 0.7, VENDA),
  stallBuild: fresco('conserto/barraca', 2, 0.7, VENDA),
  plank: fresco('loja/tabua', 4, 0.6, VENDA),
  pry: fresco('loja/pe_de_cabra', 3, 0.6, VENDA),
  steelDoor: fresco('loja/porta_aco', 2, 0.7, VENDA),
  coinsBounce: fresco('loja/moedas_saltando', 2, 0.6, VENDA),
  rent: fresco('loja/aluguel', 2, 0.6, VENDA),
  spade: simples('plantio/cravar', 0.7, VENDA),
  plant: fresco('plantio/plantar', 2, 0.7, VENDA),
  water: fresco('plantio/regar', 3, 0.6, VENDA),
  cartRoll: { arquivos: [ogg('carrinho/rodando_loop')], volume: 0.5, prioridade: AMBIENTE },
  swing: fresco('brinquedos/balanco', 2, 0.6, VENDA),
  seesaw: fresco('brinquedos/gangorra', 2, 0.6, VENDA),
  slide: fresco('brinquedos/escorregador', 2, 0.6, VENDA),
  gazebo: simples('brinquedos/coreto', 0.6, VENDA),
  kidLaugh: fresco('brinquedos/crianca_ri', 2, 0.5, VENDA),
  requestOffer: simples('chamado/oferta', 0.6, VENDA),
  requestAccept: simples('chamado/aceitar', 0.6, VENDA),
  requestDone: simples('chamado/concluir', 0.7, PREMIO),
  cardKey: simples('menu/cartao', 0.5, VENDA),
  vendor: {
    arquivos: ['laranja', 'pastel', 'peixe'].map((que) => ogg(`feira/vendedor_${que}`)),
    volume: 0.7,
    prioridade: AMBIENTE,
    espalhamentoDaInclinacao: 0,
  },
  stepDirt: fresco('passos/terra', 4, 0.5, AMBIENTE),
  stepGrass: muitos('passos/grama', 4, 0.5, AMBIENTE),
  stepDeck: muitos('passos/deck', 4, 0.5, AMBIENTE),
  backpackIn: muitos('catar/mochila', 4, 0.25, PUXADA),
  suctionIn: muitos('succao/entrou', 4, 0.4, PUXADA),
  rakeLoop: ciclo('varrer/rastelo_loop', 0.4),
  blowerLoop: ciclo('varrer/soprador_loop', 0.4),
  marketAmbience: regiao('feira', 0.8),
  parkAmbience: regiao('parque', 0.8),
} as const satisfies Record<string, Som>;

export type NomeDoSom = keyof typeof SONS;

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
  somContinuoEmEmSegundos: 0.06,
  somContinuoParaForaEmSegundos: 0.2,
  /** O contínuo da ferramenta fica até esta fração mais agudo correndo. */
  inclinacaoDaVelocidade: 0.04,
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
  /** Passando no já limpo, a ferramenta soa a esta parte do volume. */
  volumeDaPassadaLimpa: 0.35,
} as const;
