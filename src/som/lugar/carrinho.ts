// O carrinho rodando (lote 10): volume e tom seguem a velocidade; parou, some em 0,2 s.
import { PLAYER } from '#configuracao/jogador/corpo';
import { SOUND_LIFE } from '#configuracao/som/sons';
import type { GameState } from '#regras/partida/estado';
import type { AudioEngine } from '#som/motor/motor-de-som';

export function createCartSound(audio: AudioEngine) {
  let x = 0;
  let z = 0;
  return (state: GameState, dtSeconds: number): void => {
    const { player } = state;
    const speed = Math.hypot(player.x - x, player.z - z) / Math.max(dtSeconds, 1e-3);
    x = player.x;
    z = player.z;
    const rolling = state.cart.held && speed > SOUND_LIFE.cartStopMetersPerSecond && speed < 30;
    const share = Math.min(1, speed / PLAYER.runMetersPerSecond);
    const level = SOUND_LIFE.cartMinLevel + (1 - SOUND_LIFE.cartMinLevel) * share;
    audio.sustain(
      'cartRoll',
      rolling,
      level,
      1 - SOUND_LIFE.cartPitchSpan / 2 + SOUND_LIFE.cartPitchSpan * share,
    );
  };
}
