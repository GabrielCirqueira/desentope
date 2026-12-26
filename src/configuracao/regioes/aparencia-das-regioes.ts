// A cor do lodo de cada região, a água e onde a pessoa chega.
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

/** Onde a pessoa chega e por onde volta. */
/** Fora da praça ainda não há alagamento: o chão não fica molhado nem escuro. */
export const DESENHO_DA_REGIAO = { aguaSecaEmMetros: -10 } as const;

/** O quanto o lodo de cada região escurece e puxa de cor: a feira é roxa. */
export const TOM_DO_LODO: Record<IdDaRegiao, readonly [number, number, number]> = {
  plaza: [1, 1, 1],
  market: [0.82, 0.54, 2.65],
  park: [0.82, 1.38, 0.8],
};

/** Onde a pessoa nasce ao entrar numa região: a esta distância do portão, para dentro do mapa. */
export const ENTRADA_DA_REGIAO = { passoEmMetros: 1.5 } as const;
