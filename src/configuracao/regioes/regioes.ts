// As três regiões do jogo (lote 10, tópicos 182 e 183). Cada uma é um lugar separado, com o
// próprio mapa; só uma fica carregada. Região é dado: nenhum `if` com nome de região fora daqui.

import { interpretarMapa, type Mapa } from '#configuracao/regioes/mapa';
import marketJson from './mapas/region-market.json';
import parkJson from './mapas/region-park.json';

export type IdDaRegiao = 'plaza' | 'market' | 'park';
export const IDS_DA_REGIAO: readonly IdDaRegiao[] = ['plaza', 'market', 'park'];

/** O que a região pede para abrir: áreas prontas da região anterior e dinheiro. */
export interface RegraAberta {
  from: IdDaRegiao;
  areasProntas: number;
  precoEmDinheiro: number;
}

export interface RegrasDaRegiao {
  id: IdDaRegiao;
  chaveDoNome: string;
  quantidadeDeAreas: number;
  /** Sujeira da região, na mesma unidade do contador grande da tela. */
  sujeiraDoTotal: number;
  /** A praça abre no começo. */
  aberto: RegraAberta | null;
}

/** Os preços de abertura são ponto de partida; o tópico 197 acerta. */
export const REGIOES: readonly RegrasDaRegiao[] = [
  {
    id: 'plaza',
    chaveDoNome: 'region.plaza',
    quantidadeDeAreas: 8,
    sujeiraDoTotal: 1_000_000,
    aberto: null,
  },
  {
    id: 'market',
    chaveDoNome: 'region.market',
    quantidadeDeAreas: 6,
    sujeiraDoTotal: 800_000,
    aberto: { from: 'plaza', areasProntas: 6, precoEmDinheiro: 15_000 },
  },
  {
    id: 'park',
    chaveDoNome: 'region.park',
    quantidadeDeAreas: 6,
    sujeiraDoTotal: 800_000,
    aberto: { from: 'market', areasProntas: 5, precoEmDinheiro: 60_000 },
  },
];

export const pegarRegiao = (id: IdDaRegiao): RegrasDaRegiao =>
  REGIOES.find((regiao) => regiao.id === id) ?? (REGIOES[0] as RegrasDaRegiao);

/** Onde a pessoa chega e por onde volta. */
/** Fora da praça ainda não há alagamento (186 e 191): o chão não fica molhado nem escuro. */
export const DESENHO_DA_REGIAO = { aguaSecaEmMetros: -10 } as const;

/** O quanto o lodo de cada região escurece e puxa de cor: a feira é roxa (tópico 186). */
export const TOM_DO_LODO: Record<IdDaRegiao, readonly [number, number, number]> = {
  plaza: [1, 1, 1],
  market: [0.82, 0.54, 2.65],
  park: [0.82, 1.38, 0.8],
};

/** Onde a pessoa nasce ao entrar numa região: a esta distância do portão, para dentro do mapa. */
export const ENTRADA_DA_REGIAO = { passoEmMetros: 1.5 } as const;

/** O portão da praça para cada região: perto dele, o E abre (paga) ou entra. */
export const PORTAL = {
  alcanceEmMetros: 3,
  seguradaEmSegundos: 1.2,
  metrosParaCarregarAntes: 15,
} as const;

export interface Portal {
  to: IdDaRegiao;
  x: number;
  z: number;
  /** Para onde a grade olha: para fora da praça. */
  rotationY: number;
}

/** A feira fica a leste e o parque a oeste (tópico 185), no meio de cada calçada. */
export const PORTAIS_DA_PRACA: readonly Portal[] = [
  { to: 'market', x: 23.5, z: 0, rotationY: Math.PI / 2 },
  { to: 'park', x: -23.5, z: 0, rotationY: -Math.PI / 2 },
];

export interface Portao {
  to: IdDaRegiao;
  position: readonly [number, number, number];
  rotationY: number;
}

