import { ACTIVE_LAYERS } from '../config/build';
import { LAYERS } from '../config/layers';
import { addToBackpack, getFreeSpace } from './backpack';
import type { GameEvent } from './events';
import type { GameState } from './state';

// Folga para a divisão não perder uma peça por erro de ponto flutuante.
const EPSILON = 1e-9;

export interface PullPower {
  strength: number;
  capacity: number;
}

function advanceLayer(state: GameState, events: GameEvent[]): void {
  events.push({ type: 'layerCleared', layerIndex: state.layerIndex });
  const next = LAYERS[state.layerIndex + 1];
  if (!next || state.layerIndex + 1 >= ACTIVE_LAYERS) {
    state.finished = true;
    return;
  }
  state.layerIndex += 1;
  state.piecesLeft = next.pieces;
}

/** Solta de uma vez, na camada atual, tudo que o dano paga e cabe na mochila. */
function removePieces(
  state: GameState,
  damage: number,
  capacity: number,
  events: GameEvent[],
): number {
  const layer = LAYERS[state.layerIndex];
  if (!layer) return 0;
  const breakable = Math.floor(damage / layer.resistance + EPSILON);
  const count = Math.min(breakable, getFreeSpace(state, capacity), state.piecesLeft);
  if (count <= 0) return damage;
  state.piecesLeft -= count;
  addToBackpack(state, state.layerIndex, count);
  events.push({ type: 'pieceRemoved', layerIndex: state.layerIndex, count });
  return Math.max(0, damage - count * layer.resistance);
}

export function applyPull(state: GameState, power: PullPower, events: GameEvent[]): void {
  if (state.finished || getFreeSpace(state, power.capacity) === 0) return;
  let damage = state.damage + power.strength;
  // Uma volta por camada atravessada, nunca uma por peça.
  while (!state.finished) {
    damage = removePieces(state, damage, power.capacity, events);
    if (state.piecesLeft > 0) break;
    advanceLayer(state, events);
  }
  if (getFreeSpace(state, power.capacity) === 0) {
    events.push({ type: 'backpackFull' });
    damage = 0;
  }
  state.damage = state.finished ? 0 : damage;
  if (state.damage > 0) events.push({ type: 'pieceHit', layerIndex: state.layerIndex });
}
