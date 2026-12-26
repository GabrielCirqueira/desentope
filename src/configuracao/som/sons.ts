export interface Sound {
  files: readonly string[];
  volume: number;
  /** Com os canais lotados, o menor cede o lugar: prêmio, venda, puxada, ambiente. */
  priority: 0 | 1 | 2 | 3;
  /** Sons da praça passam pelo volume "Ambiente". */
  bus?: 'ambience';
  /** Quanto o tom varia a cada toque (largura total). Sem isto, `AUDIO` vale; 0 não varia (fala, fanfarra). */
  pitchSpread?: number;
}

/** Sons novos (lotes 9 e 10) variam o tom em até 4%. */
const SPREAD = 0.08;
const PRIZE = 3;
const SALE = 2;
const PULL = 1;
const AMBIENT = 0;

const sfx = (path: string) => `audio/sfx/${path}.wav`;
const ogg = (path: string) => `audio/sfx/${path}.ogg`;
/** `name_1.ogg`, `name_2.ogg`… (os sons do lote 10). */
const fresh = (
  path: string,
  count: number,
  volume: number,
  priority: Sound['priority'],
): Sound => ({
  files: Array.from({ length: count }, (_, i) => ogg(`${path}_${i + 1}`)),
  volume,
  priority,
  pitchSpread: SPREAD,
});
/** Um arquivo só, sem variar o tom: fanfarras, falas e avisos. */
const plain = (path: string, volume: number, priority: Sound['priority']): Sound => ({
  files: [ogg(path)],
  volume,
  priority,
  pitchSpread: 0,
});
const one = (path: string, volume: number, priority: Sound['priority']): Sound => ({
  files: [sfx(path)],
  volume,
  priority,
});
/** `name_1.wav`, `name_2.wav`… */
const numbered = (path: string, count: number) =>
  Array.from({ length: count }, (_, i) => sfx(`${path}_${i + 1}`));
const many = (path: string, count: number, volume: number, priority: Sound['priority']): Sound => ({
  files: numbered(path, count),
  volume,
  priority,
});
const loop = (path: string, volume: number): Sound => ({
  files: [sfx(path)],
  volume,
  priority: AMBIENT,
});
/** Contínuos e toques do ambiente (`public/audio/ambient/LEIA.md`). */
const nature = (name: string, volume: number): Sound => ({
  files: [`audio/ambient/loops/${name}_loop.ogg`],
  volume,
  priority: AMBIENT,
  bus: 'ambience',
});
/** Os contínuos de cada região de fora (`public/audio/ambient/loops/feira.ogg`). */
const region = (name: string, volume: number): Sound => ({
  files: [`audio/ambient/loops/${name}.ogg`],
  volume,
  priority: AMBIENT,
  bus: 'ambience',
});
const life = (name: string, count: number): Sound => ({
  files: Array.from({ length: count }, (_, i) => `audio/ambient/life/${name}_${i + 1}.wav`),
  volume: 1,
  priority: AMBIENT,
  bus: 'ambience',
});

