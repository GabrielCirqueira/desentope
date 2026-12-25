// Qual passo soa debaixo do pé: água, lodo, terra, grama, madeira ou pedra.
import { AUDIO, SOUND_LIFE, type SoundName } from '../config/sounds';
import { TOYS } from '../config/toys';
import { dataOf } from '../sim/region-data';
import { hasSludgeAt } from '../sim/sludge';
import type { GameState } from '../sim/state';
import { getPlazaWaterMeters } from '../sim/water';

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
  return onDeck(state) ? 'stepDeck' : 'stepStone';
}
