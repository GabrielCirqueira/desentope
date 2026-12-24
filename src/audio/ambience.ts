import { DRAIN_VIEW } from '../config/drain-view';
import { RARE_HINT } from '../config/rares';
import { AUDIO, type SoundName } from '../config/sounds';
import { drainLeftToClean } from '../sim/drains';
import { GROUND } from '../sim/ground';
import { getRemainingPieces, getTotalPieces } from '../sim/progress';
import { getHiddenRareNear } from '../sim/rare-hint';
import type { GameState } from '../sim/state';
import { getPlazaWaterMeters } from '../sim/water';
import type { AudioEngine } from './audio-engine';

/** Água rasa sobre o chão, calçada de pedra, ou o piso baixo da praça. */
function stepSound(state: GameState): SoundName {
  const { player, finale } = state;
  const ground = GROUND.heightAt(player.x, player.z) ?? 0;
  if (getPlazaWaterMeters(state) - ground > AUDIO.shallowWaterMeters) return 'stepWater';
  const sidewalk = Math.max(Math.abs(player.x), Math.abs(player.z)) > 18;
  return sidewalk || finale.stage === 'done' ? 'stepStone' : 'stepWood';
}

/** O som do lugar: cidade, água e passos. Só escuta o estado. */
export function createAmbience(audio: AudioEngine) {
  let lastWater = 0;
  let lastX = 0;
  let lastZ = 0;
  let walked = 0;

  const water = ({ waterMeters, finale }: GameState): void => {
    const whirling = finale.stage === 'draining';
    const dropping = waterMeters < lastWater;
    lastWater = waterMeters;
    audio.sustain('waterWhirl', whirling);
    audio.sustain('waterDraining', dropping && !whirling);
    audio.sustain('waterStill', waterMeters > 0 && !whirling);
  };

  const steps = (state: GameState): void => {
    const { player } = state;
    const moved = Math.hypot(player.x - lastX, player.z - lastZ);
    lastX = player.x;
    lastZ = player.z;
    // Um salto grande é partida trocada, não passo.
    walked += moved < 1 ? moved : 0;
    if (walked < AUDIO.stepMeters) return;
    walked = 0;
    audio.play(stepSound(state));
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

  return (state: GameState): void => {
    const total = getTotalPieces();
    const alive = 1 - getRemainingPieces(state) / total;
    const level = AUDIO.ambienceAtStart + (1 - AUDIO.ambienceAtStart) * alive;
    audio.sustain('ambience', true, level);
    water(state);
    readyDrain(state);
    steps(state);
    hint(state);
  };
}
