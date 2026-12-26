// Qual passo soa debaixo do pé: água, lodo, terra, grama, madeira ou pedra.

import { TOYS } from '#configuracao/parque/brinquedos';
import { PLAZA_BASE } from '#configuracao/regioes/mapa';
import { AUDIO, SOUND_LIFE, type SoundName } from '#configuracao/som/sons';
import { getPlazaWaterMeters } from '#regras/agua/agua';
import { hasSludgeAt } from '#regras/lodo/lodo';
import type { GameState } from '#regras/partida/estado';
import { dataOf } from '#regras/regioes/dados-da-regiao';

/** Barracas montadas e o coreto são de madeira. */
function onDeck(state: GameState): boolean {
  const { player } = state;
  const near = (x: number, z: number): boolean =>
    Math.hypot(player.x - x, player.z - z) <= SOUND_LIFE.deckMeters;
  if (state.region === 'park' && near(TOYS.gazebo.x, TOYS.gazebo.z)) return true;
  return dataOf(state).repairs.some(
    (rule, index) =>
      rule.assemble === true &&
      rule.slotId?.startsWith('stall') === true &&
      state.revival.repaired[index] === true &&
      near(rule.x, rule.z),
  );
}

const spots = (models: readonly string[]): readonly (readonly [number, number])[] =>
  PLAZA_BASE.items
    .filter((item) => models.includes(item.model))
    .map((item) => [item.position[0], item.position[2]] as const);

const PLAZA_GRASS = spots(SOUND_LIFE.plazaGrass.models);
const PLAZA_DECK = spots(SOUND_LIFE.plazaDeck.models);

const onAny = (
  state: GameState,
  places: readonly (readonly [number, number])[],
  meters: number,
): boolean => places.some(([x, z]) => Math.hypot(state.player.x - x, state.player.z - z) <= meters);

/** O piso da praça sem lodo, pelo que o mapa tem em volta. */
function plazaStep(state: GameState): SoundName {
  if (onAny(state, PLAZA_GRASS, SOUND_LIFE.plazaGrass.meters)) return 'stepGrass';
  return onAny(state, PLAZA_DECK, SOUND_LIFE.plazaDeck.meters) ? 'stepDeck' : 'stepStone';
}

export function stepSound(state: GameState): SoundName {
  const { player } = state;
  const ground = dataOf(state).ground.heightAt(player.x, player.z) ?? 0;
  if (getPlazaWaterMeters(state) - ground > AUDIO.shallowWaterMeters) return 'stepWater';
  const sludge = hasSludgeAt(state.sludge, player.x, player.z);
  if (state.region === 'park') {
    if (sludge) return 'stepDirt';
    return onDeck(state) ? 'stepDeck' : 'stepGrass';
  }
  if (sludge) return 'stepSludge';
  if (onDeck(state)) return 'stepDeck';
  return state.region === 'plaza' ? plazaStep(state) : 'stepStone';
}
