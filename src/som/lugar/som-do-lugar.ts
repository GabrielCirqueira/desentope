import { DRAIN_VIEW } from '#configuracao/agua/ralo-na-tela';
import { RARE_HINT } from '#configuracao/raros/raros';
import { AUDIO } from '#configuracao/som/sons';
import { drainLeftToClean } from '#regras/agua/ralos';
import type { GameState } from '#regras/partida/estado';
import { getHiddenRareNear } from '#regras/raros/pista-de-raro';
import { createCartSound } from '#som/lugar/carrinho';
import { createNature } from '#som/lugar/natureza';
import { stepSound } from '#som/lugar/passos';
import { createVendor } from '#som/lugar/vendedor-da-feira';
import type { AudioEngine } from '#som/motor/motor-de-som';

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
  const vendor = createVendor(audio);
  const cart = createCartSound(audio);
  return (state: GameState, dtSeconds: number): void => {
    nature(state, dtSeconds);
    vendor(state, dtSeconds);
    cart(state, dtSeconds);
    audio.sustain('waterWhirl', state.finale.stage === 'draining');
    readyDrain(state);
    steps(state);
    hint(state);
  };
}
