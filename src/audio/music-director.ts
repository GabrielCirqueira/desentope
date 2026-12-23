import { MUSIC, MUSIC_BAR_SECONDS, type TrackName } from '../config/music';
import type { GameState } from '../sim/state';

/** O que toca agora; `null` é descanso, só com o som da praça. */
export function pickTrack(state: GameState, inMenu: boolean): TrackName | null {
  if (inMenu) return 'menu';
  if (state.finale.stage === 'draining' || state.finale.stage === 'done') return 'finale';
  // O descanso conta pelo tempo jogado, que para na pausa: voltar não pula a faixa.
  if (state.playSeconds % (MUSIC.playSeconds + MUSIC.restSeconds) >= MUSIC.playSeconds) return null;
  if (state.layerIndex >= MUSIC.fullFromLayer) return 'full';
  return state.layerIndex >= MUSIC.percussionFromLayer ? 'percussion' : 'calm';
}

/** O começo do próximo compasso de uma música que começou em `startedAt`. */
export function nextBarTime(now: number, startedAt: number): number {
  const bars = Math.ceil(Math.max(now - startedAt, 0) / MUSIC_BAR_SECONDS);
  return startedAt + bars * MUSIC_BAR_SECONDS;
}
