// Os 8 consertos da praça: um por área, na ordem das áreas.
import type { NomeDoModelo } from '#configuracao/cena/modelos';

export interface RegrasDoConserto {
  /** Peça quebrada e peça inteira, como no registro de modelos. */
  quebrado: NomeDoModelo;
  inteiro: NomeDoModelo;
  /** O que a pessoa vê no texto (chave de `locales`). */
  chaveDoNome: string;
  x: number;
  z: number;
  rotationY: number;
  precoEmDinheiro: number;
  /** Montar uma peça nova em vez de consertar uma quebrada (as barracas da feira). */
  montar?: boolean;
  /** Plantar (árvore, canteiro): muda o texto e a marca no chão. */
  plant?: boolean;
  /** O `id` do lugar no mapa, quando a peça nasce de um. */
  idDoLugar?: string;
}

export const CONSERTOS: readonly RegrasDoConserto[] = [
  {
    quebrado: 'bench-broken',
    inteiro: 'bench',
    chaveDoNome: 'repair.bench',
    x: 3.8,
    z: 11.2,
    rotationY: 0,
    precoEmDinheiro: 15,
  },
  {
    quebrado: 'cafe-table-broken',
    inteiro: 'cafe-table',
    chaveDoNome: 'repair.cafeTable',
    x: -15.5,
    z: 11.5,
    rotationY: 0,
    precoEmDinheiro: 50,
  },
  {
    quebrado: 'popcorn-cart-broken',
    inteiro: 'popcorn-cart',
    chaveDoNome: 'repair.popcornCart',
    x: -15.5,
    z: -0.5,
    rotationY: 1.57,
    precoEmDinheiro: 300,
  },
  {
    quebrado: 'planter-square-broken',
    inteiro: 'planter-square',
    chaveDoNome: 'repair.planter',
    x: -15.5,
    z: -19.5,
    rotationY: 0,
    precoEmDinheiro: 1_200,
  },
  {
    quebrado: 'swing-broken',
    inteiro: 'swing',
    chaveDoNome: 'repair.swing',
    x: 3.5,
    z: -19.5,
    rotationY: 0,
    precoEmDinheiro: 3_500,
  },
  {
    quebrado: 'bus-stop-broken',
    inteiro: 'bus-stop',
    chaveDoNome: 'repair.busStop',
    x: 15.5,
    z: -19.5,
    rotationY: 3.14,
    precoEmDinheiro: 10_000,
  },
  {
    quebrado: 'lamp-post-broken',
    inteiro: 'lamp-post',
    chaveDoNome: 'repair.lampPost',
    x: 15.5,
    z: -0.5,
    rotationY: 0,
    precoEmDinheiro: 20_000,
  },
  {
    quebrado: 'fountain-broken',
    inteiro: 'fountain',
    chaveDoNome: 'repair.fountain',
    x: 15.5,
    z: 11.5,
    rotationY: 0,
    precoEmDinheiro: 45_000,
  },
];

/** Em volta do conserto não pode haver lodo nem monte (vale lodo e monte). */
export const CONSERTO = {
  raioLimpoEmMetros: 2.5,
  alcanceEmMetros: 2.5,
  /** Barraca e brinquedo pedem a mira neles, a até esta distância; `meiaLargura` é a folga da mira. */
  montar: { alcanceEmMetros: 3, meiaLarguraEmMetros: 1.3 },
  /** Segurar o E, com a peça encaixando em três tempos. */
  seguradaEmSegundos: 2.4,
  encaixeEmSegundos: [0.7, 1.4, 2.1],
  /** A peça nova começa nesta altura e desce um tanto em cada tempo. */
  alturaDaPecaEmMetros: 0.6,
  descidaEmSegundos: 0.12,
  /** Pedaço do dinheiro que volta como caixinha, se há morador perto. */
  parteDaDevolucao: 0.1,
  agradecimentoDoMoradorEmMetros: 12,
  trocaEmSegundos: 0.5,
} as const;
