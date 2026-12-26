import type { GameState } from '#regras/partida/estado';

// A mochila guarda quantidade por camada: uma viagem pode misturar valores diferentes.

export function getBackpackCount(state: GameState): number {
  let total = 0;
  for (const count of state.backpack) total += count;
  return total;
}

export function getFreeSpace(state: GameState, capacity: number): number {
  return Math.max(0, capacity - getBackpackCount(state));
}

export function addToBackpack(state: GameState, layerIndex: number, count: number): void {
  state.backpack[layerIndex] = (state.backpack[layerIndex] ?? 0) + count;
}
