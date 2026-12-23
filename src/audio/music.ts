import type { AudioEngine } from './audio-engine';

/** Uma música e o som da praça, em repetição. */
export function startMusic(audio: AudioEngine): void {
  audio.loop('music');
  audio.loop('ambience');
}
