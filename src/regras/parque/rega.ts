import { WATERING } from '#configuracao/parque/rega';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { dataOf } from '#regras/regioes/dados-da-regiao';

export interface WateringState {
  /** Quando cada muda foi plantada (segundos de partida), pelo índice do conserto. */
  plantedAt: Record<number, number>;
  /** As que já foram regadas. */
  watered: Record<number, boolean>;
}

export const createWatering = (): WateringState => ({ plantedAt: {}, watered: {} });

/** A muda dentro do jato: perto o bastante (alcance da mangueira) e na frente da pessoa. */
function seedlingInSpray(state: GameState, reachMeters: number): number {
  const { player } = state;
  const { repairs } = dataOf(state);
  for (const [index, rule] of repairs.entries()) {
    if (
      !rule.plant ||
      state.watering.watered[index] ||
      state.watering.plantedAt[index] === undefined
    )
      continue;
    const dx = rule.x - player.x;
    const dz = rule.z - player.z;
    const distance = Math.hypot(dx, dz);
    if (distance > reachMeters) continue;
    // A frente da pessoa é (-sen yaw, -cos yaw): o ângulo até a muda segue a mesma conta.
    const gap = Math.atan2(-dx, -dz) - player.yaw;
    const off = Math.abs(Math.atan2(Math.sin(gap), Math.cos(gap)));
    if (off <= WATERING.coneRadians) return index;
  }
  return -1;
}

/** Anota o que acabou de ser plantado e rega quem está no jato da mangueira. */
export function updateWatering(
  state: GameState,
  spraying: boolean,
  reachMeters: number,
  events: GameEvent[],
): void {
  for (const event of events) {
    if (event.type === 'repairDone' && dataOf(state).repairs[event.index]?.plant)
      state.watering.plantedAt[event.index] = state.playSeconds;
  }
  for (const [key, at] of Object.entries(state.watering.plantedAt)) {
    if (state.playSeconds - at > WATERING.windowSeconds)
      delete state.watering.plantedAt[Number(key)];
  }
  if (!spraying) return;
  const index = seedlingInSpray(state, reachMeters);
  if (index < 0) return;
  state.watering.watered[index] = true;
  state.money += WATERING.prizeDollars;
  events.push({ type: 'plantWatered', index, money: WATERING.prizeDollars });
}
