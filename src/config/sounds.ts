export interface Sound {
  files: readonly string[];
  volume: number;
}

const variations = (name: string) => [1, 2, 3, 4].map((i) => `audio/${name}-${i}.wav`);

export const SOUNDS = {
  pullLeaves: { files: variations('pull-leaves'), volume: 0.7 },
  pullBags: { files: variations('pull-bags'), volume: 0.8 },
  pullBottles: { files: variations('pull-bottles'), volume: 0.7 },
  pullMud: { files: variations('pull-mud'), volume: 0.9 },
  pullWood: { files: variations('pull-wood'), volume: 0.8 },
  pullTires: { files: variations('pull-tires'), volume: 0.8 },
  pullMetal: { files: variations('pull-metal'), volume: 0.6 },
  pullConcrete: { files: variations('pull-concrete'), volume: 0.9 },
  hose: { files: ['audio/hose.wav'], volume: 0.35 },
  suction: { files: ['audio/suction.wav'], volume: 0.4 },
  drop: { files: variations('drop'), volume: 0.6 },
  coin: { files: ['audio/coin.wav'], volume: 0.6 },
  buy: { files: ['audio/buy.wav'], volume: 0.6 },
  music: { files: ['audio/music.wav'], volume: 0.5 },
  ambience: { files: ['audio/ambience.wav'], volume: 0.4 },
  backpackFull: { files: ['audio/backpack-full.wav'], volume: 0.5 },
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
} as const;
