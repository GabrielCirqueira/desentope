// As três regiões do jogo: o que cada uma tem e o que pede para abrir.
// Cada região é um lugar separado, com mapa próprio, e só uma fica carregada.
// Região é dado: não existe `if` com nome de região fora desta pasta.

/** O código da região. Vai para o arquivo salvo e para os mapas, por isso fica em inglês. */
export type IdDaRegiao = 'plaza' | 'market' | 'park';

export const IDS_DAS_REGIOES: readonly IdDaRegiao[] = ['plaza', 'market', 'park'];

/** O que a região pede para abrir: áreas prontas na região anterior e dinheiro. */
export interface CondicaoParaAbrir {
  regiaoAnterior: IdDaRegiao;
  areasProntas: number;
  preco: number;
}

export interface Regiao {
  id: IdDaRegiao;
  chaveDoNome: string;
  quantidadeDeAreas: number;
  /** Sujeira da região, na mesma unidade do contador grande da tela. */
  sujeiraTotal: number;
  /** Nulo: já começa aberta. */
  paraAbrir: CondicaoParaAbrir | null;
}

const PRACA: Regiao = {
  id: 'plaza',
  chaveDoNome: 'region.plaza',
  quantidadeDeAreas: 8,
  sujeiraTotal: 1_000_000,
  paraAbrir: null,
};

const FEIRA: Regiao = {
  id: 'market',
  chaveDoNome: 'region.market',
  quantidadeDeAreas: 6,
  sujeiraTotal: 800_000,
  paraAbrir: { regiaoAnterior: 'plaza', areasProntas: 6, preco: 15_000 },
};

const PARQUE: Regiao = {
  id: 'park',
  chaveDoNome: 'region.park',
  quantidadeDeAreas: 6,
  sujeiraTotal: 800_000,
  paraAbrir: { regiaoAnterior: 'market', areasProntas: 5, preco: 60_000 },
};

export const REGIOES: readonly Regiao[] = [PRACA, FEIRA, PARQUE];

export const acharRegiao = (id: IdDaRegiao): Regiao =>
  REGIOES.find((regiao) => regiao.id === id) ?? PRACA;