/** Um lugar que nasce vazio (barraca, árvore, canteiro, balanço). */
export interface Lugar {
  id: string;
  /** O modelo que aparece quando a pessoa monta ou planta ali. */
  model: string;
  position: readonly [number, number, number];
  rotationY: number;
}

/** Uma área da região: o quadrado em volta do centro e o material que cobre o chão. */
export interface AreaDaRegiao {
  id: string;
  center: readonly [number, number];
  sizeMeters: number;
  material: string;
  second: string;
}

export interface MapaDaRegiao extends Mapa {
  gate: Portao;
  slots: readonly Lugar[];
  areas: readonly AreaDaRegiao[];
}

const ehRegistro = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === 'object' && valor !== null;

const ehRegiao = (valor: unknown): valor is IdDaRegiao =>
  typeof valor === 'string' && (IDS_DA_REGIAO as readonly string[]).includes(valor);

function interpretarVetor(valor: unknown, onde: string): readonly [number, number, number] {
  if (!Array.isArray(valor) || valor.length !== 3 || !valor.every(Number.isFinite)) {
    throw new Error(`${onde} tem posição inválida`);
  }
  const [x = 0, y = 0, z = 0] = valor as number[];
  return [x, y, z];
}

function interpretarPortao(bruto: unknown): Portao {
  if (!ehRegistro(bruto) || !ehRegiao(bruto.to) || typeof bruto.rotationY !== 'number') {
    throw new Error('O portão do mapa da região está incompleto');
  }
  return {
    to: bruto.to,
    position: interpretarVetor(bruto.position, 'O portão'),
    rotationY: bruto.rotationY,
  };
}

function interpretarLugar(bruto: unknown, indice: number): Lugar {
  if (
    !ehRegistro(bruto) ||
    typeof bruto.id !== 'string' ||
    typeof bruto.model !== 'string' ||
    typeof bruto.rotationY !== 'number'
  ) {
    throw new Error(`O lugar vazio ${indice} do mapa está incompleto`);
  }
  return {
    id: bruto.id,
    model: bruto.model,
    position: interpretarVetor(bruto.position, `O lugar vazio ${indice}`),
    rotationY: bruto.rotationY,
  };
}

function interpretarArea(bruto: unknown, indice: number): AreaDaRegiao {
  if (
    !ehRegistro(bruto) ||
    typeof bruto.id !== 'string' ||
    !Array.isArray(bruto.center) ||
    bruto.center.length !== 2 ||
    typeof bruto.sizeMeters !== 'number' ||
    typeof bruto.material !== 'string' ||
    typeof bruto.second !== 'string'
  ) {
    throw new Error(`A área ${indice} do mapa da região está incompleta`);
  }
  const [x = 0, z = 0] = bruto.center as number[];
  return {
    id: bruto.id,
    center: [x, z],
    sizeMeters: bruto.sizeMeters,
    material: bruto.material,
    second: bruto.second,
  };
}

/** Lê um mapa de região: o mesmo formato da praça, mais o portão e os lugares vazios. */
export function interpretarMapaDaRegiao(bruto: unknown): MapaDaRegiao {
  const mapa = interpretarMapa(bruto);
  if (!ehRegistro(bruto) || !Array.isArray(bruto.slots)) {
    throw new Error('O mapa da região não tem a lista de lugares vazios');
  }
  if (!Array.isArray(bruto.areas)) throw new Error('O mapa da região não tem a lista de áreas');
  return {
    ...mapa,
    gate: interpretarPortao(bruto.gate),
    slots: bruto.slots.map(interpretarLugar),
    areas: bruto.areas.map(interpretarArea),
  };
}

export const MAPA_DA_FEIRA: MapaDaRegiao = interpretarMapaDaRegiao(marketJson);
export const MAPA_DO_PARQUE: MapaDaRegiao = interpretarMapaDaRegiao(parkJson);

