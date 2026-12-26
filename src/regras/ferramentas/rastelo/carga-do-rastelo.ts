// As folhas grudadas no rastelo: quantas são e quantas ainda cabem.

import { GESTOS } from '#configuracao/ferramentas/comum/ferramentas';
import type { EstadoDoJogo } from '#regras/partida/estado';

/** As folhas presas no rastelo. A área diz o material e o preço, como na mochila. */
export interface CargaDoRastelo {
  pecas: number[];
}

export const criarCargaDoRastelo = (): CargaDoRastelo => ({ pecas: [] });

export function quantidadeDeRastelos(estado: EstadoDoJogo): number {
  let total = 0;
  for (const quantidade of estado.cargaDoRastelo.pecas) total += quantidade ?? 0;
  return total;
}

/** Quantas folhas cabem no rastelo: cresce com o nível. */
export const limiteDoRastelo = (estado: EstadoDoJogo): number =>
  limiteDoRasteloEm(estado.ferramentas.niveis.rake ?? 1);

export function limiteDoRasteloEm(nivel: number): number {
  const { limiteDaBase, limitePorNivel } = GESTOS.rake;
  return limiteDaBase + (nivel - 1) * limitePorNivel;
}

export const espacoDoRastelo = (estado: EstadoDoJogo): number =>
  Math.max(0, limiteDoRastelo(estado) - quantidadeDeRastelos(estado));

export function porEmRastelo(estado: EstadoDoJogo, area: number, quantidade: number): void {
  const { pecas } = estado.cargaDoRastelo;
  while (pecas.length <= area) pecas.push(0);
  pecas[area] = (pecas[area] ?? 0) + quantidade;
}
