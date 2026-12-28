// A cor do lodo de cada região, a água e onde a pessoa chega.
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

/** Onde a pessoa chega e por onde volta. */
/** Fora da praça ainda não há alagamento: o chão não fica molhado nem escuro. */
export const DESENHO_DA_REGIAO = { aguaSecaEmMetros: -10 } as const;

/** A cor do lodo por região: a feira é um marrom avermelhado e o parque, um oliva claro. */
export const TOM_DO_LODO: Record<IdDaRegiao, readonly [number, number, number]> = {
  plaza: [1, 1, 1],
  market: [1, 0.77, 0.68],
  park: [1.7, 2.55, 1.35],
};

/** Até quanto a sujeira cobre cada peça dos montes: fora da praça a cor do material aparece mais. */
export const CAPA_MAXIMA: Record<IdDaRegiao, number> = { plaza: 1, market: 0.35, park: 0.3 };

/** Clareia o material dos montes, para eles se destacarem da lama. */
export const DESTAQUE_DOS_MONTES: Record<IdDaRegiao, number> = { plaza: 1, market: 4, park: 4.5 };

/** Folhas, cascas e bagaço pintados por cima da lama. */
export const TEM_RESTOS_NA_LAMA: Record<IdDaRegiao, boolean> = {
  plaza: false,
  market: true,
  park: true,
};

/** Onde a pessoa nasce ao entrar numa região: a esta distância do portão, para dentro do mapa. */
export const ENTRADA_DA_REGIAO = { passoEmMetros: 1.5 } as const;
