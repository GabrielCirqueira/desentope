// O vendedor da feira (lote 10): uma fala de vez em quando, vinda da barraca montada mais perto.
import { SOUND_LIFE } from '#configuracao/som/sons';
import type { GameState } from '#regras/partida/estado';
import { dataOf } from '#regras/regioes/dados-da-regiao';
import type { AudioEngine } from '#som/motor/motor-de-som';

const between = ([min, max]: readonly number[]): number =>
  (min ?? 0) + Math.random() * ((max ?? 0) - (min ?? 0));

/** A barraca montada mais perto de quem anda. */
function nearestStall(state: GameState): { x: number; z: number; meters: number } | null {
  const { player } = state;
  let best: { x: number; z: number; meters: number } | null = null;
  for (const [index, rule] of dataOf(state).repairs.entries()) {
    if (!rule.assemble || state.revival.repaired[index] !== true) continue;
    const meters = Math.hypot(rule.x - player.x, rule.z - player.z);
    if (!best || meters < best.meters) best = { x: rule.x, z: rule.z, meters };
  }
  return best;
}

export function createVendor(audio: AudioEngine) {
  let wait = between(SOUND_LIFE.vendorEverySeconds);
  return (state: GameState, dtSeconds: number): void => {
    if (state.region !== 'market') return;
    wait -= dtSeconds;
    if (wait > 0) return;
    wait = between(SOUND_LIFE.vendorEverySeconds);
    const best = nearestStall(state);
    if (!best || best.meters > SOUND_LIFE.vendorHearMeters) return;
    const { player } = state;
    // O yaw 0 olha para -Z: o lado vem do seno do ângulo até a barraca.
    const side = Math.sin(Math.atan2(best.x - player.x, best.z - player.z) + player.yaw + Math.PI);
    const volume = 1 - best.meters / SOUND_LIFE.vendorHearMeters;
    audio.play('vendor', volume, 0, 1, side * SOUND_LIFE.vendorPanStrength);
  };
}
