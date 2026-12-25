// Os brinquedos do parque (lote 10, tópico 193): E perto de um deles já montado o usa.
export const TOYS = {
  reachMeters: 2.6,
  /** O coreto fica no meio do parque, no mapa (`region-park.json`). */
  gazebo: { id: 'gazebo', x: 0, z: 0, reachMeters: 4 },
  /** Os lugares do mapa que viram brinquedo depois de montados. */
  slotIds: ['swing-1', 'slide-1', 'seesaw-1'],
} as const;

/** Banco consertado, em qualquer região: E senta (tópico 165). Não conta como brinquedo. */
export const BENCH = { id: 'bench', reachMeters: 2.4, model: 'bench' } as const;

/** Peças consertadas em que E senta ou balança, na praça e fora dela: o modelo inteiro e o movimento. */
export const SEATS = [
  { model: 'bench', id: 'bench' },
  { model: 'cafe-table', id: 'cafe' },
  { model: 'swing', id: 'swing-plaza' },
] as const;

export const TOY_IDS = [...TOYS.slotIds, TOYS.gazebo.id] as const;

/** O movimento da câmera em cada brinquedo: só a altura (e um pouco de inclinação), sem mexer na pessoa. */
export const TOY_RIDES: Record<
  string,
  {
    seconds: number;
    heightMeters: number;
    pitchRadians: number;
    kind: 'swing' | 'descent' | 'hop';
    /** Fica nele até a pessoa andar (tópico 165). */
    hold?: boolean;
  }
> = {
  'swing-1': { seconds: 2.6, heightMeters: 0.55, pitchRadians: 0.07, kind: 'swing' },
  'slide-1': { seconds: 1.4, heightMeters: 1.5, pitchRadians: -0.12, kind: 'descent' },
  'seesaw-1': { seconds: 1.8, heightMeters: 0.3, pitchRadians: 0.04, kind: 'swing' },
  gazebo: { seconds: 1.2, heightMeters: 0.5, pitchRadians: 0, kind: 'hop' },
  bench: { seconds: 0, heightMeters: -0.55, pitchRadians: 0.02, kind: 'hop', hold: true },
  cafe: { seconds: 0, heightMeters: -0.5, pitchRadians: 0.02, kind: 'hop', hold: true },
  'swing-plaza': {
    seconds: 2.4,
    heightMeters: -0.55,
    pitchRadians: 0.12,
    kind: 'swing',
    hold: true,
  },
};

/** Sentar: em quanto tempo a câmera chega ao lugar e o quanto se anda para levantar. */
export const SEATING = {
  settleSeconds: 0.35,
  standMeters: 0.08,
  swingMeters: 0.75,
  /** Onde se senta em relação ao meio da peça, por assento. */
  offsets: { bench: [0.65, 0.15], cafe: [0, 0.85], 'swing-plaza': [0, 0] } as Record<
    string,
    readonly [number, number]
  >,
} as const;
/** Quantas idas e vindas o balanço e a gangorra dão no tempo todo. */
export const TOY_RIDE_CYCLES = 2;

/** O aluguel das barracas da feira (tópico 188): junta até o limite e se recebe passando perto. */
export const STALL_RENT = {
  rentPerMinuteShare: 0.02,
  maxMinutes: 8,
  passMeters: 3,
} as const;