// As músicas ficam em music.ts. `npm run audio:check` aponta o que falta.
export const SOUNDS = {
  pullLeaves: many('monte/folhas', 4, 0.8, PULL),
  pullBags: many('monte/sacolas', 4, 0.9, PULL),
  pullBottles: many('monte/garrafas', 3, 0.8, PULL),
  pullMud: many('monte/lama', 4, 1, PULL),
  pullWood: many('monte/madeira', 4, 0.9, PULL),
  pullTires: many('monte/pneus', 4, 0.9, PULL),
  pullMetal: many('monte/metal', 3, 0.7, PULL),
  pullConcrete: many('monte/concreto', 3, 1, PULL),
  hand: one('tools/hand', 0.3, PULL),
  shovel: one('tools/shovel', 0.35, PULL),
  hook: one('tools/hook', 0.3, PULL),
  hose: one('tools/hose', 0.35, PULL),
  suction: loop('succao/puxando_loop', 0.4),
  waterWhirl: one('water/whirl', 0.6, AMBIENT),
  /** Ralo liberado: a mesma água, baixa, como presa debaixo da grade. */
  drainReady: one('water/whirl', 0.22, AMBIENT),
  stepStone: many('passos/calcada', 3, 0.5, AMBIENT),
  stepWater: many('passos/agua', 3, 0.5, AMBIENT),
  /** No lodo: o passo molhado, tocado mais grave. */
  stepSludge: many('passos/molhado', 3, 0.55, AMBIENT),
  // A ferramenta de chão: um contínuo por tipo e o prêmio a cada 1% da praça.
  floorScrub: loop('lavar/esfregar_loop', 0.45),
  floorBroom: loop('varrer/vassoura_loop', 0.45),
  floorJet: loop('lavar/jato_loop', 0.45),
  cleanStep: many('lavar/limpo', 3, 0.25, PRIZE),
  cleanQuarter: one('prizes/achievement', 0.8, PRIZE),
  // As atividades da praça.
  pick: {
    files: ['papel', 'plastico', 'garrafa', 'lata', 'folha'].flatMap((what) =>
      numbered(`catar/${what}`, what === 'garrafa' ? 3 : 4),
    ),
    volume: 0.6,
    priority: PULL,
  },
  sweep: one('plaza/sweep', 0.3, AMBIENT),
  blower: one('plaza/blower', 0.35, AMBIENT),
  scrub: one('plaza/scrub', 0.4, AMBIENT),
  bigStrain: loop('arrancar/forca_loop', 0.5),
  bigRelease: many('arrancar/solta', 3, 0.7, PULL),
  truck: many('arrancar/cai_no_caminhao', 4, 0.9, SALE),
  drainOpen: many('ralo/grade_abre', 4, 0.7, SALE),
  drainWhirl: many('ralo/redemoinho', 3, 0.7, SALE),
  areaClean: many('ralo/area_limpa', 4, 0.8, PRIZE),
  sell: many('loja/vender', 4, 0.7, SALE),
  buy: many('loja/comprar', 4, 0.7, SALE),
  shopOpen: many('loja/abrir', 4, 0.6, SALE),
  button: many('menu/clique', 3, 0.5, SALE),
  noMoney: many('menu/nao_pode', 4, 0.6, SALE),
  coin: one('ui/coin', 0.6, SALE),
  backpackFull: many('achados/mochila_cheia', 4, 0.6, SALE),
  prizeRare: many('achados/raro', 3, 0.8, PRIZE),
  /** A pista de um raro escondido por perto: o mesmo prêmio, bem baixo. */
  rareHint: many('achados/raro', 3, 0.2, PRIZE),
  prizeTool: one('prizes/tool', 0.7, PRIZE),
  prizeAchievement: one('prizes/achievement', 0.6, PRIZE),
  prizeCount: one('prizes/count', 0.8, PRIZE),
  wind: nature('vento', 1),
  city: nature('cidade', 1),
  stillWater: nature('agua_parada', 1),
  runningWater: nature('agua_correndo', 0.75),
  birdsong: nature('passaros', 1),
  chatter: nature('conversa', 0.7),
  fountain: nature('fonte', 1),
  crickets: nature('grilos', 1),
  bird: life('passaro', 4),
  dog: life('cachorro', 3),
  bike: life('bicicleta', 3),
  bell: life('sino', 3),
  // Lotes 9 e 10 (`docs/historico/importados/sons-lote-10.md`).
  curtainDown: plain('regiao/cortina_1', 0.7, SALE),
  curtainUp: plain('regiao/cortina_2', 0.7, SALE),
  cityClean: plain('festa/cidade_limpa', 0.9, PRIZE),
  regionClean: plain('festa/regiao_limpa', 0.85, PRIZE),
  fireworks: plain('festa/fogos', 0.6, PRIZE),
  hammer: fresh('conserto/martelada', 4, 0.7, SALE),
  piano: fresh('arrancar/piano', 3, 0.7, PULL),
  poolDeflate: fresh('arrancar/piscina', 2, 0.7, PULL),
  arcade: plain('arrancar/fliperama', 0.7, SALE),
  stallBuild: fresh('conserto/barraca', 2, 0.7, SALE),
  plank: fresh('loja/tabua', 4, 0.6, SALE),
  pry: fresh('loja/pe_de_cabra', 3, 0.6, SALE),
  steelDoor: fresh('loja/porta_aco', 2, 0.7, SALE),
  coinsBounce: fresh('loja/moedas_saltando', 2, 0.6, SALE),
  rent: fresh('loja/aluguel', 2, 0.6, SALE),
  spade: plain('plantio/cravar', 0.7, SALE),
  plant: fresh('plantio/plantar', 2, 0.7, SALE),
  water: fresh('plantio/regar', 3, 0.6, SALE),
  cartRoll: { files: [ogg('carrinho/rodando_loop')], volume: 0.5, priority: AMBIENT },
  swing: fresh('brinquedos/balanco', 2, 0.6, SALE),
  seesaw: fresh('brinquedos/gangorra', 2, 0.6, SALE),
  slide: fresh('brinquedos/escorregador', 2, 0.6, SALE),
  gazebo: plain('brinquedos/coreto', 0.6, SALE),
  kidLaugh: fresh('brinquedos/crianca_ri', 2, 0.5, SALE),
  requestOffer: plain('chamado/oferta', 0.6, SALE),
  requestAccept: plain('chamado/aceitar', 0.6, SALE),
  requestDone: plain('chamado/concluir', 0.7, PRIZE),
  cardKey: plain('menu/cartao', 0.5, SALE),
  vendor: {
    files: ['laranja', 'pastel', 'peixe'].map((what) => ogg(`feira/vendedor_${what}`)),
    volume: 0.7,
    priority: AMBIENT,
    pitchSpread: 0,
  },
  stepDirt: fresh('passos/terra', 4, 0.5, AMBIENT),
  stepGrass: many('passos/grama', 4, 0.5, AMBIENT),
  stepDeck: many('passos/deck', 4, 0.5, AMBIENT),
  backpackIn: many('catar/mochila', 4, 0.25, PULL),
  suctionIn: many('succao/entrou', 4, 0.4, PULL),
  rakeLoop: loop('varrer/rastelo_loop', 0.4),
  blowerLoop: loop('varrer/soprador_loop', 0.4),
  marketAmbience: region('feira', 0.8),
  parkAmbience: region('parque', 0.8),
} as const satisfies Record<string, Sound>;

