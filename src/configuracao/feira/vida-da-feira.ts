// Números do movimento da feira: bandeirinhas e enfeites das barracas.
import type { NomeDoModelo } from '#configuracao/cena/modelos';

// As bandeirinhas da feira, que sobem quando as 8 barracas estão montadas.
export const VIDA_DA_FEIRA = {
  marcas: 28,
  marcaEmMetros: 0.5,
  alturaEmMetros: 3.4,
  caimentoEmMetros: 0.8,
  cores: [0xff5a5f, 0xffd23f, 0x3bb273, 0x4d9de0, 0xe15554, 0xf8f4e3],
  /** A linha passa por trás das barracas, neste deslocamento em z, em metros. */
  atrasEmMetros: 2.5,
  /** Sobra além da primeira e da última barraca, em metros. */
  beiralEmMetros: 2,
} as const;

/** As caixas de tomate e a balança ao lado de cada barraca montada. */
export const ENFEITES_DA_BARRACA = {
  caixote: 'crate-tomato',
  escala: 'market-scale',
  /** Deslocamento em relação ao centro da barraca, em metros (x, z). */
  desvioDoCaixote: [1.7, 0.6] as const,
  desvioDaEscala: [-1.6, 0.5] as const,
  /**
   * Quem vende atrás de cada barraca, de frente para a rua, na ordem das barracas. As quatro de uma
   * quadra são diferentes: iguais ficam a mais de 15 metros.
   */
  vendedores: [
    'baker',
    'man',
    'baker',
    'man',
    'grandma',
    'kid',
    'grandma',
    'kid',
  ] as readonly NomeDoModelo[],
  desvioDoVendedor: [0, -1.1] as const,
} as const;
