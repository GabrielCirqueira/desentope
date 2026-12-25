import { DRAIN_VIEW } from '../config/drain-view';
import { RARE_HINT } from '../config/rares';
import { AUDIO, type SoundName } from '../config/sounds';
import { drainLeftToClean } from '../sim/drains';
import { getHiddenRareNear } from '../sim/rare-hint';
import { dataOf } from '../sim/region-data';
import { hasSludgeAt } from '../sim/sludge';
import type { GameState } from '../sim/state';
import { getPlazaWaterMeters } from '../sim/water';
import type { AudioEngine } from './audio-engine';
import { createNature } from './nature';

/** Água rasa, lodo debaixo do pé, ou pedra. */
function stepSound(state: GameState): SoundName {
  const { player } = state;
  const ground = dataOf(state).ground.heightAt(player.x, player.z) ?? 0;
  if (getPlazaWaterMeters(state) - ground > AUDIO.shallowWaterMeters) return 'stepWater';
  return hasSludgeAt(state.sludge, player.x, player.z) ? 'stepSludge' : 'stepStone';
}

/** O som do lugar: cidade, água e passos. Só escuta o estado. */
export function createAmbience(audio: AudioEngine) {
  let lastX = 0;
  let lastZ = 0;
  let walked = 0;

  const steps = (state: GameState): void => {
    const { player } = state;
    const moved = Math.hypot(player.x - lastX, player.z - lastZ);
    lastX = player.x;
    lastZ = player.z;
    // Um salto grande é partida trocada, não passo.
    walked += moved < 1 ? moved : 0;
    if (walked < AUDIO.stepMeters) return;
    walked = 0;
    const sound = stepSound(state);
    audio.play(sound, 1, 0, sound === 'stepSludge' ? AUDIO.sludgeStepPitch : 1);
  };

  /** Perto de um ralo liberado se ouve a água presa, mais forte quanto mais perto. */
  const readyDrain = (state: GameState): void => {
    const { targets, player } = state;
    let near: number = DRAIN_VIEW.beacon.hearMeters;
    for (const target of targets) {
      if (target.kind !== 'drain' || target.piecesLeft === 0) continue;
      if (drainLeftToClean(state, target.area) > 0) continue;
      near = Math.min(near, Math.hypot(target.x - player.x, target.z - player.z));
    }
    const level = 1 - near / DRAIN_VIEW.beacon.hearMeters;
    audio.sustain('drainReady', level > 0, level);
  };

  let hinted = 0;
  /** Um raro escondido por perto dá um toque, do lado em que está. */
  const hint = (state: GameState): void => {
    const now = performance.now() / 1000;
    if (now - hinted < RARE_HINT.everySeconds) return;
    const rare = getHiddenRareNear(state, RARE_HINT.meters);
    if (!rare) return;
    hinted = now;
    const near = 1 - rare.distance / RARE_HINT.meters;
    const volume = RARE_HINT.farVolume + (1 - RARE_HINT.farVolume) * near;
    audio.play('rareHint', volume, 0, RARE_HINT.pitch, rare.side * RARE_HINT.panStrength);
  };

  const nature = createNature(audio);
  return (state: GameState, dtSeconds: number): void => {
    nature(state, dtSeconds);
    audio.sustain('waterWhirl', state.finale.stage === 'draining');
    readyDrain(state);
    steps(state);
    hint(state);
  };
}
