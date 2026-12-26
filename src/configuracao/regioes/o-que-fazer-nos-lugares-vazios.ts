// O que se monta ou planta em cada lugar vazio da feira e do parque.

/** O que se faz em cada lugar vazio, pelo `id` dele no mapa. Não se deduz do modelo. */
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

/** As 10 árvores, os 8 canteiros e o balanço do parque: do mais barato ao mais caro. */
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
