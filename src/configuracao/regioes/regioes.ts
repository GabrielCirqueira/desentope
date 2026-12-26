// As três regiões do jogo. Cada uma é um lugar separado, com o
// próprio mapa; só uma fica carregada. Região é dado: nenhum `if` com nome de região fora daqui.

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

/** Os preços de abertura são ponto de partida. */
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
