// Como cada região se mostra: a cor do lodo, a água e o ponto de chegada.
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

type CorVermelhoVerdeAzul = readonly [number, number, number];

/** O quanto o lodo de cada região escurece e puxa de cor: o da feira é roxo. */
export const COR_DO_LODO: Record<IdDaRegiao, CorVermelhoVerdeAzul> = {
  plaza: [1, 1, 1],
  market: [0.82, 0.54, 2.65],
  park: [0.82, 1.38, 0.8],
};

/** Só a praça alaga: nas outras a água fica tão fundo que o chão não aparece molhado. */
export const AGUA_FORA_DA_PRACA = { alturaEmMetros: -10 } as const;

/** Quem entra numa região nasce a esta distância do portão, para dentro do mapa. */
export const CHEGADA = { distanciaDoPortaoEmMetros: 1.5 } as const;
