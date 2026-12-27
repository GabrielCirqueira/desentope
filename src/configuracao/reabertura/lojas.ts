// As 8 lojas da praça: uma por área, na fachada mais perto dela.
import type { NomeDoModelo } from '#configuracao/cena/modelos';

/** O que a loja aberta dá, para sempre. */
export type IdDaVantagem =
  | 'pace' // andar e correr mais rápido
  | 'backpack' // mochila maior
  | 'streakHold' // "Sem parar" espera mais antes de cair
  | 'cheapRepairs' // consertos mais baratos
  | 'rareMap' // quantos raros faltam por área
  | 'requestPay' // chamados pagam mais
  | 'strength' // Força maior
  | 'fullLoad'; // carga cheia paga mais

export interface RegrasDaLoja {
  /** A fachada que a loja aberta troca, e a loja nova. */
  aberto: NomeDoModelo;
  chaveDoNome: string;
  vantagem: IdDaVantagem;
  /** Posição e giro da fachada (e da porta de aço, na mesma posição). */
  x: number;
  y: number;
  z: number;
  rotationY: number;
  precoEmDinheiro: number;
}

export const LOJAS: readonly RegrasDaLoja[] = [
  {
    aberto: 'shop-bakery',
    chaveDoNome: 'shop.bakery',
    vantagem: 'pace',
    x: 0,
    y: 0.6,
    z: 30,
    rotationY: Math.PI,
    precoEmDinheiro: 70,
  },
  {
    aberto: 'shop-market',
    chaveDoNome: 'shop.market',
    vantagem: 'backpack',
    x: -26,
    y: 0.6,
    z: 8,
    rotationY: Math.PI / 2,
    precoEmDinheiro: 300,
  },
  {
    aberto: 'shop-icecream',
    chaveDoNome: 'shop.icecream',
    vantagem: 'streakHold',
    x: -26,
    y: 0.6,
    z: -8,
    rotationY: Math.PI / 2,
    precoEmDinheiro: 1_500,
  },
  {
    aberto: 'shop-florist',
    chaveDoNome: 'shop.florist',
    vantagem: 'cheapRepairs',
    x: -26,
    y: 0.6,
    z: -16,
    rotationY: Math.PI / 2,
    precoEmDinheiro: 5_500,
  },
  {
    aberto: 'shop-bookstore',
    chaveDoNome: 'shop.bookstore',
    vantagem: 'rareMap',
    x: 0,
    y: 0.6,
    z: -30,
    rotationY: 0,
    precoEmDinheiro: 16_000,
  },
  {
    aberto: 'shop-barber',
    chaveDoNome: 'shop.barber',
    vantagem: 'requestPay',
    x: 12,
    y: 0.6,
    z: -30,
    rotationY: 0,
    precoEmDinheiro: 48_000,
  },
  {
    aberto: 'shop-pharmacy',
    chaveDoNome: 'shop.pharmacy',
    vantagem: 'strength',
    x: 26,
    y: 0.6,
    z: -4,
    rotationY: -Math.PI / 2,
    precoEmDinheiro: 100_000,
  },
  {
    aberto: 'shop-bar',
    chaveDoNome: 'shop.bar',
    vantagem: 'fullLoad',
    x: 26,
    y: 0.6,
    z: 4,
    rotationY: -Math.PI / 2,
    precoEmDinheiro: 220_000,
  },
];

export const LOJA = {
  /** Distância da fachada até o ponto de uso, para o lado da praça. */
  desvioDaPortaEmMetros: 2.6,
  alcanceEmMetros: 2.4,
  /** Uma tábua a cada tanto segurando; na terceira cai o cartaz e a lama. */
  tabuaEmSegundos: 0.6,
  tabuas: 3,
  /** Depois das tábuas, a porta sobe neste tempo. */
  portaDeEnrolarEmSegundos: 0.9,
  /** Aluguel: por minuto, uma fração do preço; junta até o limite. */
  aluguelPorParteDoMinuto: 0.006,
  aluguelMaximoEmMinutos: 8,
  /** Só se recebe com pelo menos isto juntado: nada de "+$1" a cada passada. */
  aluguelMinimoEmMinutos: 1,
  aluguelMinimoEmDinheiro: 2,
  passadaDoAluguelEmMetros: 3,
} as const;

/** As vantagens. Cada uma é um multiplicador ou um acréscimo, somado em regras/reabertura/vantagens-das-lojas.ts. */
export const VANTAGENS = {
  fatorDoRitmo: 1.1,
  fatorDaMochila: 1.15,
  seguradaDaSequenciaEmSegundos: 0.8,
  descontoDoConserto: 0.15,
  fatorDoPagamentoDoPedido: 1.25,
  fatorDaForca: 1.1,
  bonusDaCargaCheia: 0.2,
} as const;
