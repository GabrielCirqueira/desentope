import { TOYS } from '#configuracao/parque/brinquedos';
import { MUSIC, MUSIC_BAR_SECONDS, type TrackName } from '#configuracao/som/musicas';
import type { GameState } from '#regras/partida/estado';

/** O que toca agora; `null` é descanso, só com o som da praça. */
export function pickTrack(state: GameState, inMenu: boolean): TrackName | null {
  if (inMenu) return 'menu';
  if (state.finished && (state.revival.partySeconds ?? 0) > 0) return 'festival';
  if (state.finale.stage === 'draining' || state.finale.stage === 'done') return 'finale';
  if (state.toys.ride?.id === TOYS.gazebo.id) return 'party';
  // O descanso conta pelo tempo jogado, que para na pausa: voltar não pula a faixa.
  if (state.playSeconds % (MUSIC.playSeconds + MUSIC.restSeconds) >= MUSIC.playSeconds) return null;
  if (state.region === 'market') return 'market';
  if (state.region === 'park') return 'park';
  const cleared = state.areas.filter((area) => area.done).length;
  if (cleared >= MUSIC.fullFromAreas) return 'full';
  return cleared >= MUSIC.percussionFromAreas ? 'percussion' : 'calm';
}

/** O começo do próximo compasso de uma música que começou em `startedAt`. */
export function nextBarTime(now: number, startedAt: number): number {
  const bars = Math.ceil(Math.max(now - startedAt, 0) / MUSIC_BAR_SECONDS);
  return startedAt + bars * MUSIC_BAR_SECONDS;
}
