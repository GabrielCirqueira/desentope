// Os brinquedos do parque (lote 10, tópico 193): E perto de um deles já montado o usa.
export const BRINQUEDOS = {
  alcanceEmMetros: 2.6,
  /** O coreto fica no meio do parque, no mapa (`region-park.json`). */
  gazebo: { id: 'gazebo', x: 0, z: 0, alcanceEmMetros: 4 },
  /** Os lugares do mapa que viram brinquedo depois de montados. */
  idsDoLugar: ['swing-1', 'slide-1', 'seesaw-1'],
} as const;

/** Banco consertado, em qualquer região: E senta (tópico 165). Não conta como brinquedo. */
export const BANCO = { id: 'bench', alcanceEmMetros: 2.4, model: 'bench' } as const;

/** Peças consertadas em que E senta ou balança, na praça e fora dela: o modelo inteiro e o movimento. */
export const ASSENTOS = [
  { model: 'bench', id: 'bench' },
  { model: 'cafe-table', id: 'cafe' },
  { model: 'swing', id: 'swing-plaza' },
] as const;

export const IDS_DO_BRINQUEDO = [...BRINQUEDOS.idsDoLugar, BRINQUEDOS.gazebo.id] as const;

/** O movimento da câmera em cada brinquedo: só a altura (e um pouco de inclinação), sem mexer na pessoa. */
export const PASSEIOS_DO_BRINQUEDO: Record<
  string,
  {
    segundos: number;
    alturaEmMetros: number;
    inclinacaoEmRadianos: number;
    tipo: 'swing' | 'descent' | 'hop';
    /** Fica nele até a pessoa andar (tópico 165). */
    segurada?: boolean;
  }
> = {
  'swing-1': { segundos: 2.6, alturaEmMetros: 0.55, inclinacaoEmRadianos: 0.07, tipo: 'swing' },
  'slide-1': { segundos: 1.4, alturaEmMetros: 1.5, inclinacaoEmRadianos: -0.12, tipo: 'descent' },
  'seesaw-1': { segundos: 1.8, alturaEmMetros: 0.3, inclinacaoEmRadianos: 0.04, tipo: 'swing' },
  gazebo: { segundos: 1.2, alturaEmMetros: 0.5, inclinacaoEmRadianos: 0, tipo: 'hop' },
  banco: {
    segundos: 0,
    alturaEmMetros: -0.55,
    inclinacaoEmRadianos: 0.02,
    tipo: 'hop',
    segurada: true,
  },
  cafe: {
    segundos: 0,
    alturaEmMetros: -0.5,
    inclinacaoEmRadianos: 0.02,
    tipo: 'hop',
    segurada: true,
  },
  'swing-plaza': {
    segundos: 2.4,
    alturaEmMetros: -0.55,
    inclinacaoEmRadianos: 0.12,
    tipo: 'swing',
    segurada: true,
  },
};

/** Sentar: em quanto tempo a câmera chega ao lugar e o quanto se anda para levantar. */
export const SENTAR = {
  assentamentoEmSegundos: 0.35,
  posicaoEmMetros: 0.08,
  golpeEmMetros: 0.75,
  /** Onde se senta em relação ao meio da peça, por assento. */
  desvios: { bench: [0.65, 0.15], cafe: [0, 0.85], 'swing-plaza': [0, 0] } as Record<
    string,
    readonly [number, number]
  >,
} as const;
/** Quantas idas e vindas o balanço e a gangorra dão no tempo todo. */
export const CICLOS_DO_PASSEIO_DO_BRINQUEDO = 2;

/** O aluguel das barracas da feira (tópico 188): junta até o limite e se recebe passando perto. */
export const ALUGUEL_DA_BARRACA = {
  aluguelPorParteDoMinuto: 0.02,
  maximoEmMinutos: 8,
  passadaEmMetros: 3,
} as const;
