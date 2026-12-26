// O que o nível da ferramenta muda no jeito de usar (config/tool-milestones).

import { type GariToolId, GESTURES } from '#configuracao/ferramentas/comum/ferramentas';
import { type ByLevel, MILESTONES } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { toolTakes } from '#regras/ferramentas/comum/posse-e-troca';
import type { Target } from '#regras/lixo/alvos/alvos';
import type { GameState } from '#regras/partida/estado';

/** O valor do último marco que o nível já passou, ou 0 antes do primeiro. */
export function atLevel(table: ByLevel, level: number): number {
  let value = 0;
  for (const [from, next] of table) if (level >= from) value = next;
  return value;
}

export const levelOf = (state: GameState, tool: GariToolId): number =>
  state.tools.levels[tool] ?? 1;

/** Os soltos que o rastelo varre: folhas e, do nível 5 em diante, garrafa e papel. */
export function rakeSweeps(level: number, target: Target): boolean {
  if (target.kind !== 'loose') return false;
  if (toolTakes('rake', target)) return true;
  return level >= MILESTONES.rake.mixAt && MILESTONES.rake.mix.includes(target.material);
}

const band = { from: 0, to: 0 };

/** A faixa clara da pá neste nível, de 0 a 1 da carga. */
export function shovelBand(level: number): Readonly<typeof band> {
  const wider = atLevel(MILESTONES.shovel.widerBand, level);
  band.from = GESTURES.shovel.goodFrom - wider;
  band.to = GESTURES.shovel.goodTo + wider;
  return band;
}

/** Quantas peças o gancho prende neste nível. */
export const hookPieces = (level: number): number => atLevel(MILESTONES.hook.pieces, level);