export type SoundName = keyof typeof SOUNDS;

/** Uma de cada vez, em fila, com a música baixa. */
export const FANFARES: readonly string[] = [
  'areaClean',
  'regionClean',
  'cityClean',
  'cleanQuarter',
  'prizeRare',
  'prizeAchievement',
  'prizeCount',
  'requestDone',
];

/** Os sons de vida das regiões (lotes 9 e 10): tempos e distâncias. */
export const SOUND_LIFE = {
  /** O vendedor fala de vez em quando, só com barraca montada. */
  vendorEverySeconds: [40, 90],
  vendorHearMeters: 30,
  vendorPanStrength: 0.8,
  /** A criança ri uma vez ao aparecer e, no máximo, a cada tanto por brinquedo. */
  kidGapSeconds: 60,
  /** O carrinho: volume e tom seguem a velocidade; abaixo disto está parado. */
  cartStopMetersPerSecond: 0.2,
  cartMinLevel: 0.35,
  cartPitchSpan: 0.25,
  /** Na praça: os canteiros e as covas das árvores são grama; o café e a pipoca, deck de madeira. */
  plazaGrass: {
    models: ['kit/sidewalk-tree', 'props/flower-bed', 'props/planter-square'],
    meters: 1.8,
  },
  plazaDeck: { models: ['props/cafe-table', 'props/popcorn-cart'], meters: 2.2 },
  /** O passo no deck vale a esta distância de uma barraca montada ou do coreto. */
  deckMeters: 2.2,
} as const;

export const AUDIO = {
  maxVoices: 24,
  minPitch: 0.94,
  maxPitch: 1.06,
  /** Puxada que só machuca a peça soa mais baixo. */
  hitVolume: 0.35,
  /** Quanto o som fica mais grave a cada estágio de rachadura. */
  crackPitchStep: 0.12,
  /** Pegador: cada peça da sequência sobe um semitom a partir desta altura. */
  comboPitchBase: 0.9,
  comboPitchStep: 1.0595,
  /** Entrada e saída dos sons contínuos, para não estalar. */
  sustainInSeconds: 0.06,
  sustainOutSeconds: 0.2,
  /** O contínuo da ferramenta fica até esta fração mais agudo correndo. */
  speedPitch: 0.04,
  /** Entre dois prêmios de 1%, no mínimo. */
  cleanStepGapSeconds: 20,
  /** O passo no lodo sai mais grave: grudento e abafado. */
  sludgeStepPitch: 0.72,
  /** O redemoinho do ralo vem logo depois da grade. */
  drainWhirlDelaySeconds: 0.6,
  /** O gancho saindo da mão: o som dele, mais baixo e mais agudo que o de prender. */
  hookThrowVolume: 0.5,
  hookThrowPitch: 1.5,
  /** Vendendo: a moeda de cada queda, o quanto ela sobe até o fim e o baque da tampa. */
  saleGapSeconds: 0.06,
  saleVolume: 0.5,
  salePitchRise: 0.9,
  lidVolume: 0.6,
  /** A marreta bate mais grave que a pá. */
  sledgePitch: 0.75,
  /** As folhas do rastelo chegam à mochila este tempo depois de soltar. */
  rakeLandSeconds: 0.45,
  /** O filtro do ambiente no começo (abafado) e com a praça toda limpa. */
  ambienceClosedHertz: 1600,
  /** Quanto o volume cresce por peça a mais numa mesma puxada, e o teto. */
  volumePerExtraPiece: 0.04,
  maxVolumeScale: 1.8,
  /** Depois de soltar uma peça, o som de "só machucou" do mesmo golpe é pulado. */
  hitMuteSeconds: 0.05,
  /** Com a loja ou a coleção abertas, o mundo soa abafado. */
  muffleHertz: 900,
  openHertz: 20_000,
  stepMeters: 0.9,
  /** Catar vários de uma vez toca no máximo isto de sons, cada um mais agudo. */
  maxPickSounds: 3,
  pickGapSeconds: 0.05,
  pickPitchStep: 0.12,
  /** O baque no caminhão soa quando o objeto grande chega a ele (o voo dura 1,2 s). */
  truckDelaySeconds: 1.1,
  /** Água acima disto, sobre o chão, troca o passo pelo chape. */
  shallowWaterMeters: 0.05,
  /** Passando no já limpo, a ferramenta soa a esta parte do volume. */
  cleanPassVolume: 0.35,
} as const;
