import type { ModelName } from '#configuracao/cena/modelos';

// As bandeirinhas da feira, que sobem quando as 8 barracas estão montadas (lote 10, tópico 188).
export const MARKET_LIFE = {
  flags: 28,
  flagMeters: 0.5,
  heightMeters: 3.4,
  sagMeters: 0.8,
  colors: [0xff5a5f, 0xffd23f, 0x3bb273, 0x4d9de0, 0xe15554, 0xf8f4e3],
  /** A linha passa por trás das barracas, neste deslocamento em z, em metros. */
  behindMeters: 2.5,
  /** Sobra além da primeira e da última barraca, em metros. */
  overhangMeters: 2,
} as const;

/** As caixas de tomate e a balança ao lado de cada barraca montada (tópico 188). */
export const STALL_PROPS = {
  crate: 'crate-tomato',
  scale: 'market-scale',
  /** Deslocamento em relação ao centro da barraca, em metros (x, z). */
  crateOffset: [1.7, 0.6] as const,
  scaleOffset: [-1.6, 0.5] as const,
  /** Quem vende atrás de cada barraca: alterna entre estes modelos, de frente para a rua. */
  vendors: ['baker', 'man', 'grandma'] as readonly ModelName[],
  vendorOffset: [0, -1.1] as const,
} as const;
