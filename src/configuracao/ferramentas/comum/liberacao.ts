// Quando cada ferramenta aparece e quem tira o quê na partida nova.
import { type IdDaFerramentaDeGari, TIRADO_POR } from '#configuracao/ferramentas/comum/ferramentas';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';

/** Chegar na região e limpar este tanto de áreas nela. Liberada, não fecha mais. */
export interface Liberacao {
  regiao: IdDaRegiao;
  areas: number;
}

export type Liberacoes = Readonly<Partial<Record<IdDaFerramentaDeGari, Liberacao>>>;

/** O Escovão, as mãos e o Rastelo são do começo. */
export const LIBERACAO_POR_FASE: Liberacoes = {
  grabber: { regiao: 'plaza', areas: 1 },
  shovel: { regiao: 'plaza', areas: 2 },
  hook: { regiao: 'plaza', areas: 4 },
  hose: { regiao: 'market', areas: 0 },
  axe: { regiao: 'market', areas: 1 },
  sledgehammer: { regiao: 'park', areas: 0 },
};

/** Madeira só sai com o Machado, e concreto só com a Marreta. */
export const TIRADO_POR_NA_FASE: typeof TIRADO_POR = {
  ...TIRADO_POR,
  wood: ['axe'],
  concrete: ['sledgehammer'],
};
