// Até que nível dá para comprar em cada ponto da cidade, e o preço dos níveis altos, na partida nova.
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';

/**
 * Seis pontos, na ordem: começo da Praça, 4 áreas limpas nela, chegada na Feira, 3 áreas nela,
 * chegada no Parque e 3 áreas nele. Antes de a ferramenta liberar, vale o primeiro número dela.
 */
export type Tetos = Readonly<Partial<Record<IdDaFerramentaDeGari, readonly number[]>>>;

/** Áreas limpas que passam para o ponto seguinte dentro de cada região. */
export const AREAS_DO_SEGUNDO_PONTO = { plaza: 4, market: 3, park: 3 } as const;

const DO_CHAO = [3, 5, 8, 10, 15, 20] as const;
const DO_JATO = [5, 5, 5, 8, 12, 15] as const;

export const TETOS_POR_FASE: Tetos = {
  scrubber: [5, 8, 11, 14, 17, 20],
  rake: DO_CHAO,
  grabber: DO_CHAO,
  shovel: DO_CHAO,
  hook: [5, 5, 8, 10, 15, 20],
  hose: DO_JATO,
  axe: DO_JATO,
  sledgehammer: [5, 5, 5, 5, 5, 10],
};

/** Do nível seguinte a `depoisDoNivel` em diante o preço cresce menos, para o teto caber no bolso. */
export type PrecosAltos = Readonly<
  Partial<Record<IdDaFerramentaDeGari, { depoisDoNivel: number; crescimento: number }>>
>;

export const PRECO_ALTO_NA_FASE: PrecosAltos = {
  rake: { depoisDoNivel: 16, crescimento: 1.07 },
  grabber: { depoisDoNivel: 14, crescimento: 1.15 },
  shovel: { depoisDoNivel: 12, crescimento: 1.16 },
  hook: { depoisDoNivel: 11, crescimento: 1.08 },
  hose: { depoisDoNivel: 9, crescimento: 1.29 },
  axe: { depoisDoNivel: 7, crescimento: 1.3 },
  sledgehammer: { depoisDoNivel: 2, crescimento: 1.79 },
};

/** O Escovão passa a subir devagar um nível antes, pelo mesmo motivo. */
export const TAMANHO_ATRASADO_NA_FASE = 8;
