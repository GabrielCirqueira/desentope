export interface Sound {
  files: readonly string[];
  volume: number;
  /** Com os canais lotados, o menor cede o lugar: prêmio, venda, puxada, ambiente. */
  priority: 0 | 1 | 2 | 3;
}

const PRIZE = 3;
const SALE = 2;
const PULL = 1;
const AMBIENT = 0;

const sfx = (path: string) => `audio/sfx/${path}.wav`;
const variations = (path: string, count: number) =>
  Array.from({ length: count }, (_, i) => sfx(`${path}-${i + 1}`));
const one = (path: string, volume: number, priority: Sound['priority']): Sound => ({
  files: [sfx(path)],
  volume,
  priority,
});
/** 4 variações para puxar um material. */
const pull = (material: string, volume: number): Sound => ({
  files: variations(`pull/pull-${material}`, 4),
  volume,
  priority: PULL,
});
/** 3 variações para a peça soltando. */
const release = (material: string): Sound => ({
  files: variations(`release/release-${material}`, 3),
  volume: 0.45,
  priority: PULL,
});

/** Os sons novos, escolhidos pelo dono (`public/audio/sfx-novos/LEIA.md`). */
const fresh = (path: string) => `audio/sfx-novos/${path}.wav`;
const loop = (path: string, volume: number): Sound => ({
  files: [fresh(path)],
  volume,
  priority: AMBIENT,
});

// Os 78 efeitos do docs/tecnico.md; as músicas ficam em music.ts. `npm run audio:check` aponta o que falta.
export const SOUNDS = {
  pullLeaves: pull('leaves', 0.7),
  pullBags: pull('bags', 0.8),
  pullBottles: pull('bottles', 0.7),
  pullMud: pull('mud', 0.9),
  pullWood: pull('wood', 0.8),
  pullTires: pull('tires', 0.8),
  pullMetal: pull('metal', 0.6),
  pullConcrete: pull('concrete', 0.9),
  releaseLeaves: release('leaves'),
  releaseBags: release('bags'),
  releaseBottles: release('bottles'),
  releaseMud: release('mud'),
  releaseWood: release('wood'),
  releaseTires: release('tires'),
  releaseMetal: release('metal'),
  releaseConcrete: release('concrete'),
  hand: one('tools/hand', 0.3, PULL),
  shovel: one('tools/shovel', 0.35, PULL),
  hook: one('tools/hook', 0.3, PULL),
  hose: one('tools/hose', 0.35, PULL),
  suction: one('tools/suction', 0.4, PULL),
  waterStill: one('water/still', 0.25, AMBIENT),
  waterDraining: one('water/draining', 0.3, AMBIENT),
  waterWhirl: one('water/whirl', 0.6, AMBIENT),
  /** Ralo liberado: a mesma água, baixa, como presa debaixo da grade. */
  drainReady: one('water/whirl', 0.22, AMBIENT),
  stepStone: one('steps/stone', 0.3, AMBIENT),
  stepWater: { files: variations('steps/water', 3), volume: 0.35, priority: AMBIENT },
  stepWood: one('steps/wood', 0.35, AMBIENT),
  ambience: one('ambience/ambience', 0.4, AMBIENT),
  // A ferramenta de chão (tópico 96): um contínuo por tipo e o prêmio a cada 1% da praça.
  floorScrub: loop('lavar/esfregar_loop', 0.45),
  floorBroom: loop('varrer/vassoura_loop', 0.45),
  floorJet: loop('lavar/jato_loop', 0.45),
  cleanStep: {
    files: [1, 2, 3].map((i) => fresh(`lavar/limpo_${i}`)),
    volume: 0.5,
    priority: PRIZE,
  },
  // As atividades da praça aberta (tópico 59).
  pick: { files: variations('plaza/pick', 3), volume: 0.45, priority: PULL },
  sweep: one('plaza/sweep', 0.3, AMBIENT),
  blower: one('plaza/blower', 0.35, AMBIENT),
  scrub: one('plaza/scrub', 0.4, AMBIENT),
  big1: one('plaza/big-1', 0.5, PULL),
  big2: one('plaza/big-2', 0.55, PULL),
  big3: one('plaza/big-3', 0.6, PULL),
  truck: one('plaza/truck', 0.8, SALE),
  drainOpen: one('plaza/drain-open', 0.6, SALE),
  drop: { files: variations('bin/drop', 4), volume: 0.6, priority: SALE },
  button: one('ui/button', 0.35, SALE),
  buy: one('ui/buy', 0.6, SALE),
  noMoney: one('ui/no-money', 0.5, SALE),
  coin: one('ui/coin', 0.6, SALE),
  backpackFull: one('ui/backpack-full', 0.5, SALE),
  prizeRare: one('prizes/rare', 0.7, PRIZE),
  /** A pista de um raro escondido por perto: o mesmo prêmio, bem baixo. */
  rareHint: one('prizes/rare', 0.18, PRIZE),
  prizeLayer: one('prizes/layer', 0.8, PRIZE),
  prizeTool: one('prizes/tool', 0.7, PRIZE),
  prizeAchievement: one('prizes/achievement', 0.6, PRIZE),
  prizeCount: one('prizes/count', 0.8, PRIZE),
} as const satisfies Record<string, Sound>;

export type SoundName = keyof typeof SOUNDS;

export const AUDIO = {
  maxVoices: 24,
  minPitch: 0.94,
  maxPitch: 1.06,
  /** Puxada que só machuca a peça soa mais baixo. */
  hitVolume: 0.35,
  /** Quanto o som fica mais grave a cada estágio de rachadura. */
  crackPitchStep: 0.12,
  /** Entrada e saída dos sons contínuos, para não estalar. */
  sustainFadeSeconds: 0.1,
  /** Quanto o volume cresce por peça a mais numa mesma puxada, e o teto. */
  volumePerExtraPiece: 0.04,
  maxVolumeScale: 1.8,
  /** Depois de soltar uma peça, o som de "só machucou" do mesmo golpe é pulado. */
  hitMuteSeconds: 0.05,
  /** Quantas quedas soam numa venda e o intervalo entre elas. */
  saleDrops: 6,
  saleDropGapSeconds: 0.33,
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
  /** Os pássaros e a cidade crescem conforme a praça volta à vida. */
  ambienceAtStart: 0.5,
} as const;
