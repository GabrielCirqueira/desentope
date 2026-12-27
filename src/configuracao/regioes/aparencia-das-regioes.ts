// A cor do lodo de cada região, a água e onde a pessoa chega.
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

/** Onde a pessoa chega e por onde volta. */
/** Fora da praça ainda não há alagamento: o chão não fica molhado nem escuro. */
export const DESENHO_DA_REGIAO = { aguaSecaEmMetros: -10 } as const;

/** O quanto o lodo de cada região escurece e puxa de cor: a feira é um marrom avermelhado, mais claro. */
export const TOM_DO_LODO: Record<IdDaRegiao, readonly [number, number, number]> = {
  plaza: [1, 1, 1],
  market: [1, 0.77, 0.68],
  park: [0.82, 1.38, 0.8],
};

/** Até quanto a sujeira cobre cada peça dos montes: na feira a cor do material aparece mais. */
export const CAPA_MAXIMA: Record<IdDaRegiao, number> = { plaza: 1, market: 0.35, park: 1 };

/** Clareia o material dos montes: na feira eles se destacam da lama. */
export const DESTAQUE_DOS_MONTES: Record<IdDaRegiao, number> = { plaza: 1, market: 4, park: 1 };

/** Onde a pessoa nasce ao entrar numa região: a esta distância do portão, para dentro do mapa. */
export const ENTRADA_DA_REGIAO = { passoEmMetros: 1.5 } as const;
