// Cada tipo de alvo tem a sua regra de uso.

import { applyDrain } from '#regras/agua/ralos';
import { applyWash } from '#regras/ferramentas/mangueira/lavar';
import { applyDamage, type Power, type Target } from '#regras/lixo/alvos/alvos';
import { pickUp } from '#regras/lixo/mochila/recolher-punhado';
import { applyBigDamage } from '#regras/objetos-grandes/objetos-grandes';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';

export function useTarget(
  state: GameState,
  target: Target,
  power: Power,
  events: GameEvent[],
): void {
  const { index } = target;
  if (target.kind === 'loose') pickUp(state, index, power, events);
  else if (target.kind === 'big') applyBigDamage(state, index, power, events);
  else if (target.kind === 'dirt') applyWash(state, index, power, events);
  else if (target.kind === 'drain') applyDrain(state, index, power, events);
  else applyDamage(state, index, power, events);
}
