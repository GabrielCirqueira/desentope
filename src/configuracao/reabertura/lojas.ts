// As 8 lojas da praça (lote 9, tópico 162): uma por área, na fachada mais perto dela.
import type { ModelName } from '#configuracao/cena/modelos';

/** O que a loja aberta dá, para sempre. */
export type PerkId =
  | 'pace' // andar e correr mais rápido
  | 'backpack' // mochila maior
  | 'streakHold' // "Sem parar" espera mais antes de cair
  | 'cheapRepairs' // consertos mais baratos
  | 'rareMap' // quantos raros faltam por área
  | 'requestPay' // chamados pagam mais
  | 'strength' // Força maior
  | 'fullLoad'; // carga cheia paga mais

export interface ShopRules {
  /** A fachada que a loja aberta troca, e a loja nova. */
  open: ModelName;
  nameKey: string;
  perk: PerkId;
  /** Posição e giro da fachada (e da porta de aço, na mesma posição). */
  x: number;
  y: number;
  z: number;
  rotationY: number;
  priceDollars: number;
}

export const SHOPS: readonly ShopRules[] = [
  {
    open: 'shop-bakery',
    nameKey: 'shop.bakery',
    perk: 'pace',
    x: 0,
    y: 0.6,
    z: 30,
    rotationY: Math.PI,
    priceDollars: 70,
  },
  {
    open: 'shop-market',
    nameKey: 'shop.market',
    perk: 'backpack',
    x: -26,
    y: 0.6,
    z: 8,
    rotationY: Math.PI / 2,
    priceDollars: 300,
  },
  {
    open: 'shop-icecream',
    nameKey: 'shop.icecream',
    perk: 'streakHold',
    x: -26,
    y: 0.6,
    z: -8,
    rotationY: Math.PI / 2,
    priceDollars: 1_500,
  },
  {
    open: 'shop-florist',
    nameKey: 'shop.florist',
    perk: 'cheapRepairs',
    x: -26,
    y: 0.6,
    z: -16,
    rotationY: Math.PI / 2,
    priceDollars: 5_500,
  },
  {
    open: 'shop-bookstore',
    nameKey: 'shop.bookstore',
    perk: 'rareMap',
    x: 0,
    y: 0.6,
    z: -30,
    rotationY: 0,
    priceDollars: 16_000,
  },
  {
    open: 'shop-barber',
    nameKey: 'shop.barber',
    perk: 'requestPay',
    x: 12,
    y: 0.6,
    z: -30,
    rotationY: 0,
    priceDollars: 48_000,
  },
  {
    open: 'shop-pharmacy',
    nameKey: 'shop.pharmacy',
    perk: 'strength',
    x: 26,
    y: 0.6,
    z: -4,
    rotationY: -Math.PI / 2,
    priceDollars: 100_000,
  },
  {
    open: 'shop-bar',
    nameKey: 'shop.bar',
    perk: 'fullLoad',
    x: 26,
    y: 0.6,
    z: 4,
    rotationY: -Math.PI / 2,
    priceDollars: 220_000,
  },
];

export const SHOP = {
  /** Distância da fachada até o ponto de uso, para o lado da praça. */
  doorOffsetMeters: 2.6,
  reachMeters: 2.4,
  /** Uma tábua a cada tanto segurando; na terceira cai o cartaz e a lama. */
  plankSeconds: 0.6,
  planks: 3,
  /** Depois das tábuas, a porta sobe neste tempo. */
  shutterSeconds: 0.9,
  /** Aluguel: por minuto, uma fração do preço; junta até o limite. */
  rentPerMinuteShare: 0.006,
  rentMaxMinutes: 8,
  rentPassMeters: 3,
} as const;

/** As vantagens. Cada uma é um multiplicador ou um acréscimo, lidos em `sim/perks.ts`. */
export const PERKS = {
  paceFactor: 1.1,
  backpackFactor: 1.15,
  streakHoldSeconds: 0.8,
  repairDiscount: 0.15,
  requestPayFactor: 1.25,
  strengthFactor: 1.1,
  fullLoadBonus: 0.2,
} as const;
