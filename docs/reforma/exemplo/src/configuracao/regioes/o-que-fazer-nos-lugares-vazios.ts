// O que a pessoa faz em cada lugar vazio da feira e do parque, e quanto custa.
// A chave é o `id` do lugar no mapa. Não se deduz do modelo.

/** A vantagem de ter montado: materiais que vendem mais caro, ou andar mais depressa. */
export type Vantagem = { tipo: 'vender'; materiais: readonly string[] } | { tipo: 'andar' };

export interface AcaoNoLugar {
  /** O texto que a mira mostra. */
  chaveDoNome: string;
  preco: number;
  vantagem?: Vantagem;
  /** Plantar em vez de montar: muda o texto e a marca no chão, que vira terra. */
  plantar?: boolean;
}

type Acoes = Record<string, AcaoNoLugar>;

const FRUTAS: Vantagem = { tipo: 'vender', materiais: ['wood', 'leaves'] };
const PEIXES: Vantagem = { tipo: 'vender', materiais: ['bottles', 'metal'] };
const PASTEL: Vantagem = { tipo: 'andar' };

const barraca = (nome: string, preco: number, vantagem: Vantagem): AcaoNoLugar => ({
  chaveDoNome: `repair.${nome}`,
  preco,
  vantagem,
});

const BARRACAS_DA_FEIRA: Acoes = {
  'stall-1': barraca('stallFruit', 400, FRUTAS),
  'stall-2': barraca('stallFish', 500, PEIXES),
  'stall-3': barraca('stallPastel', 700, PASTEL),
  'stall-4': barraca('stallFruit', 900, FRUTAS),
  'stall-5': barraca('stallFish', 1_200, PEIXES),
  'stall-6': barraca('stallPastel', 1_500, PASTEL),
  'stall-7': barraca('stallFruit', 2_000, FRUTAS),
  'stall-8': barraca('stallFish', 2_600, PEIXES),
};

const ARVORES = { quantidade: 10, primeiroPreco: 800, aumentoPorUnidade: 400 };
const CANTEIROS = { quantidade: 8, primeiroPreco: 500, aumentoPorUnidade: 250 };

/** Uma fila de plantas iguais, da mais barata para a mais cara. */
function plantas(id: string, chaveDoNome: string, fila: typeof ARVORES): Acoes {
  const acoes: Acoes = {};
  for (let i = 0; i < fila.quantidade; i++) {
    const preco = fila.primeiroPreco + i * fila.aumentoPorUnidade;
    acoes[`${id}-${i + 1}`] = { plantar: true, chaveDoNome, preco };
  }
  return acoes;
}

const BRINQUEDOS_DO_PARQUE: Acoes = {
  'swing-1': { chaveDoNome: 'repair.swing', preco: 6_000 },
  'slide-1': { chaveDoNome: 'repair.slide', preco: 7_000 },
  'seesaw-1': { chaveDoNome: 'repair.seesaw', preco: 5_500 },
};

export const ACOES_NOS_LUGARES: Readonly<Acoes> = {
  ...plantas('tree', 'repair.tree', ARVORES),
  ...plantas('flowers', 'repair.flowers', CANTEIROS),
  ...BRINQUEDOS_DO_PARQUE,
  ...BARRACAS_DA_FEIRA,
};

/** O quanto cada barraca montada ajuda. */
export const AJUDA_DA_BARRACA = {
  aumentoNaVenda: 0.08,
  aumentoNoPasso: 0.05,
  /** Ela cresce de baixo para cima neste tempo. */
  montarEmSegundos: 1.6,
} as const;