/** O que se faz em cada lugar vazio, pelo `id` dele no mapa (tópico 183). Não se deduz do modelo. */
export interface AcaoDoLugar {
  acao: 'assemble';
  /** Chave de `locales` do nome mostrado na mira. */
  chaveDoNome: string;
  precoEmDinheiro: number;
  /** A vantagem de ter montado: preço de venda de materiais, ou andar mais depressa. */
  vantagem?: { tipo: 'sell'; materials: readonly string[] } | { tipo: 'walk' };
  /** Plantar em vez de montar: texto e cor da marca no chão (terra). */
  plant?: boolean;
}

const FRUTA = { tipo: 'sell', materials: ['wood', 'leaves'] } as const;
const PEIXE = { tipo: 'sell', materials: ['bottles', 'metal'] } as const;
const PASTEL = { tipo: 'walk' } as const;

/** As 10 árvores, os 8 canteiros e o balanço do parque (tópico 192): do mais barato ao mais caro. */
function plantios(): Record<string, AcaoDoLugar> {
  const paraFora: Record<string, AcaoDoLugar> = {};
  for (let i = 0; i < 10; i++) {
    paraFora[`tree-${i + 1}`] = {
      acao: 'assemble',
      plant: true,
      chaveDoNome: 'repair.tree',
      precoEmDinheiro: 800 + i * 400,
    };
  }
  for (let i = 0; i < 8; i++) {
    paraFora[`flowers-${i + 1}`] = {
      acao: 'assemble',
      plant: true,
      chaveDoNome: 'repair.flowers',
      precoEmDinheiro: 500 + i * 250,
    };
  }
  paraFora['swing-1'] = { acao: 'assemble', chaveDoNome: 'repair.swing', precoEmDinheiro: 6_000 };
  paraFora['slide-1'] = { acao: 'assemble', chaveDoNome: 'repair.slide', precoEmDinheiro: 7_000 };
  paraFora['seesaw-1'] = { acao: 'assemble', chaveDoNome: 'repair.seesaw', precoEmDinheiro: 5_500 };
  return paraFora;
}

export const ACOES_DO_LUGAR: Readonly<Record<string, AcaoDoLugar>> = {
  ...plantios(),
  'stall-1': {
    acao: 'assemble',
    chaveDoNome: 'repair.stallFruit',
    precoEmDinheiro: 400,
    vantagem: FRUTA,
  },
  'stall-2': {
    acao: 'assemble',
    chaveDoNome: 'repair.stallFish',
    precoEmDinheiro: 500,
    vantagem: PEIXE,
  },
  'stall-3': {
    acao: 'assemble',
    chaveDoNome: 'repair.stallPastel',
    precoEmDinheiro: 700,
    vantagem: PASTEL,
  },
  'stall-4': {
    acao: 'assemble',
    chaveDoNome: 'repair.stallFruit',
    precoEmDinheiro: 900,
    vantagem: FRUTA,
  },
  'stall-5': {
    acao: 'assemble',
    chaveDoNome: 'repair.stallFish',
    precoEmDinheiro: 1_200,
    vantagem: PEIXE,
  },
  'stall-6': {
    acao: 'assemble',
    chaveDoNome: 'repair.stallPastel',
    precoEmDinheiro: 1_500,
    vantagem: PASTEL,
  },
  'stall-7': {
    acao: 'assemble',
    chaveDoNome: 'repair.stallFruit',
    precoEmDinheiro: 2_000,
    vantagem: FRUTA,
  },
  'stall-8': {
    acao: 'assemble',
    chaveDoNome: 'repair.stallFish',
    precoEmDinheiro: 2_600,
    vantagem: PEIXE,
  },
};

/** O quanto cada barraca montada ajuda. */
export const VANTAGEM_DA_BARRACA = {
  parteDoBonusDaVenda: 0.08,
  parteDoBonusDaCaminhada: 0.05,
  /** A barraca cresce de baixo para cima neste tempo. */
  crescimentoEmSegundos: 1.6,
} as const;
