import { LAYERS } from '../config/layers';
import { addToBackpack, getFreeSpace } from './backpack';
import type { GameEvent } from './events';
import { startFinale } from './finale';
import { collectRares, getPendingRares } from './rares';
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
  if (!next || state.layerIndex + 1 >= state.layerCount) {
    startFinale(state);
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

const isCleared = (state: GameState): boolean =>
  state.piecesLeft === 0 && getPendingRares(state).length === 0;

/** Tira o que der, passando de camada em camada. Uma volta por camada, nunca uma por peça. */
function tearThrough(
  state: GameState,
  damage: number,
  capacity: number,
  events: GameEvent[],
): number {
  let left = damage;
  while (!state.finished && state.finale.stage === 'none') {
    left = removePieces(state, left, capacity, events);
    if (state.piecesLeft > 0) break;
    // Raro esperando segura a camada: a próxima puxada o coleta.
    if (getPendingRares(state).length > 0) return 0;
    advanceLayer(state, events);
  }
  return left;
}

export function applyPull(state: GameState, power: PullPower, events: GameEvent[]): void {
  // No final não sobra lixo: segurar o botão puxa o tampão (sim/finale).
  if (state.finished || state.finale.stage !== 'none') return;
  const collected = collectRares(state, events);
  if (getFreeSpace(state, power.capacity) === 0) {
    if (collected > 0 && isCleared(state)) advanceLayer(state, events);
    return;
  }
  let damage = tearThrough(state, state.damage + power.strength, power.capacity, events);
  for (const id of getPendingRares(state)) events.push({ type: 'rareRevealed', id });
  if (getFreeSpace(state, power.capacity) === 0) {
    events.push({ type: 'backpackFull' });
    damage = 0;
  }
  state.damage = state.finished ? 0 : damage;
  if (state.damage > 0) events.push({ type: 'pieceHit', layerIndex: state.layerIndex });
}
